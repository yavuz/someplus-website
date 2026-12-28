import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const component = () => readFileSync(new URL('../components/ezan-page.tsx', import.meta.url), 'utf8');

function assertTracker(page, domains = 'someplus.work') {
  const guard = 'src="/site-analytics.js"';
  const tracker = 'src="https://stats.listln.com/script.js"';
  assert.equal(page.split(tracker).length, 2);
  assert.ok(page.indexOf(guard) >= 0 && page.indexOf(guard) < page.indexOf(tracker));
  assert.match(page, /data-do-not-track="true"/);
  assert.ok(page.includes(`data-domains="${domains}"`), domains);
  assert.match(page, /data-before-send="someplusBeforeTrack"/);
}

test('the shared site layout initializes analytics once, not again on Ezan', () => {
  assertTracker(readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8'), 'someplus.work,ezan.someplus.work');
  assert.doesNotMatch(component(), /stats\.listln\.com\/script\.js/);
});

test('standalone public HTML pages also initialize analytics once', () => {
  const dir = new URL('../public/', import.meta.url);
  const pages = readdirSync(dir, { recursive: true }).filter(path => path.endsWith('.html'));
  assert.ok(pages.length > 0);
  // Kart ve davet sayfaları (<dil>/ezan/<ad>/) ezan.someplus.work'te açılır; /ezan/ tanıtımı Next.js'te.
  const moved = pages.filter(path => /^(?:\w\w\/)?ezan\/(?:cuma|kandil|ramazan|bayram|ekle)\/index\.html$/.test(path));
  assert.equal(moved.length, 55);
  for (const path of pages) assertTracker(readFileSync(new URL(path, dir), 'utf8'), moved.includes(path) ? 'ezan.someplus.work' : undefined);
});

test('the tracker guard preserves campaign tags and drops unrelated traffic and URL data', () => {
  const file = new URL('../public/site-analytics.js', import.meta.url);
  const window = {};
  vm.runInNewContext(readFileSync(file, 'utf8'), { window, URL, URLSearchParams });
  const tag = 'utm_source=instagram&utm_medium=social&utm_campaign=ezan&utm_content=video01';
  for (const route of ['/', '/en/', '/ezan/', '/en/ezan/', '/okshot/', '/privacy/ezan/', '/emeka/support.html']) {
    const out = window.someplusBeforeTrack('event', {
      url: `https://someplus.work${route}?${tag}&private=drop#drop`,
      referrer: 'https://t.co/a?private=drop#drop',
      name: 'ezan_app_store_click',
    });
    assert.equal(out.url, `https://someplus.work${route}?${tag}`);
    assert.equal(out.referrer, 'https://t.co/a');
    assert.equal(out.name, 'ezan_app_store_click');
  }
  const moved = window.someplusBeforeTrack('event', { url: `https://ezan.someplus.work/de/cuma/?${tag}&private=drop#n=Ali` });
  assert.equal(moved.url, `https://ezan.someplus.work/de/cuma/?${tag}`);
  for (const url of ['https://ezan.someplus.work.evil.example/', 'http://ezan.someplus.work/cuma/', 'https://other.example/ezan/', 'https://sub.someplus.work/', 'https://someplus.work/api/teklif.php', 'https://someplus.work/demo/aydinelektrik/', 'https://someplus.work/ezan/review/', 'https://someplus.work/ezan/audio/', 'bad']) {
    assert.equal(window.someplusBeforeTrack('event', { url }), null);
  }
  assert.equal(window.someplusBeforeTrack('identify', { url: 'https://someplus.work/' }), null);
});

test('each landing-page store link has a named click event without changing its destination', () => {
  const page = component();
  for (const name of ['ezan_app_store_click', 'ezan_google_play_click']) {
    assert.equal((page.match(new RegExp(name, 'g')) || []).length, 2);
  }
  assert.match(page, /href=\{appStoreUrl\}/);
  assert.match(page, /href=\{`\$\{playStoreUrl\}&hl=\$\{locale\}`\}/);
  assert.match(page, /href=\{platform\.href\}/);
});
