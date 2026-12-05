// ProcessHippo API docs: https://processhippo.com/developers
//
// Texts the customer via Twilio when their order reaches the "Ready" station.
//
// Usage:
//   npm install
//   node webhook-server.js
// (see .env.example for required environment variables)

const crypto = require("crypto");
const express = require("express");
const twilio = require("twilio");

const {
  PORT = 3000,
  PROCESSHIPPO_API_KEY,
  PROCESSHIPPO_BASE_URL = "https://processhippo.com/api/v1",
  WEBHOOK_SECRET,
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER,
  CUSTOMER_PHONE_FIELD_ID,
  READY_STATION_NAME = "Ready",
} = process.env;

for (const [name, value] of Object.entries({
  PROCESSHIPPO_API_KEY,
  WEBHOOK_SECRET,
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER,
  CUSTOMER_PHONE_FIELD_ID,
})) {
  if (!value) throw new Error(`Set ${name} before running this server.`);
}

const twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

function isValidSignature(rawBody, signatureHeader, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader || "", "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function getOrder(orderId) {
  const res = await fetch(`${PROCESSHIPPO_BASE_URL}/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${PROCESSHIPPO_API_KEY}` },
  });
  if (!res.ok) throw new Error(`Failed to fetch order ${orderId}: ${res.status}`);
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

app.post("/webhooks/processhippo", async (req, res) => {
  const signature = req.headers["x-processhippo-signature"];
  if (!isValidSignature(req.rawBody, signature, WEBHOOK_SECRET)) {
    return res.status(401).send("Invalid signature");
  }

  const payload = JSON.parse(req.rawBody.toString("utf8"));
  res.status(200).send("ok");

  if (payload.event !== "order.moved") return;

  try {
    const order = await getOrder(payload.data.orderId);

    if (order.station_name !== READY_STATION_NAME) return;

    // NOTE: confirm the exact key custom field values come back under in
    // your GET /api/v1/orders/:id response (e.g. `custom_fields` or
    // `customFields`) and adjust this lookup to match.
    const phone = order.custom_fields?.[CUSTOMER_PHONE_FIELD_ID];
    if (!phone) {
      console.warn(`Order ${order.id} has no phone number in field ${CUSTOMER_PHONE_FIELD_ID}`);
      return;
    }

    await twilioClient.messages.create({
      from: TWILIO_FROM_NUMBER,
      to: phone,
      body: `Hi ${order.customer_name || "there"}, your order #${order.order_number} is ready for pickup!`,
    });

    console.log(`Texted ${phone} about order ${order.id}`);
  } catch (err) {
    console.error("Failed to send pickup SMS:", err.message);
  }
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}/webhooks/processhippo`);
});
