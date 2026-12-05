# Verify ProcessHippo webhook signatures in Node.js

How to verify the `X-ProcessHippo-Signature` header on [ProcessHippo](https://processhippo.com) [webhooks](https://processhippo.com/developers) in Node.js (HMAC-SHA256), plus a small Express server that receives `order.created`, `order.moved`, `order.held`, and `order.released` events.

## Why verify signatures

Anyone can POST to a public URL. The signature proves the request actually came from ProcessHippo and the body wasn't tampered with — check it before trusting a webhook payload.

## Run it

```bash
npm install
WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx node webhook-server.js
```

Then point a tunnel (e.g. `ngrok http 3000`) at `http://localhost:3000/webhooks/processhippo` and register that public URL plus the signing secret under **Settings → Integrations** in ProcessHippo.

## Files

- [`verify-signature.js`](verify-signature.js) — the reusable HMAC verification function
- [`webhook-server.js`](webhook-server.js) — a full Express receiver using it

## Related examples

- [`create-order-node`](../create-order-node) — create the order that triggers these events
- [`verify-webhook-signature-python`](../verify-webhook-signature-python), [`verify-webhook-signature-csharp`](../verify-webhook-signature-csharp), [`verify-webhook-signature-php`](../verify-webhook-signature-php) — same thing in other languages
