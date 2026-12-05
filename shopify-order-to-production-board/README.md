# Send new Shopify orders to the ProcessHippo production board

A Node/Express webhook receiver that listens for Shopify's `orders/create` webhook and creates a matching order on your [ProcessHippo](https://processhippo.com) [production board](https://processhippo.com/features/production-status-display) — useful for print shops, custom merch, and made-to-order sellers who take orders on Shopify but track production on ProcessHippo.

## How it works

1. Shopify fires `orders/create` (HMAC-signed) to this server.
2. The server verifies the Shopify HMAC signature.
3. It creates a ProcessHippo order via `POST /api/v1/orders`, setting `externalOrderId` to the Shopify order ID/name so the two systems stay linked, and mapping the Shopify order's line items into the `description`.

## Setup

1. In your Shopify admin, go to **Settings → Notifications → Webhooks** (or use the Admin API) and create an `Order creation` webhook pointed at `https://<your-server>/webhooks/shopify`.
2. Copy the webhook's signing secret into `SHOPIFY_WEBHOOK_SECRET`.
3. `npm install`
4. Set environment variables (see [`.env.example`](.env.example)):
   - `PROCESSHIPPO_API_KEY`
   - `SHOPIFY_WEBHOOK_SECRET`
5. Run: `node webhook-server.js`

## Related examples

- [`zapier-new-order-to-processhippo`](../zapier-new-order-to-processhippo) — a no-code alternative for this same flow
- [`move-order-from-barcode-scanner`](../move-order-from-barcode-scanner) — advance these orders on the shop floor once they're in ProcessHippo
