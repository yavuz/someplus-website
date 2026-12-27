import type { MetadataRoute } from "next";
import { services } from "@/lib/services";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://someplus.work";
  const updated = new Date("2026-10-28");

  return [
    { url: base, lastModified: updated, priority: 1 },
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
    { url: `${base}/ezan/`, lastModified: new Date("2026-11-06"), priority: 0.8 },
    { url: `${base}/en/ezan/`, lastModified: new Date("2026-11-06"), priority: 0.7 },
    { url: `${base}/solaya/`, lastModified: new Date("2026-11-15"), priority: 0.8 },
    { url: `${base}/en/solaya/`, lastModified: new Date("2026-11-15"), priority: 0.7 },
    { url: `${base}/gundem/`, lastModified: new Date("2026-11-02"), priority: 0.5 },
    { url: `${base}/okshot/`, lastModified: new Date("2026-11-26"), priority: 0.8 },
  ];
}
