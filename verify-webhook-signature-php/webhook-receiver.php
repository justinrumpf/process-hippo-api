<?php
// ProcessHippo API docs: https://processhippo.com/developers
//
// Example PHP webhook receiver that verifies ProcessHippo webhooks.
//
// Usage:
//   WEBHOOK_SECRET=whsec_xxx php -S localhost:8000 webhook-receiver.php

require __DIR__ . '/verify-signature.php';

$webhookSecret = getenv('WEBHOOK_SECRET');
if (!$webhookSecret) {
    http_response_code(500);
    exit("Set WEBHOOK_SECRET before running this server.\n");
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $_SERVER['REQUEST_URI'] !== '/webhooks/processhippo') {
    http_response_code(404);
    exit();
}

$rawBody = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_PROCESSHIPPO_SIGNATURE'] ?? null;

if (!isValidSignature($rawBody, $signature, $webhookSecret)) {
    http_response_code(401);
    exit("Invalid signature\n");
}

$payload = json_decode($rawBody, true);
$event = $payload['event'] ?? null;
$data = $payload['data'] ?? [];

// Acknowledge quickly (8 second timeout, no automatic retries) - do any
// slow follow-up work (emails, DB writes with side effects) after responding.
switch ($event) {
    case 'order.created':
        error_log("Order {$data['orderId']} created via {$data['source']}");
        break;
    case 'order.moved':
        error_log("Order {$data['orderId']} moved to station {$data['stationId']}");
        break;
    case 'order.held':
        error_log("Order {$data['orderId']} placed on hold");
        break;
    case 'order.released':
        error_log("Order {$data['orderId']} released from hold");
        break;
    default:
        error_log("Unhandled event: {$event}");
}

echo 'ok';
