// Kart mesajlarını Ezan uygulamasının metinlerinden public/ezan/i18n/<dil>.json içine ("app" bölümü) aktarır.
// Elle değiştirme: kaynak uygulamadadır. Kullanım: node scripts/ezan-app-texts.mjs [Ezan deposunun yolu]
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const repo = process.argv[2] || path.join(homedir(), 'Desktop/works/ios/Ezan');
const LANGS = ['en', 'tr', 'ar', 'de', 'bn', 'fa', 'fr', 'id', 'ur', 'ms', 'ru'];
const KEYS = Object.entries({ friday: 4, kandil: 4, ramadan: 3, eid: 4 })
  .flatMap(([kind, count]) => Array.from({ length: count }, (_, i) => [`${kind}${i + 1}`, `greeting.${kind}.${i + 1}`]))
  .concat([['night', 'Night'], ['indigo', 'Indigo'], ['amber', 'Amber'], ['light', 'Light'], ['ownMessage', 'Write your own message']]);

for (const lang of LANGS) {
  const strings = readFileSync(path.join(repo, 'Ezan', `${lang}.lproj`, 'Localizable.strings'), 'utf8');
  const table = new Map([...strings.matchAll(/^"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)]
    .map(([, key, value]) => [key, value.replace(/\\(["\\])/g, '$1')]));
  const missing = KEYS.filter(([, key]) => !table.get(key));
  if (missing.length) throw new Error(`${lang}: ${missing.map(([, key]) => key).join(', ')}`);

  const file = new URL(`../public/ezan/i18n/${lang}.json`, import.meta.url);
  const { app, ...texts } = JSON.parse(readFileSync(file, 'utf8'));
  const next = { ...texts, app: Object.fromEntries(KEYS.map(([name, key]) => [name, table.get(key)])) };
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
}
console.log(`${LANGS.length} dil, ${KEYS.length} metin`);
