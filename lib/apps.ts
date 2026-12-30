import type { Locale } from "./products";

// Mobile apps published under the studio's App Store / Google Play accounts.
// Tezgah apps are left out here because Tezgah has its own card in the work section.
export const appStoreDeveloperUrl = "https://apps.apple.com/tr/developer/yavuz-yildirim/id968847927";
export const googlePlayDeveloperUrl = "https://play.google.com/store/apps/developer?id=Yavuz+Y%C4%B1ld%C4%B1r%C4%B1m";

export type MobileApp = {
  slug: string;
  name: string;
  icon: string;
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  appStore?: string;
  googlePlay?: string;
  /** Tanıtım sayfası: bu sitede ya da uygulamanın kendi adresinde. */
  page: Record<Locale, string>;
};

const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;
const appStore = (id: string) => `https://apps.apple.com/app/id${id}`;

export const mobileApps: MobileApp[] = [
  {
    slug: "ezan",
    name: "Ezan",
    icon: "/images/apps/ezan.png",
    label: { tr: "Namaz vakitleri", en: "Prayer times" },
    description: {
      tr: "Namaz vakitleri, kıble pusulası, Kuran, imsakiye ve dualar; Apple Watch ve TV desteğiyle.",
      en: "Prayer times, Qibla compass, Quran, Ramadan calendar, and duas, with Apple Watch and TV support.",
    },
    appStore: appStore("713708943"),
    googlePlay: play("co.yapps.ezan"),
    page: { tr: "/ezan/", en: "/en/ezan/" },
  },
  {
    slug: "solaya",
    name: "Solaya",
    icon: "/images/apps/solaya.png",
    label: { tr: "Hava durumu", en: "Weather" },
    description: {
      tr: "Havayı tek bir ışığa çevirir: yürüyüş, koşu ve dışarı çıkmak için günün en iyi saatini gösterir.",
      en: "Turns the weather into a single light, showing the best time of day to walk, run, or head outside.",
    },
    appStore: appStore("6834972254"),
    googlePlay: play("app.solaya"),
    page: { tr: "/solaya/", en: "/en/solaya/" },
  },
  {
    slug: "potlo",
    name: "Potlo",
    icon: "/images/apps/potlo.png",
    label: { tr: "Masraf bölüşme", en: "Split expenses" },
    description: {
      tr: "Arkadaş, ev ve tatil gruplarında masrafları bölüştürür; sınırsız, reklamsız ve üyeliksiz.",
      en: "Splits expenses with friends, housemates, and travel groups; unlimited, with no ads and no sign-up.",
    },
    appStore: appStore("6845472268"),
    googlePlay: play("app.potlo"),
    page: { tr: "/potlo/", en: "https://potlo.someplus.work/" },
  },
  {
    slug: "teznot",
    name: "TezNot",
    icon: "/images/apps/teznot.png",
    label: { tr: "İş & defter", en: "Jobs & ledger" },
    description: {
      tr: "Usta ve küçük esnaf için iş planı, tahsilat ve veresiye defteri tek yerde; hesap gerekmez, veriler telefonda kalır.",
      en: "Jobs, payments, and who owes you in one place for tradespeople; no account needed, data stays on your phone.",
    },
    googlePlay: play("app.teznot"),
    page: { tr: "/teznot/", en: "/en/teznot/" },
  },
  {
    slug: "okshot",
    name: "Okshot",
    icon: "/images/apps/okshot.png",
    label: { tr: "Vesikalık fotoğraf", en: "Passport photos" },
    description: {
      tr: "Pasaport ve vize fotoğraflarını evde çeker, resmi kurallara göre kontrol eder; fotoğraflar telefondan çıkmaz.",
      en: "Takes passport and visa photos at home and checks them against official rules; photos never leave your phone.",
    },
    appStore: appStore("6839543786"),
    googlePlay: play("work.someplus.okshot"),
    page: { tr: "/okshot/", en: "/en/okshot/" },
  },
  {
    slug: "radar",
    name: "Radar WiFi",
    icon: "/images/apps/radar.png",
    label: { tr: "Ağ tarayıcı", en: "Network scanner" },
    description: {
      tr: "Wi-Fi ağınıza bağlı cihazları saniyeler içinde bulur, ne olduklarını ve yeni katılanları gösterir.",
      en: "Finds every device on your Wi-Fi in seconds, tells you what they are, and flags the new ones.",
    },
    appStore: appStore("1312632062"),
    googlePlay: play("com.yapps.radar"),
    page: { tr: "/radar/", en: "/en/radar/" },
  },
  {
    slug: "gundem",
    name: "Gündem",
    icon: "/images/apps/gundem.png",
    label: { tr: "Haber", en: "News" },
    description: {
      tr: "Türkiye’deki haber sitelerinden son dakika başlıklarını, döviz ve altın fiyatlarıyla tek listede toplar.",
      en: "Collects breaking headlines from Turkish news sites in one feed, along with currency and gold prices.",
    },
    appStore: appStore("690291826"),
    googlePlay: play("co.yapps.gundem"),
    page: { tr: "/gundem/", en: "/gundem/" },
  },
  {
    slug: "emeka",
    name: "Emeka",
    icon: "/images/apps/emeka.png",
    label: { tr: "Maaş & mesai", en: "Pay & overtime" },
    description: {
      tr: "Vardiyalı ve saatlik çalışanlar için; mesai, gece ve tatil ücretleriyle maaşınızı maaş gününden önce hesaplar.",
      en: "For shift and hourly workers: estimates your pay with overtime, night and holiday premiums before payday.",
    },
    appStore: appStore("6828809503"),
    googlePlay: play("com.someplus.emeka"),
    page: { tr: "/emeka/", en: "/en/emeka/" },
  },
  {
    slug: "fishnora",
    name: "FishNora",
    icon: "/images/apps/fishnora.png",
    label: { tr: "Balıkçılık", en: "Fishing" },
    description: {
      tr: "Hava, gelgit ve ayı birleştirip bugün nerede, ne zaman ve ne avlanacağınızı söyleyen balıkçılık asistanı.",
      en: "A fishing assistant that combines weather, tide, and moon to tell you where, when, and what to fish today.",
    },
    appStore: appStore("6834028858"),
    googlePlay: play("app.fishnora"),
    page: { tr: "https://fishnora.someplus.work/?lang=tr", en: "https://fishnora.someplus.work/?lang=en" },
  },
  {
    slug: "plantpace",
    name: "PlantPace",
    icon: "/images/apps/plantpace.png",
    label: { tr: "Bitki bakımı", en: "Plant care" },
    description: {
      tr: "Saksı, ışık, mevsim ve havaya göre sulama, besleme ve saksı değiştirme zamanını nedenleriyle söyler.",
      en: "Tells you when to water, feed, or repot, and why, based on your pot, light, season, and weather.",
    },
    appStore: appStore("6833990226"),
    googlePlay: play("app.plantpace"),
    page: { tr: "https://plantpace.someplus.work/tr", en: "https://plantpace.someplus.work/" },
  },
  {
    slug: "framesake",
    name: "Framesake",
    icon: "/images/apps/framesake.png",
    label: { tr: "İlerleme fotoğrafı", en: "Progress photos" },
    description: {
      tr: "Düzenli çektiğiniz fotoğraflarla değişiminizi zaman içinde takip etmenizi sağlar.",
      en: "Tracks how you change over time with regularly taken progress photos.",
    },
    appStore: appStore("6851408695"),
    googlePlay: play("app.someplus.framesake"),
    page: { tr: "/framesake/", en: "/en/framesake/" },
  },
  {
    slug: "blupo", name: "Blupo", icon: "/images/apps/blupo.png",
    label: { tr: "Renk bulmacası", en: "Color fill puzzle" },
    description: {
      tr: "Boyayı damlat, akışını izle ve tahtayı renklendir. 120 bölüm ve her gün yeni bulmaca. iOS yakında.",
      en: "Drop paint, watch it flow, and fill the board. 120 levels and a daily puzzle. iOS coming soon.",
    },
    googlePlay: play("work.someplus.blupo"),
    page: { tr: "/blupo/", en: "/en/blupo/" },
  },
  {
    slug: "loopika", name: "Loopika", icon: "/images/apps/loopika.png",
    label: { tr: "Tek çizgi bulmacası", en: "One line puzzle" },
    description: {
      tr: "Sayıları birleştir, renk değiştiren tek çizgiyle tahtayı doldur. 200 bölüm. iOS yakında.",
      en: "Connect the numbers and fill the grid with one color-changing line. 200 levels. iOS coming soon.",
    },
    googlePlay: play("app.loopika"),
    page: { tr: "/loopika/", en: "/en/loopika/" },
  },
];
