# Import orders from Google Sheets into ProcessHippo

A Google Apps Script that reads rows from a Google Sheet and creates one [ProcessHippo](https://processhippo.com) order per row — handy for migrating a backlog from a spreadsheet, or for shops that intake orders by sheet before ProcessHippo is their system of record.

## Setup

1. In your Google Sheet, add a header row with at least: `Customer Name`, `Description`, `Urgent`, `Status`. Add any custom field columns you need (e.g. `Vehicle VIN`).
2. Open **Extensions → Apps Script** and paste in [`ImportOrders.gs`](ImportOrders.gs).
3. In **Project Settings → Script Properties**, add:
   - `PROCESSHIPPO_API_KEY` — from Settings → Integrations in ProcessHippo
   - `VEHICLE_VIN_FIELD_ID` — the field ID from `GET /api/v1/order-fields` for your VIN column (rename/remove this mapping if you don't use it)
4. Run `importOrders` once from the Apps Script editor (grant the requested permissions). It will:
   - Skip rows where `Status` is already `Imported`
   - Create the order via `POST /api/v1/orders`
   - Write the returned `orderNumber` and `trackingUrl` back into the row, and mark `Status` as `Imported`
5. Optional: add a time-driven trigger (**Triggers → Add Trigger**) to run `importOrders` every few minutes so new rows get picked up automatically.

## Why idempotent-ish

Re-running the script only processes rows that aren't already marked `Imported`, so it's safe to run on a schedule without double-creating orders.

## Related examples

- [`zapier-new-order-to-processhippo`](../zapier-new-order-to-processhippo) — a no-code alternative that also supports Google Sheets as a trigger
- [`create-order-node`](../create-order-node), [`create-order-python`](../create-order-python) — the same Create Order call outside of Apps Script
