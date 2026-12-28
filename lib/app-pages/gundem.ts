import type { AppPage, Theme } from "./types";

const img = (name: string) => `/images/app-pages/gundem/${name}.webp`;

export const newsTheme: Theme = {
  bg: "#f7f7f8",
  ink: "#121317",
  muted: "#5a5d66",
  card: "#ffffff",
  accent: "#d0161c",
  accentInk: "#ffffff",
  link: "#b51217",
  tint: "#fde7e7",
  tint2: "#ececef",
  deep: "#121317",
  deepInk: "#ffffff",
  deepMuted: "#b3b6bf",
  heroBg: "#c9151b",
  heroInk: "#ffffff",
  heroMuted: "#ffdcdc",
};

export const gundem: AppPage = {
  slug: "gundem",
  name: "Gündem",
  category: "NewsApplication",
  icon: "/images/app-pages/icons/gundem.png",
  art: "columns",
  tool: "news-sources",
  appStoreId: "690291826",
  playId: "co.yapps.gundem",
  os: "iOS 15.0+, Android",
  languages: ["tr"],
  updated: "2026-12-28",
  paths: { tr: "/gundem" },
  privacy: { tr: "/privacy/gundem/" },
  theme: newsTheme,
  content: {
    tr: {
      metaTitle: "Son Dakika Haber Uygulaması: Gündem (iPhone, Android)",
      metaDescription:
        "Türkiye’deki haber sitelerinin son dakika başlıkları tek akışta, döviz ve altın fiyatlarıyla. Kaynağını kendin seç. Gündem ücretsiz, iPhone, iPad ve Android’de.",
      h1: "Bütün manşetler tek akışta.",
      lead:
        "Anadolu Ajansı, NTV, CNN Türk, Habertürk, Hürriyet, Sözcü ve daha fazlası. Gündem son dakika haberlerini bir araya getirir, aynı haberi bir kez gösterir.",
      notes: ["Ücretsiz", "Kaynakları sen seç", "Döviz ve altın"],
      hero: [
        { src: img("sources"), alt: "Gündem kaynak listesi ve döviz, altın fiyatları" },
        { src: img("feed"), alt: "Gündem haber akışı" },
      ],
      what: {
        title: "Gündem nedir?",
        body: [
          "Gündem, Türkiye’deki haber sitelerinin herkese açık RSS akışlarını tek listede toplayan ücretsiz bir haber uygulamasıdır. En yeni haber en üsttedir; aynı haber farklı sitelerden gelse de bir kez görünür.",
          "Haberin özetini uygulamada görür, tamamını tek dokunuşla yayıncının kendi sitesinde okursun. Dolar, euro, sterlin, gram altın ve çeyrek fiyatları da ana sayfadadır.",
        ],
      },
      facts: [
        ["Platform", "iPhone ve iPad (iOS 15 ve üzeri), Android"],
        ["Fiyat", "Ücretsiz; Gündem Pro tek seferlik satın alma"],
        ["Kaynaklar", "Hazır liste ve kendi eklediğin siteler"],
        ["Piyasalar", "Döviz ve altın: alış, satış, günlük değişim"],
        ["Dil", "Türkçe"],
        ["Yayıncı", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Haberin gürültüsüz hâli",
      stories: [
        {
          shot: { src: img("sources"), alt: "Seçilebilir haber kaynakları" },
          title: "Kaynağı sen seç",
          body: "Okumadıklarını gizle, sevdiklerini sürükleyip öne al. Listede olmayan bir sitenin adresini yaz, Gündem akışını kendisi bulsun.",
        },
        {
          shot: { src: img("markets"), alt: "Döviz ve altın alış satış fiyatları" },
          title: "Döviz ve altın yanında",
          body: "Dolar, euro, sterlin, gram, çeyrek ve ons. Dokununca alış, satış ve günlük değişim açılır.",
        },
        {
          shot: { src: img("dark"), alt: "Gündem koyu tema" },
          title: "Gece de okunur",
          body: "Açık ve koyu tema, beş renk. Son haberlerle anında açılır, geri döndüğünde kendini yeniler.",
        },
      ],
      more: [
        ["Manşetler", "Her kaynağın öne çıkan haberi akışın başında, kaydırmalı büyük kartlarda."],
        ["Tekrar yok", "Farklı sitelerde çıkan aynı haber bir kez listelenir."],
        ["iPad için ayrı tasarım", "Geniş ekrana göre düzenlenmiş görünüm."],
        ["Kaynağa saygı", "Her haber kaynağıyla gösterilir, tamamı yayıncının sitesinde açılır."],
      ],
      tool: {
        title: "İletişim ve yayıncı bilgisi",
        intro: "Gündem, someplus.work tarafından geliştirilir ve yayınlanır; haber kuruluşlarıyla bağlantılı değildir.",
      },
      steps: {
        title: "Haberleri tek yerden takip etmek",
        items: [
          ["Uygulamayı aç", "Hazır kaynaklarla akış hemen dolar; kayıt gerekmez."],
          ["Listeni sadeleştir", "Kaynakları sırala, istemediklerini kapat, kendi siteni ekle."],
          ["Oku", "Özet uygulamada, haberin tamamı yayıncının sitesinde."],
        ],
      },
      plans: {
        title: "Okumak ücretsiz",
        free: {
          name: "Ücretsiz",
          items: ["Tüm hazır kaynaklar", "Bir kaynağı kendin ekleme", "Döviz ve altın fiyatları", "Koyu tema ve renkler"],
        },
        paid: {
          name: "Gündem Pro",
          note: "Tek seferlik satın alma, abonelik yok",
          items: ["Reklamsız okuma", "İstediğin kadar kaynak ekleme"],
        },
      },
      faq: [
        ["Gündem hangi haber sitelerini gösterir?", "Anadolu Ajansı, CNN Türk, NTV, Habertürk, TRT Haber, Hürriyet, Sabah, Milliyet, Sözcü, Cumhuriyet ve başka kaynaklar hazır gelir. Listede olmayan bir siteyi adresini yazarak ekleyebilirsin."],
        ["Haberleri kim yazıyor?", "Haberler, başlıklar ve görseller ilgili yayın kuruluşlarına aittir ve kendi RSS akışlarından alınır. Gündem haber yazmaz, haberin kaynağını gösterir ve tamamı için yayıncının sitesine yönlendirir."],
        ["Döviz ve altın fiyatları anlık mı?", "Fiyatlar uygulama yenilendikçe güncellenir ve son güncelleme saati ekranda yazar. Veriler bilgi amaçlıdır, yatırım tavsiyesi değildir."],
        ["Yayıncıyım, kaynağımın çıkarılmasını istiyorum.", "[info@someplus.work](mailto:info@someplus.work) adresine yazın; kaynağınızı hazır listeden çıkaralım."],
        ["Gündem ücretsiz mi?", "Evet, ücretsiz sürümde reklam vardır. Gündem Pro bir kez alınır, reklamları kaldırır ve sınırsız kaynak eklemeyi açar."],
      ],
      closing: "Gündemi tek yerden takip et.",
      disclaimer: "Haberler ve görseller ilgili yayın kuruluşlarına aittir. Piyasa verileri bilgi amaçlıdır.",
    },
  },
};
