// Minimal webhook + menú
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ ARBITRAGEX')
    .addItem('Mostrar ID de hoja', 'showSheetId')
    .addToUi();
}

function showSheetId() {
  const id = SpreadsheetApp.getActive().getId();
  SpreadsheetApp.getUi().alert('Sheet ID: ' + id);
}

// Webhook para recibir POST del backend
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const sh = SpreadsheetApp.getActiveSheet();
    sh.appendRow([new Date(), data.pair, data.exchange1, data.price1, data.exchange2, data.price2, data.profitPercent, data.action || 'N/A']);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}
