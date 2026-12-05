// ProcessHippo API docs: https://processhippo.com/developers
//
// Reusable HMAC-SHA256 verification for ProcessHippo webhooks.
//
// ProcessHippo signs the raw request body and sends the hex digest in the
// `X-ProcessHippo-Signature` header. Always verify against the RAW body
// (before JSON parsing) — re-serializing a parsed object can change byte
// ordering/whitespace and break the comparison.

const crypto = require("crypto");

function isValidSignature(rawBody, signatureHeader, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader || "", "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

module.exports = { isValidSignature };
