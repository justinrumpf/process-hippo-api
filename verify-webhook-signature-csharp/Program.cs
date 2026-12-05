// ProcessHippo API docs: https://processhippo.com/developers
//
// Minimal ASP.NET Core API that receives and verifies ProcessHippo webhooks.
//
// Usage:
//   WEBHOOK_SECRET=whsec_xxx dotnet run

using System.Text.Json;
using ProcessHippo.Examples;

var webhookSecret = Environment.GetEnvironmentVariable("WEBHOOK_SECRET");
if (string.IsNullOrEmpty(webhookSecret))
{
    Console.Error.WriteLine("Set WEBHOOK_SECRET before running this server.");
    Environment.Exit(1);
}

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapPost("/webhooks/processhippo", async (HttpRequest request) =>
{
    using var reader = new StreamReader(request.Body);
    var rawBody = await reader.ReadToEndAsync();
    var rawBodyBytes = System.Text.Encoding.UTF8.GetBytes(rawBody);

    var signature = request.Headers["X-ProcessHippo-Signature"].ToString();

    if (!SignatureVerifier.IsValidSignature(rawBodyBytes, signature, webhookSecret!))
    {
        return Results.Unauthorized();
    }

    var payload = JsonDocument.Parse(rawBody).RootElement;
    var eventName = payload.GetProperty("event").GetString();
    var data = payload.GetProperty("data");
    var orderId = data.GetProperty("orderId").GetString();

    // Acknowledge quickly (8 second timeout, no automatic retries) - do any
    // slow follow-up work (emails, DB writes with side effects) after responding.
    switch (eventName)
    {
        case "order.created":
            Console.WriteLine($"Order {orderId} created via {data.GetProperty("source").GetString()}");
            break;
        case "order.moved":
            Console.WriteLine($"Order {orderId} moved to station {data.GetProperty("stationId").GetString()}");
            break;
        case "order.held":
            Console.WriteLine($"Order {orderId} placed on hold");
            break;
        case "order.released":
            Console.WriteLine($"Order {orderId} released from hold");
            break;
        default:
            Console.WriteLine($"Unhandled event: {eventName}");
            break;
    }

    return Results.Ok("ok");
});

app.Run();
