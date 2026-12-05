// ProcessHippo API docs: https://processhippo.com/developers
//
// Create an order with a custom field and a linked attachment.
//
// Usage:
//   PROCESSHIPPO_API_KEY=phk_xxx dotnet run

using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

var apiKey = Environment.GetEnvironmentVariable("PROCESSHIPPO_API_KEY");
if (string.IsNullOrEmpty(apiKey))
{
    Console.Error.WriteLine("Set PROCESSHIPPO_API_KEY before running this program.");
    Environment.Exit(1);
}

var baseUrl = Environment.GetEnvironmentVariable("PROCESSHIPPO_BASE_URL") ?? "https://processhippo.com/api/v1";

var payload = new
{
    customerName = "Grace Kim",
    description = "Oil change + tire rotation",
    urgent = true,
    customFields = new
    {
        // Replace with a real field ID from GET /api/v1/order-fields
        vehicle_vin_ab12c = "1HGCM82633A004352",
    },
    attachments = new[]
    {
        new
        {
            kind = "link",
            url = "https://files.example.com/inspection-checklist.pdf",
            label = "Inspection Checklist",
        },
    },
};

using var client = new HttpClient();
client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
var response = await client.PostAsync($"{baseUrl}/orders", content);
var body = await response.Content.ReadAsStringAsync();

if (!response.IsSuccessStatusCode)
{
    Console.Error.WriteLine($"ProcessHippo API error ({(int)response.StatusCode}): {body}");
    Environment.Exit(1);
}

Console.WriteLine($"Created order: {body}");
