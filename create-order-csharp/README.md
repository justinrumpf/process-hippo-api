# Create a ProcessHippo order in C# / .NET

A minimal, runnable .NET console app that creates an order in [ProcessHippo](https://processhippo.com) — [order and production tracking software](https://processhippo.com) for shops with their own POS or back-office .NET systems.

Full endpoint reference (fields, limits, error codes) lives at [processhippo.com/developers](https://processhippo.com/developers) — this folder is just the runnable code.

## Run it

Requires the [.NET SDK](https://dotnet.microsoft.com/download) (6.0 or later).

```bash
PROCESSHIPPO_API_KEY=phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx dotnet run
```

On Windows PowerShell:

```powershell
$env:PROCESSHIPPO_API_KEY = "phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
dotnet run
```

Get an API key from **Settings → Integrations** in your ProcessHippo account (available on every plan, including Free).

## What it does

Sends `POST /api/v1/orders` with a customer name, a custom field (vehicle VIN), and a linked attachment, then prints the created order — including the `trackingUrl` you can hand to the customer and the `qrToken` for a job ticket.

## Related examples

- [`verify-webhook-signature-csharp`](../verify-webhook-signature-csharp) — react when this order moves stations
- [`create-order-node`](../create-order-node), [`create-order-python`](../create-order-python), [`create-order-php`](../create-order-php) — same thing in other languages
