<?php
// ProcessHippo API docs: https://processhippo.com/developers
//
// Reusable HMAC-SHA256 verification for ProcessHippo webhooks.
//
// ProcessHippo signs the raw request body and sends the hex digest in the
// X-ProcessHippo-Signature header. Always verify against the RAW body
// (before json_decode) - re-encoding a decoded array can change byte
// ordering/whitespace and break the comparison.

function isValidSignature(string $rawBody, ?string $signatureHeader, string $secret): bool
{
    $expected = hash_hmac('sha256', $rawBody, $secret);
    return hash_equals($expected, $signatureHeader ?? '');
}
