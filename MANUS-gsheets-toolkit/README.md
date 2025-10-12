# MANUS GSheets Toolkit

Two flavors:
- `esm/` — Node 18+, ESM (google-auth-library v9, googleapis latest)
- `cjs/` — Node 16+, CommonJS (pinned lib versions)

Both read envs: `SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY_BASE64`.
**Never commit your raw JSON key**. Base64 the private key only.
