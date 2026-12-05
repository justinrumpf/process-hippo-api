#!/usr/bin/env bash
# Minimal example: create an order via curl.
#
# Usage:
#   export PROCESSHIPPO_API_KEY=phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
#   ./curl-create-order.sh
set -euo pipefail

: "${PROCESSHIPPO_API_KEY:?Set PROCESSHIPPO_API_KEY first}"
BASE_URL="${PROCESSHIPPO_BASE_URL:-https://processhippo.com/api/v1}"

curl -sS -X POST "$BASE_URL/orders" \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Grace Kim",
    "description": "Oil change + tire rotation",
    "urgent": false
  }' | jq .
