<p align="center">
  <img src="assets/logo-full-long.png" alt="ProcessHippo" width="480">
</p>

# ProcessHippo API Tutorial

A hands-on guide and runnable code samples for integrating with the [ProcessHippo](https://processhippo.com) API — create orders, move them through stations, attach files, and react to webhook events in real time.

> Reference: [processhippo.com/developers](https://processhippo.com/developers)

## Table of contents

- [1. Prerequisites](#1-prerequisites)
- [2. Authentication](#2-authentication)
- [3. Quickstart: create your first order](#3-quickstart-create-your-first-order)
- [4. API reference](#4-api-reference)
  - [Create Order](#create-order)
  - [Get Order Fields](#get-order-fields)
  - [Get Order](#get-order)
  - [Move Order](#move-order)
  - [Add Attachment](#add-attachment)
- [5. Custom fields](#5-custom-fields)
- [6. Attachments](#6-attachments)
- [7. Webhooks](#7-webhooks)
  - [Verifying signatures](#verifying-webhook-signatures)
  - [Running the example webhook server](#running-the-example-webhook-server)
- [8. Error handling](#8-error-handling)
- [9. Example scripts in this repo](#9-example-scripts-in-this-repo)
- [10. No-code alternative](#10-no-code-alternative)

## 1. Prerequisites

- A ProcessHippo account (the API is available on every plan, including Free)
- Any HTTP client works — this tutorial includes inline examples in cURL, JavaScript (Node.js), Python, Ruby, PHP, Go, Java, and C#, with fully runnable scripts for cURL/Node/Python in [`examples/`](examples)
- Your shop's subdomain, e.g. `https://your-shop.processhippo.com`

## 2. Authentication

All API requests use a bearer token in the `Authorization` header.

1. In ProcessHippo, go to **Settings → Integrations**
2. Create a new API key
3. **Copy it immediately** — it is only shown once

```
Authorization: Bearer phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Base URL:**

```
https://processhippo.com/api/v1
```

Store your key as an environment variable rather than hardcoding it:

```bash
export PROCESSHIPPO_API_KEY="phk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

## 3. Quickstart: create your first order

```bash
curl -X POST https://processhippo.com/api/v1/orders \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Grace Kim",
    "description": "Oil change + tire rotation",
    "urgent": false
  }'
```

Successful response (`201 Created`):

```json
{
  "id": "6f1e2c3a-...",
  "orderNumber": 104,
  "qrToken": "ORD-7F2KQ9",
  "trackingUrl": "https://your-shop.processhippo.com/track/9f3a7b1c..."
}
```

Give the `trackingUrl` to your customer, or print the `qrToken` on a job ticket.

## 4. API reference

> **About the language tabs below:** GitHub's markdown renderer doesn't run JavaScript, so it can't do real clickable tabs that swap content. The `<details>` blocks below are the closest thing that actually works in a plain README — click a language to expand it. (If you want true tabbed UI, see [the note at the end of this section](#want-real-tabs-instead-of-this).)

### Create Order

`POST /api/v1/orders`

Creates a new order, by default in the intake station. Counts against your plan's monthly order limit.

| Field | Type | Notes |
|---|---|---|
| `customerName` | string | optional |
| `description` | string | optional |
| `externalPo`, `externalCustomerId`, `externalOrderId` | string | match against your configured external-id fields |
| `customFields` | object | keyed by field ID — see [Custom fields](#5-custom-fields) |
| `promisedAt` | string (ISO 8601) | optional due date |
| `urgent` | boolean | defaults to `false`; shows a 🔥 icon |
| `stationId` / `stationName` | string | optional starting station (defaults to intake) |
| `attachments` | array | see [Attachments](#6-attachments) |

Response (`201 Created`):

```json
{
  "id": "6f1e2c3a-...",
  "orderNumber": 104,
  "qrToken": "ORD-7F2KQ9",
  "trackingUrl": "https://your-shop.processhippo.com/track/9f3a7b1c..."
}
```

<details>
<summary><strong>cURL</strong></summary>

```bash
curl -X POST https://processhippo.com/api/v1/orders \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Grace Kim",
    "description": "Oil change + tire rotation",
    "urgent": true,
    "customFields": { "vehicle_vin_ab12c": "1HGCM82633A004352" },
    "attachments": [
      { "kind": "link", "url": "https://files.example.com/inspection-checklist.pdf", "label": "Inspection Checklist" }
    ]
  }'
```

</details>

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const res = await fetch("https://processhippo.com/api/v1/orders", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.PROCESSHIPPO_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    customerName: "Grace Kim",
    description: "Oil change + tire rotation",
    urgent: true,
    customFields: { vehicle_vin_ab12c: "1HGCM82633A004352" },
    attachments: [
      { kind: "link", url: "https://files.example.com/inspection-checklist.pdf", label: "Inspection Checklist" },
    ],
  }),
});

const order = await res.json();
```

Full runnable version: [`examples/create-order.js`](examples/create-order.js)

</details>

<details>
<summary><strong>Python</strong></summary>

```python
import os
import requests

response = requests.post(
    "https://processhippo.com/api/v1/orders",
    headers={
        "Authorization": f"Bearer {os.environ['PROCESSHIPPO_API_KEY']}",
        "Content-Type": "application/json",
    },
    json={
        "customerName": "Grace Kim",
        "description": "Oil change + tire rotation",
        "urgent": True,
        "customFields": {"vehicle_vin_ab12c": "1HGCM82633A004352"},
        "attachments": [
            {"kind": "link", "url": "https://files.example.com/inspection-checklist.pdf", "label": "Inspection Checklist"}
        ],
    },
)

order = response.json()
```

Full runnable version: [`examples/create-order.py`](examples/create-order.py)

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
require "net/http"
require "uri"
require "json"

uri = URI("https://processhippo.com/api/v1/orders")
request = Net::HTTP::Post.new(uri)
request["Authorization"] = "Bearer #{ENV.fetch('PROCESSHIPPO_API_KEY')}"
request["Content-Type"] = "application/json"
request.body = {
  customerName: "Grace Kim",
  description: "Oil change + tire rotation",
  urgent: true,
  customFields: { vehicle_vin_ab12c: "1HGCM82633A004352" },
  attachments: [
    { kind: "link", url: "https://files.example.com/inspection-checklist.pdf", label: "Inspection Checklist" }
  ]
}.to_json

response = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
order = JSON.parse(response.body)
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
<?php
$apiKey = getenv('PROCESSHIPPO_API_KEY');

$payload = [
    'customerName' => 'Grace Kim',
    'description' => 'Oil change + tire rotation',
    'urgent' => true,
    'customFields' => ['vehicle_vin_ab12c' => '1HGCM82633A004352'],
    'attachments' => [
        ['kind' => 'link', 'url' => 'https://files.example.com/inspection-checklist.pdf', 'label' => 'Inspection Checklist'],
    ],
];

$ch = curl_init('https://processhippo.com/api/v1/orders');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer {$apiKey}", 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode($payload),
]);

$order = json_decode(curl_exec($ch), true);
curl_close($ch);
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"os"
)

func main() {
	payload, _ := json.Marshal(map[string]interface{}{
		"customerName": "Grace Kim",
		"description":  "Oil change + tire rotation",
		"urgent":       true,
		"customFields": map[string]string{"vehicle_vin_ab12c": "1HGCM82633A004352"},
		"attachments": []map[string]string{
			{"kind": "link", "url": "https://files.example.com/inspection-checklist.pdf", "label": "Inspection Checklist"},
		},
	})

	req, _ := http.NewRequest("POST", "https://processhippo.com/api/v1/orders", bytes.NewReader(payload))
	req.Header.Set("Authorization", "Bearer "+os.Getenv("PROCESSHIPPO_API_KEY"))
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		panic(err)
	}
	defer resp.Body.Close()
}
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
import java.net.URI;
import java.net.http.*;

HttpClient client = HttpClient.newHttpClient();

String json = """
    {
      "customerName": "Grace Kim",
      "description": "Oil change + tire rotation",
      "urgent": true,
      "customFields": { "vehicle_vin_ab12c": "1HGCM82633A004352" },
      "attachments": [
        { "kind": "link", "url": "https://files.example.com/inspection-checklist.pdf", "label": "Inspection Checklist" }
      ]
    }
    """;

HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://processhippo.com/api/v1/orders"))
        .header("Authorization", "Bearer " + System.getenv("PROCESSHIPPO_API_KEY"))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString(json))
        .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

var payload = new {
    customerName = "Grace Kim",
    description = "Oil change + tire rotation",
    urgent = true,
    customFields = new { vehicle_vin_ab12c = "1HGCM82633A004352" },
    attachments = new[] {
        new { kind = "link", url = "https://files.example.com/inspection-checklist.pdf", label = "Inspection Checklist" }
    }
};

using var client = new HttpClient();
client.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", Environment.GetEnvironmentVariable("PROCESSHIPPO_API_KEY"));

var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
var response = await client.PostAsync("https://processhippo.com/api/v1/orders", content);
var order = await response.Content.ReadAsStringAsync();
```

</details>

### Get Order Fields

`GET /api/v1/order-fields`

Returns your shop's configured custom fields (Text, Weblink, Image, Attachment) and their IDs — use this to discover the keys you'll pass into `customFields` / `attachments`.

```json
[
  { "id": "vehicle_vin_ab12c", "label": "Vehicle VIN", "fieldType": "text", "builtin": null }
]
```

<details>
<summary><strong>cURL</strong></summary>

```bash
curl https://processhippo.com/api/v1/order-fields \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY"
```

</details>

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const res = await fetch("https://processhippo.com/api/v1/order-fields", {
  headers: { Authorization: `Bearer ${process.env.PROCESSHIPPO_API_KEY}` },
});
const fields = await res.json();
```

</details>

<details>
<summary><strong>Python</strong></summary>

```python
fields = requests.get(
    "https://processhippo.com/api/v1/order-fields",
    headers={"Authorization": f"Bearer {os.environ['PROCESSHIPPO_API_KEY']}"},
).json()
```

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
uri = URI("https://processhippo.com/api/v1/order-fields")
request = Net::HTTP::Get.new(uri)
request["Authorization"] = "Bearer #{ENV['PROCESSHIPPO_API_KEY']}"
response = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
fields = JSON.parse(response.body)
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
$ch = curl_init('https://processhippo.com/api/v1/order-fields');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer {$apiKey}"],
]);
$fields = json_decode(curl_exec($ch), true);
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
req, _ := http.NewRequest("GET", "https://processhippo.com/api/v1/order-fields", nil)
req.Header.Set("Authorization", "Bearer "+os.Getenv("PROCESSHIPPO_API_KEY"))
resp, _ := http.DefaultClient.Do(req)
defer resp.Body.Close()
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://processhippo.com/api/v1/order-fields"))
        .header("Authorization", "Bearer " + System.getenv("PROCESSHIPPO_API_KEY"))
        .GET()
        .build();
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
client.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", Environment.GetEnvironmentVariable("PROCESSHIPPO_API_KEY"));
var fields = await client.GetStringAsync("https://processhippo.com/api/v1/order-fields");
```

</details>

### Get Order

`GET /api/v1/orders/:id`

```json
{
  "id": "6f1e2c3a-...",
  "order_number": 104,
  "customer_name": "Grace Kim",
  "status": "active",
  "station_name": "Inspecting",
  "attachments": []
}
```

<details>
<summary><strong>cURL</strong></summary>

```bash
curl https://processhippo.com/api/v1/orders/6f1e2c3a-... \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY"
```

</details>

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const res = await fetch(`https://processhippo.com/api/v1/orders/${orderId}`, {
  headers: { Authorization: `Bearer ${process.env.PROCESSHIPPO_API_KEY}` },
});
const order = await res.json();
```

</details>

<details>
<summary><strong>Python</strong></summary>

```python
order = requests.get(
    f"https://processhippo.com/api/v1/orders/{order_id}",
    headers={"Authorization": f"Bearer {os.environ['PROCESSHIPPO_API_KEY']}"},
).json()
```

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
uri = URI("https://processhippo.com/api/v1/orders/#{order_id}")
request = Net::HTTP::Get.new(uri)
request["Authorization"] = "Bearer #{ENV['PROCESSHIPPO_API_KEY']}"
response = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
order = JSON.parse(response.body)
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
$ch = curl_init("https://processhippo.com/api/v1/orders/{$orderId}");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer {$apiKey}"],
]);
$order = json_decode(curl_exec($ch), true);
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
req, _ := http.NewRequest("GET", "https://processhippo.com/api/v1/orders/"+orderID, nil)
req.Header.Set("Authorization", "Bearer "+os.Getenv("PROCESSHIPPO_API_KEY"))
resp, _ := http.DefaultClient.Do(req)
defer resp.Body.Close()
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://processhippo.com/api/v1/orders/" + orderId))
        .header("Authorization", "Bearer " + System.getenv("PROCESSHIPPO_API_KEY"))
        .GET()
        .build();
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
client.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", Environment.GetEnvironmentVariable("PROCESSHIPPO_API_KEY"));
var order = await client.GetStringAsync($"https://processhippo.com/api/v1/orders/{orderId}");
```

</details>

### Move Order

`POST /api/v1/orders/:id/move`

Advances an order to a different station. Fires an `order.moved` webhook.

```json
{ "stationName": "Ready" }
```

Use `stationId` instead of `stationName` for an exact, case-sensitive match.

Response: `{ "ok": true }`

<details>
<summary><strong>cURL</strong></summary>

```bash
curl -X POST https://processhippo.com/api/v1/orders/6f1e2c3a-.../move \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "stationName": "Ready" }'
```

</details>

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
await fetch(`https://processhippo.com/api/v1/orders/${orderId}/move`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.PROCESSHIPPO_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ stationName: "Ready" }),
});
```

</details>

<details>
<summary><strong>Python</strong></summary>

```python
requests.post(
    f"https://processhippo.com/api/v1/orders/{order_id}/move",
    headers={"Authorization": f"Bearer {os.environ['PROCESSHIPPO_API_KEY']}"},
    json={"stationName": "Ready"},
)
```

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
uri = URI("https://processhippo.com/api/v1/orders/#{order_id}/move")
request = Net::HTTP::Post.new(uri)
request["Authorization"] = "Bearer #{ENV['PROCESSHIPPO_API_KEY']}"
request["Content-Type"] = "application/json"
request.body = { stationName: "Ready" }.to_json
Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
$ch = curl_init("https://processhippo.com/api/v1/orders/{$orderId}/move");
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer {$apiKey}", 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode(['stationName' => 'Ready']),
]);
curl_exec($ch);
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
payload, _ := json.Marshal(map[string]string{"stationName": "Ready"})
req, _ := http.NewRequest("POST", "https://processhippo.com/api/v1/orders/"+orderID+"/move", bytes.NewReader(payload))
req.Header.Set("Authorization", "Bearer "+os.Getenv("PROCESSHIPPO_API_KEY"))
req.Header.Set("Content-Type", "application/json")
http.DefaultClient.Do(req)
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://processhippo.com/api/v1/orders/" + orderId + "/move"))
        .header("Authorization", "Bearer " + System.getenv("PROCESSHIPPO_API_KEY"))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString("{\"stationName\": \"Ready\"}"))
        .build();
client.send(request, HttpResponse.BodyHandlers.ofString());
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
var content = new StringContent("{\"stationName\": \"Ready\"}", Encoding.UTF8, "application/json");
await client.PostAsync($"https://processhippo.com/api/v1/orders/{orderId}/move", content);
```

</details>

### Add Attachment

`POST /api/v1/orders/:id/attachments`

Adds a file or link to an existing order. See [Attachments](#6-attachments) for the request shape.

<details>
<summary><strong>cURL</strong></summary>

```bash
curl -X POST https://processhippo.com/api/v1/orders/6f1e2c3a-.../attachments \
  -H "Authorization: Bearer $PROCESSHIPPO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "kind": "link", "url": "https://files.example.com/proof.pdf", "label": "Proof" }'
```

</details>

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
await fetch(`https://processhippo.com/api/v1/orders/${orderId}/attachments`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.PROCESSHIPPO_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ kind: "link", url: "https://files.example.com/proof.pdf", label: "Proof" }),
});
```

</details>

<details>
<summary><strong>Python</strong></summary>

```python
requests.post(
    f"https://processhippo.com/api/v1/orders/{order_id}/attachments",
    headers={"Authorization": f"Bearer {os.environ['PROCESSHIPPO_API_KEY']}"},
    json={"kind": "link", "url": "https://files.example.com/proof.pdf", "label": "Proof"},
)
```

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
uri = URI("https://processhippo.com/api/v1/orders/#{order_id}/attachments")
request = Net::HTTP::Post.new(uri)
request["Authorization"] = "Bearer #{ENV['PROCESSHIPPO_API_KEY']}"
request["Content-Type"] = "application/json"
request.body = { kind: "link", url: "https://files.example.com/proof.pdf", label: "Proof" }.to_json
Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
$ch = curl_init("https://processhippo.com/api/v1/orders/{$orderId}/attachments");
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer {$apiKey}", 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode(['kind' => 'link', 'url' => 'https://files.example.com/proof.pdf', 'label' => 'Proof']),
]);
curl_exec($ch);
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
payload, _ := json.Marshal(map[string]string{
	"kind": "link", "url": "https://files.example.com/proof.pdf", "label": "Proof",
})
req, _ := http.NewRequest("POST", "https://processhippo.com/api/v1/orders/"+orderID+"/attachments", bytes.NewReader(payload))
req.Header.Set("Authorization", "Bearer "+os.Getenv("PROCESSHIPPO_API_KEY"))
req.Header.Set("Content-Type", "application/json")
http.DefaultClient.Do(req)
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
String json = "{\"kind\": \"link\", \"url\": \"https://files.example.com/proof.pdf\", \"label\": \"Proof\"}";
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://processhippo.com/api/v1/orders/" + orderId + "/attachments"))
        .header("Authorization", "Bearer " + System.getenv("PROCESSHIPPO_API_KEY"))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString(json))
        .build();
client.send(request, HttpResponse.BodyHandlers.ofString());
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
var json = "{\"kind\": \"link\", \"url\": \"https://files.example.com/proof.pdf\", \"label\": \"Proof\"}";
var content = new StringContent(json, Encoding.UTF8, "application/json");
await client.PostAsync($"https://processhippo.com/api/v1/orders/{orderId}/attachments", content);
```

</details>

#### Want real tabs instead of this?

The `<details>` pattern above is the practical ceiling for a plain GitHub README. If you want actual clickable tabs with highlighted active state, that requires a rendered site — e.g. a GitHub Pages site built with a docs generator (Docusaurus, Mintlify, VitePress) or a plain HTML page with a few lines of JS. Ask if you'd like one of those scaffolded instead.

## 5. Custom fields

First call `GET /api/v1/order-fields` to look up field IDs, then pass values keyed by ID in `customFields` when creating (or updating) an order:

```json
{
  "customFields": {
    "vehicle_vin_ab12c": "1HGCM82633A004352",
    "design_proof_x9f1k": "https://files.example.com/proof-v2.pdf"
  }
}
```

Attachment-type fields are the exception — those go in the `attachments` array instead, not `customFields`.

## 6. Attachments

Two kinds of attachment, in both `orders` creation and `POST /orders/:id/attachments`:

| Kind | Use for |
|---|---|
| `link` | A file already hosted elsewhere — include `url` and `label` |
| `file` | A direct, base64-encoded upload — up to 3MB |

Supported file types for `file`: `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf`.

```json
{
  "attachments": [
    {
      "kind": "file",
      "contentType": "application/pdf",
      "filename": "waiver.pdf",
      "label": "Signed Waiver",
      "dataBase64": "JVBERi0xLjQKJ..."
    }
  ]
}
```

## 7. Webhooks

Configure endpoints under **Settings → Integrations**. ProcessHippo will POST a JSON payload to your URL whenever a subscribed event happens.

**Events:**

- `order.created` — a new order was created
- `order.moved` — an order's station changed
- `order.held` — an order was placed on hold
- `order.released` — a hold was released

**Payload shape:**

```json
{
  "event": "order.moved",
  "tenantId": "a1b2c3d4-...",
  "data": {
    "orderId": "6f1e2c3a-...",
    "stationId": "b2c3d4e5-...",
    "source": "api"
  },
  "timestamp": "2026-11-23T15:10:00.000Z"
}
```

`data.source` tells you what triggered the event: `"app"`, `"scan"`, `"import"`, or `"api"`.

> **No automatic retries.** Your endpoint has 8 seconds to respond before the delivery times out. Keep your handler fast — do slow work (sending emails, updating a database with side effects) after you've acknowledged the webhook, not before.

### Verifying webhook signatures

Every webhook request includes an `X-ProcessHippo-Signature` header: an HMAC-SHA256 hex digest of the raw request body, signed with the secret shown when you created the webhook (`whsec_...`). Always verify it against the **raw** bytes of the body — before any JSON parsing — or re-serialization can change whitespace/ordering and break the comparison.

See [`examples/verify-webhook-signature.js`](examples/verify-webhook-signature.js) for the reusable function, and [`examples/webhook-server.js`](examples/webhook-server.js) for a full Express server.

Quick command-line check:

```bash
echo -n "$(cat payload.json)" | openssl dgst -sha256 -hmac "whsec_xxxxxxxx"
```

<details>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const crypto = require("crypto");

function isValidSignature(rawBody, signatureHeader, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader || "", "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
```

</details>

<details>
<summary><strong>Python</strong></summary>

```python
import hashlib
import hmac

def is_valid_signature(raw_body: bytes, signature_header: str, secret: str) -> bool:
    expected = hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header or "")
```

</details>

<details>
<summary><strong>Ruby</strong></summary>

```ruby
require "openssl"

def valid_signature?(raw_body, signature_header, secret)
  expected = OpenSSL::HMAC.hexdigest("SHA256", secret, raw_body)
  secure_compare(expected, signature_header.to_s)
end

def secure_compare(a, b)
  return false unless a.bytesize == b.bytesize
  OpenSSL.fixed_length_secure_compare(a, b)
end
```

</details>

<details>
<summary><strong>PHP</strong></summary>

```php
function isValidSignature(string $rawBody, ?string $signatureHeader, string $secret): bool
{
    $expected = hash_hmac('sha256', $rawBody, $secret);
    return hash_equals($expected, $signatureHeader ?? '');
}
```

</details>

<details>
<summary><strong>Go</strong></summary>

```go
import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
)

func isValidSignature(rawBody []byte, signatureHeader string, secret string) bool {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(rawBody)
	expected := hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(expected), []byte(signatureHeader))
}
```

</details>

<details>
<summary><strong>Java</strong></summary>

```java
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

boolean isValidSignature(byte[] rawBody, String signatureHeader, String secret) throws Exception {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    String expected = HexFormat.of().formatHex(mac.doFinal(rawBody));
    return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), signatureHeader.getBytes(StandardCharsets.UTF_8));
}
```

</details>

<details>
<summary><strong>C#</strong></summary>

```csharp
using System.Security.Cryptography;
using System.Text;

bool IsValidSignature(byte[] rawBody, string signatureHeader, string secret)
{
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
    var expected = Convert.ToHexString(hmac.ComputeHash(rawBody)).ToLowerInvariant();
    var expectedBytes = Encoding.UTF8.GetBytes(expected);
    var actualBytes = Encoding.UTF8.GetBytes(signatureHeader ?? "");
    return CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
}
```

</details>

### Running the example webhook server

```bash
cd examples
npm install
WEBHOOK_SECRET=whsec_xxxxxxxx node webhook-server.js
```

Then point a tool like [ngrok](https://ngrok.com) at `http://localhost:3000/webhooks/processhippo` and paste the public URL into **Settings → Integrations**.

## 8. Error handling

| Status | Meaning |
|---|---|
| `400` | Missing or invalid field in the request body |
| `401` | Missing, invalid, or revoked API key |
| `402` | Monthly order limit reached — upgrade to create more |
| `404` | Order or station not found |
| `409` | Order with that QR-source value already exists |

Error responses are JSON:

```json
{ "error": "You've reached the Starter plan's limit of 200 new orders this month." }
```

Always check the HTTP status code and surface the `error` message to whoever is debugging the integration.

## 9. Example scripts in this repo

| File | What it does |
|---|---|
| [`examples/curl-create-order.sh`](examples/curl-create-order.sh) | Minimal `curl` request to create an order |
| [`examples/create-order.js`](examples/create-order.js) | Node.js: create an order with custom fields and an attachment |
| [`examples/create-order.py`](examples/create-order.py) | Python: same, using `requests` |
| [`examples/verify-webhook-signature.js`](examples/verify-webhook-signature.js) | Reusable HMAC signature verification |
| [`examples/webhook-server.js`](examples/webhook-server.js) | Express server that receives and verifies webhooks |

All scripts read configuration from environment variables — copy [`.env.example`](.env.example) to `.env` and fill in your values.

## 10. No-code alternative

If you don't want to write code, ProcessHippo also integrates with **Zapier** and **Make** for common automations (e.g. "new order in [other system] → create order in ProcessHippo").

## License

MIT — see [LICENSE](LICENSE). This is an independent, community tutorial and is not official ProcessHippo documentation.
