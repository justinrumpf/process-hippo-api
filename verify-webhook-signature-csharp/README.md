# Verify ProcessHippo webhook signatures in C# / .NET

How to verify the `X-ProcessHippo-Signature` header on [ProcessHippo](https://processhippo.com) [webhooks](https://processhippo.com/developers) in C# (HMAC-SHA256), plus a minimal ASP.NET Core API that receives `order.created`, `order.moved`, `order.held`, and `order.released` events.

## Why verify signatures

Anyone can POST to a public URL. The signature proves the request actually came from ProcessHippo and the body wasn't tampered with — check it before trusting a webhook payload.

## Run it

Requires the [.NET SDK](https://dotnet.microsoft.com/download) (6.0 or later).

```bash
WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx dotnet run
```

Then point a tunnel (e.g. `ngrok http 5000`) at `http://localhost:5000/webhooks/processhippo` and register that public URL plus the signing secret under **Settings → Integrations** in ProcessHippo.

## Files

- [`SignatureVerifier.cs`](SignatureVerifier.cs) — the reusable HMAC verification method
- [`Program.cs`](Program.cs) — a minimal ASP.NET Core API using it

## Related examples

- [`create-order-csharp`](../create-order-csharp) — create the order that triggers these events
- [`verify-webhook-signature-node`](../verify-webhook-signature-node), [`verify-webhook-signature-python`](../verify-webhook-signature-python), [`verify-webhook-signature-php`](../verify-webhook-signature-php) — same thing in other languages
