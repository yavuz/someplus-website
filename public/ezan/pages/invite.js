(() => {
  'use strict';

  const boot = JSON.parse(document.getElementById('page-data').textContent);
  const store = window.ezanStore;
  const $ = id => document.getElementById(id);

  const METHODS = ['turkey', 'muslimWorldLeague', 'ummAlQura', 'egyptian', 'karachi', 'northAmerica',
    'moonsightingCommittee', 'dubai', 'qatar', 'kuwait', 'singapore', 'tehran', 'other'];

  const track = name => {
    try { window.umami?.track(name); } catch { /* analitik sayfayı bozmasın */ }
  };

  // ---------- Bağlantılar ----------

  const from = store.campaign(boot.campaign);
  for (const link of document.querySelectorAll('[data-store]')) {
    const apple = link.dataset.store === 'apple';
    link.href = apple ? store.appStore(from) : store.playStore(from);
    link.hidden = apple ? store.android : store.ios;
    link.addEventListener('click', () => track(apple ? 'ezan_app_store_click' : 'ezan_google_play_click'));
  }

  const languages = $('languages');
  $('language').addEventListener('click', event => {
    // Adresteki davet, #languages ile ezilmesin.
    event.preventDefault();
    for (const link of languages.querySelectorAll('.languages a')) {
      link.search = location.search;
      link.hash = location.hash;
    }
    if (languages.showModal) languages.showModal();
    else languages.setAttribute('open', '');
  });
  const closeLanguages = event => {
    event.preventDefault();
    if (languages.close) languages.close();
    else languages.removeAttribute('open');
  };
  $('languages-close').addEventListener('click', closeLanguages);
  languages.addEventListener('click', event => { if (event.target === languages) closeLanguages(event); });

  // ---------- Davet: biçimi docs/ezan-sayfalar.md içinde donmuştur ----------

  const cleanText = value => (value || '').replace(/[\p{Cc}\u2028\u2029]+/gu, ' ')
    .replace(/[\u061C\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
  // \uFFFD: yarıda kesilmiş %XX. En az bir görünür işaret olmalı.
  const goodText = (text, max) => [...text].length <= max && !text.includes('\uFFFD') && /[\p{L}\p{N}\p{P}\p{S}]/u.test(text);
  const goodNumber = (text, max) => /^-?\d{1,3}(\.\d)?$/.test(text) && Math.abs(Number(text)) <= max;
  function goodZone(zone) {
    // "+03:00" de Intl'den geçer ama IANA adı değildir.
    if (!/^[A-Za-z][A-Za-z0-9_+/-]{1,63}$/.test(zone)) return false;
    try {
      new Intl.DateTimeFormat('en', { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }

  function parse(hash) {
    const query = new URLSearchParams(hash.replace(/^#/, ''));
    const get = key => query.get(key) || '';
    const invite = {
      n: cleanText(get('n')), c: cleanText(get('c')), cc: get('cc'),
      lat: get('lat'), lon: get('lon'), tz: get('tz'), m: get('m'),
    };
    const valid = goodText(invite.n, 30) && goodText(invite.c, 60) && /^[A-Z]{2}$/.test(invite.cc)
      && goodNumber(invite.lat, 90) && goodNumber(invite.lon, 180) && goodZone(invite.tz) && METHODS.includes(invite.m);
    return valid ? invite : null;
  }

  function appLink(invite) {
    // URLSearchParams boşluğu "+" yazar, iOS onu geri çevirmez.
    const query = Object.entries(invite).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
    return store.ios ? `ezan://family?${query}`
      : `intent://family?${query}#Intent;scheme=ezan;package=co.yapps.ezan;S.browser_fallback_url=${encodeURIComponent(store.playStore(from))};end`;
  }

  function show() {
    const invite = parse(location.hash);
    if (invite) {
      // İsim cümleden farklı yönde yazılmış olabilir; <bdi> cümleyi korur.
      const name = document.createElement('bdi');
      name.textContent = invite.n;
      const [before, after] = boot.title.split('{name}');
      $('title').replaceChildren(before, name, after);
    } else {
      $('title').textContent = boot.invalidTitle;
    }
    $('lead').textContent = invite ? boot.intro : boot.invalidText;
    $('city').textContent = invite ? invite.c : '';
    $('details').hidden = $('steps').hidden = $('note').hidden = !invite;
    $('promo').hidden = Boolean(invite);

    const phone = store.ios || store.android;
    $('open-box').hidden = !invite || !phone;
    if (invite && phone) $('open').href = appLink(invite);
    else $('open').removeAttribute('href');
  }

  show();
  addEventListener('hashchange', () => {
    show();
    $('title').focus();
  });
})();
