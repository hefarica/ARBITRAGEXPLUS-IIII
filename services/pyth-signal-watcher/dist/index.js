import 'dotenv/config';
import { WebSocketServer } from 'ws';
import { runWatcher } from './pyth.js';
import { bus } from './bus.js';
import { spawn } from 'child_process';
const wss = new WebSocketServer({ port: Number(process.env.WS_PORT || 8088) });
wss.on('connection', (ws) => {
    const f = (m) => ws.readyState === 1 && ws.send(JSON.stringify({ topic: 'signals.best', data: m }));
    bus.on('signals.best', f);
    ws.on('close', () => bus.off('signals.best', f));
});
async function getSheetDataFromPython() {
    return new Promise((resolve, reject) => {
        const pythonProcess = spawn('python3', ['../../scripts/gsheets_client/main.py']);
        let data = '';
        let error = '';
        pythonProcess.stdout.on('data', (chunk) => {
            data += chunk.toString();
        });
        pythonProcess.stderr.on('data', (chunk) => {
            error += chunk.toString();
        });
        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error(`Python script exited with code ${code}: ${error}`);
                return reject(new Error(`Python script failed: ${error}`));
            }
            resolve(data);
        });
    });
}
async function startPythWatcher() {
    try {
        console.log('Fetching initial sheet data from Python script...');
        const sheetData = await getSheetDataFromPython();
        console.log('Sheet data received from Python script:', sheetData);
        // Aquí se debería parsear `sheetData` y extraer la información necesaria
        // para configurar `runWatcher`. Por ahora, se asume que `runWatcher`
        // puede operar sin un `sheetId` directo o que lo obtiene internamente.
        // La lógica de `runWatcher` en `pyth.ts` necesita ser revisada para
        // ver cómo consume la configuración de Sheets.
        // Si `runWatcher` necesita el SPREADSHEET_ID, se puede pasar directamente
        // desde el .env, ya que la integración de Python se encarga de la lectura.
        runWatcher(process.env.SPREADSHEET_ID);
        console.log('Pyth Signal Watcher started with sheet data integration.');
    }
    catch (error) {
        console.error('Failed to start Pyth Watcher due to sheet data error:', error);
    }
}
startPythWatcher();
console.log('Pyth Signal Watcher service started. Initializing sheet data fetch...');
