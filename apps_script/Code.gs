/**
 * Apps Script – Webhook + menú mínimo
 * Despliega como Web App (execute as: me, access: anyone).
 */

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const sh = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const now = new Date();
    sh.appendRow([
      now,
      data.pair || "",
      data.exchange1 || "",
      Number(data.price1) || "",
      data.exchange2 || "",
      Number(data.price2) || "",
      Number(data.profitPercent) || "",
      data.action || "Pendiente"
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("⚡ ARBITRAGEXPLUS")
    .addItem("Mostrar ID de Hoja", "showSheetId")
    .addToUi();
}

function showSheetId() {
  const id = SpreadsheetApp.getActiveSpreadsheet().getId();
  SpreadsheetApp.getUi().alert("Sheet ID: " + id);
}

