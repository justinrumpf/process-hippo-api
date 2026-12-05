// ProcessHippo API docs: https://processhippo.com/developers
//
// Create an order with a custom field and a linked attachment.
//
// Usage:
//   npm install
//   PROCESSHIPPO_API_KEY=phk_xxx node create-order.js

const BASE_URL = process.env.PROCESSHIPPO_BASE_URL || "https://processhippo.com/api/v1";
const API_KEY = process.env.PROCESSHIPPO_API_KEY;

if (!API_KEY) {
  throw new Error("Set PROCESSHIPPO_API_KEY before running this script.");
}

async function createOrder() {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerName: "Grace Kim",
      description: "Oil change + tire rotation",
      urgent: true,
      customFields: {
        // Replace with a real field ID from GET /api/v1/order-fields
        vehicle_vin_ab12c: "1HGCM82633A004352",
      },
      attachments: [
        {
          kind: "link",
          url: "https://files.example.com/inspection-checklist.pdf",
          label: "Inspection Checklist",
        },
      ],
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(`ProcessHippo API error (${res.status}): ${data.error}`);
  }

  return data;
}

createOrder()
  .then((order) => console.log("Created order:", order))
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
