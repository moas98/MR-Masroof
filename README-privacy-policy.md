# MR Masroof Privacy Policy

The bilingual privacy policy is served by the Cloudflare Worker in `privacy-policy/worker.js`.

## Public URL

https://privacy.mohammedalsaigh.dev/

## Data practices described

- Financial records and app preferences are stored locally on the user's device.
- The app requests public USD exchange rates from ExchangeRate-API; that provider may receive the request's IP address and technical metadata, but the app does not send transaction data.
- Biometric authentication is delegated to Android, notifications are local, and exports are shared only when the user chooses a destination.
- The app has no ads, analytics, tracking, or developer-operated account/data server.
- Android system backups and Cloudflare's delivery of this policy page are disclosed.

## Deployment and verification

The Worker is deployed in the owner's Cloudflare account as `mr-masroof-privacy-policy` and served at `privacy.mohammedalsaigh.dev`. Update the policy in `privacy-policy/worker.js` and deploy that module to the same Worker using an authenticated Cloudflare account connection.

Verify the public page with:

```powershell
Invoke-WebRequest -Method Get https://privacy.mohammedalsaigh.dev/ |
  Select-Object StatusCode, Headers
```

The root and `/privacy-policy` paths support `GET` and `HEAD`; other paths return `404`, and other methods return `405`. The Postman 2.1 collection in `postman/MR-Masroof-Privacy-Policy.postman_collection.json` checks those responses and the published policy content. No database or migration is required.
