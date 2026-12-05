# Create a ProcessHippo order in PHP

A minimal, runnable PHP example that creates an order in [ProcessHippo](https://processhippo.com) — [order and production tracking software](https://processhippo.com) for shops running a PHP back office or website.

Full endpoint reference (fields, limits, error codes) lives at [processhippo.com/developers](https://processhippo.com/developers) — this folder is just the runnable code.

## Run it

Requires PHP 8+ with the `curl` extension (enabled by default in most installs).

```bash
PROCESSHIPPO_API_KEY=phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx php create-order.php
```

Get an API key from **Settings → Integrations** in your ProcessHippo account (available on every plan, including Free).

## What it does

Sends `POST /api/v1/orders` with a customer name, a custom field (vehicle VIN), and a linked attachment, then prints the created order — including the `trackingUrl` you can hand to the customer and the `qrToken` for a job ticket.

## Related examples

- [`verify-webhook-signature-php`](../verify-webhook-signature-php) — react when this order moves stations
- [`create-order-node`](../create-order-node), [`create-order-python`](../create-order-python), [`create-order-csharp`](../create-order-csharp) — same thing in other languages
