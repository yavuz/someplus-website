import type { CSSProperties } from "react";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl } from "@/lib/app-pages/metadata";
import { getAppPage, type PageLocale, type Shot } from "@/lib/app-pages";
import { mobileApps } from "@/lib/apps";
import { company } from "@/lib/company";
import { appStoreLink, playStoreLink } from "@/lib/store-links";
import { breadcrumbs, faqPage, mobileApplication, organization, origin } from "@/lib/structured-data";
import { DownloadBar } from "./download-bar";
import { HeroArt } from "./hero-art";
import { LanguageHint } from "./language-hint";
import { RichText } from "./rich-text";
import { StoreBadges, StorePills, type StoreTargets } from "./store-links";
import { AppTool } from "./tools";
import styles from "./app-page.module.css";

const ui: Record<PageLocale, Record<"home" | "apps" | "appsHref" | "other" | "faq" | "qr" | "privacy" | "support" | "free" | "scroll", string>> = {
  tr: {
    home: "Ana sayfa",
    apps: "Tüm uygulamalar",
    appsHref: "/uygulamalar/",
    other: "Diğer uygulamalarımız",
    faq: "Sık sorulan sorular",
    qr: "Telefonla okutunca mağaza açılır",
    privacy: "Gizlilik politikası",
    support: "Destek",
    free: "Bilgiler",
    scroll: "Ekran görüntüleri",
  },
  en: {
    home: "Home",
    apps: "All apps",
    appsHref: "/en/apps/",
    other: "More of our apps",
    faq: "Frequently asked questions",
    qr: "Scan with your phone to open the store",
    privacy: "Privacy policy",
    support: "Support",
    free: "Facts",
    scroll: "Screenshots",
  },
  fr: {
    home: "Accueil",
    apps: "Toutes nos applications",
    appsHref: "/en/apps/",
    other: "Nos autres applications",
    faq: "Questions fréquentes",
    qr: "Scannez avec votre téléphone pour ouvrir l’App Store",
    privacy: "Politique de confidentialité",
    support: "Assistance",
    free: "En bref",
    scroll: "Captures d’écran",
  },
  ru: {
    home: "Главная",
    apps: "Все приложения",
    appsHref: "/en/apps/",
    other: "Другие наши приложения",
    faq: "Частые вопросы",
    qr: "Наведите камеру телефона, чтобы открыть App Store",
    privacy: "Политика конфиденциальности",
    support: "Поддержка",
    free: "Коротко",
    scroll: "Снимки экрана",
  },
};

// İngilizce sayfa ülke belirtmez; Apple ziyaretçinin kendi mağazasını açar.
const storefront: Record<PageLocale, string | undefined> = { tr: "tr", en: undefined, fr: "fr", ru: "ru" };

function Phone({ shot, className, priority }: { shot: Shot; className?: string; priority?: boolean }) {
  return (
    <span className={`${styles.phone} ${className ?? ""}`}>
      <img
        src={shot.src}
        alt={shot.alt}
        width={shot.width ?? 640}
        height={shot.height ?? 1390}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </span>
  );
}

export function AppPageView({ slug, locale }: { slug: string; locale: PageLocale }) {
  const page = getAppPage(slug);
  const text = page.content[locale];
  const path = page.paths[locale];
  if (!text || !path) throw new Error(`${slug} has no ${locale} page`);

  const t = ui[locale];
  const url = absoluteUrl(path);
  const siteLocale = locale === "tr" ? "tr" : "en";
  const campaign = `${slug}-${locale}`;
  const stores: StoreTargets = {
    slug,
    name: page.name,
    apple: page.appStoreId && appStoreLink(page.appStoreId, campaign, slug === "papers-au" ? "au" : storefront[locale]),
    google: page.playId && playStoreLink(page.playId, campaign, siteLocale),
  };
  const theme = Object.fromEntries(
    Object.entries(page.theme).map(([key, value]) => [`--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, value]),
  ) as CSSProperties;
  const otherLocale = locale === "tr" ? "en" : "tr";
  const otherPath = locale === "tr" || locale === "en" ? page.paths[otherLocale] : undefined;
  const support = page.support?.[locale] ?? `mailto:${company.email}?subject=${encodeURIComponent(page.name)}`;
  const homeHref = locale === "tr" ? "/" : "/en/";
  const others = mobileApps.filter((app) => app.slug !== slug);

  return (
    <div className={styles.page} style={theme} id="top" lang={locale} data-game={page.category === "GameApplication" || undefined}>
      <JsonLd
        items={[
          organization,
          breadcrumbs([
            [t.home, absoluteUrl(homeHref)],
            [t.apps, absoluteUrl(t.appsHref)],
            [page.name, url],
          ]),
          {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: text.metaTitle,
            description: text.metaDescription,
            inLanguage: locale,
            dateModified: page.updated,
            about: { "@id": `${url}#app` },
            primaryImageOfPage: `${origin}/images/app-pages/og/${slug}-${locale}.png`,
          },
          mobileApplication({
            url,
            name: page.name,
            description: text.what.body[0],
            category: page.category,
            os: page.os,
            icon: page.icon,
            screenshots: text.stories.map((story) => story.shot.src),
            languages: page.languages,
            features: [...text.stories.map((story) => story.title), ...text.more.map(([title]) => title)],
            appStoreId: page.appStoreId,
            playId: page.playId,
          }),
          faqPage(url, text.faq),
        ]}
      />

      {locale === "tr" && page.paths.en && <LanguageHint href={absoluteUrl(page.paths.en)} />}
      <header className={styles.header}>
        <div className={styles.shell}>
          <a className={styles.lockup} href="#top">
            <img src={page.icon} alt="" width="36" height="36" />
            {page.name}
          </a>
          <nav>
            <a href={t.appsHref}>{t.apps}</a>
            {otherPath && (
              <a href={otherPath.startsWith("http") ? otherPath : `${otherPath}/`} hrefLang={otherLocale}>
                {otherLocale === "en" ? "English" : "Türkçe"}
              </a>
            )}
          </nav>
          <StorePills stores={stores} />
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={`${styles.shell} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <h1>{text.h1}</h1>
              <p>
                <RichText>{text.lead}</RichText>
              </p>
              <div className={styles.heroStores} data-store-badges>
                <StoreBadges stores={stores} locale={locale} />
              </div>
              <ul className={styles.notes}>
                {text.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
            <div className={styles.stage}>
              <HeroArt name={page.art} />
              <Phone shot={text.hero[1]} className={styles.phoneBack} priority />
              <Phone shot={text.hero[0]} className={styles.phoneFront} priority />
            </div>
          </div>
        </section>

        <section className={`${styles.shell} ${styles.what}`}>
          <div>
            <h2>{text.what.title}</h2>
            {text.what.body.map((paragraph) => (
              <p key={paragraph}>
                <RichText>{paragraph}</RichText>
              </p>
            ))}
          </div>
          <dl aria-label={t.free}>
            {text.facts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.shell}>
          <h2 className={styles.title}>{text.storiesTitle}</h2>
          <div className={styles.stories} data-count={text.stories.length}>
            {text.stories.map((story) => (
              <article key={story.title}>
                <div>
                  <h3>{story.title}</h3>
                  <p>{story.body}</p>
                </div>
                <Phone shot={story.shot} />
              </article>
            ))}
          </div>
          <dl className={styles.more}>
            {text.more.map(([title, body]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        {page.tool && text.tool && (
          <section className={styles.tool} id="tool">
            <div className={styles.shell}>
              <div className={styles.toolHead}>
                <h2>{text.tool.title}</h2>
                <p>{text.tool.intro}</p>
              </div>
              <AppTool name={page.tool} locale={locale} slug={slug} />
            </div>
          </section>
        )}

        <section className={`${styles.shell} ${styles.steps}`}>
          <h2 className={styles.title}>{text.steps.title}</h2>
          <ol>
            {text.steps.items.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${styles.shell} ${styles.plans}`}>
          <h2 className={styles.title}>{text.plans.title}</h2>
          <div data-single={text.plans.paid ? undefined : ""}>
            <div className={styles.planFree}>
              <h3>{text.plans.free.name}</h3>
              <ul>
                {text.plans.free.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {text.plans.paid && (
              <div className={styles.planPaid}>
                <h3>{text.plans.paid.name}</h3>
                <p>{text.plans.paid.note}</p>
                <ul>
                  {text.plans.paid.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section className={`${styles.shell} ${styles.faq}`} id="support">
          <div>
            <h2>{t.faq}</h2>
            <p>
              <a href={support}>{t.support}</a>
              <a href={page.privacy[locale]}>{t.privacy}</a>
            </p>
          </div>
          <div>
            {text.faq.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>
                  <RichText>{answer}</RichText>
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.shell} id="download">
          <div className={styles.closing}>
            <div>
              <img src={page.icon} alt="" width="76" height="76" loading="lazy" />
              <h2>{text.closing}</h2>
              <div data-store-badges>
                <StoreBadges stores={stores} locale={locale} />
              </div>
              {text.disclaimer && <p>{text.disclaimer}</p>}
            </div>
            <figure>
              <img src={`/images/app-pages/qr/${slug}-${locale}.svg`} alt="" width="168" height="168" loading="lazy" />
              <figcaption>{t.qr}</figcaption>
            </figure>
          </div>
        </section>

        <nav className={`${styles.shell} ${styles.others}`} aria-label={t.other}>
          <h2>{t.other}</h2>
          <ul>
            {others.map((app) => (
              <li key={app.slug}>
                <a href={app.page[siteLocale]}>
                  <img src={app.icon} alt="" width="52" height="52" loading="lazy" />
                  <span>
                    <strong>{app.name}</strong>
                    {app.label[siteLocale]}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className={styles.footer}>
        <div className={styles.shell}>
          <a href={homeHref}>
            <img src="/logo.svg" alt="someplus.work" width="139" height="40" loading="lazy" />
          </a>
          <span>
            <a href={page.privacy[locale]}>{t.privacy}</a>
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </span>
        </div>
      </footer>

      <DownloadBar stores={stores} icon={page.icon} locale={locale} />
    </div>
  );
}
