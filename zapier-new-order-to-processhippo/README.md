# Create a ProcessHippo order from Zapier (no code)

A step-by-step [Zap](https://zapier.com) that creates an order in [ProcessHippo](https://processhippo.com) whenever something happens in another app — a new row in a spreadsheet, a new Shopify/Square/Jotform/Typeform submission, a new email, etc. No code required.

ProcessHippo doesn't (yet) have a native Zapier app, so this uses Zapier's built-in **Webhooks by Zapier** action to call the [Create Order API](https://processhippo.com/developers) directly.

## Setup

1. **Trigger** — pick whatever starts the Zap (e.g. "New Row in Google Sheets", "New Order in Shopify", "New Submission in Jotform").
2. **Action** — add **Webhooks by Zapier** → **POST**.
   - URL: `https://processhippo.com/api/v1/orders`
   - Payload Type: `json`
   - Headers:
     - `Authorization`: `Bearer phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` (your API key from Settings → Integrations)
     - `Content-Type`: `application/json`
   - Data: map your trigger's fields into the ProcessHippo fields below (see [`sample-zap-payload.json`](sample-zap-payload.json))

| ProcessHippo field | Map from your trigger |
|---|---|
| `customerName` | Customer name field |
| `description` | Order/job description |
| `externalOrderId` | The trigger app's own order/record ID — keeps the two systems in sync |
| `customFields.<field_id>` | Any custom field — look up the ID first with `GET /api/v1/order-fields` |
| `urgent` | `true`/`false`, e.g. from a "Rush" checkbox |

3. Test the step in Zapier — it will show you the created order's `id`, `orderNumber`, and `trackingUrl`.
4. Turn the Zap on.

## Going the other direction

To react to ProcessHippo events in Zapier (e.g. post to Slack when an order is ready), use a **Catch Hook** trigger in Zapier to get a webhook URL, then register that URL under **Settings → Integrations** in ProcessHippo, subscribed to the events you want (`order.created`, `order.moved`, `order.held`, `order.released`).

> Zapier's Catch Hook trigger doesn't verify signatures for you. If the automation is sensitive, verify `X-ProcessHippo-Signature` in a **Code by Zapier** step first — see [`verify-webhook-signature-node`](../verify-webhook-signature-node) for the logic (Code by Zapier supports Node.js).

## Related examples

- [`shopify-order-to-production-board`](../shopify-order-to-production-board) — the same idea with a direct Shopify webhook instead of Zapier
- [`google-sheets-import-orders`](../google-sheets-import-orders) — a Google Apps Script alternative if you don't want to pay for Zapier
