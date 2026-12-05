<p align="center">
  <img src="assets/logo-full-long.png" alt="ProcessHippo" width="480">
</p>

# ProcessHippo API examples: order & production tracking for shops

Runnable code for the [ProcessHippo](https://processhippo.com) API — the order and production tracking software shops use to move jobs through stations, show live status on a [shop-floor TV board](https://processhippo.com/features/production-status-display), and keep customers updated by QR code and SMS. The API is free on every ProcessHippo plan, including Free.

**This repo is code, not docs.** For the full endpoint reference, field definitions, limits, and error codes, see [processhippo.com/developers](https://processhippo.com/developers). For a machine-readable version of that same reference, see [`openapi.yaml`](openapi.yaml) or import [`processhippo.postman_collection.json`](processhippo.postman_collection.json) into Postman.

## Examples

| Folder | What it shows |
|---|---|
| [`create-order-node`](create-order-node) | Create an order in Node.js |
| [`create-order-python`](create-order-python) | Create an order in Python |
| [`create-order-csharp`](create-order-csharp) | Create an order in C# / .NET |
| [`create-order-php`](create-order-php) | Create an order in PHP |
| [`verify-webhook-signature-node`](verify-webhook-signature-node) | Verify webhook HMAC signatures + a full Express receiver, Node.js |
| [`verify-webhook-signature-python`](verify-webhook-signature-python) | Verify webhook HMAC signatures + a full Flask receiver, Python |
| [`verify-webhook-signature-csharp`](verify-webhook-signature-csharp) | Verify webhook HMAC signatures + a minimal ASP.NET Core API, C# |
| [`verify-webhook-signature-php`](verify-webhook-signature-php) | Verify webhook HMAC signatures + a receiver script, PHP |
| [`twilio-sms-order-ready-for-pickup`](twilio-sms-order-ready-for-pickup) | Text a customer via Twilio when their order hits the "Ready" station |
| [`zapier-new-order-to-processhippo`](zapier-new-order-to-processhippo) | Create orders from any Zapier trigger — no code |
| [`google-sheets-import-orders`](google-sheets-import-orders) | Bulk-import orders from a Google Sheet with Apps Script |
| [`shopify-order-to-production-board`](shopify-order-to-production-board) | Turn a new Shopify order into a ProcessHippo production job |
| [`move-order-from-barcode-scanner`](move-order-from-barcode-scanner) | Advance an order to the next station by scanning a job ticket |

Every example's README links back to the relevant [processhippo.com](https://processhippo.com) page — e.g. [QR code job tracking](https://processhippo.com) or [production status display for your shop TV](https://processhippo.com/features/production-status-display) — so start wherever matches what you're building.

## Quickstart

```bash
curl -X POST https://processhippo.com/api/v1/orders \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "customerName": "Grace Kim", "description": "Oil change + tire rotation" }'
```

Get an API key from **Settings → Integrations** in ProcessHippo. Full field list and response shape: [processhippo.com/developers](https://processhippo.com/developers).

## Webhooks

ProcessHippo can POST `order.created`, `order.moved`, `order.held`, and `order.released` events to a URL you register under **Settings → Integrations**. Each request is signed with HMAC-SHA256 in the `X-ProcessHippo-Signature` header — always verify it before trusting the payload. See the `verify-webhook-signature-*` folders above for a working verifier and receiver in your language, and [processhippo.com/developers](https://processhippo.com/developers) for the full payload schema and the 8-second delivery timeout.

## Machine-readable API files

- [`openapi.yaml`](openapi.yaml) — OpenAPI 3.0 spec for every endpoint, webhook payloads, and error responses
- [`processhippo.postman_collection.json`](processhippo.postman_collection.json) — the same endpoints as a Postman collection

## No-code alternative

Don't want to write code at all? See [`zapier-new-order-to-processhippo`](zapier-new-order-to-processhippo) — ProcessHippo also works with **Make** the same way, via its generic HTTP/webhook module.

## Contributing

Issues and PRs welcome — especially more language examples or integration patterns. Each example should be self-contained in its own folder with a README, and link back to [processhippo.com/developers](https://processhippo.com/developers) rather than re-describing the API.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

MIT — see [LICENSE](LICENSE). This is an independent, community tutorial and is not official ProcessHippo documentation.
