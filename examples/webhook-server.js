// Example Express server that receives and verifies ProcessHippo webhooks.
//
// Usage:
//   npm install
//   WEBHOOK_SECRET=whsec_xxx node webhook-server.js
//
// Then point a tunnel (e.g. `ngrok http 3000`) at this server and register
// the public URL + path under Settings -> Integrations in ProcessHippo.

const express = require("express");
const { isValidSignature } = require("./verify-webhook-signature");

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

if (!WEBHOOK_SECRET) {
  throw new Error("Set WEBHOOK_SECRET before running this server.");
}

const app = express();

// Keep the raw body around for signature verification — don't use
// express.json() alone, since that discards the exact bytes that were signed.
app.use(
  express.raw({
    type: "application/json",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.post("/webhooks/processhippo", (req, res) => {
  const signature = req.headers["x-processhippo-signature"];

  if (!isValidSignature(req.rawBody, signature, WEBHOOK_SECRET)) {
    return res.status(401).send("Invalid signature");
  }

  const payload = JSON.parse(req.rawBody.toString("utf8"));

  // Acknowledge quickly (8 second timeout, no automatic retries) — do any
  // slow follow-up work (emails, DB writes with side effects) after this.
  res.status(200).send("ok");

  switch (payload.event) {
    case "order.created":
      console.log(`Order ${payload.data.orderId} created via ${payload.data.source}`);
      break;
    case "order.moved":
      console.log(`Order ${payload.data.orderId} moved to station ${payload.data.stationId}`);
      break;
    case "order.held":
      console.log(`Order ${payload.data.orderId} placed on hold`);
      break;
    case "order.released":
      console.log(`Order ${payload.data.orderId} released from hold`);
      break;
    default:
      console.log(`Unhandled event: ${payload.event}`);
  }
});

app.listen(PORT, () => {
  console.log(`Webhook server listening on http://localhost:${PORT}/webhooks/processhippo`);
});
