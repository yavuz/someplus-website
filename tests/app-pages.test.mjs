import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { folders, setLang } from '../scripts/html-lang.mjs';

// Derlenmiş sayfalara bakar: önce "npm run build".
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const ORIGIN = 'https://someplus.work';
const BUILT = existsSync(new URL('out/radar/index.html', root));

const pages = [
  ...['radar', 'teznot', 'emeka', 'okshot', 'framesake', 'ezan', 'solaya', 'blupo', 'loopika'].flatMap(slug => [[`/${slug}/`, 'tr'], [`/en/${slug}/`, 'en']]),
  ['/potlo/', 'tr'], ['/gundem/', 'tr'], ['/en/australian-papers/', 'en'], ['/fr/papers/', 'fr'], ['/ru/papers/', 'ru'],
  ['/uygulamalar/', 'tr'], ['/en/apps/', 'en'],
];
const hub = path => ['/uygulamalar/', '/en/apps/'].includes(path);
const attribute = (html, pattern) => html.match(pattern)?.[1].replaceAll('&amp;', '&');

for (const [path, lang] of pages) {
  test(`${path}: arama motoru etiketleri ve bağlantılar`, { skip: !BUILT && 'npm run build gerekir' }, () => {
    const html = read(`out${path}index.html`);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
    assert.equal(attribute(html, /<link rel="canonical" href="([^"]+)"/), ORIGIN + path);

    const title = attribute(html, /<title>([^<]+)/);
    assert.ok(title.length <= 70, `başlık uzun (${title.length}): ${title}`);
    const description = attribute(html, /<meta name="description" content="([^"]+)"/);
    assert.ok(description.length >= 70 && description.length <= 200, `açıklama ${description.length} karakter`);

    // Dil eşleri karşılıklı olmalı.
    for (const [, url] of html.matchAll(/<link rel="alternate" hrefLang="[^"]+" href="([^"]+)"/g)) {
      if (!url.startsWith(`${ORIGIN}/`)) continue;
      assert.ok(read(`out${url.slice(ORIGIN.length)}index.html`).includes(`href="${ORIGIN}${path}"`), `${url} geri bağlanmıyor`);
    }

    // Yerel görseller ve sayfalar gerçekten var.
    const image = attribute(html, /<meta property="og:image" content="([^"]+)"/);
    for (const [, url] of [[0, image.slice(ORIGIN.length)], ...html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)]) {
      const file = url.endsWith('/') ? `${url}index.html` : url;
      assert.ok(existsSync(new URL(`out${file}`, root)) || existsSync(new URL(`out${url}/index.html`, root)), `kırık: ${url}`);
    }
    assert.doesNotMatch(html, /\{\{|undefined\/|co\.listln\.app/);

    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const types = data.map(item => item['@type']);
    for (const type of ['Organization', 'BreadcrumbList', ...(hub(path) ? ['CollectionPage'] : ['MobileApplication', 'FAQPage'])]) assert.ok(types.includes(type), type);
    assert.doesNotMatch(JSON.stringify(data), /aggregateRating/);

    if (!hub(path)) {
      // Yapısal verideki sorular sayfada da görünür.
      const visible = html.split('</script>').map(part => part.split('<script')[0]).join('').replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
      for (const question of data.find(item => item['@type'] === 'FAQPage').mainEntity) assert.ok(visible.includes(question.name), question.name);
      assert.ok((html.match(/data-umami-event="\S+_(?:app_store|google_play)_click"/g) ?? []).length >= 3, 'indirme düğmeleri');
    }

    assert.ok(read('out/sitemap.xml').includes(`<loc>${ORIGIN}${path}</loc>`), 'sitemap');
    assert.ok(read('public/llms.txt').includes(`${ORIGIN}${path})`), 'llms.txt');
  });
}

test('html lang yalnız Türkçe etiketi değiştirir', () => {
  assert.equal(setLang('<html lang="tr"><body>', 'en'), '<html lang="en"><body>');
  assert.equal(setLang('<html lang="de">', 'en'), '<html lang="de">');
  assert.deepEqual(Object.values(folders), ['en', 'fr', 'ru']);
});

test('masraf bölüşme: ödemeler borçları kapatır, kuruş kaybolmaz', async () => {
  const { settle, toCents } = await import('../components/app-page/tools/settle.ts');
  assert.deepEqual(settle([240000, 90000, 0, 30000]), [{ from: 2, to: 0, cents: 90000 }, { from: 3, to: 0, cents: 60000 }]);
  assert.deepEqual(settle([0, 0]), []);
  for (const paid of [[1000, 0, 0], [1, 0, 0, 0], [333, 777, 12, 5000, 1]]) {
    const balance = [...paid];
    for (const { from, to, cents } of settle(paid)) {
      balance[from] += cents;
      balance[to] -= cents;
    }
    assert.equal(balance.reduce((a, b) => a + b), paid.reduce((a, b) => a + b));
    assert.ok(Math.max(...balance) - Math.min(...balance) <= 1);
  }
  assert.deepEqual(['1.250,50', '1250,50', '1250.5', '1.250', '', 'abc', '-5'].map(toCents), [125050, 125050, 125050, 125000, 0, 0, 500]);
});

test("Games: Google Play is live, iOS is not linked before approval", { skip: !BUILT }, () => {
  for (const [slug, id] of [["blupo", "work.someplus.blupo"], ["loopika", "app.loopika"]]) {
    for (const path of [`/${slug}/`, `/en/${slug}/`]) {
      const html = read(`out${path}index.html`);
      assert.ok(html.includes(`id=${id}`));
      assert.ok(!html.includes(`data-umami-event="${slug}_app_store_click"`));
      assert.match(html, /iOS yakında|iOS coming soon/);
    }
    for (const path of ["/", "/en/", "/uygulamalar/", "/en/apps/"]) {
      const html = read(`out${path}index.html`);
      assert.ok(html.includes(`id=${id}`));
    }
  }
});
