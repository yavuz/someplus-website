import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const LANGS = ['en', 'tr', 'ar', 'de', 'bn', 'fa', 'fr', 'id', 'ur', 'ms', 'ru'];
const TRANSLATED = LANGS.filter(lang => lang !== 'en' && lang !== 'tr');
const dir = new URL('../public/ezan/i18n/', import.meta.url);
const raw = lang => readFileSync(new URL(`${lang}.json`, dir), 'utf8');
const load = lang => JSON.parse(raw(lang));

// Texts that are rightly the same as in English.
const SAME_AS_ENGLISH = {
  de: ['hatim.juz', 'hatim.tableTitle', 'card.ramadan', 'card.eid'],
  fr: ['hatim.juz', 'hatim.tableTitle', 'card.ramadan', 'card.messageLabel'],
  id: ['hatim.juz', 'card.ramadan'],
  ms: ['card.ramadan'],
};

const entries = data => Object.entries(data).flatMap(([section, texts]) =>
  Object.entries(texts).map(([key, value]) => [`${section}.${key}`, value]));
const placeholders = text => (text.match(/\{[^{}]*\}/g) || []).sort();

test('there is one text file per language', () => {
  const files = readdirSync(dir).filter(name => name.endsWith('.json')).sort();
  assert.deepEqual(files, LANGS.map(lang => `${lang}.json`).sort());
});

test('files are 2-space indented, unescaped JSON with a final newline', () => {
  for (const lang of LANGS) assert.equal(raw(lang), `${JSON.stringify(load(lang), null, 2)}\n`, lang);
});

test('every language has the same sections and keys in the same order', () => {
  const source = load('tr');
  for (const lang of LANGS) {
    const data = load(lang);
    assert.deepEqual(Object.keys(data), Object.keys(source), lang);
    for (const section of Object.keys(source)) {
      assert.deepEqual(Object.keys(data[section]), Object.keys(source[section]), `${lang} ${section}`);
    }
  }
});

test('every text keeps the placeholders and line breaks of the Turkish source', () => {
  const source = Object.fromEntries(entries(load('tr')));
  for (const lang of LANGS) {
    for (const [key, value] of entries(load(lang))) {
      assert.deepEqual(placeholders(value), placeholders(source[key]), `${lang} ${key}`);
      assert.doesNotMatch(value.replace(/\{[a-z]+\}/gi, ''), /[{}]/, `${lang} ${key}`);
      assert.equal(value.split('\n').length, source[key].split('\n').length, `${lang} ${key}`);
    }
  }
});

test('no text is empty, except the Arabic meaning of the dua', () => {
  for (const lang of LANGS) {
    for (const [key, value] of entries(load(lang))) {
      assert.equal(typeof value, 'string', `${lang} ${key}`);
      if (lang === 'ar' && key === 'hatim.duaMeaning') assert.equal(value, '');
      else assert.notEqual(value.trim(), '', `${lang} ${key}`);
    }
  }
});

test('nothing is left in English', () => {
  const english = Object.fromEntries(entries(load('en')));
  for (const lang of LANGS.filter(code => code !== 'en')) {
    // The app section is copied from the app by scripts/ezan-app-texts.mjs, so it is not checked here.
    const same = entries(load(lang))
      .filter(([key, value]) => !key.startsWith('app.') && value === english[key])
      .map(([key]) => key);
    assert.deepEqual(same.sort(), (SAME_AS_ENGLISH[lang] || []).slice().sort(), lang);
  }
});

test('only the digits 0-9 are used', () => {
  for (const lang of LANGS) {
    for (const [key, value] of entries(load(lang))) {
      assert.doesNotMatch(value.replace(/[0-9]/g, ''), /\p{Nd}/u, `${lang} ${key}`);
    }
  }
});

test('there is no stray whitespace or invisible character', () => {
  for (const lang of LANGS) {
    for (const [key, value] of entries(load(lang))) {
      const where = `${lang} ${key}`;
      assert.equal(value, value.trim(), where);
      assert.doesNotMatch(value, /\s{2}|\s\n|\n\s|[\t\r]/, where);
      // Zero-width non-joiner is normal Persian spelling; other invisible characters are not.
      assert.doesNotMatch(value.replace(/\u200c/g, ''), /\p{Cf}/u, where);
    }
  }
});

test('a Quran translation is credited to QuranEnc.com with its version', () => {
  for (const lang of TRANSLATED) {
    const { duaSource } = load(lang).hatim;
    if (lang === 'ar') assert.doesNotMatch(duaSource, /QuranEnc|·/);
    else assert.match(duaSource, /^.*127.* · .+, QuranEnc\.com, \d+\.\d+\.\d+$/, lang);
  }
});
