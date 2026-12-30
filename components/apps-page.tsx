import Link from "next/link";
import { getAppPage } from "@/lib/app-pages";
import { appStoreDeveloperUrl, googlePlayDeveloperUrl, mobileApps, type MobileApp } from "@/lib/apps";
import type { Locale } from "@/lib/products";
import { breadcrumbs, organization, origin } from "@/lib/structured-data";
import { AppleMark, PlayMark } from "./app-page/store-links";
import styles from "./apps-page.module.css";
import { JsonLd } from "./json-ld";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

const app = (slug: string): MobileApp => {
  const item = mobileApps.find((candidate) => candidate.slug === slug);
  if (!item) throw new Error(`Unknown app: ${slug}`);
  return item;
};

/** Yabancı haber uygulamaları ana sayfada yok; burada kendi dillerindeki sayfalarına gider. */
const papers = (slug: string, language: "en" | "fr" | "ru", label: Record<Locale, string>, description: Record<Locale, string>): MobileApp => {
  const page = getAppPage(slug);
  const path = `${page.paths[language]}/`;
  return {
    slug,
    name: page.name,
    icon: page.icon,
    label,
    description,
    appStore: `https://apps.apple.com/app/id${page.appStoreId}`,
    page: { tr: path, en: path },
  };
};

const groups: { title: Record<Locale, string>; apps: MobileApp[] }[] = [
  { title: { tr: "Para ve iş", en: "Money and work" }, apps: ["teznot", "emeka", "potlo"].map(app) },
  { title: { tr: "Her gün", en: "Every day" }, apps: ["ezan", "radar", "plantpace"].map(app) },
  { title: { tr: "Dışarıda", en: "Outdoors" }, apps: ["solaya", "fishnora"].map(app) },
  { title: { tr: "Oyunlar", en: "Games" }, apps: ["blupo", "loopika"].map(app) },
  { title: { tr: "Fotoğraf", en: "Photos" }, apps: ["okshot", "framesake"].map(app) },
  {
    title: { tr: "Haber", en: "News" },
    apps: [
      app("gundem"),
      papers("papers-au", "en", { tr: "Avustralya haberleri", en: "Australian news" }, {
        tr: "Avustralya’nın gazete ve haber sitelerini İngilizce tek akışta toplar.",
        en: "Brings Australian newspapers and news sites together in a single feed.",
      }),
      papers("papers-fr", "fr", { tr: "Fransa haberleri", en: "French news" }, {
        tr: "Fransız basınını Fransızca tek akışta toplar.",
        en: "Brings the French press together in a single feed, in French.",
      }),
      papers("papers-ru", "ru", { tr: "Rusça haberler", en: "Russian-language news" }, {
        tr: "Rusça haber sitelerini tek akışta toplar.",
        en: "Brings Russian-language news sites together in a single feed.",
      }),
    ],
  },
];

const copy = {
  tr: {
    home: "Ana sayfa",
    name: "Uygulamalar",
    title: "Telefonunuzda işe yarayan uygulamalar.",
    intro:
      "Hepsini kendimiz tasarlayıp geliştiriyoruz; indirmesi ücretsiz, destek e-postasına da biz cevap veriyoruz. Uygulamanın adına dokunun, ne yaptığını görün; mağaza düğmesi doğrudan indirme sayfasını açar.",
    tezgah: "Dükkânlar için",
    tezgahBody:
      "Servis, tamirhane ve kuyumcu atölyeleri için Tezgah uygulamalarının kendi siteleri var:",
    all: "Mağazadaki geliştirici sayfamız",
  },
  en: {
    home: "Home",
    name: "Apps",
    title: "Apps that earn their place on your phone.",
    intro:
      "We design and build every one of them ourselves. They’re free to download, and we answer the support e-mails too. Tap a name to see what the app does; the store button takes you straight to the download.",
    tezgah: "For workshops",
    tezgahBody: "The Tezgah apps for repair shops and jewellery workshops have their own sites, in Turkish:",
    all: "Our developer page",
  },
};

export function AppsPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const url = `${origin}${locale === "tr" ? "/uygulamalar/" : "/en/apps/"}`;
  const apps = groups.flatMap((group) => group.apps);

  return (
    <>
      <JsonLd
        items={[
          organization,
          breadcrumbs([
            [text.home, `${origin}${locale === "tr" ? "/" : "/en/"}`],
            [text.name, url],
          ]),
          {
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name: text.title,
            description: text.intro,
            inLanguage: locale,
            publisher: { "@id": organization["@id"] },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: apps.length,
              itemListElement: apps.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                description: item.description[locale],
                url: new URL(item.page[locale], origin).href,
              })),
            },
          },
        ]}
      />
      <SiteHeader locale={locale} languageHref={locale === "tr" ? "/en/apps" : "/uygulamalar"} />
      <main className={`shell ${styles.page}`}>
        <h1>{text.title}</h1>
        <p className={styles.intro}>{text.intro}</p>
        {groups.map((group) => (
          <section key={group.title.en}>
            <h2>{group.title[locale]}</h2>
            <ul>
              {group.apps.map((item) => (
                <li key={item.slug}>
                  <img src={item.icon} alt="" width="84" height="84" />
                  <div>
                    <h3>
                      <Link href={item.page[locale]}>{item.name}</Link>
                      <small>{item.label[locale]}</small>
                    </h3>
                    <p>{item.description[locale]}</p>
                    <span className={styles.stores}>
                      {item.appStore && (
                        <a href={item.appStore} aria-label={`${item.name}: App Store`} data-umami-event={`${item.slug}_app_store_click`}>
                          <AppleMark />
                          App Store
                        </a>
                      )}
                      {item.googlePlay && (
                        <a href={item.googlePlay} aria-label={`${item.name}: Google Play`} data-umami-event={`${item.slug}_google_play_click`}>
                          <PlayMark />
                          Google Play
                        </a>
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>{text.tezgah}</h2>
          <p className={styles.note}>
            {text.tezgahBody} <a href="https://tzgah.com/">Tezgah</a>, <a href="https://kuyumcu.tzgah.com/">Tezgah Kuyumcu</a>.
          </p>
          <p className={styles.note}>
            {text.all}: <a href={appStoreDeveloperUrl}>App Store</a>, <a href={googlePlayDeveloperUrl}>Google Play</a>.
          </p>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
