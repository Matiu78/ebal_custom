import json

from odoo import http
from odoo.http import request

from ..models.raffle_ticket import MAX_NUMBER, MIN_TICKETS, tickets_for


class RaffleController(http.Controller):

    @http.route("/terraplayas/boletos/ocupados", type="http", auth="public", website=True,
                methods=["GET"], sitemap=False)
    def taken(self):
        numbers = sorted(request.env["madbike.raffle.ticket"].sudo()._taken())
        return request.make_response(
            json.dumps({"taken": numbers}),
            headers=[("Content-Type", "application/json"), ("Cache-Control", "no-store")],
        )

    @http.route("/terraplayas/boletos/reservar", type="jsonrpc", auth="public", website=True,
                methods=["POST"], sitemap=False)
    def reserve(self, numbers, quantity):
        """Pone `quantity` boletos pagados en el carrito y reserva `numbers` (incluye los de regalo)."""
        quantity = int(quantity)
        numbers = [int(n) for n in numbers]
        if (quantity < MIN_TICKETS or len(set(numbers)) != len(numbers)
                or len(numbers) != tickets_for(quantity)
                or any(not 1 <= n <= MAX_NUMBER for n in numbers)):
            return {"error": f"Elige {tickets_for(max(quantity, MIN_TICKETS))} números distintos del 1 al {MAX_NUMBER}."}
        product = request.env["product.product"].sudo().search(
            [("raffle_is_ticket", "=", True), ("sale_ok", "=", True)], limit=1)
        if not product:
            return {"error": "La venta de boletos no está disponible."}
        order = request.cart or request.website._create_cart()
        taken = order._raffle_reserve(numbers)
        if taken:
            return {"taken": taken}
        line = order.order_line.filtered(lambda l: l.product_id == product)[:1]
        if line:
            order._cart_update_line_quantity(line.id, quantity)
        else:
            order._cart_add(product.id, quantity)
        return {"ok": True}
