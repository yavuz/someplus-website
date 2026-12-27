/*
 * Ezan mağaza bağlantıları: hangi sayfanın indirme getirdiği App Store Connect (pt + ct) ve
 * Play Console'da (referrer) görünsün. Kart, davet, /get/ ve /tv/ sayfaları kullanır.
 *
 *   const from = ezanStore.campaign({ source: 'web', medium: 'web', campaign: 'cuma' });
 *   ezanStore.appStore(from); ezanStore.playStore(from);
 *
 * Yönlendirme sayfaları: <script src="/ezan/store.js" data-redirect="tv" data-landing="https://someplus.work/ezan/"></script>
 */
(() => {
  'use strict';

  const PROVIDER = '107666803'; // App Store Connect > Analytics > Campaigns
  const APP_STORE = 'https://apps.apple.com/app/apple-store/id713708943';
  const PLAY_STORE = 'https://play.google.com/store/apps/details?id=co.yapps.ezan';
  const WAIT_MS = 1500;

  const agent = navigator.userAgent || '';
  const android = /Android/i.test(agent);
  // iPadOS kendini Mac diye tanıtır; dokunmatik oluşu ele verir.
  const ios = !android && (/iPhone|iPad|iPod/i.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1));

  const clean = value => String(value || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20);

  /** Adresteki utm etiketleri, yoksa sayfanın kendi değerleri. */
  function campaign(defaults) {
    const query = new URLSearchParams(location.search);
    const name = clean(query.get('utm_campaign'));
    if (!name) return { ...defaults };
    return {
      source: clean(query.get('utm_source')) || defaults.source,
      medium: clean(query.get('utm_medium')) || defaults.medium,
      campaign: name,
    };
  }

  /** App Store Connect'te görünen ad: "card-cuma", "web-cuma", "tv". Apple en çok 30 karakter alıyor. */
  const token = from => (from.medium === from.campaign ? from.campaign : `${from.medium}-${from.campaign}`).slice(0, 30);
  const appStore = from => `${APP_STORE}?pt=${PROVIDER}&ct=${encodeURIComponent(token(from))}&mt=8`;
  const playStore = from => `${PLAY_STORE}&referrer=${encodeURIComponent(
    new URLSearchParams({ utm_source: from.source, utm_medium: from.medium, utm_campaign: from.campaign }).toString())}`;

  window.ezanStore = { ios, android, campaign, appStore, playStore };

  const tag = document.currentScript;
  const page = tag && tag.dataset.redirect;
  if (!page) return;

  const from = campaign({ source: page === 'tv' ? 'tv' : 'app', medium: page, campaign: page });
  const target = ios ? appStore(from) : android ? playStore(from) : tag.dataset.landing;
  let gone = false;
  const go = () => {
    if (gone) return;
    gone = true;
    location.replace(target);
  };
  // Sayfa hemen ayrılırsa ziyaret analitiğe düşmüyor. Analitik engelliyse ya da yavaşsa beklenmez.
  setTimeout(go, WAIT_MS);
  addEventListener('load', async () => {
    try {
      await window.umami?.track('ezan_store_redirect', { page, store: ios ? 'app_store' : android ? 'google_play' : 'none' });
    } catch { /* ölçüm yönlendirmeyi durdurmasın */ }
    go();
  });
})();
