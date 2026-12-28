import { company } from "@/lib/company";

export const origin = "https://someplus.work";

export const organization = {
  "@type": "Organization",
  "@id": `${origin}/#organization`,
  name: company.brand,
  url: `${origin}/`,
  logo: `${origin}/logo.svg`,
  email: company.email,
  sameAs: [
    "https://apps.apple.com/developer/yavuz-yildirim/id968847927",
    "https://play.google.com/store/apps/developer?id=Yavuz+Y%C4%B1ld%C4%B1r%C4%B1m",
  ],
};

type AppInput = {
  url: string;
  name: string;
  description: string;
  category: string;
  os: string;
  icon: string;
  screenshots: string[];
  languages: string[];
  features?: string[];
  appStoreId?: string;
  playId?: string;
};

export function mobileApplication(app: AppInput) {
  const stores = [
    app.appStoreId && `https://apps.apple.com/app/id${app.appStoreId}`,
    app.playId && `https://play.google.com/store/apps/details?id=${app.playId}`,
  ].filter((item): item is string => Boolean(item));

  return {
    "@type": "MobileApplication",
    "@id": `${app.url}#app`,
    name: app.name,
    description: app.description,
    url: app.url,
    applicationCategory: app.category,
    operatingSystem: app.os,
    image: `${origin}${app.icon}`,
    screenshot: app.screenshots.map((src) => `${origin}${src}`),
    inLanguage: app.languages,
    featureList: app.features,
    downloadUrl: stores,
    installUrl: stores[0],
    sameAs: stores,
    isAccessibleForFree: true,
    // İndirme ücretsiz; ücretli özellikler uygulama içinden alınır.
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
    publisher: { "@id": organization["@id"] },
  };
}

/** [yazı](adres) işaretlemesini düz yazıya çevirir. */
export const plainText = (value: string) => value.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

export const faqPage = (url: string, items: readonly (readonly [string, string] | readonly string[])[]) => ({
  "@type": "FAQPage",
  "@id": `${url}#faq`,
  mainEntity: items.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: plainText(answer) },
  })),
});

export const breadcrumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
});

export const graph = (items: object[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c");
