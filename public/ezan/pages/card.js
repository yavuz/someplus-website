(() => {
  'use strict';

  const boot = JSON.parse(document.getElementById('page-data').textContent);
  const { lang } = boot;
  const store = window.ezanStore;
  const $ = id => document.getElementById(id);

  const MESSAGE_MAX = 90;
  const NAME_MAX = 40;
  const SAVED = 'ezanCard';

  const track = (name, data) => {
    try { window.umami?.track(name, data); } catch { /* analitik sayfayı bozmasın */ }
  };

  // ---------- Bağlantılar ----------

  const from = store.campaign(boot.campaign);
  for (const link of document.querySelectorAll('[data-store]')) {
    const apple = link.dataset.store === 'apple';
    link.href = apple ? store.appStore(from) : store.playStore(from);
    link.hidden = apple ? store.android : store.ios;
    link.addEventListener('click', () => track(apple ? 'ezan_app_store_click' : 'ezan_google_play_click'));
  }
  // Kampanya etiketi tür ve dil değişince de sürsün.
  for (const link of document.querySelectorAll('.kinds a, .languages a')) link.search = location.search;

  const languages = $('languages');
  if (languages.showModal) {
    $('language').addEventListener('click', event => {
      event.preventDefault();
      languages.showModal();
    });
    $('languages-close').addEventListener('click', event => {
      event.preventDefault();
      languages.close();
    });
    languages.addEventListener('click', event => { if (event.target === languages) languages.close(); });
  }

  // ---------- Form ----------

  const ownText = $('own-text');
  const own = $('own');
  const name = $('name');
  const radios = group => [...document.querySelectorAll(`input[name="${group}"]`)];
  const messages = radios('message').filter(radio => radio !== own);
  const colors = radios('color');
  let ready = messages[0];

  // Görünmez yön işaretleri kartın dizilişini bozar; birleştiriciler (ZWJ, ZWNJ) kalır.
  const typed = (input, max) => [...input.value.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ')
    .replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')].slice(0, max).join('').replace(/ +/g, ' ').trim();
  const current = () => ({
    message: (own.checked && typed(ownText, MESSAGE_MAX)) || ready.value,
    name: typed(name, NAME_MAX),
    color: colors.find(radio => radio.checked)?.value || 'night',
  });

  let saved = {};
  function load() {
    try { saved = JSON.parse(sessionStorage.getItem(SAVED)) || {}; } catch { /* depolama kapalı */ }
    ownText.value = saved.text || '';
    name.value = saved.name || '';
    ready = messages[saved.ready?.[boot.kind]] || messages[0];
    (saved.own && ownText.value ? own : ready).checked = true;
    (colors.find(radio => radio.value === saved.color) || colors[0]).checked = true;
    direct(ownText);
    direct(name);
  }
  function save() {
    saved = {
      text: ownText.value, own: own.checked, name: name.value, color: current().color,
      ready: { ...saved.ready, [boot.kind]: messages.indexOf(ready) },
    };
    try { sessionStorage.setItem(SAVED, JSON.stringify(saved)); } catch { /* depolama kapalı */ }
  }
  // Boş kutuda dir=auto örnek metni soldan sağa dizer; yön yazılana göre sonradan seçilir.
  function direct(input) { input.dir = input.value ? 'auto' : ''; }

  function limit(input, max) {
    const letters = [...input.value];
    if (letters.length <= max) return;
    const caret = input.selectionStart;
    input.value = letters.slice(0, max).join('');
    input.setSelectionRange(caret, caret);
  }

  for (const [input, max] of [[ownText, MESSAGE_MAX], [name, NAME_MAX]]) {
    input.addEventListener('input', event => {
      // Klavye harfi henüz birleştiriyorken kutuya dokunulmaz; karta zaten sınırlı hâli gider.
      if (!event.isComposing) limit(input, max);
      direct(input);
      if (input === ownText) (ownText.value.trim() ? own : ready).checked = true;
      save();
      refresh(200);
    });
    // Düğmeye basınca kutu odağı bırakır; kart o an çizilmeye başlar.
    input.addEventListener('change', () => {
      limit(input, max);
      save();
      refresh();
    });
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      input.blur();
    });
  }
  for (const radio of messages) {
    radio.addEventListener('change', () => {
      ready = radio;
      save();
      refresh();
    });
  }
  own.addEventListener('change', () => {
    save();
    refresh();
  });
  own.addEventListener('click', event => {
    // Ok tuşlarıyla gezen kişi seçenekte kalsın; dokunan doğrudan yazsın.
    if (event.detail) ownText.focus();
  });
  for (const radio of colors) {
    radio.addEventListener('change', () => {
      save();
      refresh();
    });
  }

  // ---------- Önizleme ve paylaşma ----------

  const preview = $('preview');
  const shareButton = $('share');
  const saveButton = $('save');
  const agent = navigator.userAgent;
  // Uygulama içi tarayıcılar indirmeyi çoğu zaman sessizce yutar; resme basılı tutmak kalır.
  const embedded = (store.ios && !/Safari\//.test(agent)) || (store.android && /; wv\)/.test(agent))
    || ((store.ios || store.android) && /Instagram|FBA[NV]|FB_IAB|TikTok|musical_ly|Snapchat|Line\//i.test(agent));

  let turn = 0; // istenen son çizim
  let shown = 0; // ekrandaki çizim
  let timer = 0;
  let card = null;
  const waiting = [];

  function refresh(wait = 0) {
    turn++;
    clearTimeout(timer);
    timer = setTimeout(show, wait);
  }
  const settled = () => new Promise(resolve => {
    if (shown === turn) resolve();
    else waiting.push(resolve);
  });

  async function show() {
    const mine = turn;
    const old = card;
    let next = null;
    let image = null;
    try {
      const wanted = current();
      const blob = await draw(wanted);
      if (mine !== turn) return;
      next = { url: URL.createObjectURL(blob), file: new File([blob], `ezan-${boot.page}.png`, { type: 'image/png' }) };
      image = new Image(1080, 1920);
      image.alt = [boot.label, wanted.message, wanted.name].filter(Boolean).join('. ');
      image.src = next.url;
      // Çözülmüş resim yerine konur; arada boş kare görünmez.
      await image.decode();
    } catch (error) {
      console.error(error?.name); // hata metni yazılanları içerebilir
      if (next) URL.revokeObjectURL(next.url);
      next = null;
    }
    // Yeni bir çizim istendiyse bu eskimiştir.
    if (mine !== turn) {
      if (next) URL.revokeObjectURL(next.url);
      return;
    }
    card = next;
    shown = mine;
    preview.replaceChildren(...(card ? [image] : []));
    $('error').textContent = card ? '' : boot.errorDraw;
    if (old) URL.revokeObjectURL(old.url);
    offer();
    waiting.splice(0).forEach(resolve => resolve());
  }

  function offer() {
    let canShare = false;
    try { canShare = Boolean(card && navigator.canShare?.({ files: [card.file] })); } catch { /* eski tarayıcı */ }
    shareButton.hidden = !canShare;
    saveButton.hidden = !card || embedded;
    saveButton.classList.toggle('primary', !canShare);
    saveButton.classList.toggle('secondary', canShare);
    $('hold').hidden = !card || !embedded;
  }

  function onTap(button, action, task) {
    let busy = false;
    button.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      try {
        // Kart hazırsa beklenmez: navigator.share dokunuşun hemen ardından çağrılmalı.
        if (shown !== turn) await settled();
        if (!card) return;
        await task();
        track('ezan_card_made', { kind: boot.kind, action });
      } catch (error) {
        // NotAllowedError: kart beklenirken dokunuşun izni doldu; kart artık hazır, ikinci dokunuş açar.
        if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') $('error').textContent = boot.errorDraw;
      } finally {
        busy = false;
      }
    });
  }
  onTap(shareButton, 'share', () => navigator.share({ files: [card.file] }));
  onTap(saveButton, 'save', () => {
    const link = document.createElement('a');
    link.href = card.url;
    link.download = card.file.name;
    link.click();
  });

  // ---------- Kart: uygulamadaki ShareCardView (hikâye) ----------

  // Ölçüler uygulamadaki gibi 360×640 nokta; görsel üç katı.
  const SCALE = 3;
  const W = 360;
  const H = 640;
  const MID = W / 2;
  const TEXT_WIDTH = 300;
  const CAPTION_Y = 54;
  const FOOTER_Y = 598.7;
  const FOOTER_TOP = 591.5;
  const SIGNATURE_BOTTOM = 579.5;
  const THEMES = {
    night: { top: '#1E4A44', bottom: '#0E1F1E', gold: '226, 192, 125', text: '#EEF2EC', secondary: '#9FB2AC', dark: true },
    indigo: { top: '#2F2D66', bottom: '#141330', gold: '226, 192, 125', text: '#EEEEF8', secondary: '#A9A7D0', dark: true },
    amber: { top: '#6A4520', bottom: '#2A1A0C', gold: '240, 201, 135', text: '#F7EFE4', secondary: '#CBB79F', dark: true },
    light: { top: '#FBF7EF', bottom: '#EDE3CF', gold: '143, 99, 40', text: '#22302C', secondary: '#66736F', dark: false },
  };
  // Süsün boş bıraktığı orta genişlik; üst başlık buraya sığar.
  const CAPTION_WIDTH = { friday: 300, kandil: 152, ramadan: 232, eid: 200 };

  const isRtlText = text => /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);
  const letters = text => (Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(text), part => part.segment) : [...text]);

  /** Yazı tipi sayfanın diline değil yazılana göre: Almanca sayfada Arapça isim de olabilir. */
  function typeface(text) {
    const arabic = /\p{Script=Arabic}/u.test(text);
    const bengali = /\p{Script=Bengali}/u.test(text);
    const nastaliq = arabic && lang === 'ur';
    const families = [
      arabic && (nastaliq ? '"Ezan Nastaliq"' : '"Ezan Vazirmatn"'),
      bengali && '"Ezan Bengali"',
      /\p{Script=Cyrillic}/u.test(text) && '"Ezan Manrope"',
      '"Ezan Jakarta"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif',
    ];
    return {
      text,
      family: families.filter(Boolean).join(', '),
      leading: nastaliq ? 2.05 : arabic ? 1.55 : bengali ? 1.45 : 1.26,
      rtl: isRtlText(text),
    };
  }

  function wrap(ctx, text) {
    const wide = part => ctx.measureText(part).width > TEXT_WIDTH;
    const lines = [];
    let line = '';
    let broken = false;
    // Fransızcadaki " !" gibi işaretler satır başına düşmesin.
    for (const whole of text.split(/ +(?![!?:;»])/)) {
      if (line && !wide(`${line} ${whole}`)) { line += ` ${whole}`; continue; }
      if (line) lines.push(line);
      line = whole;
      while (wide(line)) {
        const parts = letters(line);
        let end = parts.length;
        while (end > 1 && wide(parts.slice(0, end).join(''))) end--;
        if (end === parts.length) break;
        lines.push(parts.slice(0, end).join(''));
        line = parts.slice(end).join('');
        broken = true;
      }
    }
    return { lines: line ? [...lines, line] : lines, broken };
  }

  /** Sığan en büyük boy; kelimeyi bölmeden sığmıyorsa bölerek sığan en büyük boy. */
  function layout(ctx, type, weight, sizes, fits) {
    let fallback = null;
    let plan = null;
    for (const size of sizes) {
      ctx.font = `${weight} ${size}px ${type.family}`;
      const { lines, broken } = wrap(ctx, type.text);
      plan = { type, font: ctx.font, size, lines, step: size * type.leading };
      plan.height = plan.step * lines.length;
      if (!fits(plan)) continue;
      if (!broken) return plan;
      fallback ||= plan;
    }
    return fallback || plan;
  }
  function paint(ctx, plan, top, color) {
    ctx.font = plan.font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.direction = plan.type.rtl ? 'rtl' : 'ltr';
    plan.lines.forEach((line, index) => ctx.fillText(line, MID, top + plan.step * (index + 0.5) + plan.size * 0.34));
  }

  // EightPointStar: üst üste iki kare; side karenin kenarı.
  function star(ctx, x, y, side) {
    ctx.beginPath();
    for (const angle of [0, Math.PI / 4]) {
      for (let corner = 0; corner < 4; corner++) {
        const turned = angle + Math.PI / 4 + corner * Math.PI / 2;
        const point = [x + Math.cos(turned) * side * Math.SQRT1_2, y + Math.sin(turned) * side * Math.SQRT1_2];
        if (corner) ctx.lineTo(...point);
        else ctx.moveTo(...point);
      }
      ctx.closePath();
    }
  }
  function smallStar(ctx, x, y, frame) {
    star(ctx, x, y, frame * 0.64);
    ctx.fill();
  }
  function crescent(ctx, x, y, side, turnBy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turnBy);
    ctx.beginPath();
    ctx.rect(-side, -side, side * 2, side * 2);
    ctx.arc(side * 0.28, -side * 0.08, side * 0.46, 0, Math.PI * 2);
    ctx.clip('evenodd');
    ctx.beginPath();
    ctx.arc(0, 0, side / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function mosque(ctx, left, top, side) {
    const p = (x, y) => [left + x * side, top + y * side];
    const line = (...points) => points.forEach((point, index) => (index ? ctx.lineTo(...p(...point)) : ctx.moveTo(...p(...point))));
    ctx.beginPath();
    line([0.02, 0.92], [0.98, 0.92]);
    line([0.24, 0.92], [0.24, 0.56], [0.76, 0.56], [0.76, 0.92]);
    line([0.27, 0.56]);
    ctx.bezierCurveTo(...p(0.22, 0.38), ...p(0.42, 0.32), ...p(0.5, 0.2));
    ctx.bezierCurveTo(...p(0.58, 0.32), ...p(0.78, 0.38), ...p(0.73, 0.56));
    line([0.5, 0.2], [0.5, 0.08]);
    line([0.42, 0.92], [0.42, 0.8]);
    ctx.quadraticCurveTo(...p(0.5, 0.68), ...p(0.58, 0.8));
    ctx.lineTo(...p(0.58, 0.92));
    for (const [a, b] of [[0.06, 0.15], [0.85, 0.94]]) line([a, 0.92], [a, 0.34], [(a + b) / 2, 0.14], [b, 0.34], [b, 0.92]);
    ctx.stroke();
  }
  function lantern(ctx, x, w, string, bottom) {
    const cap = string + 5;
    const body = cap + 7;
    const base = bottom - 12;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, string);
    ctx.moveTo(x + 2.5, string + 2.5);
    ctx.arc(x, string + 2.5, 2.5, 0, Math.PI * 2);
    ctx.moveTo(x - w * 0.2, cap);
    ctx.lineTo(x + w * 0.2, cap);
    ctx.lineTo(x + w * 0.45, body);
    ctx.lineTo(x - w * 0.45, body);
    ctx.closePath();
    const [l, r, round] = [x - w * 0.42, x + w * 0.42, w * 0.3];
    ctx.moveTo(x, body);
    ctx.arcTo(r, body, r, base, round);
    ctx.arcTo(r, base, l, base, round);
    ctx.arcTo(l, base, l, body, round);
    ctx.arcTo(l, body, r, body, round);
    ctx.closePath();
    for (const rib of [-0.16, 0.16]) {
      ctx.moveTo(x + w * rib, body + 3);
      ctx.lineTo(x + w * rib, base - 3);
    }
    ctx.moveTo(x - w * 0.32, base);
    ctx.lineTo(x + w * 0.32, base);
    ctx.lineTo(x, bottom);
    ctx.closePath();
    ctx.stroke();
  }
  function garland(ctx) {
    const sag = 26;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(MID, 8 + sag * 2, W, 8);
    ctx.stroke();
    ctx.lineWidth = 0.8;
    [0.05, 0.12, 0.19, 0.81, 0.88, 0.95].forEach((place, index) => {
      const x = W * place;
      const y = 8 + sag * (1 - ((x - MID) / MID) ** 2);
      const [drop, size] = index % 2 ? [28, 9] : [16, 12];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + drop);
      ctx.stroke();
      smallStar(ctx, x, y + drop + size / 2, size);
    });
  }

  function background(ctx, theme, gold) {
    const fill = ctx.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0, theme.top);
    fill.addColorStop(1, theme.bottom);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, W, H);

    ctx.lineWidth = 1.2;
    const corner = (x, y, frame, opacity, rings) => {
      ctx.strokeStyle = gold(opacity);
      for (const part of [0.6, 0.4]) {
        star(ctx, x, y, frame * part);
        ctx.stroke();
      }
      for (const part of rings) {
        ctx.beginPath();
        ctx.arc(x, y, frame * part / 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    corner(W, 0, 300, theme.dark ? 0.08 : 0.12, [0.24, 0.88]);
    corner(0, H, 220, theme.dark ? 0.05 : 0.09, []);
  }

  function ornament(ctx, theme, gold, mosqueBottom) {
    const strength = theme.dark ? 1 : 1.3;
    const ink = opacity => { ctx.strokeStyle = ctx.fillStyle = gold(opacity * strength); };
    ctx.lineJoin = 'round';
    if (boot.kind === 'friday') {
      ink(0.24);
      ctx.lineWidth = 1.4;
      mosque(ctx, MID - 75, mosqueBottom - 150, 150);
    } else if (boot.kind === 'kandil') {
      ink(0.5);
      crescent(ctx, 52, 52, 44, -25 * Math.PI / 180);
      for (const [x, y, size, opacity] of [[91, 41, 14, 0.45], [76.5, 74.5, 9, 0.35], [28, 94, 8, 0.3]]) {
        ink(opacity);
        smallStar(ctx, x, y, size);
      }
    } else if (boot.kind === 'ramadan') {
      ink(0.42);
      ctx.lineWidth = 1.3;
      lantern(ctx, 41, 26, 26, 92);
      lantern(ctx, 321, 22, 46, 106);
    } else {
      ink(0.5);
      garland(ctx);
    }
  }

  function caption(ctx, type, gold) {
    // Harf aralığı bitişik yazıları koparır.
    const spaced = /^[\P{L}\p{Script=Latin}\p{Script=Cyrillic}]*$/u.test(type.text);
    const parts = spaced ? letters(type.text) : [type.text];
    let size = spaced ? 11 : 14; // büyük harfi olmayan yazılar 11'de okunmuyor
    let widths;
    let total;
    for (;; size -= 0.5) {
      ctx.font = `600 ${size}px ${type.family}`;
      widths = parts.map(part => ctx.measureText(part).width + (spaced ? size * 1.6 / 11 : 0));
      total = 24 + widths.reduce((sum, width) => sum + width, 0);
      if (total <= CAPTION_WIDTH[boot.kind] || size <= 7) break;
    }
    const start = MID - total / 2;
    ctx.strokeStyle = ctx.fillStyle = gold(1);
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'miter';
    star(ctx, type.rtl ? start + total - 8 : start + 8, CAPTION_Y, 9.6);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.direction = type.rtl ? 'rtl' : 'ltr';
    let x = type.rtl ? start : start + 24;
    parts.forEach((part, index) => {
      ctx.fillText(part, x, CAPTION_Y + size * 0.36);
      x += widths[index];
    });
  }

  function footer(ctx, type, color) {
    const address = `someplus.work/${lang === 'tr' ? '' : 'en/'}ezan`;
    const pieces = [
      ['600 11.5px', 'Ezan', 0.6], ['400 11.5px', '·', 0], ['400 11px', address, 0],
    ].map(([font, text, tracking]) => {
      ctx.font = `${font} ${type.family}`;
      return { font: ctx.font, text, tracking, width: ctx.measureText(text).width + tracking * text.length };
    });
    let x = MID - (10 + pieces.reduce((sum, piece) => sum + 6 + piece.width, 0)) / 2;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    crescent(ctx, x + 5, FOOTER_Y, 10, -25 * Math.PI / 180);
    x += 16;
    for (const { font, text, tracking, width } of pieces) {
      ctx.font = font;
      let at = x;
      for (const part of tracking ? text : [text]) {
        ctx.fillText(part, at, FOOTER_Y + 4);
        at += ctx.measureText(part).width + tracking;
      }
      x += width + 6;
    }
  }

  async function draw({ message, name: signature, color }) {
    const theme = THEMES[color];
    const gold = opacity => `rgba(${theme.gold}, ${opacity})`;
    const types = {
      label: typeface(boot.label.toLocaleUpperCase(lang)),
      message: typeface(message),
      signature: typeface(signature),
      footer: typeface('Ezan · someplus.work/en/ezan'),
    };
    // Yazı tipi inmeden çizilen kart yedek yazı tipiyle kalır.
    await Promise.all([['label', 600], ['message', 700], ['signature', 500], ['footer', 400]]
      .filter(([part]) => types[part].text)
      .map(([part, weight]) => document.fonts.load(`${weight} 32px ${types[part].family}`, types[part].text).catch(() => {})));

    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.textBaseline = 'alphabetic';

    const sign = signature && layout(ctx, types.signature, 500, [15, 14, 13, 12, 11, 10], plan => plan.lines.length <= 2);
    const signatureTop = sign ? SIGNATURE_BOTTOM - sign.height : FOOTER_TOP;
    // Cami imzanın üstünde durur; 12, çizimin çerçevesinin altındaki boşluk.
    const mosqueBottom = sign ? Math.min(546, signatureTop + 12 - 8) : 576;

    const top = 116;
    const bottom = boot.kind === 'friday' ? mosqueBottom - 138 - 14 : signatureTop - 30;
    const count = [...message].length;
    const base = count < 23 ? 32 : count < 50 ? 26 : 22;
    const text = layout(ctx, types.message, 700, [1, 0.9, 0.8, 0.72, 0.65, 0.58].map(fit => base * fit),
      plan => plan.height <= bottom - top);
    // Uygulamadaki iki eşit boşluğun ortası; süse değecekse kayar.
    const middle = (88 + signatureTop) / 2;
    const textTop = Math.max(top, Math.min(middle - text.height / 2, bottom - text.height));

    background(ctx, theme, gold);
    ornament(ctx, theme, gold, mosqueBottom);
    caption(ctx, types.label, gold);
    paint(ctx, text, textTop, theme.text);
    if (sign) {
      ctx.globalAlpha = 0.9;
      paint(ctx, sign, signatureTop, theme.text);
      ctx.globalAlpha = 1;
    }
    footer(ctx, types.footer, theme.secondary);

    return new Promise((resolve, reject) =>
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob'))), 'image/png'));
  }

  // ---------- Başlangıç ----------

  load();
  refresh();
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    load();
    refresh();
  });
})();
