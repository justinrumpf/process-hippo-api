# Move a ProcessHippo order with a barcode scanner

A single static HTML page that lets a shop-floor USB/Bluetooth barcode scanner advance an order to the next [ProcessHippo](https://processhippo.com) station just by scanning a ticket — no app, no POS integration, just a browser tab on a shop-floor terminal next to each station.

## How it works

Most barcode/QR scanners act as a keyboard: they "type" the scanned text into whatever input is focused, then send Enter. This page keeps a text input focused at all times, and on Enter it calls `POST /api/v1/orders/:id/move` with the scanned value as the order ID and a station name you configure per terminal (e.g. the "Inspecting" terminal always moves orders to "Inspecting").

> **Important — what the barcode needs to encode.** ProcessHippo's `qrToken` (e.g. `ORD-7F2KQ9`) is meant for customer-facing tracking, not as an API lookup key — there's no "find order by `qrToken`" endpoint. This example assumes **the barcode printed on your job ticket encodes the order's `id`** (the UUID returned by `POST /api/v1/orders`). When you print tickets, encode `id` as the barcode/QR value, and keep `qrToken`/`trackingUrl` as a separate, human-facing QR code on the same ticket if you want both.

## Setup

1. Open [`scanner.html`](scanner.html) directly in a browser on the shop-floor terminal (or serve it from any static file host).
2. Fill in your API key and the station name this terminal should move orders *to*. (For a kiosk, hardcode these in the file instead of typing them in each time — see the comments.)
3. Scan a ticket. The page calls the Move Order endpoint and shows a success/error message, then clears the input for the next scan.

## Security note

This page calls the ProcessHippo API directly from the browser with your API key embedded in the page — fine for a trusted terminal on your internal network, but don't expose it publicly. For a public-facing kiosk, proxy the request through your own backend instead so the API key never reaches the browser.

## Related examples

- [`create-order-node`](../create-order-node) — the create-order response includes the `id` you'd encode in the ticket's barcode
- [`shopify-order-to-production-board`](../shopify-order-to-production-board) — orders this scanner could advance
