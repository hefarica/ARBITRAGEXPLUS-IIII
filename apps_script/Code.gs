function onOpen() {
  SpreadsheetApp.getUi().createMenu('⚡ ARBITRAGE')
    .addItem('Ping backend', 'pingBackend')
    .addToUi();
}
function doPost(e) {
  const data = JSON.parse(e.postData.contents || "{}");
  const sh = SpreadsheetApp.getActiveSheet();
  sh.appendRow([new Date(), data.event || 'event', JSON.stringify(data)]);
  return ContentService.createTextOutput(JSON.stringify({status:'ok'})).setMimeType(ContentService.MimeType.JSON);
}
function pingBackend() { SpreadsheetApp.getActive().toast('OK'); }
