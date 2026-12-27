import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { after, before } from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const texts = lang => JSON.parse(read(`public/ezan/i18n/${lang}.json`));

const freePort = () => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});

async function serve(databasePath) {
  const port = await freePort();
  const child = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'public'], {
    cwd: root, stdio: 'ignore', env: { ...process.env, EZAN_HATIM_DB: databasePath },
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(`${base}/site-analytics.js`);
      return { base, stop: () => child.kill() };
    } catch {
      await new Promise(done => setTimeout(done, 50));
    }
  }
  child.kill();
  throw new Error('php -S açılmadı');
}

const TITLE = `Dedem "Ali" & <script>alert('x')</script> için`;
let folder;
let server;
let code;

async function page(query = '', headers = {}) {
  const response = await fetch(`${server.base}/ezan/hatim/${query}`, { headers });
  return { response, html: await response.text() };
}
async function create(title, lang) {
  const day = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const response = await fetch(`${server.base}/api/ezan-hatim.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op: 'create', title, name: 'Ayşe', endDate: day, lang, consent: true }),
  });
  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  return body.code;
}
const bootOf = html => JSON.parse(/<script type="application\/json" id="hatim-data">(.*?)<\/script>/s.exec(html)[1]);
const titleOf = html => /<title>(.*?)<\/title>/s.exec(html)[1];
const meta = (html, name) => new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)">`).exec(html)?.[1];

before(async () => {
  folder = mkdtempSync(join(tmpdir(), 'ezan-hatim-page-'));
  server = await serve(join(folder, 'hatim.sqlite'));
  code = await create(TITLE, 'tr');
});
after(() => {
  server?.stop();
  if (folder) rmSync(folder, { recursive: true, force: true });
});

test('the page is never cached or indexed and leaks no referrer', async () => {
  const { response, html } = await page();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('cdn-cache-control'), 'no-store');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
  assert.match(response.headers.get('vary'), /Accept-Language/);
  assert.equal(meta(html, 'robots'), 'noindex');
  assert.equal(meta(html, 'referrer'), 'strict-origin');
  assert.ok(html.indexOf('name="referrer"') < html.search(/<link|<script/));
});

test('the CSP uses a fresh nonce, no unsafe-inline, and every inline script carries it', async () => {
  const nonces = [];
  for (let i = 0; i < 2; i++) {
    const { response, html } = await page();
    const csp = response.headers.get('content-security-policy');
    const scripts = csp.split('; ').find(part => part.startsWith('script-src'));
    assert.doesNotMatch(csp, /unsafe-/);
    assert.match(scripts, /https:\/\/stats\.listln\.com/);
    assert.match(csp, /connect-src 'self' https:\/\/stats\.listln\.com/);
    assert.match(csp, /img-src 'self' data: blob:/);
    const nonce = /'nonce-([^']+)'/.exec(scripts)[1];
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/json)([^>]*)>/g)];
    assert.equal(inline.length, 1);
    assert.ok(inline[0][1].includes(`nonce="${nonce}"`));
    assert.doesNotMatch(html, /<[a-z][^>]*\s(?:style|on[a-z]+)=/);
    nonces.push(nonce);
  }
  assert.notEqual(nonces[0], nonces[1]);
});

test('language and direction follow ?l=, then Accept-Language, then English', async () => {
  const cases = [
    ['', 'tr-TR,tr;q=0.9,en;q=0.5', 'tr', 'ltr'],
    ['', 'ar-EG,ar;q=0.9', 'ar', 'rtl'],
    ['', 'ja', 'en', 'ltr'],
    ['?l=ur', 'tr', 'ur', 'rtl'],
    ['?l=fa', 'tr', 'fa', 'rtl'],
    ['?l=xx', 'de', 'de', 'ltr'],
    ['?l[]=tr', 'ru', 'ru', 'ltr'],
  ];
  for (const [query, accept, lang, dir] of cases) {
    const { html } = await page(query, { 'Accept-Language': accept });
    assert.ok(html.includes(`<html lang="${lang}" dir="${dir}">`), `${query} ${accept}`);
    assert.equal(titleOf(html), `${texts(lang).hatim.pageTitle} · Ezan`);
    assert.equal(bootOf(html).lang, lang);
  }
});

test('each language preloads only its own fonts, and all of them exist', async () => {
  const expected = {
    en: ['jakarta-latin'], tr: ['jakarta-latin', 'jakarta-latin-ext'], ru: ['manrope-cyrillic', 'manrope-latin'],
    ar: ['vazirmatn-arabic'], fa: ['vazirmatn-arabic'], bn: ['noto-sans-bengali'], ur: ['noto-nastaliq-urdu'],
  };
  for (const [lang, fonts] of Object.entries(expected)) {
    const { html } = await page(`?l=${lang}`);
    assert.deepEqual([...html.matchAll(/rel="preload" href="\/ezan\/fonts\/([^"]+)\.woff2"/g)].map(match => match[1]), fonts);
  }
  for (const [, file] of read('public/ezan/hatim/hatim.css').matchAll(/url\("(\/ezan\/fonts\/[^"]+)"\)/g)) {
    assert.ok(readFileSync(new URL(`public${file}`, root)).length > 0);
  }
});

test('the preview shows the khatm in its own language, escaped, but the title never does', async () => {
  const { response, html } = await page(`?k=${code}&l=en`);
  assert.equal(response.status, 200);
  assert.equal(titleOf(html), 'Shared khatm · Ezan');
  assert.equal(meta(html, 'og:title'), 'Dedem &quot;Ali&quot; &amp; &lt;script&gt;alert(&#039;x&#039;)&lt;/script&gt; için');
  assert.doesNotMatch(html, /<script>alert/);
  assert.equal(html.split('Dedem').length, 2);
  assert.equal(meta(html, 'og:description'), texts('tr').hatim.previewDescription);
  assert.equal(meta(html, 'og:locale'), 'tr_TR');
  assert.equal(meta(html, 'og:url'), `https://ezan.someplus.work/hatim/?k=${code}`);
  assert.equal(meta(html, 'og:image'), 'https://ezan.someplus.work/images/ezan/icon.png');
  assert.equal(meta(html, 'twitter:card'), 'summary');
  assert.equal(meta(html, 'apple-itunes-app'), 'app-id=713708943');
  const boot = bootOf(html);
  assert.equal(boot.view, 'table');
  assert.equal(boot.code, code);
  assert.equal(boot.shareTexts.shareMessage, texts('tr').hatim.shareMessage);
  assert.equal(boot.texts.hatim.shareMessage, texts('en').hatim.shareMessage);
});

test('without a code the preview invites to create, in the page language', async () => {
  const { html } = await page('?l=de');
  const german = texts('de').hatim;
  const plain = value => value.replaceAll('&#039;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  assert.equal(plain(meta(html, 'og:title')), german.createTitle);
  assert.equal(plain(meta(html, 'og:description')), german.createIntro);
  assert.equal(bootOf(html).view, 'create');
});

test('unknown, empty and malformed codes answer 404 with the not-found screen', async () => {
  for (const query of ['?k=zzzzzzzzzz', '?k=', '?k[]=x', `?k=${encodeURIComponent('"><script>')}`]) {
    const { response, html } = await page(`${query}&l=en`);
    assert.equal(response.status, 404, query);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.ok(html.includes(`<h1>${texts('en').hatim.notFoundTitle}</h1>`));
    assert.equal(bootOf(html).view, 'notFound');
    assert.equal(bootOf(html).code, '');
  }
});

test('a missing database answers 503 with the error text', async () => {
  const broken = await serve(join(folder, 'yok', 'hatim.sqlite'));
  try {
    const response = await fetch(`${broken.base}/ezan/hatim/?l=en`);
    assert.equal(response.status, 503);
    assert.ok((await response.text()).includes(texts('en').hatim.errorServer));
  } finally {
    broken.stop();
  }
});

test('assets carry their modification time, because the CDN keeps them for long', async () => {
  const { html } = await page();
  assert.match(html, /href="\/ezan\/hatim\/hatim\.css\?v=[1-9]\d+"/);
  assert.match(html, /src="\/ezan\/hatim\/hatim\.js\?v=[1-9]\d+"/);
});

test('analytics loads once, after the script that hides the admin key', async () => {
  const { html } = await page(`?k=${code}`);
  const guard = html.indexOf('src="/site-analytics.js"');
  const tracker = html.indexOf('src="https://stats.listln.com/script.js"');
  assert.equal(html.split('src="/site-analytics.js"').length, 2);
  assert.equal(html.split('src="https://stats.listln.com/script.js"').length, 2);
  assert.ok(html.indexOf('ezanHatimAdmin:') > 0 && html.indexOf('ezanHatimAdmin:') < guard && guard < tracker);
  assert.match(html, /data-domains="ezan\.someplus\.work" data-do-not-track="true" data-before-send="someplusBeforeTrack"/);
});

test('the admin key moves from the address to storage', async () => {
  const { html } = await page(`?k=${code}`);
  const source = /<script nonce="[^"]+">(.*?)<\/script>/s.exec(html)[1];
  const key = '0123456789abcdef0123456789abcdef';
  const open = (hash, storage) => {
    const window = {};
    const calls = [];
    vm.runInNewContext(source, {
      window, URLSearchParams, Event,
      location: { hash, search: `?k=${code}&l=tr`, pathname: '/hatim/' },
      history: { state: null, replaceState: (state, title, url) => calls.push(url) },
      localStorage: storage, dispatchEvent() {}, addEventListener() {},
    });
    return { window, calls };
  };
  const saved = {};
  const ok = open(`#y=${key}`, { setItem: (name, value) => { saved[name] = value; } });
  assert.deepEqual(saved, { [`ezanHatimAdmin:${code}`]: key });
  assert.deepEqual(ok.calls, [`/hatim/?k=${code}&l=tr`]);

  const blocked = open(`#y=${key}`, { setItem() { throw new Error('kapalı'); } });
  assert.equal(blocked.window.ezanHatimKeys[code], key);
  assert.equal(blocked.calls.length, 1);

  const cut = open('#y=0123', { setItem() { assert.fail('eksik anahtar saklanmaz'); } });
  assert.equal(cut.calls.length, 1);
  assert.equal(open('', {}).calls.length, 0);
});

test('analytics receives neither the code nor the admin key', () => {
  const window = {};
  vm.runInNewContext(read('public/site-analytics.js'), { window, URL, URLSearchParams });
  const address = 'https://ezan.someplus.work/hatim/?k=abcdefgh23&l=tr#y=0123456789abcdef0123456789abcdef';
  const sent = window.someplusBeforeTrack('event', { url: address, referrer: address, title: 'Ortak hatim · Ezan' });
  assert.equal(sent.url, 'https://ezan.someplus.work/hatim/');
  assert.equal(sent.referrer, 'https://ezan.someplus.work/hatim/');
  assert.doesNotMatch(JSON.stringify(sent), /abcdefgh23|0123456789abcdef/);
});

test('events carry a fixed name and nothing else', () => {
  const script = read('public/ezan/hatim/hatim.js');
  assert.deepEqual([...script.matchAll(/umami\?\.\w+\(([^)]*)\)/g)].map(match => match[1]), ['name']);
  const names = [...script.matchAll(/\btrack\('([^']*)'\)/g)].map(match => match[1]);
  assert.equal(names.length, [...script.matchAll(/\btrack\(/g)].length - 1);
  assert.deepEqual([...new Set(names)].sort(), [
    'ezan_app_store_click', 'ezan_google_play_click', 'ezan_hatim_claim',
    'ezan_hatim_complete_share', 'ezan_hatim_create', 'ezan_hatim_open_app',
  ]);
});

test('texts used by the page exist, every hatim text is used, and data never becomes HTML', () => {
  const script = read('public/ezan/hatim/hatim.js');
  const shell = read('public/ezan/hatim/index.php');
  const english = texts('en');
  const used = { hatim: new Set(), common: new Set() };
  for (const [, group, key] of script.matchAll(/\b([hc])\('(\w+)'/g)) used[group === 'h' ? 'hatim' : 'common'].add(key);
  for (const [, group, key] of script.matchAll(/\btexts\.(hatim|common)\.(\w+)/g)) used[group].add(key);
  for (const [, key] of script.matchAll(/\bshareTexts\.(\w+)/g)) used.hatim.add(key);
  for (const [, group, key] of shell.matchAll(/exts\['(hatim|common)'\]\['(\w+)'\]/g)) used[group].add(key);
  for (const group of ['hatim', 'common']) {
    for (const key of used[group]) assert.equal(typeof english[group][key], 'string', `${group}.${key} yok`);
  }
  assert.deepEqual(Object.keys(english.hatim).filter(key => !used.hatim.has(key)), []);
  assert.doesNotMatch(script, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});

test('juz starts cover all 30 juz in Quran order', () => {
  const source = /JUZ_STARTS = (\[.*?\]);/s.exec(read('public/ezan/hatim/hatim.js'))[1];
  const starts = vm.runInNewContext(source);
  assert.equal(starts.length, 30);
  assert.equal(JSON.stringify([starts[0], starts[1], starts[29]]), '[[1,1],[2,142],[78,1]]');
  for (let i = 1; i < 30; i++) {
    assert.ok(starts[i][0] > starts[i - 1][0] || (starts[i][0] === starts[i - 1][0] && starts[i][1] > starts[i - 1][1]));
  }
});
