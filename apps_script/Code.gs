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



/**
 * Función para obtener valores de un rango nombrado en la hoja de cálculo.
 * @param {string} namedRangeName El nombre del rango nombrado.
 * @return {Array<Array<any>>} Los valores del rango nombrado.
 */
function getNamedRangeValues(namedRangeName) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const namedRange = spreadsheet.getRangeByName(namedRangeName);
  if (!namedRange) {
    throw new Error(`Rango nombrado '${namedRangeName}' no encontrado.`);
  }
  return namedRange.getValues();
}

/**
 * Función para establecer validaciones de datos en un rango específico.
 * @param {string} sheetName El nombre de la hoja.
 * @param {string} rangeA1 La notación A1 del rango.
 * @param {Array<string>} values Los valores permitidos para la validación de lista.
 */
function setDataValidation(sheetName, rangeA1, values) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) throw new Error(`Hoja '${sheetName}' no encontrada.`);

  const range = sheet.getRange(rangeA1);
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values)
    .setAllowInvalid(false)
    .setHelpText('Seleccione un valor de la lista.')
    .build();
  range.setDataValidation(rule);
}

/**
 * Función para configurar disparadores (triggers) basados en eventos.
 * Por ejemplo, un disparador al editar la hoja para validar datos o ejecutar acciones.
 */
function setupTriggers() {
  // Eliminar disparadores existentes para evitar duplicados
  const allTriggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < allTriggers.length; i++) {
    ScriptApp.deleteTrigger(allTriggers[i]);
  }

  // Crear un disparador al editar la hoja
  ScriptApp.newOnEditTrigger(onEditHandler)
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onEdit()
    .create();

  // Crear un disparador de tiempo para sincronizar periódicamente (ej. cada hora)
  ScriptApp.newTrigger("syncDataPeriodically")
    .timeBased()
    .everyHours(1)
    .create();
}

/**
 * Manejador de eventos para ediciones en la hoja de cálculo.
 * @param {GoogleAppsScript.Events.SheetsOnEdit} e El objeto de evento de edición.
 */
function onEditHandler(e) {
  const range = e.range;
  const sheet = range.getSheet();
  const sheetName = sheet.getName();
  const row = range.getRow();
  const col = range.getColumn();
  const oldValue = e.oldValue;
  const newValue = e.value;

  // Ejemplo de validación: Asegurar que la columna B de la hoja 'Parametros' solo contenga números
  if (sheetName === 'Parametros' && col === 2) {
    if (isNaN(parseFloat(newValue))) {
      SpreadsheetApp.getActive().toast('Error: El valor en la columna B debe ser un número.', 'Validación de Datos', 5);
      range.setValue(oldValue); // Revertir al valor anterior
    }
  }

  // Ejemplo de automatización: Si se edita una celda específica, ejecutar 'pushConfig'
  if (sheetName === 'Config' && row === 1 && col === 2) { // Suponiendo que la celda B1 de la hoja 'Config' es un interruptor
    if (newValue === 'TRUE') {
      pushConfig();
      SpreadsheetApp.getActive().toast('Configuración enviada automáticamente.', 'Automatización', 5);
    }
  }
}

/**
 * Función que se ejecuta periódicamente para sincronizar datos.
 */
function syncDataPeriodically() {
  try {
    refreshPools();
    syncThresholds();
    SpreadsheetApp.getActive().toast('Sincronización periódica completada.', 'Automatización', 5);
  } catch (e) {
    SpreadsheetApp.getActive().toast('Error en la sincronización periódica: ' + e.message, 'Error', 10);
  }
}

/**
 * Función para inicializar la configuración avanzada al abrir la hoja.
 */
function onInstall() {
  onOpen();
  setupTriggers();
  // Ejemplo de configuración de validaciones iniciales
  // const availableOptions = ['Option A', 'Option B', 'Option C'];
  // setDataValidation('Algoritmo', 'B4:Z4', availableOptions);
}

// Actualizar la función onOpen para incluir la inicialización de validaciones y triggers
function onOpen_updated() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('⚡ ' + APP_NAME)
    .addItem('Push Config', 'pushConfig')
    .addItem('Refresh Pools', 'refreshPools')
    .addItem('Sync Thresholds', 'syncThresholds')
    .addSeparator()
    .addItem('Clear Exec Queue', 'clearQueue')
    .addSeparator()
    .addItem('Setup Advanced Config', 'onInstall') // Añadir opción para configurar validaciones y triggers
    .addToUi();
}

// Reemplazar la función onOpen original con la actualizada
function onOpen() {
  onOpen_updated();
}

