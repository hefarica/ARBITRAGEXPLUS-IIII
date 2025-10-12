/** Apps Script para Google Sheets — ARBITRAGEXPLUS-IIII */
const APP_NAME = "ARBITRAGEXPLUS";
/** Propiedades: BACKEND_URL, API_KEY deben estar en Script Properties */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('⚡ ' + APP_NAME)
    .addItem('Push Config', 'pushConfig')
    .addItem('Refresh Pools', 'refreshPools')
    .addItem('Sync Thresholds', 'syncThresholds')
    .addSeparator()
    .addItem('Clear Exec Queue', 'clearQueue')
    .addToUi();
}

function _cfg() {
  const props = PropertiesService.getScriptProperties();
  const BACKEND_URL = props.getProperty('BACKEND_URL');
  const API_KEY = props.getProperty('API_KEY');
  if (!BACKEND_URL || !API_KEY) throw new Error('BACKEND_URL / API_KEY no configurados');
  return { BACKEND_URL, API_KEY };
}
function _post(path, body) {
  const { BACKEND_URL, API_KEY } = _cfg();
  const url = BACKEND_URL + path;
  const payload = body ? JSON.stringify(body) : null;
  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: payload,
    headers: {'x-api-key': API_KEY},
    muteHttpExceptions: true
  });
  return res.getContentText();
}

function pushConfig() {
  const sheetId = SpreadsheetApp.getActiveSpreadsheet().getId();
  const out = _post('/sheets/push-config', { spreadsheetId: sheetId, trigger: 'manual' });
  SpreadsheetApp.getActive().toast('PushConfig: ' + out);
}
function refreshPools(){ SpreadsheetApp.getActive().toast(_post('/sheets/refresh-pools')); }
function syncThresholds(){ SpreadsheetApp.getActive().toast(_post('/sheets/sync-thresholds')); }
function clearQueue(){ SpreadsheetApp.getActive().toast(_post('/exec/clear-queue')); }

/** Custom function: JSONFIELDS(range_or_json, fieldPath)
 *  fieldPath ejemplo: "routes[0].path" o "dexes.*.name"
 */
function JSONFIELDS(input, fieldPath) {
  try{
    let obj = input;
    if (typeof input === 'string') {
      obj = JSON.parse(input);
    }
    const parts = fieldPath.split('.');
    const out = _walk(obj, parts);
    if (Array.isArray(out)) {
      return out.map(x => [typeof x === 'object' ? JSON.stringify(x) : x]);
    }
    return [[typeof out === 'object' ? JSON.stringify(out) : out]];
  } catch(e){
    return [['#ERR ' + e.message]];
  }
}
function _walk(node, parts){
  if (!parts.length) return node;
  const head = parts[0];
  const tail = parts.slice(1);
  if (head.endsWith(']')) {
    // array index o wildcard
    const m = head.match(/(.*)\[(.*)\]/);
    const key = m[1];
    const idx = m[2];
    const next = (key ? node[key] : node);
    if (!Array.isArray(next)) return null;
    if (idx === '*') {
      // wildcard -> concat
      return next.map(el => _walk(el, tail)).flat();
    } else {
      const i = parseInt(idx,10);
      return _walk(next[i], tail);
    }
  }
  // object key
  const next = node ? node[head] : null;
  return _walk(next, tail);
}
