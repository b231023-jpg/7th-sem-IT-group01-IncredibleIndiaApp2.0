import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

const localesDir = 'C:/Users/shiva/Desktop/GP/Incredible India/client/src/i18n/locales';
const expectedLocales = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'ur', 'kn', 'or', 'ml', 'pa', 'as', 'mai', 'kok', 'ne', 'sa', 'sd', 'ks', 'doi', 'brx', 'mni', 'sat'];

let failed = false;
for (const code of expectedLocales) {
  const path = join(localesDir, code + '.json');
  if (!existsSync(path)) {
    console.error(`${code}: locale file missing`);
    failed = true;
  } else {
    try {
      const data = readFileSync(path, 'utf8');
      JSON.parse(data);
    } catch (e) {
      console.error(`${code}: invalid JSON — ${e.message}`);
      failed = true;
    }
  }
}
if (failed) {
  process.exit(1);
} else {
  console.log(`i18n:check passed — all ${expectedLocales.length} locale files verified`);
}