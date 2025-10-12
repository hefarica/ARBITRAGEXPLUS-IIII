// GAS menu & endpoints
function onOpen(){SpreadsheetApp.getUi().createMenu('⚡ ARBITRAGEXPLUS').addItem('Push Config','pushConfig').addToUi();}
function pushConfig(){return 'OK';}