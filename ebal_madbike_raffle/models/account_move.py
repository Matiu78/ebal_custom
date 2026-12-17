from odoo import models


class AccountMove(models.Model):
    _inherit = "account.move"

    def _raffle_numbers_text(self):
        orders = self.invoice_line_ids.sale_line_ids.order_id
        return ", ".join(str(n) for n in sorted(orders.raffle_ticket_ids.mapped("number")))
