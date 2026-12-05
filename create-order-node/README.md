# Create a ProcessHippo order in Node.js

A minimal, runnable Node.js example that creates an order in [ProcessHippo](https://processhippo.com) — the [order and production tracking software](https://processhippo.com) shops use to move jobs through stations on a [shop-floor TV board](https://processhippo.com/features/production-status-display).

Full endpoint reference (fields, limits, error codes) lives at [processhippo.com/developers](https://processhippo.com/developers) — this folder is just the runnable code.

## Run it

```bash
npm install
PROCESSHIPPO_API_KEY=phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx node create-order.js
```

Get an API key from **Settings → Integrations** in your ProcessHippo account (available on every plan, including Free).

## What it does

Sends `POST /api/v1/orders` with a customer name, a custom field (vehicle VIN), and a linked attachment, then prints the created order — including the `trackingUrl` you can hand to the customer and the `qrToken` for a job ticket.

## Related examples

- [`verify-webhook-signature-node`](../verify-webhook-signature-node) — react when this order moves stations
- [`create-order-python`](../create-order-python), [`create-order-csharp`](../create-order-csharp), [`create-order-php`](../create-order-php) — same thing in other languages
