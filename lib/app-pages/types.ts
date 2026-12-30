export type PageLocale = "tr" | "en" | "fr" | "ru";

export type ToolName =
  | "stranger-guide"
  | "debt-reminder"
  | "overtime"
  | "photo-sizes"
  | "same-frame"
  | "split"
  | "news-sources";

export type HeroArtName = "radar" | "ledger" | "shifts" | "measure" | "frames" | "coins" | "columns" | "paint" | "line";

export type Theme = {
  bg: string;
  ink: string;
  muted: string;
  card: string;
  /** Düğme ve vurgu dolgusu, üstündeki yazı rengiyle. */
  accent: string;
  accentInk: string;
  link: string;
  tint: string;
  tint2: string;
  /** Koyu bölüm (araç) rengi. */
  deep: string;
  deepInk: string;
  deepMuted: string;
  heroBg: string;
  heroInk: string;
  heroMuted: string;
};

export type Shot = { src: string; alt: string; width?: number; height?: number };

export type AppPageContent = {
  /** <title>: aranan ifade önde, marka içinde. */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  notes: string[];
  hero: [Shot, Shot];
  /** "X nedir?" sorusuna tek başına alıntılanabilecek cevap. */
  what: { title: string; body: string[] };
  facts: [string, string][];
  storiesTitle: string;
  stories: { shot: Shot; title: string; body: string }[];
  more: [string, string][];
  tool?: { title: string; intro: string };
  steps: { title: string; items: [string, string][] };
  plans: {
    title: string;
    free: { name: string; items: string[] };
    paid?: { name: string; note: string; items: string[] };
  };
  faq: [string, string][];
  closing: string;
  /** Kapanışın altındaki dürüstlük notu (tahmin, tavsiye değildir…). */
  disclaimer?: string;
};

export type AppPage = {
  slug: string;
  name: string;
  /** schema.org applicationCategory */
  category: string;
  icon: string;
  theme: Theme;
  art: HeroArtName;
  tool?: ToolName;
  appStoreId?: string;
  playId?: string;
  os: string;
  /** Uygulamanın dilleri (BCP 47). */
  languages: string[];
  updated: string;
  paths: Partial<Record<PageLocale, string>>;
  privacy: Partial<Record<PageLocale, string>>;
  support?: Partial<Record<PageLocale, string>>;
  content: Partial<Record<PageLocale, AppPageContent>>;
};
