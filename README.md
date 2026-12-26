# MR Masroof (مصروف)
## English
Install Node LTS, then `npm install`. Run: `npm run android` or `npm run ios` (open with Expo Go or a simulator; iOS simulator needs macOS).
APK: create a free Expo account, `npx eas-cli login`, then `npm run export:apk` and download from the link. Local build (`export:apk:local`) needs the Android SDK and Linux/macOS.
## العربية
ثبّت Node ثم نفّذ `npm install`. للتشغيل: `npm run android` أو `npm run ios`.
لبناء APK: أنشئ حساب Expo، ثم `npx eas-cli login`، ثم `npm run export:apk`. حمّل الملف من الرابط الظاهر.

## Build the APK on your computer / بناء التطبيق على جهازك
Needs JDK 17 and Android Studio (SDK), with `ANDROID_HOME` set.
- `npm run build:apk`: test APK
- `npm run build:apk:release`: release APK

Files are saved in `dist/`. الملفات تُحفظ في مجلد `dist`.

### Google Play Store / متجر Google Play
Build a store-ready Android App Bundle (AAB) with:
```
npx eas-cli build --platform android --profile production
```
Download the AAB from the EAS build link, then upload it in the app's Google Play Console release. The `production` EAS profile is configured for store bundles; `preview` remains an internal APK.
Privacy policy: https://privacy.mohammedalsaigh.dev/ (see [README-privacy-policy.md](./README-privacy-policy.md)).

### Sign with your own key (PowerShell)
```
keytool -genkeypair -v -keystore mr-release.keystore -alias mr -keyalg RSA -keysize 2048 -validity 10000
$env:MR_KEYSTORE="mr-release.keystore"; $env:MR_KEY_ALIAS="mr"
$env:MR_KEYSTORE_PASSWORD="your-password"; $env:MR_KEY_PASSWORD="your-password"
npm run build:apk:release
```
Keep the keystore safe; updates need the same key. Changing keys means uninstalling the old app, which deletes its data, so export a backup first.
