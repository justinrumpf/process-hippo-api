# Verify ProcessHippo webhook signatures in Python

How to verify the `X-ProcessHippo-Signature` header on [ProcessHippo](https://processhippo.com) [webhooks](https://processhippo.com/developers) in Python (HMAC-SHA256), plus a small Flask server that receives `order.created`, `order.moved`, `order.held`, and `order.released` events.

## Why verify signatures

Anyone can POST to a public URL. The signature proves the request actually came from ProcessHippo and the body wasn't tampered with — check it before trusting a webhook payload.

## Run it

```bash
pip install -r requirements.txt
WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx python webhook_server.py
```

Then point a tunnel (e.g. `ngrok http 5000`) at `http://localhost:5000/webhooks/processhippo` and register that public URL plus the signing secret under **Settings → Integrations** in ProcessHippo.

## Files

- [`verify_signature.py`](verify_signature.py) — the reusable HMAC verification function
- [`webhook_server.py`](webhook_server.py) — a full Flask receiver using it

## Related examples

- [`create-order-python`](../create-order-python) — create the order that triggers these events
- [`verify-webhook-signature-node`](../verify-webhook-signature-node), [`verify-webhook-signature-csharp`](../verify-webhook-signature-csharp), [`verify-webhook-signature-php`](../verify-webhook-signature-php) — same thing in other languages
