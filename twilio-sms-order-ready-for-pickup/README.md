# Text customers when their order is ready (Twilio + ProcessHippo)

Sends an SMS via [Twilio](https://www.twilio.com) automatically when an order moves into your "Ready" station in [ProcessHippo](https://processhippo.com) — useful for repair shops, print shops, and anywhere customers wait for pickup. Reacts to the `order.moved` [webhook](https://processhippo.com/developers).

This pairs with ProcessHippo's own [SMS/QR customer tracking](https://processhippo.com) features — use this when you want a *custom* message (e.g. your own wording, or a trigger condition ProcessHippo doesn't send out of the box).

## How it works

1. A customer's order is created in ProcessHippo with their phone number in a custom field (e.g. `customer_phone`).
2. When a staff member drags/scans the order into the **Ready** station, ProcessHippo fires an `order.moved` webhook.
3. This server verifies the webhook signature, checks the target station is "Ready", looks up the order's phone number and tracking URL via `GET /api/v1/orders/:id`, and sends an SMS through Twilio.

## Setup

1. Create a [Twilio](https://www.twilio.com) account and a phone number capable of sending SMS.
2. `npm install`
3. Set environment variables (see [`.env.example`](.env.example)):
   - `PROCESSHIPPO_API_KEY`
   - `WEBHOOK_SECRET` (from Settings → Integrations)
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
   - `CUSTOMER_PHONE_FIELD_ID` — the field ID from `GET /api/v1/order-fields` where you store the customer's phone number
4. Run the server: `node webhook-server.js`
5. Register your public URL (e.g. via `ngrok`) under **Settings → Integrations**, subscribed to `order.moved`.

## Related examples

- [`verify-webhook-signature-node`](../verify-webhook-signature-node) — the signature verification this builds on
- [`create-order-node`](../create-order-node) — create orders with a customer phone custom field
