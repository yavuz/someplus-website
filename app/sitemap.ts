import type { MetadataRoute } from "next";
import { appPages } from "@/lib/app-pages";
import { absoluteUrl } from "@/lib/app-pages/metadata";
import { services } from "@/lib/services";

export const dynamic = "force-static";

const alternates = (paths: Partial<Record<string, string>>) =>
  Object.fromEntries(Object.entries(paths).map(([locale, path]) => [locale, absoluteUrl(path ?? "/")]));

const pair = (tr: string, en: string): MetadataRoute.Sitemap =>
  [tr, en].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date("2026-12-28"),
    priority: 0.8,
    alternates: { languages: alternates({ tr, en }) },
  }));

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://someplus.work";
  const updated = new Date("2026-10-28");

  return [
    { url: `${base}/`, lastModified: updated, priority: 1 },
    { url: `${base}/en/`, lastModified: updated, priority: 0.9 },
    ...services.flatMap((service) => [
      { url: `${base}/hizmetler/${service.slug.tr}/`, lastModified: updated, priority: 0.8 },
      { url: `${base}/en/services/${service.slug.en}/`, lastModified: updated, priority: 0.7 },
    ]),
    { url: `${base}/kvkk/`, lastModified: updated, priority: 0.3 },
    { url: `${base}/en/data-protection/`, lastModified: updated, priority: 0.3 },
    { url: `${base}/privacy/`, lastModified: updated, priority: 0.5 },
    { url: `${base}/en/privacy/`, lastModified: updated, priority: 0.5 },
    { url: `${base}/support/`, lastModified: updated, priority: 0.6 },
    { url: `${base}/en/support/`, lastModified: updated, priority: 0.6 },
    { url: `${base}/17020/`, lastModified: new Date("2026-11-02"), priority: 0.8 },
    { url: `${base}/en/17020/`, lastModified: new Date("2026-11-02"), priority: 0.7 },
    { url: `${base}/sofraplan/`, lastModified: new Date("2026-11-04"), priority: 0.8 },
    { url: `${base}/en/sofraplan/`, lastModified: new Date("2026-11-04"), priority: 0.7 },
    ...pair("/uygulamalar/", "/en/apps/"),
    ...pair("/ezan/", "/en/ezan/"),
    ...pair("/solaya/", "/en/solaya/"),
    ...appPages.flatMap((page) =>
      Object.values(page.paths)
        // Potlo'nun İngilizce sayfası kendi alan adında.
        .filter((path) => path.startsWith("/"))
        .map((path) => ({
          url: absoluteUrl(path),
          lastModified: new Date(page.updated),
          priority: 0.8,
          alternates: Object.keys(page.paths).length > 1 ? { languages: alternates(page.paths) } : undefined,
        })),
    ),
  ];
}
