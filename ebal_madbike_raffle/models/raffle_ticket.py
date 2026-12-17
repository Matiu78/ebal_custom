import random

from odoo import _, api, fields, models
from odoo.exceptions import ValidationError

MAX_NUMBER = 10000
MIN_TICKETS = 3
RESERVE_MINUTES = 15


def tickets_for(paid):
    """Boletos que recibe quien paga `paid`: 2 de regalo por cada 10."""
    return paid + paid // 10 * 2


class RaffleTicket(models.Model):
    """Un número del sorteo. Sin registro = número libre."""

    _name = "madbike.raffle.ticket"
    _description = "Boleto del sorteo"
    _order = "number"
    _rec_name = "number"

    number = fields.Integer("Número", required=True)
    state = fields.Selection(
        [("reserved", "Reservado"), ("sold", "Vendido")],
        "Estado", default="sold", required=True, index=True,
    )
    partner_id = fields.Many2one("res.partner", "Cliente", index=True)
    order_id = fields.Many2one("sale.order", "Pedido", index=True, ondelete="set null")
    reserved_until = fields.Datetime("Reservado hasta")
    origin = fields.Char("Origen", help="Transferencia, camiseta, inscripción…")

    _number_unique = models.Constraint("UNIQUE(number)", "Ese número ya está reservado o vendido.")
    _number_range = models.Constraint(
        f"CHECK(number BETWEEN 1 AND {MAX_NUMBER})", f"El número va del 1 al {MAX_NUMBER}."
    )

    @api.model
    def _release_expired(self):
        self.sudo().search([
            ("state", "=", "reserved"), ("reserved_until", "<", fields.Datetime.now()),
        ]).unlink()

    @api.model
    def _taken(self):
        self._release_expired()
        return set(self.sudo().search([]).mapped("number"))

    @api.model
    def _random_free(self, count, exclude=()):
        free = list(set(range(1, MAX_NUMBER + 1)) - self._taken() - set(exclude))
        if len(free) < count:
            raise ValidationError(_("Quedan solo %s números libres en el sorteo.", len(free)))
        return random.sample(free, count)
