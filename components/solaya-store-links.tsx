import type { Locale } from "@/lib/products";
import { appStoreLink, playStoreLink } from "@/lib/store-links";
import styles from "./solaya-store-links.module.css";

export const solayaStores = (locale: Locale) => ({
  apple: appStoreLink("6834972254", `solaya-${locale}`, locale === "tr" ? "tr" : undefined),
  google: playStoreLink("app.solaya", `solaya-${locale}`, locale),
});

export function SolayaStoreLinks({ locale }: { locale: Locale }) {
  const stores = solayaStores(locale);

  return (
    <div className={styles.links} data-store-badges aria-label={locale === "tr" ? "Solaya’yı indir" : "Download Solaya"}>
      <a className={styles.store} href={stores.apple} data-umami-event="solaya_app_store_click">
        <img className={styles.apple} src={`/images/store-badges/app-store-${locale}.svg`} alt={locale === "tr" ? "App Store’dan indirin" : "Download on the App Store"} />
      </a>
      <a className={styles.store} href={stores.google} data-umami-event="solaya_google_play_click">
        <img className={locale === "en" ? `${styles.google} ${styles.googleEn}` : styles.google} src={`/images/store-badges/google-play-${locale}.png`} alt={locale === "tr" ? "Google Play’den alın" : "Get it on Google Play"} />
      </a>
    </div>
  );
}
