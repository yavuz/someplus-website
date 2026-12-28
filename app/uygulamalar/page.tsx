import type { Metadata } from "next";
import { AppsPage } from "@/components/apps-page";

const title = "iPhone ve Android Uygulamalarımız";
const description =
  "Veresiye defteri, mesai hesabı, masraf bölüşme, namaz vakitleri, Wi-Fi tarayıcı, biyometrik fotoğraf ve daha fazlası: someplus.work’ün ücretsiz indirilen iPhone ve Android uygulamaları.";
const image = { url: "/images/app-pages/og/apps-tr.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "https://someplus.work/uygulamalar/",
    languages: {
      tr: "https://someplus.work/uygulamalar/",
      en: "https://someplus.work/en/apps/",
      "x-default": "https://someplus.work/en/apps/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "tr_TR",
    url: "https://someplus.work/uygulamalar/",
    title,
    description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default function Page() {
  return <AppsPage locale="tr" />;
}
