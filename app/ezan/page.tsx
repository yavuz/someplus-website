import type { Metadata } from "next";
import { EzanPage } from "@/components/ezan-page";

const description =
  "Bulunduğun yerin doğru namaz vakitleri, canlı kıble pusulası, Kur’an-ı Kerim, dualar ve zikirmatik. iPhone, Apple Watch ve Android için ücretsiz.";

const title = "Ezan: Namaz Vakitleri, Kıble Pusulası ve İmsakiye Uygulaması";
const image = { url: "/images/app-pages/og/ezan-tr.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "https://someplus.work/ezan/",
    languages: {
      tr: "https://someplus.work/ezan/",
      en: "https://someplus.work/en/ezan/",
      "x-default": "https://someplus.work/en/ezan/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "tr_TR",
    url: "https://someplus.work/ezan/",
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image.url],
  },
  other: {
    "apple-itunes-app": "app-id=713708943, affiliate-data=pt=107666803&ct=web-ezan-tr",
  },
};

export default function Page() {
  return <EzanPage locale="tr" />;
}
