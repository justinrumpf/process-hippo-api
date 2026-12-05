"""ProcessHippo API docs: https://processhippo.com/developers

Example Flask server that receives and verifies ProcessHippo webhooks.

Usage:
    pip install -r requirements.txt
    WEBHOOK_SECRET=whsec_xxx python webhook_server.py
"""

import json
import os
import sys

from flask import Flask, request

from verify_signature import is_valid_signature

WEBHOOK_SECRET = os.environ.get("WEBHOOK_SECRET")
if not WEBHOOK_SECRET:
    sys.exit("Set WEBHOOK_SECRET before running this server.")

app = Flask(__name__)


@app.post("/webhooks/processhippo")
def handle_webhook():
    signature = request.headers.get("X-ProcessHippo-Signature")
    raw_body = request.get_data()  # raw bytes, exactly as signed

    if not is_valid_signature(raw_body, signature, WEBHOOK_SECRET):
        return "Invalid signature", 401

    payload = json.loads(raw_body)
    event = payload.get("event")
    data = payload.get("data", {})

    # Acknowledge quickly (8 second timeout, no automatic retries) - do any
    # slow follow-up work (emails, DB writes with side effects) after responding.
    if event == "order.created":
        print(f"Order {data.get('orderId')} created via {data.get('source')}")
    elif event == "order.moved":
        print(f"Order {data.get('orderId')} moved to station {data.get('stationId')}")
    elif event == "order.held":
        print(f"Order {data.get('orderId')} placed on hold")
    elif event == "order.released":
        print(f"Order {data.get('orderId')} released from hold")
    else:
        print(f"Unhandled event: {event}")

    return "ok", 200


if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5000)))
