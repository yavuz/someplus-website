import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { address, CARDS, file, LANGUAGES, PAGES, render, sitemap } from '../scripts/ezan-pages.mjs';

const read = path => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const SITE = 'https://ezan.someplus.work';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36';
const EXAMPLE = '#n=Yavuz&c=İstanbul&cc=TR&lat=41.0&lon=29.0&tz=Europe/Istanbul&m=turkey';

// ---------- Üretilen dosyalar ----------

for (const lang of Object.keys(LANGUAGES)) {
  test(`${lang}: beş sayfa güncel, dili ve adresleri doğru`, () => {
    for (const page of PAGES) {
      const path = address(lang, page);
      const html = read(file(lang, page));
      assert.ok(html === render(lang, page), `${path} eski: npm run ezan:pages`);

      const rtl = ['ar', 'fa', 'ur'].includes(lang);
      assert.match(html, new RegExp(`<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}">`));
      assert.match(html, /<title>[^<]+ · Ezan<\/title>/);
      assert.match(html, /<h1[^>]*>[^<]+<\/h1>/);
      assert.match(html, /<noscript><p class="card">[^<]+<\/p><\/noscript>/);
      assert.doesNotMatch(html, /undefined|\[object|NaN|\$\{/);
      // Satır içi betik CSP'ye takılır; yalnız veri bloğu serbest.
      assert.doesNotMatch(html, /<script>|<style|\sstyle="|\son\w+="/);

      const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(match => match[1]);
      const alternates = Object.fromEntries([...html.matchAll(/hreflang="([^"]+)" href="(https:[^"]+)"/g)].map(match => [match[1], match[2]]));
      if (CARDS[page]) {
        assert.deepEqual(canonical, [SITE + path]);
        assert.deepEqual(alternates, {
          ...Object.fromEntries(Object.keys(LANGUAGES).map(code => [code, SITE + address(code, page)])),
          'x-default': `${SITE}/en/${page}/`,
        });
        assert.doesNotMatch(html, /noindex/);
      } else {
        assert.deepEqual([canonical, alternates], [[], {}]);
        assert.match(html, /<meta name="robots" content="noindex">/);
      }
      // {name} yalnız davetin veri bloğunda durur; onu invite.js doldurur.
      const [body, data] = html.split('<script type="application/json" id="page-data">');
      assert.doesNotMatch(body, /\{\w+\}/);
      assert.equal((data.match(/\{\w+\}/g) || []).join(), CARDS[page] ? '' : '{name}');
    }
  });
}

test('adresler kısa ve donmuş, site haritası güncel', () => {
  assert.deepEqual([address('tr', 'cuma'), address('de', 'cuma'), address('ur', 'ekle')], ['/cuma/', '/de/cuma/', '/ur/ekle/']);
  assert.ok(read('ezan/sitemap.xml') === sitemap(), 'sitemap.xml eski: npm run ezan:pages');
  const listed = [...sitemap().matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(listed).size, 44);
  assert.ok(listed.every(url => url.startsWith(`${SITE}/`) && !url.includes('ekle')));
  assert.match(read('ezan/robots.txt'), /^Sitemap: https:\/\/ezan\.someplus\.work\/sitemap\.xml$/m);
});

test('her sayfa öteki dillere ve öteki üç karta düz bağlantı verir', () => {
  for (const page of PAGES) {
    const html = read(file('de', page));
    for (const code of Object.keys(LANGUAGES)) assert.ok(html.includes(`<a href="${address(code, page)}"`), `${page} → ${code}`);
    if (CARDS[page]) for (const other of Object.keys(CARDS)) assert.ok(html.includes(`<li><a href="${address('de', other)}"`));
  }
});

// ---------- Davet: sayfa sahte bir belgede çalışır ----------

function openInvite(hash, agent = IPHONE, search = '') {
  const calls = [];
  const nodes = {};
  const listeners = {};
  function node(dataset = {}) {
    const on = {};
    return {
      dataset, hidden: false, textContent: '', href: '', on,
      addEventListener: (type, task) => { on[type] = task; },
      removeAttribute(name) { this[name] = ''; },
      replaceChildren(...parts) { this.textContent = parts.map(part => part.textContent ?? part).join(''); },
      querySelectorAll: () => [],
      focus() {},
    };
  }
  const links = [node({ store: 'apple' }), node({ store: 'google' })];
  const html = read('ezan/ekle/index.html');
  const document = {
    title: /<title>([^<]+)/.exec(html)[1],
    currentScript: null,
    getElementById: id => (nodes[id] ||= node()),
    querySelectorAll: () => links,
    createElement: () => node(),
  };
  document.getElementById('page-data').textContent = /id="page-data">(.+?)<\/script>/s.exec(html)[1];
  const location = { search, hash };
  const context = vm.createContext({
    document, location, navigator: { userAgent: agent, maxTouchPoints: 0 }, URLSearchParams, Intl,
    addEventListener: (type, task) => { listeners[type] = task; },
    umami: { track: (...call) => calls.push(call) },
  });
  context.window = context;
  vm.runInContext(read('ezan/store.js'), context);
  vm.runInContext(read('ezan/pages/invite.js'), context);
  return { nodes, links, calls, document, valid: () => !nodes.details.hidden, move(next) { location.hash = next; listeners.hashchange(); } };
}
const invite = changes => {
  const query = new URLSearchParams(EXAMPLE.slice(1));
  for (const [key, value] of Object.entries(changes)) value === null ? query.delete(key) : query.set(key, value);
  return `#${query}`;
};

test('sözleşmedeki örnek davet açılır ve uygulamaya aynı parametrelerle gider', () => {
  const ios = openInvite(EXAMPLE);
  assert.ok(ios.valid());
  assert.equal(ios.nodes.title.textContent, 'Yavuz namaz vakitlerini seninle paylaşıyor');
  assert.equal(ios.nodes.city.textContent, 'İstanbul');
  assert.equal(ios.nodes.open.href, 'ezan://family?n=Yavuz&c=%C4%B0stanbul&cc=TR&lat=41.0&lon=29.0&tz=Europe%2FIstanbul&m=turkey');

  const android = openInvite(EXAMPLE, ANDROID);
  assert.match(android.nodes.open.href, /^intent:\/\/family\?n=Yavuz&.+&m=turkey#Intent;scheme=ezan;package=co\.yapps\.ezan;S\.browser_fallback_url=https%3A%2F%2Fplay[^;]+;end$/);

  const computer = openInvite(EXAMPLE, 'Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36');
  assert.ok(computer.valid());
  assert.ok(computer.nodes['open-box'].hidden);
  assert.deepEqual(computer.links.map(link => link.hidden), [false, false]);
});

test('sınırdaki geçerli değerler kabul edilir, bilinmeyen anahtar yok sayılır', () => {
  for (const changes of [
    { n: '😀'.repeat(30) }, { c: 'ş'.repeat(60) }, { lat: '-90.0', lon: '180.0' }, { tz: 'America/Argentina/Buenos_Aires' },
    { tz: 'UTC' }, { m: 'other' }, { yeni: '1' }, { n: 'Ayşe Nur' },
  ]) assert.ok(openInvite(invite(changes)).valid(), JSON.stringify(changes));
});

test('eksik ya da bozuk davet açılmaz', () => {
  const bad = ['n', 'c', 'cc', 'lat', 'lon', 'tz', 'm'].flatMap(key => [{ [key]: null }, { [key]: '' }]).concat([
    { n: 'a'.repeat(31) }, { n: ' \u200E\u202E ' }, { n: 'Yav\uFFFD' }, { c: 'a'.repeat(61) }, { cc: 'TUR' }, { cc: '90' },
    { lat: '90.1' }, { lat: '41.0082' }, { lat: '4e1' }, { lat: 'NaN' }, { lon: '-180.1' }, { lon: ' 29.0' },
    { tz: 'Mars/Olympus' }, { tz: '+03:00' }, { m: 'Turkey' }, { m: 'constructor' },
  ]);
  for (const changes of bad) assert.ok(!openInvite(invite(changes)).valid(), JSON.stringify(changes));
  for (const hash of ['', '#', '#n=Yavuz', '#%', '#languages']) {
    const page = openInvite(hash);
    assert.equal(page.nodes.title.textContent, 'Davet eksik');
    assert.ok(!page.nodes.promo.hidden);
    assert.equal(page.nodes.open.href, '');
  }
});

test('denetim ve yön işaretleri isimden ayıklanır, # değişince sayfa yenilenir', () => {
  const page = openInvite(invite({ n: '\u202EAli\u0007\u2066 \n Can' }));
  assert.match(page.nodes.title.textContent, /^Ali Can namaz/);
  assert.match(page.nodes.open.href, /\?n=Ali%20Can&/);
  page.move('#n=x');
  assert.ok(!page.valid());
  assert.equal(page.nodes.city.textContent, '');
  page.move(EXAMPLE);
  assert.ok(page.valid());
});

test('davet bilgisi mağaza bağlantısına, analitiğe ve başlığa girmez', () => {
  const page = openInvite(invite({ n: 'Gizliad', c: 'Gizlişehir' }), ANDROID, '?utm_source=app&utm_medium=invite&utm_campaign=invite');
  assert.ok(page.valid());
  for (const link of page.links) link.on.click();
  const fallback = page.nodes.open.href.split('#Intent')[1];
  assert.doesNotMatch(JSON.stringify([page.links.map(link => link.href), page.calls, page.document.title, fallback]), /Gizli|Istanbul|41\.0/);
  assert.deepEqual(page.calls, [['ezan_app_store_click'], ['ezan_google_play_click']]);
  assert.match(page.links[0].href, /ct=invite&/);
});

// ---------- Kart: yazılanlar cihazda kalır ----------

test('sayfa betikleri istek atmaz, adresi değiştirmez, HTML yazmaz', () => {
  for (const file of ['card', 'invite']) {
    assert.doesNotMatch(read(`ezan/pages/${file}.js`),
      /\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|EventSource|pushState|replaceState|innerHTML|insertAdjacentHTML|document\.title|localStorage|cookie/, file);
  }
});

test('kart sayfası adrese ve analitiğe yalnız sabit değer yazar', () => {
  const script = read('ezan/pages/card.js');
  const uses = pattern => [...script.matchAll(pattern)].map(match => match[1]);
  assert.deepEqual(uses(/\btrack\((.*)\);/g), [
    "name, data", "apple ? 'ezan_app_store_click' : 'ezan_google_play_click')", "'ezan_card_made', { kind: boot.kind, action }",
  ]);
  assert.deepEqual(uses(/\.(?:href|search|hash|src) = (.*?);/g),
    ['apple ? store.appStore(from) : store.playStore(from)', 'location.search', 'next.url', 'card.url']);
  assert.deepEqual(uses(/console\.\w+\((.*?)\);/g), ['error?.name']);
  // Adı olmayan kutu, form gönderilse bile adrese yazılamaz; sayfada form da yok.
  for (const page of Object.keys(CARDS)) {
    const html = read(`ezan/${page}/index.html`);
    assert.doesNotMatch(html, /<form|<textarea[^>]* name=|<input type="text"[^>]* name=/);
  }
});
