from odoo import fields, models


class ProductTemplate(models.Model):
    _inherit = "product.template"

    raffle_is_ticket = fields.Boolean(
        "Es boleto del sorteo",
        help="Cada unidad es un número. Mínimo 3 por compra y 2 de regalo por cada 10.",
    )
    raffle_tickets = fields.Integer(
        "Boletos del sorteo por unidad",
        help="Números que se asignan al azar por cada unidad vendida (camiseta, inscripción…).",
    )
