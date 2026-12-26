const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const android = path.join(root, 'android');
const type = process.argv[2] === 'release' ? 'release' : 'debug';
const { expo } = require('../app.json');
const run = (cmd, cwd = root) =>
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, EXPO_NO_GIT_STATUS: '1' } });

// Creates the Android project with the app name and logo from app.json
run('npx expo prebuild --platform android --clean');

const sdkCandidates = [
  process.env.ANDROID_HOME,
  process.env.ANDROID_SDK_ROOT,
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
  process.platform === 'win32' ? 'C:\\Android\\Sdk' : null,
].filter(Boolean);
const sdk = sdkCandidates.find((candidate) => fs.existsSync(candidate));
if (!sdk) {
  throw new Error('Android SDK not found. Set ANDROID_HOME or ANDROID_SDK_ROOT.');
}
fs.writeFileSync(
  path.join(android, 'local.properties'),
  `sdk.dir=${sdk.replace(/\\/g, '\\\\')}\n`,
);
process.env.ANDROID_HOME = sdk;
process.env.ANDROID_SDK_ROOT = sdk;

if (type === 'debug') {
  // Put the JavaScript inside the APK so it runs without the dev server
  const file = path.join(android, 'app', 'build.gradle');
  const gradle = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, gradle.replace(/^react\s*\{/m, '$&\n    debuggableVariants = []'));
}

let signing = '';
const { MR_KEYSTORE, MR_KEYSTORE_PASSWORD, MR_KEY_ALIAS, MR_KEY_PASSWORD } = process.env;
if (type === 'release' && MR_KEYSTORE) {
  if (!MR_KEYSTORE_PASSWORD || !MR_KEY_ALIAS || !MR_KEY_PASSWORD) {
    throw new Error('Set MR_KEYSTORE_PASSWORD, MR_KEY_ALIAS and MR_KEY_PASSWORD');
  }
  signing = Object.entries({
    'store.file': path.resolve(root, MR_KEYSTORE),
    'store.password': MR_KEYSTORE_PASSWORD,
    'key.alias': MR_KEY_ALIAS,
    'key.password': MR_KEY_PASSWORD,
  }).map(([k, v]) => ` "-Pandroid.injected.signing.${k}=${v}"`).join('');
}

const gradlew = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
run(`${gradlew} assemble${type === 'release' ? 'Release' : 'Debug'}${signing}`, android);

const name = `${expo.name.replace(/\s+/g, '-')}-${expo.version}-${type}.apk`;
const out = path.join(root, 'dist', name);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.copyFileSync(path.join(android, 'app', 'build', 'outputs', 'apk', type, `app-${type}.apk`), out);
console.log(`\nAPK ready: ${out}`);
