// ProcessHippo API docs: https://processhippo.com/developers
//
// Receives Shopify's "orders/create" webhook and creates a matching
// ProcessHippo order.
//
// Usage:
//   npm install
//   node webhook-server.js
// (see .env.example for required environment variables)

const crypto = require("crypto");
const express = require("express");

const {
  PORT = 3000,
  PROCESSHIPPO_API_KEY,
  PROCESSHIPPO_BASE_URL = "https://processhippo.com/api/v1",
  SHOPIFY_WEBHOOK_SECRET,
} = process.env;

if (!PROCESSHIPPO_API_KEY) throw new Error("Set PROCESSHIPPO_API_KEY before running this server.");
if (!SHOPIFY_WEBHOOK_SECRET) throw new Error("Set SHOPIFY_WEBHOOK_SECRET before running this server.");

function isValidShopifySignature(rawBody, hmacHeader) {
  const expected = crypto.createHmac("sha256", SHOPIFY_WEBHOOK_SECRET).update(rawBody).digest("base64");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(hmacHeader || "", "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function createProcessHippoOrder(shopifyOrder) {
  const lineItemSummary = shopifyOrder.line_items.map((item) => `${item.quantity}x ${item.title}`).join(", ");

  const res = await fetch(`${PROCESSHIPPO_BASE_URL}/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PROCESSHIPPO_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerName: [shopifyOrder.customer?.first_name, shopifyOrder.customer?.last_name].filter(Boolean).join(" "),
      description: lineItemSummary,
      externalOrderId: String(shopifyOrder.id),
    }),
  });

  if (!res.ok) {
    const body = await res.json();
    throw new Error(`ProcessHippo API error (${res.status}): ${body.error}`);
  }

  return res.json();
}

const app = express();
app.use(
  express.raw({
    type: "application/json",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.post("/webhooks/shopify", async (req, res) => {
  const hmacHeader = req.headers["x-shopify-hmac-sha256"];

  if (!isValidShopifySignature(req.rawBody, hmacHeader)) {
    return res.status(401).send("Invalid signature");
  }

  res.status(200).send("ok");

  try {
    const shopifyOrder = JSON.parse(req.rawBody.toString("utf8"));
    const order = await createProcessHippoOrder(shopifyOrder);
    console.log(`Shopify order ${shopifyOrder.name} -> ProcessHippo order #${order.orderNumber}`);
  } catch (err) {
    console.error("Failed to create ProcessHippo order from Shopify webhook:", err.message);
  }
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}/webhooks/shopify`);
});
