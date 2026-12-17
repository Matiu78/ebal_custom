# -*- coding: utf-8 -*-
{
    "name": "Madbike — Boletos del sorteo",
    "version": "19.0.1.0.0",
    "summary": "Números del sorteo Terra Playas (1-10000): reserva al pagar, "
               "venta al confirmar el pedido y números en la factura.",
    "author": "EBAL SOFTWARE",
    "website": "https://www.ebalsoft.com",
    "category": "Website/eCommerce",
    "license": "LGPL-3",
    "depends": ["website_sale", "ebal_l10n_ec_edi"],
    "data": [
        "security/ir.model.access.csv",
        "data/cron.xml",
        "views/raffle_views.xml",
        "views/report_invoice.xml",
    ],
    "installable": True,
    "application": False,
}
