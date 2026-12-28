import type { Metadata } from "next";
import { smartBanner } from "@/lib/store-links";
import { getAppPage, type PageLocale } from "./index";

export const siteOrigin = "https://someplus.work";

const ogLocale: Record<PageLocale, string> = { tr: "tr_TR", en: "en_US", fr: "fr_FR", ru: "ru_RU" };

/** next.config trailingSlash: true; adresler sondaki / ile yayınlanır. */
export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${siteOrigin}${path.endsWith("/") ? path : `${path}/`}`;

export function appPageMetadata(slug: string, locale: PageLocale): Metadata {
  const page = getAppPage(slug);
  const text = page.content[locale];
  const path = page.paths[locale];
  if (!text || !path) throw new Error(`${slug} has no ${locale} page`);

  const languages: Record<string, string> = {};
  for (const [key, value] of Object.entries(page.paths)) languages[key] = absoluteUrl(value);
  languages["x-default"] = absoluteUrl(page.paths.en ?? path);

  const image = {
    url: `${siteOrigin}/images/app-pages/og/${slug}-${locale}.png`,
    width: 1200,
    height: 630,
    alt: `${page.name}: ${text.h1}`,
  };

  return {
    title: { absolute: text.metaTitle },
    description: text.metaDescription,
    applicationName: page.name,
    alternates: {
      canonical: absoluteUrl(path),
      languages: Object.keys(page.paths).length > 1 ? languages : undefined,
    },
    openGraph: {
      type: "website",
      siteName: "someplus.work",
      locale: ogLocale[locale],
      url: absoluteUrl(path),
      title: text.metaTitle,
      description: text.metaDescription,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: text.metaTitle,
      description: text.metaDescription,
      images: [image.url],
    },
    other: page.appStoreId
      ? { "apple-itunes-app": smartBanner(page.appStoreId, `${slug}-${locale}`) }
      : undefined,
  };
}
