import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const lib = path.join(root, 'public/api/ezan-hatim-lib.php');
const manageFile = path.join(root, 'server/ezan-hatim/manage.php');
const API = '/api/ezan-hatim.php';
const DAY = 86400000;
const day = (offset) => new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);

let dir;
let dbPath;
let main;
const servers = [];

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve) => probe.listen(0, '127.0.0.1', resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

async function startServer(db, workers) {
  const port = await freePort();
  const child = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'public'], {
    cwd: root,
    // Kendi süreç grubu: durdururken işçi süreçler de yalnız bu gruptan kapanır.
    detached: true,
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: String(workers), EZAN_HATIM_DB: db },
  });
  const server = { port, child, log: '' };
  child.stdout.on('data', (chunk) => { server.log += chunk; });
  child.stderr.on('data', (chunk) => { server.log += chunk; });
  servers.push(server);
  for (let i = 0; i < 100; i++) {
    const up = await new Promise((resolve) => {
      const socket = net.connect(port, '127.0.0.1', () => { socket.destroy(); resolve(true); });
      socket.on('error', () => resolve(false));
    });
    if (up) return server;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('PHP sunucusu açılmadı');
}

// fetch, Host ve Origin başlıklarını değiştirtmez; bu yüzden http.request.
function request(body, { method = 'POST', headers = {}, server = main, url = API } = {}) {
  const payload = body === undefined ? null
    : typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1', port: server.port, path: url, method, agent: false,
      headers: { 'Content-Type': 'application/json', ...headers },
    }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { text += chunk; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(text); } catch { /* JSON olmayan yanıtlar text ile sınanır */ }
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    req.end(payload);
  });
}

const device = (n) => ({ headers: { Cookie: `ezan_hatim=${n.toString(16).padStart(32, '0')}` } });
const fields = (extra = {}) => ({
  op: 'create', title: 'Aile hatmi', endDate: day(10), name: 'Kurucu', lang: 'tr', consent: true, ...extra,
});

async function create(extra) {
  const res = await request(fields(extra));
  assert.equal(res.status, 200, res.text);
  return { code: res.json.code, adminKey: res.json.adminKey };
}

const claim = (code, juz, name, options, extra = {}) =>
  request({ op: 'claim', code, juz, name, consent: true, ...extra }, options);

function manage(args, db = dbPath) {
  return new Promise((resolve) => {
    execFile('php', [manageFile, ...args], { env: { ...process.env, EZAN_HATIM_DB: db, EZAN_HATIM_LIB: lib } },
      (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stdout, stderr }));
  });
}

function sql(file, work) {
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    return work(db);
  } finally {
    db.close();
  }
}

function assertInvalid(res, field, reason) {
  assert.equal(res.status, 422, res.text);
  assert.deepEqual(res.json, { error: 'invalid_fields', field, reason });
}

before(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ezan-hatim-'));
  dbPath = path.join(dir, 'db', 'hatim.sqlite');
  await fs.mkdir(path.dirname(dbPath));
  main = await startServer(dbPath, 8);
});

after(async () => {
  await Promise.all(servers.map(({ child }) => new Promise((resolve) => {
    if (child.exitCode !== null) return resolve();
    child.on('exit', resolve);
    process.kill(-child.pid, 'SIGKILL');
  })));
  await fs.rm(dir, { recursive: true, force: true });
});

test('ilk istekler aynı anda gelse de şema bir kez kurulur', async () => {
  const results = await Promise.all(Array.from({ length: 8 }, () => request(fields())));
  assert.deepEqual(results.map((res) => res.status), Array(8).fill(200));
  assert.equal(new Set(results.map((res) => res.json.code)).size, 8);
});

test('kurma ve durum', async () => {
  const res = await request(fields({ title: '  Aile \n  hatmi ' }));
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.json).sort(), ['adminKey', 'code', 'ok']);
  assert.match(res.json.code, /^[2-9a-z]{10}$/);
  assert.match(res.json.adminKey, /^[0-9a-f]{32}$/);
  assert.equal(res.headers['set-cookie'], undefined);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.headers['cdn-cache-control'], 'no-store');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['referrer-policy'], 'strict-origin');
  assert.equal(res.headers['x-robots-tag'], 'noindex');

  const { code, adminKey } = res.json;
  const state = (await request({ op: 'state', code })).json;
  assert.equal(state.ok, true);
  assert.equal(state.admin, false);
  assert.deepEqual(state.hatim, {
    code, title: 'Aile hatmi', starter: 'Kurucu', endDate: day(10), deleteDate: day(40),
    lang: 'tr', completedAt: null, ended: false,
  });
  assert.equal(state.juz.length, 30);
  assert.deepEqual(state.juz[29], { juz: 30, status: 'empty', name: null, mine: false });

  assert.equal((await request({ op: 'state', code, adminKey })).json.admin, true);
  assert.equal((await request({ op: 'state', code, adminKey: 'yanlış' })).json.admin, false);
  const stored = sql(dbPath, (db) => db.prepare('SELECT admin_hash FROM hatim WHERE code = ?').get(code));
  assert.notEqual(stored.admin_hash, adminKey);
  assert.equal(stored.admin_hash.length, 64);
});

test('alma, okundu, geri alma ve bırakma', async () => {
  const { code, adminKey } = await create();
  const taken = await claim(code, [5, 3, 5], 'Ayşe', device(1));
  assert.equal(taken.status, 200);
  assert.deepEqual(taken.json.claimed, [3, 5]);
  assert.deepEqual(taken.json.conflicts, []);
  assert.deepEqual(taken.json.juz[2], { juz: 3, status: 'taken', name: 'Ayşe', mine: true });
  assert.equal((await request({ op: 'state', code }, device(2))).json.juz[2].mine, false);

  assert.equal((await request({ op: 'read', code, juz: 3 })).json.juz[2].status, 'read');
  assert.equal((await request({ op: 'unread', code, juz: 3 })).json.juz[2].status, 'taken');
  const empty = await request({ op: 'read', code, juz: 9 });
  assert.equal(empty.status, 409);
  assert.equal(empty.json.error, 'not_taken');
  assert.equal(empty.json.juz.length, 30);

  for (const options of [undefined, device(2)]) {
    const denied = await request({ op: 'release', code, juz: 3 }, options);
    assert.equal(denied.status, 403);
    assert.deepEqual(denied.json, { error: 'not_allowed' });
  }
  const released = await request({ op: 'release', code, juz: 3 }, device(1));
  assert.deepEqual(released.json.juz[2], { juz: 3, status: 'empty', name: null, mine: false });
  assert.equal((await request({ op: 'release', code, juz: 3 }, device(1))).status, 200);
  assert.equal((await request({ op: 'release', code, juz: 5, adminKey })).json.juz[4].status, 'empty');
});

test('aynı cüzü aynı anda isteyenlerden yalnız biri alır', async () => {
  const { code } = await create();
  for (const juz of [1, 7, 15, 22, 30]) {
    const results = await Promise.all(
      Array.from({ length: 16 }, (_, i) => claim(code, [juz], `Kişi ${i}`, device(100 + i))),
    );
    const winners = results.filter((res) => res.status === 200);
    const losers = results.filter((res) => res.status === 409);
    assert.equal(winners.length, 1);
    assert.equal(losers.length, 15);
    for (const res of losers) {
      assert.equal(res.json.error, 'already_taken');
      assert.deepEqual(res.json.conflicts, [juz]);
      assert.equal(res.json.juz[juz - 1].name, winners[0].json.juz[juz - 1].name);
    }
  }
});

test('kısmi çakışmada boş olanlar alınır', async () => {
  const { code } = await create();
  await claim(code, [1, 2], 'Ali', device(1));
  const res = await claim(code, [2, 3], 'Veli', device(2));
  assert.equal(res.status, 200);
  assert.deepEqual([res.json.claimed, res.json.conflicts], [[3], [2]]);
  assert.equal(res.json.juz[1].name, 'Ali');
});

test('güncelleme ve silme yalnız yöneticiye açık', async () => {
  const { code, adminKey } = await create();
  const other = await create();
  for (const op of ['update', 'delete']) {
    for (const key of [undefined, 'x', other.adminKey]) {
      const res = await request({ op, code, adminKey: key, endDate: day(20) });
      assert.equal(res.status, 403);
      assert.deepEqual(res.json, { error: 'not_allowed' });
    }
  }
  const updated = await request({ op: 'update', code, adminKey, endDate: day(20) });
  assert.equal(updated.json.hatim.endDate, day(20));
  assert.equal(updated.json.hatim.deleteDate, day(50));
  assertInvalid(await request({ op: 'update', code, adminKey, endDate: day(400) }), 'endDate', 'date');

  assert.deepEqual((await request({ op: 'delete', code, adminKey })).json, { ok: true });
  assert.equal((await request({ op: 'state', code })).status, 404);
  assert.equal(sql(dbPath, (db) => db.prepare(
    'SELECT COUNT(*) AS n FROM juz WHERE hatim_id NOT IN (SELECT id FROM hatim)').get().n), 0);
});

test('tamamlanma 30. okunduyla yazılır, unread ve release ile silinir', async () => {
  const { code, adminKey } = await create();
  await claim(code, Array.from({ length: 30 }, (_, i) => i + 1), 'Zeynep', device(1));
  // Aynı anda gelen son işaretler de tamamlanmayı kaçırmamalı.
  await Promise.all(Array.from({ length: 29 }, (_, i) => request({ op: 'read', code, juz: i + 1 })));
  assert.equal((await request({ op: 'state', code })).json.hatim.completedAt, null);
  const read = () => request({ op: 'read', code, juz: 30 });
  assert.match((await read()).json.hatim.completedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.equal((await request({ op: 'unread', code, juz: 4 })).json.hatim.completedAt, null);
  assert.notEqual((await request({ op: 'read', code, juz: 4 })).json.hatim.completedAt, null);
  assert.equal((await request({ op: 'release', code, juz: 30, adminKey })).json.hatim.completedAt, null);
});

test('alan doğrulaması', async () => {
  const cases = [
    [{ title: undefined }, 'title', 'required'],
    [{ title: ' \n\t ' }, 'title', 'required'],
    [{ title: '\u200c\u200d' }, 'title', 'required'],
    [{ title: 5 }, 'title', 'invalid'],
    [{ title: 'a'.repeat(61) }, 'title', 'too_long'],
    [{ name: undefined }, 'name', 'required'],
    [{ name: 'ক'.repeat(31) }, 'name', 'too_long'],
    [{ endDate: undefined }, 'endDate', 'required'],
    [{ endDate: '2027-02-30' }, 'endDate', 'date'],
    [{ endDate: '08.02.2027' }, 'endDate', 'date'],
    [{ endDate: day(-2) }, 'endDate', 'date'],
    [{ endDate: day(368) }, 'endDate', 'date'],
    [{ lang: 'es' }, 'lang', 'invalid'],
    [{ lang: undefined }, 'lang', 'required'],
    [{ consent: undefined }, 'consent', 'required'],
    [{ consent: 'on' }, 'consent', 'required'],
  ];
  for (const [extra, field, reason] of cases) assertInvalid(await request(fields(extra)), field, reason);
  for (const endDate of [day(-1), day(0), day(365)]) await create({ endDate });

  const { code } = await create({ name: 'ক'.repeat(30), title: '🌙'.repeat(60) });
  for (const [juz, reason] of [[undefined, 'required'], [[], 'required'], [[0], 'invalid'], [[31], 'invalid'],
    [['1'], 'invalid'], [[1.5], 'invalid'], [{ a: 1 }, 'invalid'], [1, 'invalid'], [[1, 31], 'invalid']]) {
    assertInvalid(await claim(code, juz, 'Ali'), 'juz', reason);
  }
  assertInvalid(await claim(code, [1], 'Ali', undefined, { consent: false }), 'consent', 'required');
  assertInvalid(await request({ op: 'read', code, juz: [1] }), 'juz', 'invalid');
  assertInvalid(await request({ op: 'release', code }), 'juz', 'required');
  assert.ok((await request({ op: 'state', code })).json.juz.every((item) => item.status === 'empty'));
});

test('denetim ve yön karakterleri silinir, yazım için gerekenler kalır', async () => {
  const { code } = await create({ title: '\u202eevil\u202c \u2066x\u2069\u200f\u0007', name: 'می\u200cخواهم' });
  const { hatim } = (await request({ op: 'state', code })).json;
  assert.equal(hatim.title, 'evil x');
  assert.equal(hatim.starter, 'می\u200cخواهم');
});

test('bağlantılar reddedilir, adlar ve baş harfler geçer', async () => {
  const { code } = await create();
  const links = ['http://a', 'HTTPS://x.y', 'www.site', 'site.com', 'Gel: SITE.COM.TR', 'site.com/x', 't.me/abc',
    'wa.me/9053', 'a@gmail.com', 'site.xyz!', 'si\u200cte.com', "site.com'da", 'пример.ru', 'site.sa'];
  for (const name of links) assertInvalid(await claim(code, [1], name), 'name', 'link');

  const names = ['A.Y.', 'A.Y', 'A.My', 'M.Id', 'Hz. Ali', 'Dr.Ahmet', "Dr.Sa'd", 'Hz.İdris', 'Ayşe Nur', 'محمد',
    'أ.م. علي', 'মো. আলী', 'মো.রহিম', 'И.И. Иванов', 'Мадина', 'Marie-Thérèse', 'Com', '3. grup'];
  assert.ok(names.length <= 30);
  for (const [i, name] of names.entries()) {
    const res = await claim(code, [i + 1], name);
    assert.equal(res.status, 200, name);
    assert.equal(res.json.juz[i].name, name);
  }
});

test('kaynak, yöntem, tür ve gövde denetimi', async () => {
  const { code } = await create();
  const state = { op: 'state', code };
  const origin = (Origin, extra = {}) => request(state, { headers: { Origin, ...extra } });
  for (const bad of ['https://evil.example', 'null', 'https://ezan.someplus.work.evil.example', 'https://someplus.work', 'http://127.0.0.1:1']) {
    const res = await origin(bad);
    assert.equal(res.status, 403);
    assert.deepEqual(res.json, { error: 'bad_origin' });
  }
  assert.equal((await origin(`http://127.0.0.1:${main.port}`)).status, 200);
  assert.equal((await origin('https://ezan.someplus.work')).status, 200);

  for (const method of ['GET', 'PUT', 'OPTIONS']) {
    const res = await request(undefined, { method });
    assert.equal(res.status, 405);
    assert.equal(res.json.error, 'method_not_allowed');
  }
  const type = (value) => request(state, { headers: { 'Content-Type': value } });
  assert.equal((await type('text/plain')).json.error, 'unsupported_type');
  assert.equal((await type('text/plain')).status, 415);
  assert.equal((await type('application/json; charset=utf-8')).status, 200);

  const invalid = ['', '{', '"x"', JSON.stringify({ ...state, pad: 'x'.repeat(8200) }),
    Buffer.from([...Buffer.from('{"op":"state","code":"'), 0xff, 0xfe, ...Buffer.from('"}')])];
  for (const body of invalid) {
    const res = await request(body);
    assert.equal(res.status, 400);
    assert.deepEqual(res.json, { error: 'invalid_body' });
  }
  for (const op of [undefined, 'drop', ['state']]) {
    assert.deepEqual((await request({ op, code })).json, { error: 'unknown_op' });
  }
  for (const bad of [undefined, 5, '', 'yyyyyyyyyy', "' OR 1=1 --"]) {
    const res = await request({ op: 'state', code: bad });
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: 'not_found' });
  }
});

test('silinme günü gelen hatim bulunamaz', async () => {
  const { code, adminKey } = await create();
  const setEnd = (value) => sql(dbPath, (db) => db.prepare('UPDATE hatim SET end_date = ? WHERE code = ?')
    .run(value, code));
  setEnd(day(-29));
  assert.equal((await request({ op: 'state', code })).json.hatim.ended, true);
  // deleteDate = bitiş + 30: sayfada "silinir" yazan gün hatim artık açılmaz.
  setEnd(day(-30));
  for (const body of [{ op: 'state' }, { op: 'delete', adminKey }, { op: 'read', juz: 1 }]) {
    assert.equal((await request({ ...body, code })).status, 404);
  }
});

test('cihaz çerezi', async () => {
  const { code } = await create();
  const first = await claim(code, [1], 'Ali', { headers: { Cookie: 'ezan_hatim=bozuk' } });
  const [cookie] = first.headers['set-cookie'];
  const value = /^ezan_hatim=([0-9a-f]{32});/.exec(cookie)[1];
  assert.match(cookie, /; Max-Age=34560000/);
  assert.match(cookie, /; path=\/api\/ezan-hatim\.php/i);
  assert.match(cookie, /; HttpOnly/i);
  assert.match(cookie, /; SameSite=Lax/i);
  assert.doesNotMatch(cookie, /; secure/i);

  const headers = { Cookie: `ezan_hatim=${value}`, Host: 'ezan.someplus.work' };
  const second = await claim(code, [2], 'Ali', { headers });
  assert.match(second.headers['set-cookie'][0], new RegExp(`^ezan_hatim=${value};.*; secure`, 'i'));
  assert.deepEqual(second.json.juz.slice(0, 2).map((item) => item.mine), [true, true]);

  const failed = await claim(code, [2], 'Veli');
  assert.equal(failed.status, 409);
  assert.equal(failed.headers['set-cookie'], undefined);
  assert.equal((await request({ op: 'state', code }, { headers })).headers['set-cookie'], undefined);

  const other = await create();
  await claim(other.code, [1], 'Ali', { headers });
  const hashes = sql(dbPath, (db) => db.prepare(
    'SELECT DISTINCT owner_hash FROM juz JOIN hatim ON id = hatim_id WHERE code IN (?, ?) AND name IS NOT NULL')
    .all(code, other.code));
  assert.equal(hashes.length, 2);
});

test('klasör yoksa ya da veritabanı bozuksa 503, ayrıntı sızmaz', async () => {
  const missing = path.join(dir, 'yok', 'hatim.sqlite');
  const broken = path.join(dir, 'bozuk.sqlite');
  await fs.writeFile(broken, 'veritabanı değil '.repeat(100));
  for (const file of [missing, broken]) {
    const server = await startServer(file, 1);
    const res = await request(fields({ name: 'GizliAd' }), { server });
    assert.equal(res.status, 503);
    assert.deepEqual(res.json, { error: 'unavailable' });
    assert.doesNotMatch(server.log, /GizliAd|hatim\.sqlite|bozuk\.sqlite/);
  }
  assert.equal(existsSync(path.dirname(missing)), false);
});

test('kütüphane doğrudan istenince 404 döner', async () => {
  const res = await request(undefined, { method: 'GET', url: '/api/ezan-hatim-lib.php' });
  assert.equal(res.status, 404);
  assert.equal(res.text, '');
});

test('dil seçimi ve metinler (out/ ile aynı klasör düzeninde)', async () => {
  const site = path.join(dir, 'site');
  await fs.mkdir(path.join(site, 'api'), { recursive: true });
  await fs.mkdir(path.join(site, 'ezan/i18n'), { recursive: true });
  await fs.copyFile(lib, path.join(site, 'api/lib.php'));
  await fs.writeFile(path.join(site, 'ezan/i18n/en.json'), '{"l":"en"}');
  await fs.writeFile(path.join(site, 'ezan/i18n/tr.json'), '{"l":"tr"}');
  const picks = [
    ['tr', 'de', 'tr'], ['xx', 'de-AT,en;q=0.5', 'de'], [null, 'en;q=0.4, fr-CA;q=0.9, tr;q=0.8', 'fr'],
    [null, 'in-ID', 'id'], [null, 'es,ja', 'en'], [null, 'es, ur;q=0.2', 'ur'], [null, 'tr;q=0, ms;q=0.1', 'ms'],
    [null, null, 'en'], ['', '*', 'en'], ['../tr', '', 'en'],
  ];
  const code = `require $argv[1]; $p = json_decode($argv[2], true);
    echo json_encode([array_map(fn ($c) => hatim_pick_language($c[0], $c[1]), $p), hatim_languages(),
      array_values(array_filter(hatim_languages(), 'hatim_is_rtl')),
      hatim_texts('tr'), hatim_texts('de'), hatim_texts('../x')]);`;
  const out = await new Promise((resolve, reject) => {
    execFile('php', ['-r', code, '--', path.join(site, 'api/lib.php'), JSON.stringify(picks)],
      (error, stdout) => (error ? reject(error) : resolve(JSON.parse(stdout))));
  });
  assert.deepEqual(out[0], picks.map((pick) => pick[2]));
  assert.deepEqual(out[1], ['en', 'tr', 'ar', 'de', 'bn', 'fa', 'fr', 'id', 'ur', 'ms', 'ru']);
  assert.deepEqual(out[2], ['ar', 'fa', 'ur']);
  assert.deepEqual(out.slice(3), [{ l: 'tr' }, { l: 'en' }, { l: 'en' }]);
});

// ---------------------------------------------------------------- manage.php

const stamp = (offset) => new Date(Date.now() + offset * DAY).toISOString().slice(0, 19)
  .replace(/[-:]/g, '').replace('T', '-');

function seed(file, code, endDate, name = 'SilinecekAd') {
  sql(file, (db) => {
    db.prepare(`INSERT INTO hatim (code, admin_hash, title, starter_name, end_date, lang, created_at)
      VALUES (?, 'x', 'Başlık', ?, ?, 'tr', '2026-01-01T00:00:00Z')`).run(code, name, endDate);
    db.prepare(`INSERT INTO juz (hatim_id, juz, name, owner_hash) SELECT id, 1, ?, 'h' FROM hatim WHERE code = ?`)
      .run(name, code);
  });
}
const codes = (file) => sql(file, (db) => db.prepare('SELECT code FROM hatim ORDER BY code').all().map((r) => r.code));
const oneLine = (res) => assert.equal((res.stdout + res.stderr).trimEnd().split('\n').length, 1);

test('cleanup canlı veriyi ve yedekleri temizler, başka dosyaya dokunmaz', async () => {
  const db = path.join(dir, 'temizlik', 'hatim.sqlite');
  const backups = path.join(path.dirname(db), 'backups');
  assert.equal((await manage(['init'], db)).code, 0);
  const mode = async (file) => ((await fs.stat(file)).mode & 0o777).toString(8);
  assert.deepEqual([await mode(path.dirname(db)), await mode(db)], ['750', '640']);

  seed(db, 'aaaaaaaaaa', day(-30));
  seed(db, 'bbbbbbbbbb', day(-29), 'KalanAd');
  const backup = await manage(['backup'], db);
  assert.equal(backup.code, 0, backup.stderr);
  oneLine(backup);
  const [name] = await fs.readdir(backups);
  assert.match(name, /^hatim-\d{8}-\d{6}\.sqlite$/);
  const fresh = path.join(backups, name);
  assert.deepEqual([await mode(backups), await mode(fresh)], ['750', '640']);
  assert.ok(readFileSync(fresh).includes('SilinecekAd'));

  const old = path.join(backups, `hatim-${stamp(-8)}.sqlite`);
  const recent = path.join(backups, `hatim-${stamp(-6)}.sqlite`);
  const foreign = path.join(backups, `hatim-${stamp(-9)}.sqlite.elle`);
  const outside = path.join(dir, 'disarida.sqlite');
  const link = path.join(backups, `hatim-${stamp(-10)}.sqlite`);
  for (const file of [old, recent, foreign, outside]) await fs.copyFile(fresh, file);
  await fs.symlink(outside, link);

  const res = await manage(['cleanup'], db);
  assert.equal(res.code, 0, res.stderr);
  oneLine(res);
  for (const file of [db, fresh, recent]) {
    assert.deepEqual(codes(file), ['bbbbbbbbbb']);
    assert.equal(readFileSync(file).includes('SilinecekAd'), false);
  }
  assert.equal(existsSync(old), false);
  for (const file of [foreign, outside]) assert.deepEqual(codes(file), ['aaaaaaaaaa', 'bbbbbbbbbb']);
  assert.ok(existsSync(link));

  await fs.writeFile(recent, 'bozuk '.repeat(500));
  const failed = await manage(['cleanup'], db);
  assert.notEqual(failed.code, 0);
  oneLine(failed);
});

test('yedekten dönme, gösterme, silme ve sayılar', async () => {
  const db = path.join(dir, 'donus', 'hatim.sqlite');
  const backups = path.join(path.dirname(db), 'backups');
  await manage(['init'], db);
  seed(db, 'cccccccccc', day(5), 'Ali');
  await manage(['backup'], db);
  const file = path.join(backups, (await fs.readdir(backups))[0]);

  assert.match((await manage(['show', 'cccccccccc'], db)).stdout, /Ali/);
  const stats = await manage(['stats'], db);
  assert.match(stats.stdout, /Hatim: 1\n.*: 0\n.*: 1\.0/);
  assert.doesNotMatch(stats.stdout, /Ali|cccccccccc/);
  assert.notEqual((await manage(['delete', 'cccccccccc'], db)).code, 0);
  assert.equal((await manage(['delete', 'cccccccccc', '--yes'], db)).code, 0);
  assert.deepEqual(codes(db), []);
  seed(db, 'dddddddddd', day(5));

  assert.notEqual((await manage(['restore', file], db)).code, 0);
  assert.deepEqual(codes(db), ['dddddddddd']);
  const broken = path.join(dir, 'bozuk-yedek.sqlite');
  await fs.writeFile(broken, 'bozuk '.repeat(500));
  assert.notEqual((await manage(['restore', broken, '--yes'], db)).code, 0);
  assert.deepEqual(codes(db), ['dddddddddd']);

  const restored = await manage(['restore', file, '--yes'], db);
  assert.equal(restored.code, 0, restored.stderr);
  assert.deepEqual(codes(db), ['cccccccccc']);
  assert.equal(sql(db, (d) => d.prepare('SELECT name FROM juz').get().name), 'Ali');
  const aside = (await fs.readdir(backups)).map((entry) => path.join(backups, entry)).filter((entry) => entry !== file);
  assert.equal(aside.length, 1);
  assert.deepEqual(codes(aside[0]), ['dddddddddd']);

  await fs.writeFile(db, 'bozuk '.repeat(500));
  const failed = await manage(['backup'], db);
  assert.notEqual(failed.code, 0);
  oneLine(failed);
  assert.equal((await manage(['restore', file, '--yes'], db)).code, 0);
  assert.deepEqual(codes(db), ['cccccccccc']);
});

test('yardım ve hatalı kullanım', async () => {
  const help = await manage(['--help']);
  assert.equal(help.code, 0);
  assert.match(help.stdout, /Kullanım/);
  assert.notEqual((await manage([])).code, 0);
  assert.notEqual((await manage(['yok'])).code, 0);
  for (const command of ['cleanup', 'backup']) {
    const res = await manage([command], path.join(dir, 'hic', 'hatim.sqlite'));
    assert.notEqual(res.code, 0);
    oneLine(res);
  }
});

test('adlar, anahtar ve kod sunucu günlüğüne düşmez', async () => {
  const { code, adminKey } = await create({ name: 'GizliAd' });
  await claim(code, [1], 'GizliAd', undefined, { adminKey });
  await claim(code, [1], 'GizliAd');
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.match(main.log, /ezan-hatim\.php/);
  for (const secret of ['GizliAd', adminKey, code]) assert.equal(main.log.includes(secret), false);
  assert.doesNotMatch(main.log, /Warning|Deprecated|Notice|Fatal/);
});
