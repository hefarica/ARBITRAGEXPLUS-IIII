import { SheetsClient } from './sheets-client';

async function main() {
  const client = new SheetsClient();
  const rows = await client.getValues('Hoja 5!A1:K10');
  console.log('rows:', rows.length);
}

main().catch(console.error);
