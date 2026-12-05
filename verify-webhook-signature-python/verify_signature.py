"""ProcessHippo API docs: https://processhippo.com/developers

Reusable HMAC-SHA256 verification for ProcessHippo webhooks.

ProcessHippo signs the raw request body and sends the hex digest in the
`X-ProcessHippo-Signature` header. Always verify against the RAW body
(before JSON parsing) - re-serializing a parsed object can change byte
ordering/whitespace and break the comparison.
"""

import hashlib
import hmac


def is_valid_signature(raw_body: bytes, signature_header: str, secret: str) -> bool:
    expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header or "")
