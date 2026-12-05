# ProcessHippo API Tutorial

A hands-on guide and runnable code samples for integrating with the [ProcessHippo](https://processhippo.com) API — create orders, move them through stations, attach files, and react to webhook events in real time.

> Reference: [processhippo.com/developers](https://processhippo.com/developers)

## Table of contents

- [1. Prerequisites](#1-prerequisites)
- [2. Authentication](#2-authentication)
- [3. Quickstart: create your first order](#3-quickstart-create-your-first-order)
- [4. API reference](#4-api-reference)
  - [Create Order](#create-order)
  - [Get Order Fields](#get-order-fields)
  - [Get Order](#get-order)
  - [Move Order](#move-order)
  - [Add Attachment](#add-attachment)
- [5. Custom fields](#5-custom-fields)
- [6. Attachments](#6-attachments)
- [7. Webhooks](#7-webhooks)
  - [Verifying signatures](#verifying-webhook-signatures)
  - [Running the example webhook server](#running-the-example-webhook-server)
- [8. Error handling](#8-error-handling)
- [9. Example scripts in this repo](#9-example-scripts-in-this-repo)
- [10. No-code alternative](#10-no-code-alternative)

## 1. Prerequisites

- A ProcessHippo account (the API is available on every plan, including Free)
- `curl`, Node.js (18+), or Python (3.8+) depending on which examples you want to run
- Your shop's subdomain, e.g. `https://your-shop.processhippo.com`

## 2. Authentication

All API requests use a bearer token in the `Authorization` header.

1. In ProcessHippo, go to **Settings → Integrations**
2. Create a new API key
3. **Copy it immediately** — it is only shown once

```
Authorization: Bearer phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Base URL:**

```
https://processhippo.com/api/v1
```

Store your key as an environment variable rather than hardcoding it:

```bash
export PROCESSHIPPO_API_KEY="phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

## 3. Quickstart: create your first order

```bash
curl -X POST https://processhippo.com/api/v1/orders \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Grace Kim",
    "description": "Oil change + tire rotation",
    "urgent": false
  }'
```

Successful response (`201 Created`):

```json
{
  "id": "6f1e2c3a-...",
  "orderNumber": 104,
  "qrToken": "ORD-7F2KQ9",
  "trackingUrl": "https://your-shop.processhippo.com/track/9f3a7b1c..."
}
```

Give the `trackingUrl` to your customer, or print the `qrToken` on a job ticket.

## 4. API reference

### Create Order

`POST /api/v1/orders`

Creates a new order, by default in the intake station. Counts against your plan's monthly order limit.

| Field | Type | Notes |
|---|---|---|
| `customerName` | string | optional |
| `description` | string | optional |
| `externalPo`, `externalCustomerId`, `externalOrderId` | string | match against your configured external-id fields |
| `customFields` | object | keyed by field ID — see [Custom fields](#5-custom-fields) |
| `promisedAt` | string (ISO 8601) | optional due date |
| `urgent` | boolean | defaults to `false`; shows a 🔥 icon |
| `stationId` / `stationName` | string | optional starting station (defaults to intake) |
| `attachments` | array | see [Attachments](#6-attachments) |

### Get Order Fields

`GET /api/v1/order-fields`

Returns your shop's configured custom fields (Text, Weblink, Image, Attachment) and their IDs — use this to discover the keys you'll pass into `customFields` / `attachments`.

```json
[
  { "id": "vehicle_vin_ab12c", "label": "Vehicle VIN", "fieldType": "text", "builtin": null }
]
```

### Get Order

`GET /api/v1/orders/:id`

```json
{
  "id": "6f1e2c3a-...",
  "order_number": 104,
  "customer_name": "Grace Kim",
  "status": "active",
  "station_name": "Inspecting",
  "attachments": []
}
```

### Move Order

`POST /api/v1/orders/:id/move`

Advances an order to a different station. Fires an `order.moved` webhook.

```json
{ "stationName": "Ready" }
```

Use `stationId` instead of `stationName` for an exact, case-sensitive match.

Response: `{ "ok": true }`

### Add Attachment

`POST /api/v1/orders/:id/attachments`

Adds a file or link to an existing order. See [Attachments](#6-attachments) for the request shape.

## 5. Custom fields

First call `GET /api/v1/order-fields` to look up field IDs, then pass values keyed by ID in `customFields` when creating (or updating) an order:

```json
{
  "customFields": {
    "vehicle_vin_ab12c": "1HGCM82633A004352",
    "design_proof_x9f1k": "https://files.example.com/proof-v2.pdf"
  }
}
```

Attachment-type fields are the exception — those go in the `attachments` array instead, not `customFields`.

## 6. Attachments

Two kinds of attachment, in both `orders` creation and `POST /orders/:id/attachments`:

| Kind | Use for |
|---|---|
| `link` | A file already hosted elsewhere — include `url` and `label` |
| `file` | A direct, base64-encoded upload — up to 3MB |

Supported file types for `file`: `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf`.

```json
{
  "attachments": [
    {
      "kind": "file",
      "contentType": "application/pdf",
      "filename": "waiver.pdf",
      "label": "Signed Waiver",
      "dataBase64": "JVBERi0xLjQKJ..."
    }
  ]
}
```

## 7. Webhooks

Configure endpoints under **Settings → Integrations**. ProcessHippo will POST a JSON payload to your URL whenever a subscribed event happens.

**Events:**

- `order.created` — a new order was created
- `order.moved` — an order's station changed
- `order.held` — an order was placed on hold
- `order.released` — a hold was released

**Payload shape:**

```json
{
  "event": "order.moved",
  "tenantId": "a1b2c3d4-...",
  "data": {
    "orderId": "6f1e2c3a-...",
    "stationId": "b2c3d4e5-...",
    "source": "api"
  },
  "timestamp": "2026-11-23T15:10:00.000Z"
}
```

`data.source` tells you what triggered the event: `"app"`, `"scan"`, `"import"`, or `"api"`.

> **No automatic retries.** Your endpoint has 8 seconds to respond before the delivery times out. Keep your handler fast — do slow work (sending emails, updating a database with side effects) after you've acknowledged the webhook, not before.

### Verifying webhook signatures

Every webhook request includes an `X-ProcessHippo-Signature` header: an HMAC-SHA256 hex digest of the raw request body, signed with the secret shown when you created the webhook (`whsec_...`). Always verify it before trusting the payload.

See [`examples/verify-webhook-signature.js`](examples/verify-webhook-signature.js) for the reusable function, and [`examples/webhook-server.js`](examples/webhook-server.js) for a full Express server.

Quick command-line check:

```bash
echo -n "$(cat payload.json)" | openssl dgst -sha256 -hmac "whsec_xxxxxxxx"
```

### Running the example webhook server

```bash
cd examples
npm install
WEBHOOK_SECRET=whsec_xxxxxxxx node webhook-server.js
```

Then point a tool like [ngrok](https://ngrok.com) at `http://localhost:3000/webhooks/processhippo` and paste the public URL into **Settings → Integrations**.

## 8. Error handling

| Status | Meaning |
|---|---|
| `400` | Missing or invalid field in the request body |
| `401` | Missing, invalid, or revoked API key |
| `402` | Monthly order limit reached — upgrade to create more |
| `404` | Order or station not found |
| `409` | Order with that QR-source value already exists |

Error responses are JSON:

```json
{ "error": "You've reached the Starter plan's limit of 200 new orders this month." }
```

Always check the HTTP status code and surface the `error` message to whoever is debugging the integration.

## 9. Example scripts in this repo

| File | What it does |
|---|---|
| [`examples/curl-create-order.sh`](examples/curl-create-order.sh) | Minimal `curl` request to create an order |
| [`examples/create-order.js`](examples/create-order.js) | Node.js: create an order with custom fields and an attachment |
| [`examples/create-order.py`](examples/create-order.py) | Python: same, using `requests` |
| [`examples/verify-webhook-signature.js`](examples/verify-webhook-signature.js) | Reusable HMAC signature verification |
| [`examples/webhook-server.js`](examples/webhook-server.js) | Express server that receives and verifies webhooks |

All scripts read configuration from environment variables — copy [`.env.example`](.env.example) to `.env` and fill in your values.

## 10. No-code alternative

If you don't want to write code, ProcessHippo also integrates with **Zapier** and **Make** for common automations (e.g. "new order in [other system] → create order in ProcessHippo").

## License

MIT — see [LICENSE](LICENSE). This is an independent, community tutorial and is not official ProcessHippo documentation.
