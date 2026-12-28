import type { PageLocale } from "@/lib/app-pages";
import styles from "./store-links.module.css";

export type StoreTargets = { slug: string; name: string; apple?: string; google?: string };

const appleAlt: Record<PageLocale, string> = {
  tr: "App Store’dan indirin",
  en: "Download on the App Store",
  fr: "Télécharger dans l’App Store",
  ru: "Загрузите в App Store",
};
const googleAlt: Record<string, string> = { tr: "Google Play’den alın", en: "Get it on Google Play" };

export function AppleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.66ZM14.1 5.84c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.67 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.05-.52 2.69-1.28Z" />
    </svg>
  );
}

export function PlayMark() {
  return (
    <svg width="16" height="18" viewBox="2 1.5 19.5 21" aria-hidden="true">
      <path fill="#00c3ff" d="M3.6 2.3 13.4 12l-9.8 9.7c-.3-.2-.5-.6-.5-1V3.3c0-.4.2-.8.5-1Z" />
      <path fill="#00e676" d="M16.8 8.6 13.4 12 3.6 2.3c.3-.2.8-.2 1.2 0l12 6.3Z" />
      <path fill="#ff3d48" d="m16.8 15.4-12 6.3c-.4.2-.9.2-1.2 0l9.8-9.7 3.4 3.4Z" />
      <path fill="#ffd200" d="M20.4 10.5c.8.5.8 1.6 0 2.1l-3.6 2.8-3.4-3.4 3.4-3.4 3.6 1.9Z" />
    </svg>
  );
}

/** Mağazaların resmi rozetleri. */
export function StoreBadges({ stores, locale }: { stores: StoreTargets; locale: PageLocale }) {
  return (
    <div className={styles.badges}>
      {stores.apple && (
        <a href={stores.apple} data-umami-event={`${stores.slug}_app_store_click`}>
          <img
            className={styles.apple}
            src={`/images/store-badges/app-store-${locale}.svg`}
            alt={`${stores.name}: ${appleAlt[locale]}`}
          />
        </a>
      )}
      {stores.google && (
        <a href={stores.google} data-umami-event={`${stores.slug}_google_play_click`}>
          <img
            className={locale === "tr" ? styles.google : `${styles.google} ${styles.googleEn}`}
            src={`/images/store-badges/google-play-${locale === "tr" ? "tr" : "en"}.png`}
            alt={`${stores.name}: ${googleAlt[locale] ?? googleAlt.en}`}
          />
        </a>
      )}
    </div>
  );
}

/** Üst çubukta duran küçük indirme düğmeleri. */
export function StorePills({ stores }: { stores: StoreTargets }) {
  return (
    <div className={styles.pills}>
      {stores.apple && (
        <a href={stores.apple} data-umami-event={`${stores.slug}_app_store_click`}>
          <AppleMark />
          App Store
        </a>
      )}
      {stores.google && (
        <a href={stores.google} data-umami-event={`${stores.slug}_google_play_click`}>
          <PlayMark />
          Google Play
        </a>
      )}
    </div>
  );
}
