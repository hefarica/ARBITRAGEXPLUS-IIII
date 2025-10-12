
/** ===========================
 *  ARBITRAGEXPLUS — Apps Script Completo
 *  Menú, Acciones backend, Arrays, Protección, Validación
 *  ===========================
 */

/** ====== CONFIG (Script Properties) ======
 *  En Apps Script: Project Settings → Script properties:
 *   - BACKEND_URL = https://<tu-bff>
 *   - API_KEY     = <tu-api-key>
 */
function cfg_(k){ return PropertiesService.getScriptProperties().getProperty(k); }

function http_(path, method, payloadObj) {
  const url   = cfg_("BACKEND_URL") + path;
  const hdrs  = {"Content-Type":"application/json","x-api-key":cfg_("API_KEY")};
  const opts  = {method: method || "get", headers: hdrs, muteHttpExceptions: true};
  if (payloadObj) opts.payload = JSON.stringify(payloadObj);
  const res = UrlFetchApp.fetch(url, opts);
  if (res.getResponseCode() >= 400) throw new Error(res.getContentText());
  return JSON.parse(res.getContentText() || "{}");
}

/** ====== MENÚ ====== */
function onOpen(){
  SpreadsheetApp.getUi().createMenu("⚡ ARBITRAGEXPLUS")
    .addItem("Push Config","pushConfig")
    .addItem("Refresh Pools","refreshPools")
    .addItem("Sync Thresholds","syncThresholds")
    .addSeparator()
    .addItem("Clear Exec Queue","clearQueue")
    .addItem("Rebuild NamedRanges","buildNamedRanges")
    .addItem("Apply Validations","applyValidations")
    .addItem("Protect Panels","protectPanels")
    .addSeparator()
    .addItem("View Execution Logs","viewExecutionLogs")
    .addItem("View Alerts","viewAlerts")
    .addToUi();
}

/** ====== ACCIONES BACKEND ====== */
function pushConfig(){
  const id = SpreadsheetApp.getActiveSpreadsheet().getId();
  // Asumiendo que el BFF tiene un endpoint para recibir la configuración de Sheets
  // y que este endpoint espera un payload con el spreadsheetId y un trigger.
  http_("/sheets/push-config","post",{ spreadsheetId:id, trigger:"manual" });
  toast_("✅ Config enviada");
}

function refreshPools(){
  const id = SpreadsheetApp.getActiveSpreadsheet().getId();
  http_("/sheets/refresh-pools","post",{ spreadsheetId:id });
  toast_("🔄 Pools en actualización");
}

function syncThresholds(){
  const id = SpreadsheetApp.getActiveSpreadsheet().getId();
  http_("/sheets/sync-thresholds","post",{ spreadsheetId:id });
  toast_("🔄 Thresholds sincronizándose");
}

function clearQueue(){
  http_("/exec/clear-queue","post");
  toast_("🧹 Cola de ejecución limpiada");
}

function toast_(m){ SpreadsheetApp.getActive().toast(m); }

/** ====== ARRAYS (Custom Functions) ======
 *  Insertar en celdas: =ARB_GET_STATUS()
 *  Devuelven matrices (auto-llenado en gris)
 */

// Estado de servicios (para 01_STATUS_PANEL)
function ARB_GET_STATUS(){
  try {
    const data = http_("/status","get");
    return [
      ["service","state","last_heartbeat_iso","latency_ms"],
      ...data.services.map(s=>[s.name, s.state, s.lastHeartbeat, s.latencyMs])
    ];
  } catch(e) {
    return [["Error", e.message, "", ""]];
  }
}

// Rutas armadas (para 03_OPPORTUNITIES / 31_ROUTE_FINAL vista)
function ARB_GET_ROUTES(){
  try {
    const r = http_("/routes/live","get");
    return [
      ["route_id","path","hops","chains","dexes","gap_pct","roi_neto_pct","sharpe","dgdl","fillProb","priority","estado"],
      ...r.routes.map(x=>[
        x.rutaId, x.path, x.hops, x.chains.join("→"), x.dexes.join("→"),
        x.gapPct, x.roiNetoPct, x.sharpe, x.dgdl, x.fillProbPct, x.priority, x.estado
      ])
    ];
  } catch(e) {
    return [["Error", e.message, "", "", "", "", "", "", "", "", "", ""]];
  }
}

// Función personalizada para obtener DEXes
function DEXES() {
  try {
    const r = http_("/dexes","get");
    return [
      ["id","name","chain_id","status"],
      ...r.dexes.map(d=>[d.id, d.name, d.chain_id, d.status])
    ];
  } catch(e) {
    return [["Error", e.message, "", ""]];
  }
}

// Función personalizada para obtener Pools
function POOLS() {
  try {
    const r = http_("/pools","get");
    return [
      ["id","address","token0","token1","tvl_usd","volume_24h"],
      ...r.pools.map(p=>[p.id, p.address, p.token0, p.token1, p.tvl_usd, p.volume_24h])
    ];
  } catch(e) {
    return [["Error", e.message, "", "", "", ""]];
  }
}

// Latencia RPC (07_RPC_LATENCY)
function ARB_GET_RPC_LATENCY(){
  try {
    const r = http_("/rpc/latency","get");
    return [
      ["chain_id","name","provider","region","latency_ms","status"],
      ...r.items.map(i=>[i.chainId,i.name,i.provider,i.region,i.latencyMs,i.status])
    ];
  } catch(e) {
    return [["Error", e.message, "", "", "", ""]];
  }
}

// Alertas (04_ALERTS_BOARD)
function ARB_GET_ALERTS(){
  try {
    const r = http_("/alerts","get");
    return [
      ["ts_iso","severity","source","message","action"],
      ...r.alerts.map(a=>[a.ts,a.severity,a.source,a.message,a.action || ""])
    ];
  } catch(e) {
    return [["Error", e.message, "", "", ""]];
  }
}

// Lectura Pyth (09_PYTH_VERIFICATIONS). Ej: =ARB_GET_PYTH("ETH/USD")
function ARB_GET_PYTH(symbol){
  try {
    const r = http_("/oracles/prices?symbol="+encodeURIComponent(symbol),"get");
    return [
      ["symbol","price","conf","staleness_sec","ok"],
      [r.symbol, r.price, r.conf, r.stalenessSec, r.ok]
    ];
  } catch(e) {
    return [["Error", e.message, "", "", ""]];
  }
}

// Heartbeat manual (si quieres poner un botón en panel)
function ARB_HEARTBEAT(){
  const sh = SpreadsheetApp.getActive().getSheetByName("01_STATUS_PANEL");
  if(sh) sh.getRange("B6").setValue(new Date()); // ejemplo: campo heartbeat SHEETS
  return "ok";
}

// View Execution Logs
function viewExecutionLogs() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let logsSheet = spreadsheet.getSheetByName("50_EXEC_LOG");
  if (!logsSheet) {
    logsSheet = spreadsheet.insertSheet("50_EXEC_LOG");
    logsSheet.appendRow(["ID_Log", "Nivel", "Mensaje", "Servicio_Origen", "Timestamp"]);
  }

  try {
    const logs = http_("/admin/logs","get").logs || [];
    
    // Limpiar hoja existente y escribir nuevos logs
    logsSheet.clearContents();
    logsSheet.appendRow(["ID_Log", "Nivel", "Mensaje", "Servicio_Origen", "Timestamp"]); // Re-añadir encabezados
    logs.forEach(function(log) {
      logsSheet.appendRow([log.id, log.level, log.message, log.service, log.timestamp]);
    });
    toast_("✅ Logs de ejecución actualizados");
  } catch (e) {
    toast_("❌ Error al obtener logs: " + e.message);
  }
}

// View Alerts
function viewAlerts() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let alertsSheet = spreadsheet.getSheetByName("04_ALERTS_BOARD");
  if (!alertsSheet) {
    alertsSheet = spreadsheet.insertSheet("04_ALERTS_BOARD");
    alertsSheet.appendRow(["ID_Alerta", "Tipo", "Mensaje", "Servicio_Origen", "Timestamp", "Estado_Leído"]);
  }

  try {
    const alerts = http_("/alerts","get").alerts || [];
    
    // Limpiar hoja existente y escribir nuevas alertas
    alertsSheet.clearContents();
    alertsSheet.appendRow(["ID_Alerta", "Tipo", "Mensaje", "Servicio_Origen", "Timestamp", "Estado_Leído"]); // Re-añadir encabezados
    alerts.forEach(function(alert) {
      alertsSheet.appendRow([alert.id, alert.type, alert.message, alert.service, alert.timestamp, alert.readStatus]);
    });
    toast_("✅ Alertas actualizadas");
  } catch (e) {
    toast_("❌ Error al obtener alertas: " + e.message);
  }
}

/** ====== RANGOS NOMBRADOS ======
 *  Crea/actualiza NamedRanges base usados por BFF/motores
 */
function buildNamedRanges(){
  const ss = SpreadsheetApp.getActive();
  const defs = [
    {name:"NR_ROUTES_FINAL",  sheet:"31_ROUTE_FINAL", range:"A1:L2000"},
    {name:"NR_PARAMS",        sheet:"27_PARAMS_ARBITRAJE", range:"A1:B100"},
    {name:"NR_STATUS",        sheet:"01_STATUS_PANEL", range:"B3:P8"},
    {name:"NR_EXPORT_JSON",   sheet:"60_CONFIG_EXPORT", range:"A1:B5000"},
    {name:"NR_ALERTS",        sheet:"04_ALERTS_BOARD", range:"A1:E2000"},
    {name:"NR_RPC_LAT",       sheet:"07_RPC_LATENCY", range:"A1:F2000"},
    {name:"NR_PYTH",          sheet:"09_PYTH_VERIFICATIONS", range:"A1:E2000"}
  ];
  
  let created = 0;
  let updated = 0;
  
  defs.forEach(d=>{
    const sh = ss.getSheetByName(d.sheet);
    if(!sh) {
      console.log("Sheet missing: "+d.sheet+" - creating it");
      ss.insertSheet(d.sheet);
      return;
    }
    const r  = sh.getRange(d.range);
    const ex = ss.getNamedRanges().find(n=>n.getName()===d.name);
    if(ex) {
      ex.setRange(r);
      updated++;
    } else {
      ss.setNamedRange(d.name, r);
      created++;
    }
  });
  
  toast_("🏷️ NamedRanges: "+created+" creados, "+updated+" actualizados");
}

/** ====== VALIDACIONES ======
 *  Aplica listas/numéricos/checkbox a inputs (azul)
 */
function applyValidations(){
  const ss = SpreadsheetApp.getActive();
  
  // 20_BLOCKCHAINS
  let sh = ss.getSheetByName("20_BLOCKCHAINS");
  if(sh){
    let vr = SpreadsheetApp.newDataValidation().requireCheckbox().build();
    sh.getRange("C2:C200").setDataValidation(vr); // activo?
    let url = SpreadsheetApp.newDataValidation().requireTextIsUrl().build();
    sh.getRange("D2:E200").setDataValidation(url); // RPCs
  }
  
  // 27_PARAMS_ARBITRAJE numéricos
  sh = ss.getSheetByName("27_PARAMS_ARBITRAJE");
  if(sh){
    let num = SpreadsheetApp.newDataValidation().requireNumber().build();
    sh.getRange("B2:B50").setDataValidation(num);
  }
  
  toast_("✅ Validaciones aplicadas");
}

/** ====== PROTECCIÓN DE PANELES ======
 *  Bloquea edición en hojas de monitoreo
 */
function protectPanels(){
  const ss = SpreadsheetApp.getActive();
  const owners = [Session.getActiveUser().getEmail()]; // opcional: quién puede editar
  const panels = [
    "00_HOME","01_STATUS_PANEL","02_OPERATIONS","03_OPPORTUNITIES",
    "04_ALERTS_BOARD","05_ENGINE_HEALTH","06_EXECUTIONS_LIVE",
    "07_RPC_LATENCY","08_STABLE_MONITOR","09_PYTH_VERIFICATIONS",
    "10_DATA_FEEDS","11_DASH_EXPORT"
  ];
  
  let protected = 0;
  
  panels.forEach(name=>{
    const sh = ss.getSheetByName(name);
    if(!sh) return;
    const p = sh.protect();
    p.setWarningOnly(false);
    p.removeEditors(p.getEditors());
    if (owners.length){ p.addEditors(owners); }
    protected++;
  });
  
  toast_("🔒 "+protected+" paneles protegidos");
}

