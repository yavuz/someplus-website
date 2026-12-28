/**
 * Kök düzen <html lang="tr"> yazar; statik çıktıda dili sayfaya göre değiştirmenin yolu yok.
 * Derlemeden sonra yabancı dildeki sayfaların etiketini düzeltir ("npm run build" çalıştırır).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const folders = { en: 'en', 'fr/papers': 'fr', 'ru/papers': 'ru' };

/** Etiketi ve React'in aynı etiketi anlatan verisini birlikte değiştirir. */
export const setLang = (html, lang) =>
  html.replace('<html lang="tr"', `<html lang="${lang}"`).replace(/(\\"html\\",null,\{\\"lang\\":\\")tr(\\")/, `$1${lang}$2`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = new URL('../out/', import.meta.url).pathname;
  let count = 0;
  for (const [folder, lang] of Object.entries(folders)) {
    for (const path of readdirSync(join(out, folder), { recursive: true })) {
      if (!path.endsWith('.html')) continue;
      const file = join(out, folder, path);
      const html = readFileSync(file, 'utf8');
      const next = setLang(html, lang);
      if (next !== html) {
        writeFileSync(file, next);
        count += 1;
      }
    }
  }
  console.log(`html lang: ${count} sayfa`);
}
