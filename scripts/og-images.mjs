/**
 * Uygulama sayfalarının 1200×630 paylaşım görselleri. Başlık, ikon, ekran ve renkler derlenmiş sayfadan okunur:
 *   npm run build && npm run og            (tek görsel: npm run og -- radar-tr)
 * Google Chrome gerekir; sonuç public/images/app-pages/og/ altına yazılır, sonra yeniden derlenir.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'out');
const target = join(root, 'public/images/app-pages/og');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const asset = (path) => pathToFileURL(join(root, 'public', path)).href;
const entities = { amp: '&', '#x27': "'", quot: '"', lt: '<', gt: '>' };
const decode = (text) => text.replace(/&(amp|#x27|quot|lt|gt);/g, (_, name) => entities[name]);

/** Ortak şablondaki sayfa: görselin adresinden bulunur. */
function fromPage(path) {
  const html = readFileSync(join(out, path, 'index.html'), 'utf8');
  const theme = html.match(/style="(--bg:[^"]+)"/)[1];
  const color = (name) => theme.match(new RegExp(`--${name}:([^;]+)`))[1];
  const main = html.slice(html.indexOf('<main'));
  return {
    file: html.match(/og:image" content="[^"]*\/og\/([^"]+)"/)[1],
    name: decode(html.match(/<header[\s\S]*?<img[^>]*\/>([^<]+)</)[1]),
    title: decode(main.match(/<h1>([^<]+)</)[1]),
    icon: html.match(/<header[\s\S]*?<img src="([^"]+)"/)[1],
    shots: [...main.matchAll(/<img src="([^"]+\.webp)"/g)].slice(0, 2).map((match) => match[1]).reverse(),
    background: color('hero-bg'),
    ink: color('hero-ink'),
  };
}

const appIcons = ['ezan', 'solaya', 'potlo', 'teznot', 'okshot', 'radar', 'gundem', 'emeka', 'fishnora', 'plantpace', 'framesake', 'blupo', 'loopika'];
const hub = (file, title) => ({ file, name: 'someplus.work', title, icons: appIcons, background: '#1b5aeb', ink: '#fff' });
const ezan = (file, title, shots) => ({ file, name: 'Ezan', title, icon: '/images/ezan/icon.png', shots: ['home', 'qibla'].map((name) => `${shots}/${name}.webp`), background: '#123f39', ink: '#f6f3ec' });
const solaya = (file, title, shots) => ({ file, name: 'Solaya', title, icon: '/images/solaya/icon.png', shots: ['today', 'week'].map((name) => `${shots}/${name}.webp`), background: '#141627', ink: '#fff' });

const cards = [
  ...['radar', 'teznot', 'emeka', 'okshot', 'framesake', 'blupo', 'loopika'].flatMap((slug) => [slug, `en/${slug}`]),
  'potlo', 'gundem', 'en/australian-papers', 'fr/papers', 'ru/papers',
].map(fromPage).concat(
  // Potlo'nun İngilizce sitesi (potlo.someplus.work) aynı görseli kullanır; kopyası potlo/server/public/assets/og.png.
  { file: 'potlo-en.png', name: 'Potlo', title: 'Split costs, no limits.', icon: '/images/app-pages/icons/potlo.png', shots: ['balances', 'settle'].map((name) => `/images/app-pages/potlo/${name}.webp`), background: '#17795a', ink: '#fff' },
  hub('apps-tr.png', 'Telefonunuzda işe yarayan uygulamalar.'),
  hub('apps-en.png', 'Apps that earn their place on your phone.'),
  ezan('ezan-tr.png', 'Namaz vakitleri, kıble ve Kur’an.', '/images/ezan'),
  ezan('ezan-en.png', 'Prayer times, Qibla and Quran.', '/images/ezan/en'),
  solaya('solaya-tr.png', 'Dışarı çıkmak için en iyi an.', '/images/solaya'),
  solaya('solaya-en.png', 'The best time to be outside.', '/images/solaya/en'),
);

const page = (card) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${asset('fonts/WEB/css/satoshi.css')}">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:${card.background};color:${card.ink};font-family:"Satoshi-Variable",sans-serif}
.copy{position:absolute;left:72px;top:0;height:630px;width:${card.icons ? 560 : 610}px;display:flex;flex-direction:column;justify-content:center}
.name{display:flex;align-items:center;gap:18px;font-size:34px;font-weight:700;letter-spacing:-.02em}
.name img{width:72px;height:72px;border-radius:18px}
h1{margin-top:34px;font-size:${card.title.length > 34 ? 68 : 82}px;line-height:1;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.phone{position:absolute;width:300px;padding:8px;border-radius:48px;background:#0b0b0d;box-shadow:0 0 0 1.5px rgba(255,255,255,.18),0 40px 80px -20px rgba(5,8,20,.5)}
.phone img{display:block;width:100%;border-radius:40px}
.front{left:700px;top:64px}.back{left:968px;top:150px;width:266px}
.icons{position:absolute;left:690px;top:62px;display:grid;grid-template-columns:repeat(4,100px);gap:20px}
.icons img{width:100px;height:100px;border-radius:23px}
</style>
${card.icons ? `<div class="icons">${card.icons.map((name) => `<img src="${asset(`images/apps/${name}.png`)}">`).join('')}</div>` : `<div class="phone back"><img src="${asset(card.shots[1])}"></div><div class="phone front"><img src="${asset(card.shots[0])}"></div>`}
<div class="copy"><div class="name">${card.icon ? `<img src="${asset(card.icon)}">` : ''}${card.name}</div><h1>${card.title}</h1></div>`;

mkdirSync(target, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'og-'));
try {
  for (const card of cards.filter(({ file }) => file.startsWith(process.argv[2] ?? ''))) {
    const source = join(work, 'card.html');
    const shot = join(work, 'card.png');
    writeFileSync(source, page(card));
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, 'profile')}`,
      '--window-size=1200,630', '--virtual-time-budget=2000', `--screenshot=${shot}`, pathToFileURL(source).href], { stdio: 'ignore' });
    await sharp(shot).resize(1200, 630).png({ palette: true, quality: 88 }).toFile(join(target, card.file));
    console.log(card.file);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
