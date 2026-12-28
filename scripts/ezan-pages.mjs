// Ezan kart ve davet sayfalarını üretir: 5 sayfa × 11 dil. Üretilen index.html dosyaları elle değiştirilmez.
// Kullanım: node scripts/ezan-pages.mjs [dil…]   (dil verilmezse hepsi)
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));
const SITE = 'https://ezan.someplus.work';
const COMPANY = 'https://someplus.work'; // tanıtım ve gizlilik sayfaları orada
const UPDATED = '2026-12-27';

export const LANGUAGES = {
  en: { name: 'English', locale: 'en_US' },
  tr: { name: 'Türkçe', locale: 'tr_TR', fonts: ['jakarta-latin', 'jakarta-latin-ext'] },
  ar: { name: 'العربية', locale: 'ar_AR', fonts: ['vazirmatn-arabic'], rtl: true },
  de: { name: 'Deutsch', locale: 'de_DE' },
  bn: { name: 'বাংলা', locale: 'bn_BD', fonts: ['noto-sans-bengali'] },
  fa: { name: 'فارسی', locale: 'fa_IR', fonts: ['vazirmatn-arabic'], rtl: true },
  fr: { name: 'Français', locale: 'fr_FR' },
  id: { name: 'Bahasa Indonesia', locale: 'id_ID' },
  ur: { name: 'اردو', locale: 'ur_PK', fonts: ['noto-nastaliq-urdu'], rtl: true },
  ms: { name: 'Bahasa Melayu', locale: 'ms_MY' },
  ru: { name: 'Русский', locale: 'ru_RU', fonts: ['manrope-cyrillic', 'manrope-latin'] },
};
// Adresteki ad → metin anahtarlarındaki ad.
export const CARDS = { cuma: 'friday', kandil: 'kandil', ramazan: 'ramadan', bayram: 'eid' };
export const PAGES = [...Object.keys(CARDS), 'ekle'];
const COLORS = ['night', 'indigo', 'amber', 'light'];

const ICONS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v7.5h14V12',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18',
  download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14',
  close: 'M6 6l12 12M18 6L6 18',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const e = text => String(text).replace(/[&<>"']/g, sign => `&#${sign.charCodeAt(0)};`);
const read = file => readFileSync(path.join(PUBLIC, file), 'utf8');
const prefix = lang => (lang === 'tr' ? '' : `/${lang}`);
export const address = (lang, page) => `${prefix(lang)}/${page}/`;
// Dosyanın public/ içindeki yeri. ezan.someplus.work adreslerini bu dosyalara nginx eşler (server/ezan-site/).
export const file = (lang, page) => `${prefix(lang)}/ezan/${page}/index.html`.slice(1);

function asset(file) {
  return `/${file}?v=${createHash('sha1').update(read(file)).digest('hex').slice(0, 10)}`;
}

function loadTexts(lang) {
  const all = JSON.parse(read(`ezan/i18n/${lang}.json`));
  const wanted = JSON.parse(read('ezan/i18n/tr.json'));
  const missing = ['common', 'card', 'invite', 'app'].flatMap(section =>
    Object.keys(wanted[section]).filter(key => !all[section]?.[key]?.trim()).map(key => `${section}.${key}`));
  if (missing.length) throw new Error(`${lang}.json: ${missing.length} metin eksik: ${missing.join(', ')}`);
  return all;
}

// JavaScript kapalıyken de bağlantı kampanya etiketi taşısın; biçimi yalnız store.js bilir.
function storeLinks(campaign) {
  const window = {};
  vm.runInNewContext(read('ezan/store.js'), {
    window, URLSearchParams, navigator: { userAgent: '' }, location: { search: '' }, document: { currentScript: null },
  });
  return { apple: window.ezanStore.appStore(campaign), google: window.ezanStore.playStore(campaign) };
}
const stores = links => `<div class="stores">
<a class="btn store" href="${e(links.apple)}" data-store="apple" target="_blank" rel="noopener"><span>App Store</span></a>
<a class="btn store" href="${e(links.google)}" data-store="google" target="_blank" rel="noopener"><span>Google Play</span></a>
</div>`;

const promo = (title, tagline, links, attrs = '') => `<section class="app-promo"${attrs}>
<img src="/images/ezan/icon.png" width="64" height="64" alt="">
<div><h2>${e(title)}</h2><p>${e(tagline)}</p></div>
${stores(links)}
</section>`;

function cardMain(kind, texts, links, lang) {
  const { card, app, common } = texts;
  const messages = Object.keys(app).filter(key => new RegExp(`^${kind}\\d+$`).test(key));
  return `<nav class="kinds" aria-label="${e(card.kinds)}"><ul role="list">
${Object.entries(CARDS).map(([slug, key]) =>
    `<li><a href="${address(lang, slug)}"${key === kind ? ' aria-current="page"' : ''}>${e(card[key])}</a></li>`).join('\n')}
</ul></nav>
<noscript><p class="card">${e(card.noScript)}</p></noscript>
<div class="maker">
<div class="card">
<fieldset class="field">
<legend>${e(card.messageLabel)}</legend>
<div class="choices">
${messages.map((key, index) =>
    `<label class="choice"><input type="radio" name="message" value="${e(app[key])}" autocomplete="off"${index ? '' : ' checked'}><span>${e(app[key])}</span></label>`).join('\n')}
<label class="choice"><input type="radio" name="message" value="" id="own" autocomplete="off"><span id="own-label">${e(app.ownMessage)}</span></label>
</div>
<textarea id="own-text" rows="3" aria-labelledby="own-label" placeholder="${e(card.ownPlaceholder)}" autocomplete="off" enterkeyhint="done"></textarea>
</fieldset>
<div class="field">
<label for="name">${e(card.nameLabel)}</label>
<input type="text" id="name" placeholder="${e(card.namePlaceholder)}" autocomplete="off" autocapitalize="words" enterkeyhint="done">
</div>
<fieldset class="field">
<legend>${e(card.colorLabel)}</legend>
<div class="colors">
${COLORS.map((color, index) =>
    `<label class="choice color"><input type="radio" name="color" value="${color}" autocomplete="off"${index ? '' : ' checked'}><i class="swatch ${color}"></i><span>${e(app[color])}</span></label>`).join('\n')}
</div>
</fieldset>
<p class="privacy">${e(card.privacyNote)}</p>
</div>
<section class="card result">
<h2>${e(card.previewLabel)}</h2>
<div class="story" id="preview"></div>
<p class="form-error" id="error" role="alert"></p>
<p class="hold" id="hold" hidden>${e(card.holdToSave)}</p>
<div class="stack">
<button type="button" class="btn primary" id="share" hidden>${icon('share')}<span>${e(card.shareCard)}</span></button>
<button type="button" class="btn primary" id="save" hidden>${icon('download')}<span>${e(card.saveCard)}</span></button>
</div>
</section>
</div>
${promo(card[`app${kind[0].toUpperCase()}${kind.slice(1)}`], common.appTagline, links)}`;
}

function inviteMain({ invite, common }, links) {
  return `<noscript><p class="card">${e(invite.noScript)}</p></noscript>
<section class="card" id="details" hidden>
<p class="city"><span>${e(invite.city)}</span><strong id="city" dir="auto"></strong></p>
<div class="stack" id="open-box">
<a class="btn primary" id="open">${e(invite.openInApp)}</a>
<p class="hint">${e(invite.needsUpdate)}</p>
</div>
</section>
<section class="card" id="steps">
<h2>${e(invite.stepsTitle)}</h2>
<ol class="steps">
<li><p>${e(invite.step1)}</p>
${stores(links)}</li>
<li><p>${e(invite.step2)}</p></li>
</ol>
</section>
<p class="privacy" id="note">${e(invite.privacyNote)}</p>
${promo(common.getApp, common.appTagline, links, ' id="promo" hidden')}`;
}

export function render(lang, page) {
  const texts = loadTexts(lang);
  const { name, locale, fonts = ['jakarta-latin'], rtl } = LANGUAGES[lang];
  const { common, card, invite } = texts;
  const kind = CARDS[page];
  const title = kind ? card[`${kind}Title`] : invite.pageTitle;
  const intro = kind ? card.intro : invite.intro;
  const campaign = kind ? { source: 'web', medium: 'web', campaign: page } : { source: 'app', medium: 'invite', campaign: 'invite' };
  const links = storeLinks(campaign);
  const data = kind
    ? { lang, page, kind, campaign, label: card[kind], errorDraw: card.errorDraw }
    : { campaign, title: invite.title, intro, invalidTitle: invite.invalidTitle, invalidText: invite.invalidText };
  const csp = [
    "default-src 'self'",
    "script-src 'self' https://stats.listln.com",
    "connect-src 'self' https://stats.listln.com",
    "img-src 'self' data: blob:",
    "style-src 'self'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  return `<!doctype html>
<!-- scripts/ezan-pages.mjs üretti; elle değiştirme. -->
<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)} · Ezan</title>
<meta name="description" content="${e(intro)}">
${kind ? `<link rel="canonical" href="${SITE}${address(lang, page)}">
${Object.keys(LANGUAGES).map(code => `<link rel="alternate" hreflang="${code}" href="${SITE}${address(code, page)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${address('en', page)}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#1E5B52">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
<meta name="apple-itunes-app" content="app-id=713708943">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ezan">
<meta property="og:title" content="${e(kind ? title : invite.previewTitle)}">
<meta property="og:description" content="${e(kind ? card.previewDescription : invite.previewDescription)}">
<meta property="og:locale" content="${locale}">
<meta property="og:url" content="${SITE}${address(lang, page)}">
<meta property="og:image" content="${SITE}/images/ezan/icon.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">
<link rel="icon" type="image/png" href="/images/ezan/icon.png">
<link rel="apple-touch-icon" href="/images/ezan/icon.png">
${fonts.map(font => `<link rel="preload" href="/ezan/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${asset('ezan/hatim/hatim.css')}">
<link rel="stylesheet" href="${asset('ezan/pages/pages.css')}">
<script src="/site-analytics.js" defer></script>
<script src="https://stats.listln.com/script.js" defer data-website-id="1e26cc16-defc-4570-a7b8-d5c0213dbc12" data-domains="ezan.someplus.work" data-do-not-track="true" data-before-send="someplusBeforeTrack"></script>
<script src="${asset('ezan/store.js')}" defer></script>
<script src="${asset(`ezan/pages/${kind ? 'card' : 'invite'}.js`)}" defer></script>
</head>
<body>
<header class="hero"><div class="wrap">
<div class="hero-bar">
<span class="brand"><img src="/images/ezan/icon.png" width="36" height="36" alt="">Ezan</span>
<a class="language" id="language" href="#languages" aria-haspopup="dialog" aria-label="${e(`${common.language}: ${name}`)}">${icon('globe')}<span>${name}</span></a>
</div>
<div class="hero-body">
<h1 id="title" tabindex="-1">${e(title)}</h1>
<p class="lead" id="lead">${e(intro)}</p>
</div>
</div></header>
<main class="wrap">
${kind ? cardMain(kind, texts, links, lang) : inviteMain(texts, links)}
<footer><a class="text-link" href="${COMPANY}/privacy/ezan/${lang === 'tr' ? '' : '#en'}" target="_blank" rel="noopener">${e(common.privacyPolicy)}</a></footer>
</main>
<dialog class="sheet" id="languages" aria-labelledby="languages-title"><div class="sheet-body">
<div class="sheet-head"><h2 id="languages-title">${e(common.language)}</h2><a class="icon-btn" id="languages-close" href="#" role="button" aria-label="${e(common.close)}">${icon('close')}</a></div>
<ul class="languages" role="list">
${Object.entries(LANGUAGES).map(([code, item]) =>
    `<li><a href="${address(code, page)}" lang="${code}" hreflang="${code}" dir="auto"${code === lang ? ' aria-current="true"' : ''}><span>${item.name}</span>${code === lang ? icon('check') : ''}</a></li>`).join('\n')}
</ul>
</div></dialog>
<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

/** ezan.someplus.work/sitemap.xml: kart sayfaları, her biri öteki dilleriyle. */
export function sitemap() {
  const codes = Object.keys(LANGUAGES);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- scripts/ezan-pages.mjs üretti; elle değiştirme. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(CARDS).flatMap(page => codes.map(lang => `<url>
<loc>${SITE}${address(lang, page)}</loc>
${codes.map(code => `<xhtml:link rel="alternate" hreflang="${code}" href="${SITE}${address(code, page)}"/>`).join('\n')}
<lastmod>${UPDATED}</lastmod>
</url>`)).join('\n')}
</urlset>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const langs = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(LANGUAGES);
  const failed = [];
  for (const lang of langs) {
    try {
      if (!LANGUAGES[lang]) throw new Error(`${lang}: bilinmeyen dil`);
      for (const page of PAGES) {
        const target = path.join(PUBLIC, file(lang, page));
        const html = render(lang, page);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, html);
      }
    } catch (error) {
      failed.push(error.message);
    }
  }
  writeFileSync(path.join(PUBLIC, 'ezan/sitemap.xml'), sitemap());
  console.log(`${(langs.length - failed.length) * PAGES.length} sayfa yazıldı`);
  if (failed.length) {
    console.error(failed.join('\n'));
    process.exitCode = 1;
  }
}
