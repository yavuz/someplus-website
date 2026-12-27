(() => {
  'use strict';

  const boot = JSON.parse(document.getElementById('hatim-data').textContent);
  const app = document.getElementById('app');
  const root = document.documentElement;
  const lang = boot.lang;
  const rtl = root.dir === 'rtl';

  const API = '/api/ezan-hatim.php';
  const PAGE = '/hatim/';
  const EMAIL = 'info@someplus.work';
  const PRIVACY = `https://someplus.work/privacy/ezan/#hatim${lang === 'tr' ? '' : '-en'}`;
  // "hatim" kampanyası: App Store Connect ve Play Console'da bu sayfadan gelen indirmeler görünsün.
  const APP_STORE = 'https://apps.apple.com/app/apple-store/id713708943?pt=107666803&ct=hatim&mt=8';
  const PLAY_STORE = 'https://play.google.com/store/apps/details?id=co.yapps.ezan&referrer=utm_source%3Dhatim%26utm_medium%3Dweb%26utm_campaign%3Dhatim';
  const TITLE_MAX = 60;
  const NAME_MAX = 30;
  const TOTAL = 30;
  const POLL_MS = 30000;
  const DUA = 'رَبَّنَا تَقَبَّلْ مِنَّآ ۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ';
  const JUZ_STARTS = [
    [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
    [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
    [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
  ];

  const agent = navigator.userAgent;
  const isAndroid = /Android/i.test(agent);
  // iPadOS kendini Mac diye tanıtır; dokunmatik oluşu ele verir.
  const isIOS = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);

  let code = boot.code;
  let state = null;
  let screen = '';
  let table = null;
  let myName = '';
  const selected = new Set();

  // ---------- Metin ----------

  const fill = (text, vars = {}) =>
    text.replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole));
  const h = (key, vars) => fill(boot.texts.hatim[key], vars);
  const c = (key, vars) => fill(boot.texts.common[key], vars);
  // Kişi adı cümleden farklı yönde yazılmış olabilir; yalıtılmazsa cümle karışır.
  const isolate = text => `\u2068${text}\u2069`;
  const juzName = number => h('juz', { number });
  const comma = rtl ? '، ' : ', ';
  const juzList = numbers => (numbers.length > 3 ? numbers : numbers.map(juzName)).join(comma);

  const dateFormat = zone => new Intl.DateTimeFormat(`${lang}-u-ca-gregory-nu-latn`, { dateStyle: 'long', timeZone: zone });
  const formatDay = day => dateFormat('UTC').format(new Date(`${day}T00:00:00Z`));
  function formatMoment(value) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDay(value);
    const time = typeof value === 'number' ? value * 1000
      : String(value).replace(' ', 'T').replace(/(\d{2}:\d{2}:\d{2})$/, '$1Z');
    const date = new Date(time);
    return dateFormat(undefined).format(Number.isNaN(date.getTime()) ? new Date() : date);
  }
  const pad = number => String(number).padStart(2, '0');
  const dayString = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  function dayFromToday(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return dayString(date);
  }
  function maxDay() {
    const date = new Date();
    const month = date.getMonth();
    date.setFullYear(date.getFullYear() + 1);
    if (date.getMonth() !== month) date.setDate(0);
    return dayString(date);
  }

  // ---------- DOM ----------

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (typeof value === 'function') node.addEventListener(key, value);
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false));
    return node;
  }

  const ICONS = {
    check: 'M5 12.5l4.5 4.5L19 7.5',
    plus: 'M12 5v14M5 12h14',
    person: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.8 3.6-6 7.5-6s6.9 2.2 7.5 6',
    book: 'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5 .5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14',
    chat: 'M4 20l1.3-4A8.2 8.2 0 1 1 8.3 19L4 20z',
    share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v7.5h14V12',
    copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18',
    download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14',
    calendar: 'M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7',
    trash: 'M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13',
    close: 'M6 6l12 12M18 6L6 18',
  };
  function icon(name) {
    const space = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(space, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(space, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    return svg;
  }

  const button = (label, { kind = 'secondary', glyph, fid, click, type = 'button' } = {}) =>
    el('button', { type, class: `btn ${kind}`, 'data-fid': fid, click }, glyph && icon(glyph), el('span', {}, label));
  const link = (label, href, { kind, glyph, fid, click, blank } = {}) =>
    el('a', { href, class: kind ? `btn ${kind}` : 'text-link', 'data-fid': fid, click,
      target: blank ? '_blank' : null, rel: blank ? 'noopener' : null }, glyph && icon(glyph), el('span', {}, label));

  // Düğme her durumda yeniden açılır; beklenmeyen hata sayfayı kilitlemesin.
  async function run(control, task, place) {
    if (control.getAttribute('aria-disabled') === 'true') return;
    control.setAttribute('aria-disabled', 'true');
    if (place) place.textContent = '';
    try {
      await task();
    } catch (error) {
      fail(error, place);
    } finally {
      control.removeAttribute('aria-disabled');
    }
  }

  const track = name => {
    try { window.umami?.track(name); } catch { /* analitik sayfayı bozmasın */ }
  };

  // ---------- Bildirim ----------

  const toastText = el('p', {});
  const toastClose = el('button', { type: 'button', class: 'icon-btn', 'aria-label': c('close'), click: hideToast }, icon('close'));
  const toastBox = el('div', { class: 'toast', hidden: true }, toastText, toastClose);
  const live = el('div', { class: 'toast-region', role: 'status' }, toastBox);
  document.body.append(live);
  let toastTimer = 0;
  function toast(message, isError = false) {
    clearTimeout(toastTimer);
    toastText.textContent = message;
    toastBox.classList.toggle('error', isError);
    toastBox.hidden = false;
    // Hata, okunup kapatılana kadar durur.
    if (!isError) toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() {
    toastBox.hidden = true;
    toastText.textContent = '';
  }

  // ---------- API ----------

  class ApiError extends Error {
    constructor(kind, data) {
      super(kind);
      this.kind = kind;
      this.data = data || {};
    }
  }

  let sent = 0;
  let accepted = 0;
  let writing = 0;
  let lastWrite = Promise.resolve();
  let lastRefresh = 0;

  const adminStore = value => `ezanHatimAdmin:${value}`;
  function adminKey() {
    const memory = window.ezanHatimKeys?.[code];
    if (memory) return memory;
    try { return localStorage.getItem(adminStore(code)); } catch { return null; }
  }
  function saveAdminKey(key) {
    window.ezanHatimKeys = { ...window.ezanHatimKeys, [code]: key };
    try { localStorage.setItem(adminStore(code), key); } catch { /* bellekteki yeter */ }
  }
  function forgetAdminKey() {
    if (window.ezanHatimKeys) delete window.ezanHatimKeys[code];
    try { localStorage.removeItem(adminStore(code)); } catch { /* yok */ }
  }

  async function api(op, fields = {}) {
    const order = ++sent;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 20000);
    const body = { op, ...fields };
    if (op !== 'create') {
      body.code = code;
      const key = adminKey();
      if (key) body.adminKey = key;
    }
    let response;
    let data = null;
    try {
      response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify(body),
        signal: stop.signal,
      });
      if (response.status !== 429) data = await response.json().catch(() => null);
    } catch {
      throw new ApiError('network');
    } finally {
      clearTimeout(timer);
    }
    if (response.status === 429) throw new ApiError('busy');
    // Geç gelen eski yanıt yeni tabloyu ezmesin.
    if (data?.hatim && Array.isArray(data.juz) && order > accepted) {
      accepted = order;
      state = data;
    }
    if (!response.ok || !data || data.error) throw new ApiError(data?.error || 'server', data);
    return data;
  }

  // Yazmalar sırayla gider; art arda iki "Okudum" birbirinin sonucunu geri almasın.
  function write(op, fields) {
    writing++;
    const result = lastWrite.then(() => api(op, fields)).finally(() => { writing--; });
    lastWrite = result.catch(() => {});
    return result;
  }

  function fieldText(field, reason) {
    if (reason === 'too_long') return h('errorTooLong', { max: field === 'title' ? TITLE_MAX : NAME_MAX });
    if (reason === 'link') return h('errorLink');
    if (field === 'endDate') return h('errorDate');
    if (field === 'consent') return h('errorConsent');
    return field === 'title' || field === 'name' ? h('errorRequired') : h('errorServer');
  }
  function errorText(error) {
    if (!(error instanceof ApiError)) return h('errorServer');
    switch (error.kind) {
      case 'network': return h('errorNetwork');
      case 'busy': return h('errorBusy');
      case 'not_allowed': return h('errorNotAllowed');
      case 'not_taken': return h('errorChanged');
      case 'already_taken': return h('errorTaken', { list: juzList(error.data.conflicts || []) });
      case 'invalid_fields': return fieldText(error.data.field, error.data.reason);
      default: return h('errorServer');
    }
  }

  function fail(error, place) {
    if (!(error instanceof ApiError)) console.error(error);
    if (error.kind === 'not_found') {
      closeDialog();
      showNotFound();
      return;
    }
    if (['not_allowed', 'not_taken', 'already_taken'].includes(error.kind)) {
      closeDialog();
      toast(errorText(error), true);
      if (error.kind === 'not_allowed') refresh(true);
      else render();
      return;
    }
    if (place?.isConnected) place.textContent = errorText(error);
    else toast(errorText(error), true);
  }

  async function refresh(force = false) {
    if (!code || screen !== 'table' || writing || document.hidden) return;
    if (!force && Date.now() - lastRefresh < 3000) return;
    lastRefresh = Date.now();
    try {
      await api('state');
      render();
    } catch (error) {
      if (error.kind === 'not_found') fail(error);
    }
  }

  // ---------- Pencere ----------

  const dialog = el('dialog', { class: 'sheet', 'aria-labelledby': 'sheet-title' });
  document.body.append(dialog);
  let dialogOpen = false;
  let renderLater = false;

  function openDialog(title, ...content) {
    hideToast();
    const heading = el('h2', { id: 'sheet-title', tabindex: '-1' }, title);
    dialog.replaceChildren(el('div', { class: 'sheet-body' },
      el('div', { class: 'sheet-head' }, heading,
        el('button', { type: 'button', class: 'icon-btn', 'aria-label': c('close'), click: closeDialog }, icon('close'))),
      ...content));
    dialogOpen = true;
    if (!dialog.open) {
      if (dialog.showModal) dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    dialog.scrollTop = 0;
    heading.focus();
  }
  function closeDialog() {
    if (dialog.open && dialog.close) dialog.close();
    else dialog.removeAttribute('open');
    dialogClosed();
  }
  function dialogClosed() {
    if (!dialogOpen || dialog.hasAttribute('open')) return;
    dialogOpen = false;
    dialog.replaceChildren();
    if (renderLater) render();
  }
  dialog.addEventListener('close', dialogClosed);
  dialog.addEventListener('click', event => {
    // Yarım kalmış form, dışarı dokununca kaybolmasın.
    if (event.target === dialog && !dialog.querySelector('form')) closeDialog();
  });

  const errorLine = () => el('p', { class: 'form-error', role: 'alert' });

  function confirmDialog(title, question, label, task, danger = false) {
    const place = errorLine();
    const yes = button(label, { kind: danger ? 'danger' : 'primary', click: () => run(yes, task, place) });
    openDialog(title, el('p', { class: 'question' }, question), place,
      el('div', { class: 'stack' }, yes, button(c('cancel'), { click: closeDialog })));
  }

  // ---------- Form ----------

  function field(id, label, attrs) {
    const input = el('input', { id, name: id, 'aria-describedby': `${id}-error`, ...attrs });
    const error = el('p', { id: `${id}-error`, class: 'field-error' });
    if (attrs.type === 'text') {
      // Boş kutuda dir=auto örnek metni soldan sağa dizer; yön yazılana göre sonradan seçilir.
      const direct = () => { input.dir = input.value ? 'auto' : ''; };
      input.addEventListener('input', direct);
      direct();
    }
    return {
      input,
      node: el('div', { class: 'field' }, el('label', { for: id }, label), input, error),
      get value() { return input.value.replace(/\s+/g, ' ').trim(); },
      set(message) {
        error.textContent = message || '';
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      },
    };
  }
  const nameField = value => field('name', h('nameLabel'), {
    type: 'text', placeholder: h('namePlaceholder'), autocomplete: 'nickname', autocapitalize: 'words', enterkeyhint: 'done', value,
  });
  const dateField = value => field('endDate', h('endDateLabel'), {
    type: 'date', min: dayFromToday(0), max: maxDay(), value,
  });
  function consentField() {
    const input = el('input', { id: 'consent', type: 'checkbox', 'aria-describedby': 'consent-error' });
    const error = el('p', { id: 'consent-error', class: 'field-error' });
    return {
      input,
      node: el('div', { class: 'field consent' }, el('label', { for: 'consent' }, input, el('span', {}, h('consent'))), error),
      set(message) {
        error.textContent = message || '';
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      },
    };
  }
  function privacyNote() {
    const [before, after = ''] = boot.texts.hatim.privacyNote.split('{email}');
    return el('p', { class: 'privacy' }, before,
      el('a', { href: `mailto:${EMAIL}`, dir: 'ltr' }, EMAIL), after, ' ',
      el('a', { href: PRIVACY, target: '_blank', rel: 'noopener' }, c('privacyPolicy')));
  }

  const textError = (value, max) =>
    !value ? h('errorRequired') : [...value].length > max ? h('errorTooLong', { max }) : '';
  const dateError = control => (control.value && control.input.validity.valid ? '' : h('errorDate'));

  // checks: [alan, hata metni]; ilk hatalı alana odaklanır.
  function valid(checks) {
    let first = null;
    for (const [control, message] of checks) {
      control.set(message);
      if (message && !first) first = control;
    }
    first?.input.focus();
    return !first;
  }
  function submitForm(form, controls, submit, place, task) {
    for (const control of Object.values(controls)) control.input.addEventListener('input', () => control.set(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      run(submit, async () => {
        try {
          await task();
        } catch (error) {
          const control = error.kind === 'invalid_fields' && controls[error.data.field];
          if (!control) throw error;
          control.set(errorText(error));
          control.input.focus();
        }
      }, place);
    });
  }

  // ---------- Paylaşma ----------

  const pageUrl = (withCode, l = boot.explicitLang ? lang : '') => {
    const query = [withCode && `k=${encodeURIComponent(code)}`, l && `l=${l}`].filter(Boolean).join('&');
    return PAGE + (query ? `?${query}` : '');
  };
  const shareLink = () => `${location.origin}${PAGE}?k=${encodeURIComponent(code)}`;
  const adminLink = () => `${shareLink()}#y=${adminKey()}`;
  const whatsApp = text => `https://wa.me/?text=${encodeURIComponent(text)}`;

  async function nativeShare(data) {
    try {
      await navigator.share(data);
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = el('textarea', { class: 'offscreen', readonly: true });
      area.value = text;
      document.body.append(area);
      area.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch { /* aşağıda elle kopyalama var */ }
      area.remove();
      return done;
    }
  }
  function copyButton(label, text, options) {
    const node = button(label, { ...options, glyph: 'copy', click: () => run(node, async () => {
      if (await copyText(text())) {
        const caption = node.querySelector('span');
        caption.textContent = c('copied');
        toast(c('copied'));
        setTimeout(() => { caption.textContent = label; }, 3000);
        return;
      }
      const box = el('input', { type: 'text', readonly: true, dir: 'ltr', 'aria-label': label });
      box.value = text();
      openDialog(label, box);
      box.select();
    }) });
    return node;
  }
  function shareButtons(title, primary = 'primary') {
    const message = fill(boot.shareTexts.shareMessage, { title, link: shareLink() });
    return el('div', { class: 'stack share-buttons' },
      link(h('shareWhatsApp'), whatsApp(message), { kind: primary, glyph: 'chat', fid: 'whatsapp', blank: true }),
      navigator.share && button(h('shareOther'), { glyph: 'share', fid: 'share', click: () => nativeShare({ text: message }).catch(fail) }),
      copyButton(h('copyLink'), shareLink, { fid: 'copy' }));
  }
  function adminLinkBlock(title) {
    const message = fill(boot.shareTexts.adminMessage, { title, link: adminLink() });
    return el('div', { class: 'admin-link' },
      el('h3', {}, h('adminLinkTitle')),
      el('p', {}, h('adminLinkIntro')),
      el('div', { class: 'stack' },
        navigator.share
          ? button(h('adminLinkSend'), { kind: 'quiet', glyph: 'share', fid: 'admin-send', click: () => nativeShare({ text: message }).catch(fail) })
          : link(h('adminLinkSend'), whatsApp(message), { kind: 'quiet', glyph: 'chat', fid: 'admin-send', blank: true }),
        copyButton(h('adminLinkCopy'), adminLink, { kind: 'quiet', fid: 'admin-copy' })));
  }

  // ---------- Uygulama ----------

  const appStore = () => link('App Store', APP_STORE, { kind: 'store', blank: true, fid: 'app-store', click: () => track('ezan_app_store_click') });
  const playStore = () => link('Google Play', PLAY_STORE, { kind: 'store', blank: true, fid: 'google-play', click: () => track('ezan_google_play_click') });

  function readInApp(number) {
    if (!isIOS && !isAndroid) return null;
    const [surah, ayah] = JUZ_STARTS[number - 1];
    const href = isIOS ? `ezan://quran/${surah}/${ayah}`
      : `intent://quran/${surah}/${ayah}#Intent;scheme=ezan;package=co.yapps.ezan;S.browser_fallback_url=${encodeURIComponent(PLAY_STORE)};end`;
    return link(h('readInApp'), href, { kind: 'secondary', glyph: 'book', fid: `app-${number}`, click: () => track('ezan_hatim_open_app') });
  }
  // iOS'ta uygulama yoksa bağlantı hata verir, mağazaya düşmez; bağlantısı yanında durur.
  const iosHint = () => isIOS && el('div', { class: 'app-hint' }, el('p', {}, h('appHint')), appStore());

  const appPromo = () => el('section', { class: 'app-promo' },
    el('img', { src: '/images/ezan/icon.png', width: '64', height: '64', alt: '' }),
    el('div', {}, el('h2', {}, c('getApp')), el('p', {}, c('appTagline'))),
    el('div', { class: 'stores' }, !isAndroid && appStore(), !isIOS && playStore()));

  // ---------- Ekran iskeleti ----------

  function openLanguages() {
    openDialog(c('language'), el('ul', { class: 'languages', role: 'list' }, boot.languages.map(item =>
      el('li', {}, el('a', {
        href: pageUrl(Boolean(code), item.code), lang: item.code, hreflang: item.code, dir: 'auto',
        'aria-current': item.code === lang ? 'true' : null,
      }, el('span', {}, item.name), item.code === lang && icon('check'))))));
  }
  function show(name, hero, main, focus = true) {
    screen = name;
    table = null;
    const current = boot.languages.find(item => item.code === lang);
    app.replaceChildren(
      el('header', { class: 'hero' }, el('div', { class: 'wrap' },
        el('div', { class: 'hero-bar' },
          el('span', { class: 'brand' }, el('img', { src: '/images/ezan/icon.png', width: '36', height: '36', alt: '' }), 'Ezan'),
          el('button', { type: 'button', class: 'language', 'aria-label': `${c('language')}: ${current?.name}`, click: openLanguages },
            icon('globe'), el('span', {}, current?.name || lang))),
        el('div', { class: 'hero-body' }, hero))),
      el('main', { class: 'wrap' }, main));
    if (focus) {
      scrollTo(0, 0);
      app.querySelector('h1').focus({ preventScroll: true });
    }
  }
  const h1 = (text, attrs) => el('h1', { tabindex: '-1', ...attrs }, text);
  const footer = (...extra) => [appPromo(), el('footer', {}, ...extra,
    el('ul', { class: 'footer-links', role: 'list' },
      code && el('li', {}, link(h('report'), `mailto:${EMAIL}?subject=${encodeURIComponent(`Hatim ${code}`)}`)),
      el('li', {}, link(c('privacyPolicy'), PRIVACY, { blank: true }))))];
  const newHatim = kind => link(h('newHatim'), pageUrl(false), { kind, glyph: 'plus', fid: 'new' });

  function showMessage(name, title, text, action, focus) {
    show(name, [h1(title), text && el('p', { class: 'lead' }, text)], [el('div', { class: 'card stack' }, action)], focus);
  }
  function showNotFound(focus = true) {
    showMessage('message', h('notFoundTitle'), h('notFoundText'), newHatim('primary'), focus);
  }

  // ---------- Kurulum ----------

  function showCreate() {
    const title = field('title', h('titleLabel'), {
      type: 'text', placeholder: h('titlePlaceholder'), autocomplete: 'off', enterkeyhint: 'next',
    });
    const endDate = dateField(dayFromToday(30));
    const name = nameField('');
    const consent = consentField();
    const place = errorLine();
    const submit = button(h('createButton'), { kind: 'primary', type: 'submit' });
    const form = el('form', { class: 'card', novalidate: true },
      title.node, endDate.node, name.node, privacyNote(), consent.node, place, submit);

    submitForm(form, { title, endDate, name, consent }, submit, place, async () => {
      if (!valid([
        [title, textError(title.value, TITLE_MAX)],
        [endDate, dateError(endDate)],
        [name, textError(name.value, NAME_MAX)],
        [consent, consent.input.checked ? '' : h('errorConsent')],
      ])) return;
      const result = await write('create', {
        title: title.value, endDate: endDate.value, name: name.value, lang, consent: true,
      });
      code = result.code;
      myName = name.value;
      saveAdminKey(result.adminKey);
      history.replaceState(null, '', pageUrl(true));
      track('ezan_hatim_create');
      showReady(title.value);
    });
    show('create', [h1(h('createTitle')), el('p', { class: 'lead' }, h('createIntro'))], [form, footer()], false);
  }

  function showReady(title) {
    show('ready', [h1(h('readyTitle')), el('p', { class: 'lead' }, h('readyIntro'))], [
      el('section', { class: 'card' },
        el('p', { class: 'khatm-name', dir: 'auto' }, title),
        el('p', { class: 'link-text', dir: 'ltr' }, shareLink()),
        shareButtons(title)),
      adminLinkBlock(title),
      button(h('goToTable'), { click: event => run(event.currentTarget, () => openTable()) }),
    ]);
  }

  // ---------- Tablo ----------

  async function openTable(focus = true) {
    try {
      await api('state');
    } catch (error) {
      if (error.kind === 'not_found') { showNotFound(focus); return; }
      const retry = button(c('tryAgain'), { kind: 'primary', click: () => run(retry, () => openTable()) });
      showMessage('message', h('pageTitle'), errorText(error), retry, focus);
      return;
    }
    lastRefresh = Date.now();
    buildTable(focus);
    render();
  }

  function buildTable(focus) {
    const tiles = Array.from({ length: TOTAL }, (_, index) =>
      el('button', { type: 'button', class: 'tile', click: () => tapTile(index + 1) }));
    const parts = {
      hero: el('div', {}, h1(state.hatim.title, { dir: 'auto' })),
      done: el('div', {}), progress: el('div', {}), mine: el('div', {}),
      hint: el('p', { class: 'hint' }),
      heading: el('h2', { tabindex: '-1' }, h('tableTitle')),
      bar: el('div', { class: 'bar', hidden: true }),
      share: el('div', {}), admin: el('div', {}), footer: el('div', {}),
      tiles,
    };
    parts.barText = el('p', { 'aria-live': 'polite' });
    parts.bar.append(el('div', { class: 'wrap' }, parts.barText, el('div', { class: 'bar-buttons' },
      button(h('clearSelection'), { click: () => { selected.clear(); renderSelection(); parts.heading.focus({ preventScroll: true }); } }),
      button(h('takeButton'), { kind: 'primary', click: openClaim }))));
    show('table', parts.hero, [
      parts.done, parts.progress, parts.mine,
      el('section', { class: 'grid-section' }, parts.heading, parts.hint,
        el('ul', { class: 'grid', role: 'list' }, tiles.map(tile => el('li', {}, tile))), parts.bar),
      parts.share, parts.admin, parts.footer,
    ], focus);
    table = parts;
  }

  // Yalnız verisi değişen bölüm yeniden kurulur; odak aynı düğmede kalır.
  function section(container, data, build) {
    const signature = JSON.stringify(data);
    if (container.signature === signature) return;
    container.signature = signature;
    const active = container.contains(document.activeElement) ? document.activeElement : null;
    container.replaceChildren(...[build()].flat().filter(Boolean));
    if (!active) return;
    const same = active.dataset.fid && container.querySelector(`[data-fid="${active.dataset.fid}"]`);
    (same || table.heading).focus({ preventScroll: true });
  }

  const STATUS = {
    empty: { glyph: 'plus', text: () => h('statusEmpty') },
    taken: { glyph: 'person', text: () => h('statusTaken') },
    read: { glyph: 'check', text: () => h('statusRead') },
    selected: { glyph: 'check', text: () => h('statusSelected') },
  };
  const statusLine = kind => el('span', { class: `status ${kind}` }, icon(STATUS[kind].glyph), el('span', {}, STATUS[kind].text()));
  const count = status => state.juz.filter(item => item.status === status).length;

  function render() {
    if (screen !== 'table' || !table) return;
    if (dialogOpen) { renderLater = true; return; }
    renderLater = false;

    const { hatim, admin, juz } = state;
    const empty = count('empty');
    const taken = count('taken');
    const read = count('read');
    const done = read === TOTAL;

    const lost = [...selected].filter(number => juz[number - 1].status !== 'empty');
    lost.forEach(number => selected.delete(number));
    const others = lost.filter(number => !juz[number - 1].mine);
    if (others.length) toast(h('errorTaken', { list: juzList(others) }), true);

    section(table.hero, [hatim.title, hatim.starter, hatim.endDate, hatim.ended, done], () => [
      h1(hatim.title, { dir: 'auto', 'data-fid': 'title' }),
      el('p', { class: 'meta' },
        el('span', {}, h('startedBy', { name: isolate(hatim.starter) })),
        el('span', {}, h('endsOn', { date: formatDay(hatim.endDate) }))),
      hatim.ended && !done && el('p', { class: 'ended' }, h('endedNote')),
    ]);

    section(table.done, done && [hatim.title, hatim.completedAt], () => done && buildDone(hatim));

    if (!table.progress.firstChild) {
      table.readPart = el('span', { class: 'read' });
      table.takenPart = el('span', { class: 'taken' });
      table.progressText = el('p', { class: 'progress-text' });
      table.meter = el('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(TOTAL) }, table.readPart, table.takenPart);
      table.counts = el('ul', { class: 'counts', role: 'list' });
      table.progress.append(el('section', { class: 'card progress' }, table.progressText, table.meter, table.counts));
    }
    table.progressText.textContent = h('progress', { read, total: TOTAL });
    table.meter.setAttribute('aria-valuenow', String(read));
    table.meter.setAttribute('aria-label', table.progressText.textContent);
    table.readPart.style.inlineSize = `${read / TOTAL * 100}%`;
    table.takenPart.style.inlineSize = `${taken / TOTAL * 100}%`;
    table.counts.replaceChildren(
      el('li', { class: 'status empty' }, icon('plus'), h('countEmpty', { count: empty })),
      el('li', { class: 'status taken' }, icon('person'), h('countTaken', { count: taken })),
      el('li', { class: 'status read' }, icon('check'), h('countRead', { count: read })));

    const mine = juz.filter(item => item.mine);
    section(table.mine, mine, () => mine.length > 0 && buildMine(mine));

    table.hint.textContent = empty ? h('chooseHint') : h('allTakenHint');
    table.hint.hidden = done;
    renderSelection();

    section(table.share, [hatim.title], () => el('section', { class: 'card' }, el('h2', {}, c('share')), shareButtons(hatim.title, 'secondary')));
    section(table.admin, admin && [hatim.title, hatim.endDate], () => admin && buildAdmin(hatim));
    section(table.footer, [hatim.deleteDate], () => [
      el('div', { class: 'stack' }, newHatim('secondary')),
      ...footer(el('p', {}, h('autoDelete', { date: formatDay(hatim.deleteDate) }))),
    ]);
  }

  function renderSelection() {
    for (const { juz: number, status, name } of state.juz) {
      const tile = table.tiles[number - 1];
      const kind = selected.has(number) ? 'selected' : status;
      const signature = JSON.stringify([kind, name]);
      if (tile.signature === signature) continue;
      tile.signature = signature;
      tile.className = `tile ${kind}`;
      if (status === 'empty') {
        tile.setAttribute('aria-pressed', String(kind === 'selected'));
        tile.removeAttribute('aria-haspopup');
      } else {
        tile.removeAttribute('aria-pressed');
        tile.setAttribute('aria-haspopup', 'dialog');
      }
      tile.replaceChildren(el('span', { class: 'tile-juz' }, juzName(number)),
        status !== 'empty' && name ? el('span', { class: 'tile-name', dir: 'auto' }, name) : '',
        statusLine(kind));
    }
    const list = [...selected].sort((a, b) => a - b);
    table.bar.hidden = !list.length;
    document.body.classList.toggle('has-bar', list.length > 0);
    table.barText.textContent = list.length ? h('selected', { list: juzList(list) }) : '';
  }

  function tapTile(number) {
    if (state.juz[number - 1].status !== 'empty') { openJuz(number); return; }
    if (!selected.delete(number)) selected.add(number);
    renderSelection();
  }

  function buildMine(mine) {
    return el('section', { class: 'card mine' }, el('h2', {}, h('myJuz')),
      el('ul', { role: 'list' }, mine.map(item => {
        const label = el('strong', {}, juzName(item.juz));
        if (item.status === 'read') return el('li', { class: 'is-read' }, label, statusLine('read'));
        const done = button(h('markRead'), {
          kind: 'primary', glyph: 'check', fid: `read-${item.juz}`,
          click: () => run(done, () => change('read', item.juz)),
        });
        return el('li', {}, label, el('div', { class: 'row' }, done, readInApp(item.juz)));
      })),
      mine.some(item => item.status === 'taken') && iosHint());
  }

  async function change(op, number) {
    await write(op, { juz: number });
    closeDialog();
    render();
    if (op === 'read' && count('read') === TOTAL) {
      table.done.scrollIntoView({ block: 'start' });
      return;
    }
    if (op === 'read') toast(`${juzName(number)}: ${h('statusRead')}`);
  }

  function openJuz(number) {
    const item = state.juz[number - 1];
    const label = juzName(number);
    const name = isolate(item.name || '');
    const place = errorLine();
    const actions = [];
    const empty = () => button(h('emptyJuz'), { kind: 'quiet-danger', click: () =>
      confirmDialog(label, h('confirmEmptyJuz', { juz: label, name }), h('emptyJuz'), () => change('release', number), true) });

    if (item.status === 'read') {
      actions.push(button(h('undoRead'), { click: () =>
        confirmDialog(label, h('confirmUndoRead', { juz: label }), h('undoRead'), () => change('unread', number)) }));
      if (state.admin) actions.push(empty());
    } else {
      if (item.mine) {
        const read = button(h('markRead'), { kind: 'primary', glyph: 'check', click: () => run(read, () => change('read', number), place) });
        actions.push(read);
      } else {
        actions.push(button(h('markReadFor'), { kind: 'primary', glyph: 'check', click: () =>
          confirmDialog(label, h('confirmReadFor', { name }), h('markReadFor'), () => change('read', number)) }));
      }
      actions.push(readInApp(number), iosHint());
      if (item.mine) {
        actions.push(button(h('release'), { kind: 'quiet-danger', click: () =>
          confirmDialog(label, h('confirmRelease', { juz: label }), h('release'), () => change('release', number), true) }));
      } else if (state.admin) {
        actions.push(empty());
      }
    }
    openDialog(label, el('p', { class: 'holder' }, statusLine(item.status), el('span', {}, h('takenBy', { name }))),
      place, el('div', { class: 'stack' }, actions.filter(Boolean)));
  }

  function openClaim() {
    const wanted = [...selected].sort((a, b) => a - b);
    if (!wanted.length) return;
    const name = nameField(state.juz.find(item => item.mine)?.name || myName);
    const consent = consentField();
    const place = errorLine();
    const submit = button(h('claimButton'), { kind: 'primary', type: 'submit' });
    const form = el('form', { novalidate: true },
      el('p', { class: 'chosen' }, h('selected', { list: juzList(wanted) })),
      name.node, privacyNote(), consent.node, place,
      el('div', { class: 'stack' }, submit, button(c('cancel'), { click: closeDialog })));

    submitForm(form, { name, consent }, submit, place, async () => {
      if (!valid([
        [name, textError(name.value, NAME_MAX)],
        [consent, consent.input.checked ? '' : h('errorConsent')],
      ])) return;
      let conflicts;
      let claimed;
      try {
        ({ conflicts, claimed } = await write('claim', { juz: wanted, name: name.value, consent: true }));
      } catch (error) {
        if (error.kind !== 'already_taken') throw error;
        conflicts = error.data.conflicts || [];
        claimed = [];
      }
      // Yanıtı kaybolan bir istek aslında yazılmış olabilir; kendi cüzü çakışma sayılmaz.
      const taken = conflicts.filter(number => !state.juz[number - 1].mine);
      const saved = claimed.length > 0 || taken.length < conflicts.length;
      myName = name.value;
      selected.clear();
      closeDialog();
      render();
      if (saved) {
        track('ezan_hatim_claim');
        table.mine.firstChild?.scrollIntoView({ block: 'start' });
      }
      const messages = [saved && h('claimDone'), taken.length > 0 && h('errorTaken', { list: juzList(taken) })];
      toast(messages.filter(Boolean).join('. '), taken.length > 0);
    });
    openDialog(h('claimTitle'), form);
  }

  // ---------- Yönetim ----------

  function buildAdmin(hatim) {
    return el('section', { class: 'card manage' }, el('h2', {}, h('manageTitle')),
      el('div', { class: 'stack' },
        button(h('changeEndDate'), { glyph: 'calendar', fid: 'end-date', click: openEndDate }),
        button(h('deleteHatim'), { kind: 'quiet-danger', glyph: 'trash', fid: 'delete', click: () =>
          confirmDialog(h('deleteHatim'), h('confirmDelete'), h('deleteHatim'), deleteHatim, true) })),
      adminKey() && adminLinkBlock(hatim.title));
  }
  function openEndDate() {
    const endDate = dateField(state.hatim.endDate);
    const place = errorLine();
    const submit = button(c('save'), { kind: 'primary', type: 'submit' });
    const form = el('form', { novalidate: true }, endDate.node, place,
      el('div', { class: 'stack' }, submit, button(c('cancel'), { click: closeDialog })));
    submitForm(form, { endDate }, submit, place, async () => {
      if (!valid([[endDate, dateError(endDate)]])) return;
      await write('update', { endDate: endDate.value });
      closeDialog();
      render();
      toast(h('endDateSaved'));
    });
    openDialog(h('changeEndDate'), form);
  }
  async function deleteHatim() {
    await write('delete');
    forgetAdminKey();
    code = '';
    selected.clear();
    document.body.classList.remove('has-bar');
    closeDialog();
    history.replaceState(null, '', pageUrl(false));
    showMessage('message', h('deletedTitle'), '', newHatim('primary'));
  }

  // ---------- Hatim tamam: paylaşım kartı ----------

  function buildDone(hatim) {
    const preview = el('div', { class: 'card-preview' });
    const buttons = el('div', { class: 'stack' });
    drawCard(hatim).then(blob => {
      const url = URL.createObjectURL(blob);
      const file = new File([blob], 'ezan-hatim.png', { type: 'image/png' });
      const save = () => {
        track('ezan_hatim_complete_share');
        el('a', { href: url, download: file.name }).click();
      };
      preview.append(el('img', { src: url, width: '1080', height: '1350', alt: `${hatim.title}. ${h('doneTitle')}` }));
      let canShare = false;
      try { canShare = Boolean(navigator.canShare?.({ files: [file] })); } catch { /* eski tarayıcı */ }
      if (canShare) {
        buttons.append(button(h('shareCard'), { kind: 'gold', glyph: 'share', fid: 'card-share', click: () => {
          track('ezan_hatim_complete_share');
          nativeShare({ files: [file] }).catch(fail);
        } }));
      }
      buttons.append(button(h('saveCard'), { kind: canShare ? 'on-green' : 'gold', glyph: 'download', fid: 'card-save', click: save }));
    }).catch(error => {
      console.error(error);
      preview.remove();
    });
    return el('section', { class: 'done' },
      el('div', {}, el('h2', {}, h('doneTitle')), el('p', {}, h('doneText')), buttons), preview);
  }

  const isRtlText = text => /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);

  async function drawCard(hatim) {
    const W = 1080;
    const H = 1350;
    const WIDTH = 860;
    const family = getComputedStyle(document.body).fontFamily;
    const looseness = { ur: 2.05, ar: 1.55, fa: 1.55, bn: 1.45 }[lang] || 1.28;
    const ui = { family, looseness, rtl };
    const blocks = [
      { ...ui, text: hatim.title, weight: 800, size: 84, min: 44, lines: 3, color: '#F3F6F1', gap: 14, rtl: isRtlText(hatim.title) },
      { ...ui, text: h('doneTitle'), weight: 700, size: 46, min: 32, lines: 2, color: '#E8C887', gap: 54 },
      { text: DUA, family: '"Ezan Amiri", serif', weight: 400, size: 70, min: 48, lines: 3, color: '#F3F6F1', gap: 26, looseness: 1.8, rtl: true },
      { ...ui, text: h('duaMeaning'), weight: 500, size: 34, min: 26, lines: 5, color: '#DCE7E0', gap: 14 },
      { ...ui, text: h('duaSource'), weight: 500, size: 27, min: 22, lines: 2, color: '#E8C887', gap: 44 },
      { ...ui, text: hatim.completedAt ? formatMoment(hatim.completedAt) : '', weight: 600, size: 32, min: 26, lines: 1, color: '#F3F6F1', gap: 0 },
    ].filter(block => block.text);
    const image = new Image();
    image.src = '/images/ezan/icon.png';
    await Promise.all([
      image.decode(),
      document.fonts.load(`700 32px ${family}`, 'ezan.someplus.work'),
      ...blocks.map(block => document.fonts.load(`${block.weight} ${block.size}px ${block.family}`, block.text)),
    ].map(job => job.catch(() => {})));

    const canvas = el('canvas', { width: String(W), height: String(H) });
    const ctx = canvas.getContext('2d');
    const setFont = (block, size) => { ctx.font = `${block.weight} ${size}px ${block.family}`; };

    const fill2 = ctx.createLinearGradient(0, 0, W * 0.4, H);
    fill2.addColorStop(0, '#1E5B52');
    fill2.addColorStop(1, '#0F3A32');
    ctx.fillStyle = fill2;
    ctx.fillRect(0, 0, W, H);

    const star = (x, y, radius) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const angle = Math.PI / 8 * i - Math.PI / 2;
        // İki kare üst üste: iç köşelerin yarıçapı cos45/cos22,5.
        const r = i % 2 ? radius * Math.SQRT1_2 / Math.cos(Math.PI / 8) : radius;
        ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
      }
      ctx.closePath();
    };
    ctx.strokeStyle = '#E8C887';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.13;
    for (const [x, y] of [[W, 90], [0, H - 160]]) {
      for (const radius of [330, 250, 170]) { star(x, y, radius); ctx.stroke(); }
    }
    ctx.globalAlpha = 0.6;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4;
    star(W / 2, 170, 58);
    ctx.stroke();
    ctx.fillStyle = '#E8C887';
    star(W / 2, 170, 28);
    ctx.fill();
    ctx.lineWidth = 2;
    const rule = (y, inner, outer) => {
      ctx.beginPath();
      ctx.moveTo(W / 2 - outer, y);
      ctx.lineTo(W / 2 - inner, y);
      ctx.moveTo(W / 2 + inner, y);
      ctx.lineTo(W / 2 + outer, y);
      ctx.stroke();
    };
    rule(170, 90, 290);

    function wrap(text) {
      const lines = [];
      let line = '';
      let broken = false;
      // Fransızcadaki " !" gibi işaretler ve bölünmez boşluklar satır başına düşmesin.
      for (let word of text.split(/ +(?![!?:;»])/)) {
        if (line && ctx.measureText(`${line} ${word}`).width <= WIDTH) { line += ` ${word}`; continue; }
        if (line) lines.push(line);
        while (ctx.measureText(word).width > WIDTH) {
          const letters = [...word];
          let end = letters.length;
          while (end > 1 && ctx.measureText(letters.slice(0, end).join('')).width > WIDTH) end--;
          lines.push(letters.slice(0, end).join(''));
          word = letters.slice(end).join('');
          broken = true;
        }
        line = word;
      }
      if (line) lines.push(line);
      return { lines, broken };
    }
    function layout(scale) {
      let height = 0;
      const placed = blocks.map((block, index) => {
        let size = Math.round(block.size * scale);
        const min = Math.round(block.min * scale);
        let result;
        for (;;) {
          setFont(block, size);
          result = wrap(block.text);
          if ((!result.broken && result.lines.length <= block.lines) || size <= min) break;
          size -= 2;
        }
        const step = size * block.looseness;
        const top = height;
        height += step * result.lines.length + (index < blocks.length - 1 ? block.gap * scale : 0);
        return { block, size, step, top, lines: result.lines };
      });
      return { placed, height };
    }
    const TOP = 262;
    const ROOM = 880;
    let scale = 1;
    let plan = layout(scale);
    while (plan.height > ROOM && scale > 0.5) plan = layout(scale -= 0.04);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const offset = TOP + Math.max(0, (ROOM - plan.height) / 2);
    for (const { block, size, step, top, lines } of plan.placed) {
      setFont(block, size);
      ctx.fillStyle = block.color;
      ctx.direction = block.rtl ? 'rtl' : 'ltr';
      lines.forEach((line, index) => ctx.fillText(line, W / 2, offset + top + step * index + step / 2 + size * 0.34));
    }

    rule(1178, 0, 290);
    const address = 'ezan.someplus.work';
    ctx.font = `700 32px ${family}`;
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    const start = (W - (64 + 20 + ctx.measureText(address).width)) / 2;
    if (image.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(start, 1206, 64, 64, 15);
      else ctx.rect(start, 1206, 64, 64);
      ctx.clip();
      ctx.drawImage(image, start, 1206, 64, 64);
      ctx.restore();
    }
    ctx.fillStyle = '#F3F6F1';
    ctx.fillText(address, start + 84, 1249);

    return new Promise((resolve, reject) =>
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob'))), 'image/png'));
  }

  // ---------- Başlangıç ----------

  addEventListener('focus', () => refresh());
  addEventListener('pageshow', event => { if (event.persisted) refresh(true); });
  addEventListener('online', () => refresh(true));
  document.addEventListener('visibilitychange', () => refresh());
  setInterval(refresh, POLL_MS);
  addEventListener('ezanhatimadmin', () => refresh(true));

  if (boot.view === 'create') showCreate();
  else if (boot.view === 'table') openTable(false);
  else if (boot.view === 'notFound') showNotFound(false);
  else {
    showMessage('message', h('pageTitle'), h('errorServer'),
      button(c('tryAgain'), { kind: 'primary', click: () => location.reload() }), false);
  }
})();
