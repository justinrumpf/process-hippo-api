// ProcessHippo API docs: https://processhippo.com/developers
//
// Reads rows from the active sheet and creates a ProcessHippo order per row
// that isn't already marked "Imported".
//
// Setup: Project Settings -> Script Properties ->
//   PROCESSHIPPO_API_KEY, VEHICLE_VIN_FIELD_ID

const BASE_URL = "https://processhippo.com/api/v1";

function importOrders() {
  const props = PropertiesService.getScriptProperties();
  const apiKey = props.getProperty("PROCESSHIPPO_API_KEY");
  const vinFieldId = props.getProperty("VEHICLE_VIN_FIELD_ID");

  if (!apiKey) {
    throw new Error("Set PROCESSHIPPO_API_KEY in Script Properties first.");
  }

  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  const col = (name) => headers.indexOf(name);
  const customerNameCol = col("Customer Name");
  const descriptionCol = col("Description");
  const urgentCol = col("Urgent");
  const statusCol = col("Status");
  const vinCol = col("Vehicle VIN");
  const orderNumberCol = col("Order Number");
  const trackingUrlCol = col("Tracking URL");

  for (let row = 1; row < data.length; row++) {
    const values = data[row];

    if (statusCol >= 0 && values[statusCol] === "Imported") {
      continue;
    }

    const payload = {
      customerName: values[customerNameCol],
      description: descriptionCol >= 0 ? values[descriptionCol] : undefined,
      urgent: urgentCol >= 0 ? values[urgentCol] === true || values[urgentCol] === "TRUE" : false,
    };

    if (vinFieldId && vinCol >= 0 && values[vinCol]) {
      payload.customFields = { [vinFieldId]: String(values[vinCol]) };
    }

    const response = UrlFetchApp.fetch(`${BASE_URL}/orders`, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: `Bearer ${apiKey}` },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });

    const status = response.getResponseCode();
    const body = JSON.parse(response.getContentText());

    if (status >= 400) {
      Logger.log(`Row ${row + 1} failed (${status}): ${body.error}`);
      continue;
    }

    if (orderNumberCol >= 0) sheet.getRange(row + 1, orderNumberCol + 1).setValue(body.orderNumber);
    if (trackingUrlCol >= 0) sheet.getRange(row + 1, trackingUrlCol + 1).setValue(body.trackingUrl);
    if (statusCol >= 0) sheet.getRange(row + 1, statusCol + 1).setValue("Imported");

    Logger.log(`Row ${row + 1} -> order #${body.orderNumber}`);
  }
}
