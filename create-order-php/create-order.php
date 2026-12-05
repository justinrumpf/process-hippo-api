<?php
// ProcessHippo API docs: https://processhippo.com/developers
//
// Create an order with a custom field and a linked attachment.
//
// Usage:
//   PROCESSHIPPO_API_KEY=phk_xxx php create-order.php

$apiKey = getenv('PROCESSHIPPO_API_KEY');
if (!$apiKey) {
    fwrite(STDERR, "Set PROCESSHIPPO_API_KEY before running this script.\n");
    exit(1);
}

$baseUrl = getenv('PROCESSHIPPO_BASE_URL') ?: 'https://processhippo.com/api/v1';

$payload = [
    'customerName' => 'Grace Kim',
    'description' => 'Oil change + tire rotation',
    'urgent' => true,
    'customFields' => [
        // Replace with a real field ID from GET /api/v1/order-fields
        'vehicle_vin_ab12c' => '1HGCM82633A004352',
    ],
    'attachments' => [
        [
            'kind' => 'link',
            'url' => 'https://files.example.com/inspection-checklist.pdf',
            'label' => 'Inspection Checklist',
        ],
    ],
];

$ch = curl_init("{$baseUrl}/orders");
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer {$apiKey}",
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload),
]);

$body = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($body, true);

if ($status >= 400) {
    fwrite(STDERR, "ProcessHippo API error ({$status}): {$data['error']}\n");
    exit(1);
}

echo "Created order: " . print_r($data, true);
