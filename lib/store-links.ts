// Mağaza bağlantıları. Hangi sayfanın indirme getirdiği App Store Connect (pt + ct) ve
// Play Console'da (referrer) görünür. Aynı yöntem: public/ezan/store.js
const APPLE_PROVIDER = "107666803"; // App Store Connect > Analytics > Campaigns

/** App Store Connect'te görünen kampanya adı; Apple en çok 30 karakter alıyor. */
export const appStoreCampaign = (campaign: string) => `web-${campaign}`.slice(0, 30);

export function appStoreLink(id: string, campaign: string, storefront?: string) {
  const country = storefront ? `${storefront}/` : "";
  return `https://apps.apple.com/${country}app/id${id}?pt=${APPLE_PROVIDER}&ct=${appStoreCampaign(campaign)}&mt=8`;
}

export function playStoreLink(id: string, campaign: string, language: string) {
  const referrer = new URLSearchParams({
    utm_source: "someplus.work",
    utm_medium: "web",
    utm_campaign: campaign,
  }).toString();
  return `https://play.google.com/store/apps/details?id=${id}&hl=${language}&referrer=${encodeURIComponent(referrer)}`;
}

/** iPhone'da Safari'nin üstte gösterdiği "Aç / Yükle" şeridi. */
export const smartBanner = (id: string, campaign: string) =>
  `app-id=${id}, affiliate-data=pt=${APPLE_PROVIDER}&ct=${appStoreCampaign(campaign)}`;
