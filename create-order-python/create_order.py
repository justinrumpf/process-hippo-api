"""ProcessHippo API docs: https://processhippo.com/developers

Create an order with a custom field and a linked attachment.

Usage:
    pip install -r requirements.txt
    PROCESSHIPPO_API_KEY=phk_xxx python create_order.py
"""

import os
import sys

import requests

BASE_URL = os.environ.get("PROCESSHIPPO_BASE_URL", "https://processhippo.com/api/v1")
API_KEY = os.environ.get("PROCESSHIPPO_API_KEY")

if not API_KEY:
    sys.exit("Set PROCESSHIPPO_API_KEY before running this script.")


def create_order():
    response = requests.post(
        f"{BASE_URL}/orders",
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "customerName": "Grace Kim",
            "description": "Oil change + tire rotation",
            "urgent": True,
            "customFields": {
                # Replace with a real field ID from GET /api/v1/order-fields
                "vehicle_vin_ab12c": "1HGCM82633A004352",
            },
            "attachments": [
                {
                    "kind": "link",
                    "url": "https://files.example.com/inspection-checklist.pdf",
                    "label": "Inspection Checklist",
                }
            ],
        },
        timeout=10,
    )

    if not response.ok:
        raise RuntimeError(f"ProcessHippo API error ({response.status_code}): {response.json().get('error')}")

    return response.json()


if __name__ == "__main__":
    order = create_order()
    print("Created order:", order)
