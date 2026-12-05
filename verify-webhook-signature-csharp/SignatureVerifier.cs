// ProcessHippo API docs: https://processhippo.com/developers
//
// Reusable HMAC-SHA256 verification for ProcessHippo webhooks.
//
// ProcessHippo signs the raw request body and sends the hex digest in the
// X-ProcessHippo-Signature header. Always verify against the RAW body bytes
// (before JSON deserialization) - re-serializing a parsed object can change
// byte ordering/whitespace and break the comparison.

using System.Security.Cryptography;
using System.Text;

namespace ProcessHippo.Examples;

public static class SignatureVerifier
{
    public static bool IsValidSignature(byte[] rawBody, string? signatureHeader, string secret)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var expected = Convert.ToHexString(hmac.ComputeHash(rawBody)).ToLowerInvariant();

        var expectedBytes = Encoding.UTF8.GetBytes(expected);
        var actualBytes = Encoding.UTF8.GetBytes(signatureHeader ?? string.Empty);

        return CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
    }
}
