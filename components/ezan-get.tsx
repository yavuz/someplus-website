import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { type Locale } from "@/lib/products";

// Store links without a storefront code, so each store opens in the visitor's own country and language.
// They are the no-JavaScript fallback; public/ezan/store.js adds the campaign and does the redirect.
const appStoreUrl = "https://apps.apple.com/app/id713708943";
const playStoreUrl = "https://play.google.com/store/apps/details?id=co.yapps.ezan";

const copy = {
  tr: {
    title: "Ezan – Namaz Saatleri ve Kıble",
    description:
      "Bulunduğun yerin doğru namaz vakitleri, canlı kıble pusulası, Kur’an-ı Kerim, dualar ve zikirmatik. iPhone, Apple Watch ve Android için ücretsiz.",
    redirecting: "Mağazaya yönlendiriliyorsun…",
    landing: "https://someplus.work/ezan/",
    site: "https://ezan.someplus.work/",
    more: "Uygulama hakkında",
  },
  en: {
    title: "Ezan – Prayer Times & Qibla",
    description:
      "Accurate prayer times for your location, a live Qibla compass, the Holy Quran, duas and a dhikr counter. Free for iPhone, Apple Watch and Android.",
    redirecting: "Taking you to the store…",
    landing: "https://someplus.work/en/ezan/",
    site: "https://ezan.someplus.work/en/",
    more: "About the app",
  },
} as const;

/** Served as ezan.someplus.work/get/ and /tv/ (server/ezan-site/). someplus.work/ezan/get/ stays too: apps up to 5.6.5 share it.
 * `get`: "Share the app" in the apps. `tv`: the QR code on the Apple TV and Android TV panel. */
export type EzanGetPageName = "get" | "tv";

// The web server lets browsers keep .js files for 30 days, so the address changes with the content.
const storeScript = path.join(process.cwd(), "public/ezan/store.js");
const storeScriptUrl = `/ezan/store.js?v=${createHash("sha1").update(readFileSync(storeScript)).digest("hex").slice(0, 10)}`;

/**
 * Phones go straight to their store; everything else (desktop, unknown) lands on the app page.
 * The page is static, so the choice is made in the browser; link-preview crawlers do not run
 * scripts and read the Open Graph tags instead.
 */
export function ezanGetMetadata(locale: Locale, page: EzanGetPageName = "get"): Metadata {
  const t = copy[locale];
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: t.landing },
    robots: { index: false, follow: true },
    openGraph: {
      title: t.title,
      description: t.description,
      url: `${t.site}${page}/`,
      images: [{ url: "/images/ezan/icon.png", width: 512, height: 512, alt: "Ezan" }],
    },
    twitter: {
      card: "summary",
      title: t.title,
      description: t.description,
      images: ["/images/ezan/icon.png"],
    },
  };
}

export function EzanGetPage({ locale, page = "get" }: { locale: Locale; page?: EzanGetPageName }) {
  const t = copy[locale];

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
        textAlign: "center",
      }}
    >
      <script src={storeScriptUrl} data-redirect={page} data-landing={t.landing} />
      <img src="/images/ezan/icon.png" alt="Ezan" width={96} height={96} style={{ borderRadius: 22 }} />
      <p>{t.redirecting}</p>
      <p style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <a href={appStoreUrl}>App Store</a>
        <a href={playStoreUrl}>Google Play</a>
        <a href={t.landing}>{t.more}</a>
      </p>
    </main>
  );
}
