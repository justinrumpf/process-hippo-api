# Create a ProcessHippo order in Python

A minimal, runnable Python example that creates an order in [ProcessHippo](https://processhippo.com) — [order and production tracking software](https://processhippo.com) for shops that need jobs visible on a [production status TV board](https://processhippo.com/features/production-status-display).

Full endpoint reference (fields, limits, error codes) lives at [processhippo.com/developers](https://processhippo.com/developers) — this folder is just the runnable code.

## Run it

```bash
pip install -r requirements.txt
PROCESSHIPPO_API_KEY=phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx python create_order.py
```

Get an API key from **Settings → Integrations** in your ProcessHippo account (available on every plan, including Free).

## What it does

Sends `POST /api/v1/orders` with a customer name, a custom field (vehicle VIN), and a linked attachment, then prints the created order — including the `trackingUrl` you can hand to the customer and the `qrToken` for a job ticket.

## Related examples

- [`verify-webhook-signature-python`](../verify-webhook-signature-python) — react when this order moves stations
- [`create-order-node`](../create-order-node), [`create-order-csharp`](../create-order-csharp), [`create-order-php`](../create-order-php) — same thing in other languages
