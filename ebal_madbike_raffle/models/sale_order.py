import re
from datetime import timedelta

from psycopg2 import IntegrityError

from odoo import _, fields, models
from odoo.exceptions import UserError, ValidationError

from .raffle_ticket import MAX_NUMBER, MIN_TICKETS, RESERVE_MINUTES, tickets_for


def parse_numbers(text):
    return [int(n) for n in re.findall(r"\d+", text or "")]


class SaleOrder(models.Model):
    _inherit = "sale.order"

    raffle_numbers = fields.Char(
        "Números elegidos", copy=False,
        help="Números que pidió el cliente (separados por coma). Al confirmar se "
             "venden estos; si alguno está tomado o faltan, se completan al azar.",
    )
    raffle_ticket_ids = fields.One2many("madbike.raffle.ticket", "order_id", "Boletos del sorteo")
    raffle_ticket_count = fields.Integer(compute="_compute_raffle_ticket_count")

    def _compute_raffle_ticket_count(self):
        for order in self:
            order.raffle_ticket_count = len(order.raffle_ticket_ids)

    def _raffle_lines(self):
        return self.order_line.filtered(lambda l: l.product_id.raffle_is_ticket)

    def _raffle_needed(self):
        """Cuántos números le tocan al pedido: boletos (+ regalo) y 5 por camiseta/inscripción."""
        self.ensure_one()
        needed = 0
        for line in self.order_line:
            qty = int(line.product_uom_qty)
            if line.product_id.raffle_is_ticket:
                needed += tickets_for(qty)
            else:
                needed += qty * line.product_id.raffle_tickets
        return needed

    def _raffle_reserve(self, numbers):
        """Reserva `numbers` para este carrito por 15 min. Devuelve los que ya están tomados."""
        self.ensure_one()
        Ticket = self.env["madbike.raffle.ticket"].sudo()
        Ticket._release_expired()
        mine = self.raffle_ticket_ids.sudo()
        until = fields.Datetime.now() + timedelta(minutes=RESERVE_MINUTES)
        keep = mine.filtered(lambda t: t.number in numbers)
        (mine - keep).filtered(lambda t: t.state == "reserved").unlink()
        keep.filtered(lambda t: t.state == "reserved").write({"reserved_until": until})
        have = set(keep.mapped("number"))
        taken = []
        for number in numbers:
            if number in have:
                continue
            try:
                with self.env.cr.savepoint():
                    Ticket.create({
                        "number": number, "state": "reserved", "order_id": self.id,
                        "reserved_until": until, "origin": "Web",
                    })
            except IntegrityError:  # otro cliente lo tomó (o ya estaba tomado)
                taken.append(number)
        self.raffle_numbers = ", ".join(map(str, numbers))
        return taken

    def _raffle_assign(self):
        """Deja vendidos los números del pedido: los elegidos si siguen libres, el resto al azar."""
        Ticket = self.env["madbike.raffle.ticket"].sudo()
        for order in self:
            needed = order._raffle_needed()
            mine = order.raffle_ticket_ids.sudo()
            sold = mine.filtered(lambda t: t.state == "sold")
            reserved = mine - sold
            keep = reserved[: max(needed - len(sold), 0)]
            (reserved - keep).unlink()
            keep.write({"state": "sold", "reserved_until": False})
            missing = needed - len(sold) - len(keep)
            if missing <= 0:
                continue
            taken = Ticket._taken()
            wanted = [n for n in dict.fromkeys(parse_numbers(order.raffle_numbers))
                      if 1 <= n <= MAX_NUMBER and n not in taken][:missing]
            wanted += Ticket._random_free(missing - len(wanted), exclude=wanted)
            origin = ", ".join(order.order_line.filtered(
                lambda l: l.product_id.raffle_is_ticket or l.product_id.raffle_tickets
            ).mapped("product_id.name"))
            Ticket.create([{"number": n, "order_id": order.id, "origin": origin} for n in wanted])
        for order in self:
            order.raffle_ticket_ids.sudo().write({"partner_id": order.partner_id.id})
            if order.raffle_ticket_ids:
                order.message_post(body=_("Números del sorteo: %s", order._raffle_numbers_text()))

    def _raffle_numbers_text(self):
        return ", ".join(str(n) for n in sorted(self.raffle_ticket_ids.mapped("number")))

    def action_confirm(self):
        res = super().action_confirm()
        self.filtered(lambda o: o._raffle_needed() or o.raffle_ticket_ids)._raffle_assign()
        return res

    def _action_cancel(self):
        self.raffle_ticket_ids.sudo().unlink()
        return super()._action_cancel()

    def action_raffle_assign(self):
        if self.filtered(lambda o: o.state != "sale"):
            raise UserError(_("Confirma el pedido antes de asignar los números."))
        self._raffle_assign()

    def action_view_raffle_tickets(self):
        action = self.env["ir.actions.act_window"]._for_xml_id("ebal_madbike_raffle.action_raffle_ticket")
        action["domain"] = [("order_id", "in", self.ids)]
        return action

    # --- tienda ---------------------------------------------------------------------------

    def _verify_updated_quantity(self, order_line, product_id, new_qty, uom_id, **kwargs):
        new_qty, warning = super()._verify_updated_quantity(order_line, product_id, new_qty, uom_id, **kwargs)
        if 0 < new_qty < MIN_TICKETS and self.env["product.product"].browse(product_id).raffle_is_ticket:
            return MIN_TICKETS, _("La compra mínima es de %s boletos.", MIN_TICKETS)
        return new_qty, warning

    def _check_cart_is_ready_to_be_paid(self):
        """Al pagar: mínimo de boletos y se renueva la reserva de los números elegidos."""
        res = super()._check_cart_is_ready_to_be_paid()
        for order in self:
            lines = order._raffle_lines()
            if any(l.product_uom_qty < MIN_TICKETS for l in lines):
                raise ValidationError(_("La compra mínima es de %s boletos.", MIN_TICKETS))
            numbers = parse_numbers(order.raffle_numbers)
            if lines and numbers:
                taken = order._raffle_reserve(numbers)
                if taken:
                    raise ValidationError(_(
                        "Estos números ya los tomó otra persona: %s. Vuelve a la página del "
                        "sorteo y elige otros.", ", ".join(map(str, taken))))
        return res
