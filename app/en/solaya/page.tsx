import type { Metadata } from "next";
import { SolayaPage } from "@/components/solaya-page";

const title = "Solaya: Best Time to Walk, Run or Go Outside Today";
const description =
  "No numbers, no charts. Solaya reads the weather and turns it into one light: gold means go. The best hour of the day for running, walking, kids, the dog, cycling and laundry.";

const image = { url: "/images/app-pages/og/solaya-en.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "https://someplus.work/en/solaya/",
    languages: {
      tr: "https://someplus.work/solaya/",
      en: "https://someplus.work/en/solaya/",
      "x-default": "https://someplus.work/en/solaya/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "en_US",
    url: "https://someplus.work/en/solaya/",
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
    "apple-itunes-app": "app-id=6834972254, affiliate-data=pt=107666803&ct=web-solaya-en",
  },
};

export default function Page() {
  return <SolayaPage locale="en" />;
}
