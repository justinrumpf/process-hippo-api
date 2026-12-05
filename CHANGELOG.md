# Changelog

All notable changes to this repo are documented here.

## [0.2.0] - 2026-12-05

### Added
- One folder per use case, each with its own README: `create-order-{node,python,csharp,php}`, `verify-webhook-signature-{node,python,csharp,php}`
- New integration examples: `twilio-sms-order-ready-for-pickup`, `zapier-new-order-to-processhippo`, `google-sheets-import-orders`, `shopify-order-to-production-board`, `move-order-from-barcode-scanner`
- `openapi.yaml` — OpenAPI 3.0 spec covering all endpoints, webhook payloads, and error responses
- `processhippo.postman_collection.json` — importable Postman collection
- C# / .NET examples (new language — ProcessHippo's own stack)

### Changed
- Root README rewritten as a hub: short intro, example index, links out to [processhippo.com/developers](https://processhippo.com/developers) for full reference docs instead of duplicating them here

### Removed
- The old consolidated `examples/` folder, superseded by the per-use-case folders above

## [0.1.0] - 2026-12-05

### Added
- Initial tutorial: README with API reference, cURL/Node.js/Python examples, webhook signature verification
- ProcessHippo logo in README header
