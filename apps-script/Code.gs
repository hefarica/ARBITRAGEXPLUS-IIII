function onOpen(){SpreadsheetApp.getUi().createMenu('ARBITRAGEXPLUS').addItem('Push config','pushConfig').addItem('Refresh pools','refreshPools').addItem('Sync thresholds','syncThresholds').addToUi();}
function pushConfig(){var ss=SpreadsheetApp.getActiveSpreadsheet(); var json=ss.getSheetByName('OUTPUT JSON').getRange('A1').getValue();}
