import type { Metadata } from "next";
import { EzanPage } from "@/components/ezan-page";

const description =
  "Accurate prayer times for your location, a live Qibla compass, the Holy Quran, duas and a dhikr counter. Free for iPhone, Apple Watch and Android.";

const title = "Ezan: Prayer Times, Qibla Compass and Quran App";
const image = { url: "/images/app-pages/og/ezan-en.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "https://someplus.work/en/ezan/",
    languages: {
      tr: "https://someplus.work/ezan/",
      en: "https://someplus.work/en/ezan/",
      "x-default": "https://someplus.work/en/ezan/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "en_US",
    url: "https://someplus.work/en/ezan/",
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
    "apple-itunes-app": "app-id=713708943, affiliate-data=pt=107666803&ct=web-ezan-en",
  },
};

export default function EnglishPage() {
  return <EzanPage locale="en" />;
}
