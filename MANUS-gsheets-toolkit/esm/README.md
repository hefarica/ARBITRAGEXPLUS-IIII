# MANUS GSheets Toolkit (ESM)

**Node 18+**, **TypeScript 5**, **googleapis + google-auth-library (ESM)**

## Setup
1. `cp .env.example .env` and fill `SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY_BASE64`.
2. Share your Google Sheet with the service account email as **Editor**.
3. `npm i`
4. `npm run dev`

## Notes
- Uses `moduleResolution: NodeNext` and ESM imports.
- If your monorepo uses CommonJS, use the **CJS** flavor in `../cjs`.
