import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/130 Mobile';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15';

/** Runs store.js as a page would; `load()` fires the load event, `wait()` the time limit. */
function run({ agent = MAC, touch = 0, search = '', redirect, umami } = {}) {
  const calls = [];
  const events = {};
  const timers = [];
  const window = umami ? { umami } : {};
  const context = {
    window, URLSearchParams, setTimeout: task => timers.push(task),
    navigator: { userAgent: agent, maxTouchPoints: touch },
    location: { search, replace: url => calls.push(url) },
    document: { currentScript: { dataset: redirect ? { redirect, landing: 'https://someplus.work/ezan/' } : {} } },
    addEventListener: (name, task) => { events[name] = task; },
  };
  vm.runInNewContext(read('public/ezan/store.js'), context);
  return { store: window.ezanStore, calls, load: () => events.load?.(), wait: () => timers.forEach(task => task()), timers };
}

test('store links carry the campaign: Apple as pt + ct, Google as referrer', () => {
  const { store } = run();
  const from = store.campaign({ source: 'web', medium: 'web', campaign: 'cuma' });
  assert.equal(store.appStore(from), 'https://apps.apple.com/app/apple-store/id713708943?pt=107666803&ct=web-cuma&mt=8');
  const play = new URL(store.playStore(from));
  assert.equal(play.searchParams.get('id'), 'co.yapps.ezan');
  assert.equal(play.searchParams.get('referrer'), 'utm_source=web&utm_medium=web&utm_campaign=cuma');
});

test('campaign tags of the address win, cleaned and short enough for Apple', () => {
  const app = run({ search: '?utm_source=app&utm_medium=card&utm_campaign=cuma' }).store;
  assert.match(app.appStore(app.campaign({ source: 'web', medium: 'web', campaign: 'cuma' })), /ct=card-cuma&/);
  const long = run({ search: `?utm_medium=${'m'.repeat(80)}&utm_campaign=%22%3E%3Cb%3E${'K'.repeat(80)}` }).store;
  const from = long.campaign({ source: 'web', medium: 'web', campaign: 'cuma' });
  assert.match(new URL(long.appStore(from)).searchParams.get('ct'), /^[a-z0-9_-]{1,30}$/);
  assert.equal(from.source, 'web');
});

test('a page without data-redirect stays where it is', () => {
  const page = run({ agent: IPHONE });
  assert.equal(page.timers.length, 0);
  assert.deepEqual(page.calls, []);
});

test('each device goes to its own place, with the page as campaign', async () => {
  for (const [options, expected] of [
    [{ agent: IPHONE }, /^https:\/\/apps\.apple\.com\/.*[?&]ct=tv&/],
    [{ agent: MAC, touch: 5 }, /^https:\/\/apps\.apple\.com\/.*[?&]ct=tv&/],
    [{ agent: ANDROID }, /^https:\/\/play\.google\.com\/.*utm_campaign%3Dtv$/],
    [{ agent: MAC }, /^https:\/\/someplus\.work\/ezan\/$/],
  ]) {
    const page = run({ ...options, redirect: 'tv' });
    assert.deepEqual(page.calls, [], 'leaves only after the visit is counted');
    await page.load();
    assert.equal(page.calls.length, 1);
    assert.match(page.calls[0], expected);
    page.wait();
    assert.equal(page.calls.length, 1, 'redirects once');
  }
});

test('the redirect does not depend on analytics', async () => {
  const failing = run({ agent: IPHONE, redirect: 'get', umami: { track: () => Promise.reject(new Error('blocked')) } });
  await failing.load();
  assert.match(failing.calls[0], /ct=get&/);

  const stuck = run({ agent: IPHONE, redirect: 'get', umami: { track: () => new Promise(() => {}) } });
  stuck.load();
  assert.deepEqual(stuck.calls, []);
  stuck.wait();
  assert.equal(stuck.calls.length, 1);
});

test('get and tv pages exist in Turkish and English and load the script', () => {
  const component = read('components/ezan-get.tsx');
  assert.match(component, /data-redirect=\{page\} data-landing=\{t\.landing\}/);
  // Sayfalar ezan.someplus.work'te açılır; tanıtım sayfası orada yok.
  assert.deepEqual([...component.matchAll(/landing: "(.*?)"/g)].map(match => match[1]), ['https://someplus.work/ezan/', 'https://someplus.work/en/ezan/']);
  for (const [path, locale] of [['app/ezan/tv', 'tr'], ['app/en/ezan/tv', 'en']]) {
    assert.match(read(`${path}/page.tsx`), new RegExp(`<EzanGetPage locale="${locale}" page="tv" />`));
  }
});

test('the shared khatm page uses the same Apple campaign number', () => {
  const number = /PROVIDER = '(\d+)'/.exec(read('public/ezan/store.js'))[1];
  assert.match(read('public/ezan/hatim/hatim.js'), new RegExp(`pt=${number}&ct=hatim&mt=8`));
});

test('Apple opens invitations and the four cards in the app, and nothing else', () => {
  const { applinks: { details } } = JSON.parse(read('public/.well-known/apple-app-site-association'));
  assert.equal(details.length, 1);
  assert.deepEqual(details[0].appIDs, ['SRSY5FZTDS.co.yapps.ezan']);
  const rules = details[0].components.map(rule => new RegExp(`^${rule['/'].replace(/[.]/g, '\\.').replace(/\?/g, '.').replace(/\*/g, '.*')}$`));
  const opens = path => rules.some(rule => rule.test(path));
  for (const page of ['ekle', 'cuma', 'kandil', 'ramazan', 'bayram']) {
    assert.ok(opens(`/${page}/`), page);
    for (const lang of ['en', 'ar', 'de', 'bn', 'fa', 'fr', 'id', 'ur', 'ms', 'ru']) assert.ok(opens(`/${lang}/${page}/`), `${lang} ${page}`);
  }
  for (const path of ['/', '/en/', '/hatim/', '/get/', '/en/get/', '/tv/', '/en/tv/', '/cumartesi/', '/api/ezan-hatim.php']) {
    assert.ok(!opens(path), path);
  }
});

test('Android link file names the app with well-formed certificate fingerprints', () => {
  const [statement, ...rest] = JSON.parse(read('public/.well-known/assetlinks.json'));
  assert.equal(rest.length, 0);
  assert.deepEqual(statement.relation, ['delegate_permission/common.handle_all_urls']);
  assert.equal(statement.target.package_name, 'co.yapps.ezan');
  const prints = statement.target.sha256_cert_fingerprints;
  assert.equal(new Set(prints).size, 4);
  for (const print of prints) assert.match(print, /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});
