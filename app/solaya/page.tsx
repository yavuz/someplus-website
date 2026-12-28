import type { Metadata } from "next";
import { SolayaPage } from "@/components/solaya-page";

const title = "Solaya: Yürüyüş ve Koşu için En İyi Saat";
const description =
  "Rakam yok, tablo yok. Solaya havayı okur ve tek bir ışığa çevirir: altınsa çık. Koşu, yürüyüş, çocuklar, köpek, bisiklet ve çamaşır için günün en iyi saati.";

const image = { url: "/images/app-pages/og/solaya-tr.png", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "https://someplus.work/solaya/",
    languages: {
      tr: "https://someplus.work/solaya/",
      en: "https://someplus.work/en/solaya/",
      "x-default": "https://someplus.work/en/solaya/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "someplus.work",
    locale: "tr_TR",
    url: "https://someplus.work/solaya/",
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
    "apple-itunes-app": "app-id=6834972254, affiliate-data=pt=107666803&ct=web-solaya-tr",
  },
};

export default function Page() {
  return <SolayaPage locale="tr" />;
}
