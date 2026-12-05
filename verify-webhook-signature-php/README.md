# Verify ProcessHippo webhook signatures in PHP

How to verify the `X-ProcessHippo-Signature` header on [ProcessHippo](https://processhippo.com) [webhooks](https://processhippo.com/developers) in PHP (HMAC-SHA256), plus a small receiver script.

## Why verify signatures

Anyone can POST to a public URL. The signature proves the request actually came from ProcessHippo and the body wasn't tampered with — check it before trusting a webhook payload.

## Run it

Requires PHP 8+.

```bash
WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx php -S localhost:8000 webhook-receiver.php
```

Then point a tunnel (e.g. `ngrok http 8000`) at your server and register the public URL plus the signing secret under **Settings → Integrations** in ProcessHippo.

## Files

- [`verify-signature.php`](verify-signature.php) — the reusable HMAC verification function
- [`webhook-receiver.php`](webhook-receiver.php) — a receiver script using it

## Related examples

- [`create-order-php`](../create-order-php) — create the order that triggers these events
- [`verify-webhook-signature-node`](../verify-webhook-signature-node), [`verify-webhook-signature-python`](../verify-webhook-signature-python), [`verify-webhook-signature-csharp`](../verify-webhook-signature-csharp) — same thing in other languages
