from datetime import timedelta

from odoo import fields
from odoo.tests import TransactionCase, tagged
from odoo.tools import mute_logger


@tagged("post_install", "-at_install")
class TestRaffle(TransactionCase):

    @mute_logger("odoo.sql_db")  # el número repetido se rechaza en la BD a propósito
    def test_flow(self):
        T = self.env["madbike.raffle.ticket"]
        P = self.env["product.product"]
        boleto = P.create({"name": "Boleto", "type": "service", "list_price": 1, "raffle_is_ticket": True})
        insc = P.create({"name": "Inscripción", "type": "service", "list_price": 70, "raffle_tickets": 5})
        partner = self.env["res.partner"].create({"name": "Cliente Sorteo"})
        order = lambda qty, **kw: self.env["sale.order"].create(dict(
            partner_id=partner.id, order_line=[(0, 0, {"product_id": boleto.id, "product_uom_qty": qty})], **kw))
        T.search([]).unlink()

        so = order(10)
        nums = list(range(100, 112))
        self.assertEqual(so._raffle_reserve(nums), [])
        self.assertEqual(order(3)._raffle_reserve([105, 200, 201]), [105])  # ocupado por so

        T.search([("number", "=", 200)]).reserved_until = fields.Datetime.now() - timedelta(minutes=1)
        self.assertNotIn(200, T._taken())  # reserva vencida = libre

        qty, warning = so._verify_updated_quantity(so.order_line, boleto.id, 2, boleto.uom_id.id)
        self.assertEqual((qty, bool(warning)), (3, True))

        so.raffle_ticket_ids[:4].unlink()  # se venció parte de la reserva antes de pagar
        so.action_confirm()
        self.assertEqual(sorted(so.raffle_ticket_ids.mapped("number")), nums)
        self.assertEqual(set(so.raffle_ticket_ids.mapped("state")), {"sold"})
        self.assertEqual(so.raffle_ticket_ids.partner_id, partner)

        so3 = order(3, raffle_numbers="100, 7")
        so3.order_line = [(0, 0, {"product_id": insc.id, "product_uom_qty": 1})]
        so3.action_confirm()
        n3 = so3.raffle_ticket_ids.mapped("number")
        self.assertEqual(len(n3), 8)  # 3 boletos + 5 de la inscripción
        self.assertIn(7, n3)
        self.assertNotIn(100, n3)  # ya vendido a so: se reemplaza al azar
        so3.action_raffle_assign()
        self.assertEqual(len(so3.raffle_ticket_ids), 8)

        so3._action_cancel()
        self.assertNotIn(7, T._taken())
