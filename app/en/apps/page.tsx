import type { Metadata } from "next";
import { AppsPage } from "@/components/apps-page";

const title = "Our iPhone and Android Apps";
const description =
  "Split bills, track overtime, scan your Wi-Fi, take passport photos, check prayer times and more: free-to-download iPhone and Android apps by someplus.work.";
const image = { url: "/images/app-pages/og/apps-en.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "https://someplus.work/en/apps/",
    languages: {
      tr: "https://someplus.work/uygulamalar/",
      en: "https://someplus.work/en/apps/",
      "x-default": "https://someplus.work/en/apps/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "en_US",
    url: "https://someplus.work/en/apps/",
    title,
    description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default function Page() {
  return <AppsPage locale="en" />;
}
