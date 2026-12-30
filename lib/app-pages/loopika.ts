import type { AppPage } from "./types";

const shot = (n: number, alt: string) => ({ src: `/images/app-pages/loopika/shot-${n}.webp`, alt, width: 640, height: 1138 });

export const loopika: AppPage = {
  slug: "loopika", name: "Loopika", category: "GameApplication",
  icon: "/images/apps/loopika.png", art: "line", playId: "app.loopika",
  os: "Android", languages: ["en"], updated: "2026-12-30",
  paths: { tr: "/loopika", en: "/en/loopika" },
  privacy: { tr: "https://someplus.work/games/loopika/gizlilik/", en: "https://someplus.work/games/loopika/gizlilik/" },
  theme: {
    bg: "#f3f4ff", ink: "#1f2649", muted: "#555f86", card: "#ffffff",
    accent: "#3958c5", accentInk: "#ffffff", link: "#304fae", tint: "#e2e8ff", tint2: "#e3f6ea",
    deep: "#141830", deepInk: "#ffffff", deepMuted: "#c9d0f2",
    heroBg: "#e1e7ff", heroInk: "#1f2649", heroMuted: "#4c587d",
  },
  content: {
    tr: {
      metaTitle: "Loopika: Tek Çizgi Mantık Bulmacası",
      metaDescription: "Sayıları sırayla birleştir ve renk değiştiren tek çizgiyle tüm kareleri doldur. Loopika ile 200 bölüm, günlük bulmaca ve arkadaş meydan okumaları.",
      h1: "Tek çizgi, yüzlerce yol.",
      lead: "1’den başla, sayıları sırayla birleştir, her kareyi tek bir çizgiyle doldur. Renk değişimleri ve köprüler yolu daha ilginç hale getirir.",
      notes: ["200 bölüm", "Her gün yeni bulmaca", "Android'de yayında · iOS yakında"],
      hero: [shot(1, "Loopika tek çizgi bulmacası mağaza görseli"), shot(2, "Loopika bulmaca ekranı")],
      what: { title: "Loopika nedir?", body: ["Loopika, renk değiştiren tek bir çizgiyle tüm kareleri doldurmanı isteyen bir mantık bulmacasıdır. Numaraları sırayla ziyaret et; damlalar çizginin rengini değiştirir, köprülerde çizgi alt ve üst yoldan geçebilir.", "İlk bölümler saniyeler sürer, ilerleyenler düşünmeni gerektirir. Günlük bulmacalar ve arkadaş meydan okumalarıyla her gün yeni bir yol bul."] },
      facts: [["Platform", "Android; iOS yakında"], ["Bölüm", "200 tek çizgi bulmacası"], ["Fiyat", "Ücretsiz indirme; Loopika Plus isteğe bağlı"], ["Oynanış", "Çevrimdışı, hesap gerekmez"], ["Geliştirici", "Yavuz Yıldırım, someplus.work"]],
      storiesTitle: "Yolunu bul, tüm kareleri doldur",
      stories: [
        { shot: shot(1, "Loopika Google Play oyun görseli 1"), title: "Bir çizgiyle başla", body: "Sayıları sırayla ziyaret et. Tüm karelerden geçecek yolu düşün." },
        { shot: shot(2, "Loopika renk değiştiren çizgi"), title: "Yol boyunca renk değiştir", body: "Damlalar çizginin rengini değiştirir. Doğru sırayı bulmak için rotanı planla." },
        { shot: shot(3, "Loopika köprü üzerinden ve altından geçen çizgi"), title: "Köprüleri kullan", body: "Çizgini köprünün bir kez üstünden, bir kez altından geçirerek tüm karelere ulaş." },
      ],
      more: [["Temalar", "Açık, koyu ve renkli temalar."], ["Erişilebilirlik", "Renk körlüğü ve azaltılmış hareket seçenekleri."], ["İpuçları", "Yanlış kısmı temizler ve doğru yolu gösterir."], ["Başarımlar", "Liderlik tablosu ve 12 başarım."]],
      steps: { title: "Nasıl oynanır?", items: [["1’den başla", "Parmağını 1 numaralı kareye koy."], ["Sayıları sırayla birleştir", "Renk damlalarını ve köprüleri doğru kullan."], ["Tüm tahtayı doldur", "Tek çizgi ile her kareyi ziyaret et."]] },
      plans: { title: "Ücretsiz oyna", free: { name: "Ücretsiz", items: ["200 bölüm ve günlük bulmaca", "Banner yok, ilk 40 bölüm arasında reklam yok", "Çevrimdışı oynama"] }, paid: { name: "Loopika Plus", note: "Tek seferlik satın alma, abonelik yok", items: ["Bölümler arası reklamları kaldırır", "Tüm temalar ve 30 ipucu"] } },
      faq: [["Loopika ücretsiz mi?", "Evet. Google Play'den ücretsiz indirilebilir. Loopika Plus tek seferlik isteğe bağlı satın alımdır."], ["Süre sınırı var mı?", "Hayır; bulmacaları kendi hızında çözebilirsin."], ["Loopika iPhone'a gelecek mi?", "Evet, iOS sürümü yakında. Yayına çıktığında App Store bağlantısını ekleyeceğiz."]],
      closing: "Bugünün yolunu bul.",
    },
    en: {
      metaTitle: "Loopika: One Line Logic Puzzle Game",
      metaDescription: "Connect numbers in order and fill every square with one color-changing line. Play 200 levels, a daily puzzle, bridges and friend challenges.",
      h1: "One line. Endless paths.",
      lead: "Start at 1, connect the numbers, and fill every cell with one line. Drops change its color and bridges let it cross itself.",
      notes: ["200 levels", "New daily puzzle", "Available on Android · iOS coming soon"],
      hero: [shot(1, "Loopika One Line Puzzle store screenshot"), shot(2, "Loopika puzzle game screenshot")],
      what: { title: "What is Loopika?", body: ["Loopika is a one-line logic puzzle game. Fill the whole grid with a single color-changing line, visiting the numbers in order. Drops change the line's color, and bridges let it cross itself once over and once under.", "The first levels take seconds, while the later ones make you think. A daily puzzle and friend challenges give you a new reason to return."] },
      facts: [["Platform", "Android; iOS coming soon"], ["Levels", "200 one-line puzzles"], ["Price", "Free download; optional Loopika Plus"], ["Play", "Offline; no account required"], ["Developer", "Yavuz Yıldırım, someplus.work"]],
      storiesTitle: "Find your way across the board",
      stories: [
        { shot: shot(1, "Loopika Google Play screenshot 1"), title: "Start with one line", body: "Connect the numbered cells in order and find a path through the whole grid." },
        { shot: shot(2, "Loopika line changing color"), title: "Change color along the way", body: "Drops change the line's color. Plan the route to reach the numbers in order." },
        { shot: shot(3, "Loopika line crossing a bridge"), title: "Cross over and under", body: "Bridges let you pass over and under your own line to reach every cell." },
      ],
      more: [["Themes", "Light, dark and colorful themes."], ["Accessibility", "Color-blind support and reduced motion."], ["Hints", "Clear the wrong part and reveal the right path."], ["Achievements", "Leaderboards and 12 achievements."]],
      steps: { title: "How to play", items: [["Start at 1", "Put your finger on the first number."], ["Connect in order", "Use color drops and bridges along the way."], ["Fill the board", "Visit every cell using one line."]] },
      plans: { title: "Free to play", free: { name: "Free", items: ["200 levels and daily puzzles", "No banners or ads between the first 40 levels", "Offline play"] }, paid: { name: "Loopika Plus", note: "One-time purchase, no subscription", items: ["Removes interstitial ads", "All themes and 30 hints"] } },
      faq: [["Is Loopika free?", "Yes. Download it free on Google Play. Loopika Plus is an optional one-time purchase."], ["Is there a time limit?", "No. You can solve at your own pace."], ["Is Loopika coming to iPhone?", "Yes, the iOS version is coming soon. We'll add the App Store link when it is live."]],
      closing: "Find today's path.",
    },
  },
};
