import { SheetsClient } from './sheets-client.js';

async function main() {
  const sheets = new SheetsClient();
  const now = new Date().toISOString();
  await sheets.writeRange('Hoja 5!A10:C10', [[ 'heartbeat', now, 'ok' ]]);
  const values = await sheets.getValues('Hoja 5!A1:K6');
  console.log('Read rows:', values.length);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
