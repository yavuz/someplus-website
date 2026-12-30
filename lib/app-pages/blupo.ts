import type { AppPage } from "./types";

const shot = (n: number, alt: string) => ({ src: `/images/app-pages/blupo/shot-${n}.webp`, alt, width: 640, height: 1138 });

export const blupo: AppPage = {
  slug: "blupo", name: "Blupo", category: "GameApplication",
  icon: "/images/apps/blupo.png", art: "paint", playId: "work.someplus.blupo",
  os: "Android", languages: ["en"], updated: "2026-12-30",
  paths: { tr: "/blupo", en: "/en/blupo" },
  privacy: { tr: "https://someplus.work/games/blupo/privacy/", en: "https://someplus.work/games/blupo/privacy/" },
  theme: {
    bg: "#f4f7ff", ink: "#19264a", muted: "#465575", card: "#ffffff",
    accent: "#245fd2", accentInk: "#ffffff", link: "#2356b3", tint: "#e0ebff", tint2: "#fff1d8",
    deep: "#18254a", deepInk: "#ffffff", deepMuted: "#c8d7f6",
    heroBg: "#dceaff", heroInk: "#19264a", heroMuted: "#405b86",
  },
  content: {
    tr: {
      metaTitle: "Blupo: Renk Doldurma Bulmaca Oyunu",
      metaDescription: "Boyayı damlat, dört yöne yayılmasını izle ve tüm tahtayı renklendir. Blupo ile 120 sakin mantık bulmacası ve her gün yeni bir tahta.",
      h1: "Bir damla, bütün tahta.",
      lead: "Boyayı doğru kareye bırak ve akışını izle. Her damlanın yerini düşünerek bütün tahtayı renklendir.",
      notes: ["120 bölüm", "Her gün yeni bulmaca", "Android'de yayında · iOS yakında"],
      hero: [shot(1, "Blupo renk doldurma oyununun mağaza ekran görüntüsü"), shot(2, "Blupo bulmaca ekranı")],
      what: {
        title: "Blupo nedir?",
        body: ["Blupo, boyanın dört yöne yayıldığı bir renk doldurma bulmacasıdır. Boya duvara veya başka bir renge ulaşınca durur. Amacın elindeki damlalarla tüm tahtayı doldurmak.",
          "Altı dünyadaki 120 bölümde renkli kareler, baloncuklar ve aynalarla yeni kurallar keşfedersin. Süreye karşı yarışmak zorunda değilsin."],
      },
      facts: [["Platform", "Android; iOS yakında"], ["Bölüm", "120 bölüm, 6 dünya"], ["Fiyat", "Ücretsiz indirme, isteğe bağlı uygulama içi satın alma"], ["Oynanış", "Çevrimdışı oynanabilir"], ["Geliştirici", "Yavuz Yıldırım, someplus.work"]],
      storiesTitle: "Renkleri akıt, çözümü bul",
      stories: [
        { shot: shot(1, "Blupo Google Play oyun görseli 1"), title: "Boyayı doğru yere bırak", body: "Damlalar dört yöne yayılır. Bir sonraki damlanın önünü açacak kareyi düşün." },
        { shot: shot(2, "Blupo süre ve can sınırı olmayan bir bölüm"), title: "Kendi hızında ilerle", body: "Süre, can veya enerji bekleme yok. Geri al, yeniden başla, tekrar denemekten çekinme." },
        { shot: shot(3, "Blupo aynalar ve renkli karelerle yeni bir bölüm"), title: "Yeni renk ve kuralları keşfet", body: "Baloncuklar, aynalar ve renkli karelerle her dünya yeni bir fikir sunar." },
      ],
      more: [["Temalar", "Açık ve koyu seçenekler dahil altı tema."], ["Renk sembolleri", "Renkleri ayırt etmekte zorlanan oyuncular için şekiller."], ["İpucu", "Takıldığında Altın Damla doğru kareyi gösterir."], ["Arkadaşına meydan oku", "Bulmacaları arkadaşlarınla paylaş."]],
      steps: { title: "Nasıl oynanır?", items: [["Bir kare seç", "Damlayı tahtaya bırak."], ["Akışı izle", "Boya duvar veya renge kadar dört yöne ilerler."], ["Tahtayı tamamla", "Tüm kareleri boyamak için kalan damlaları planla."]] },
      plans: { title: "Ücretsiz oyna", free: { name: "Ücretsiz", items: ["120 bölüm ve günlük bulmaca", "İlk 30 bölümde banner ve bölümler arası reklam yok", "Çevrimdışı oynama"] }, paid: { name: "Reklamları kaldır", note: "Tek seferlik satın alma", items: ["Banner ve bölümler arası reklamları kaldırır"] } },
      faq: [["Blupo ücretsiz mi?", "Google Play'den ücretsiz indirebilirsin. İsteğe bağlı tek seferlik reklam kaldırma satın alımı vardır."], ["İnternet gerekiyor mu?", "Bulmacaları çevrimdışı oynayabilirsin. Çevrimiçi özellikler bağlantı gerektirebilir."], ["iPhone sürümü ne zaman çıkacak?", "iOS sürümü yakında. Yayına çıktığında App Store bağlantısı burada yer alacak."]],
      closing: "Renklerle biraz mola ver.",
    },
    en: {
      metaTitle: "Blupo: Color Fill Puzzle Game",
      metaDescription: "Drop paint, let it flow in four directions and fill the whole board. Play 120 relaxing logic puzzles across six worlds and a new daily board.",
      h1: "One drop. A whole board.",
      lead: "Place a drop, watch the color flow, and think ahead to paint every tile on the board.",
      notes: ["120 levels", "New daily board", "Available on Android · iOS coming soon"],
      hero: [shot(1, "Blupo Color Fill Puzzle store screenshot"), shot(2, "Blupo puzzle game screenshot")],
      what: { title: "What is Blupo?", body: ["Blupo is a color-fill puzzle game. Paint flows in four directions until it meets a wall or another color. Place your drops strategically to cover the whole board.", "Discover 120 levels across six worlds, with bubbles, color tiles and mirrors. There is no timer or rush."] },
      facts: [["Platform", "Android; iOS coming soon"], ["Levels", "120 levels, 6 worlds"], ["Price", "Free download, optional in-app purchase"], ["Play", "Offline play supported"], ["Developer", "Yavuz Yıldırım, someplus.work"]],
      storiesTitle: "Let the color find its way",
      stories: [
        { shot: shot(1, "Blupo Google Play screenshot 1"), title: "Place a drop", body: "Watch paint spread in four directions. Think about where the next drop needs to go." },
        { shot: shot(2, "Blupo level with no timer or lives"), title: "Play at your own pace", body: "No timer, lives or energy. Undo, restart and try again whenever you like." },
        { shot: shot(3, "Blupo level with mirrors and color tiles"), title: "Discover new mechanics", body: "Bubbles, mirrors and color tiles add a fresh idea in every world." },
      ],
      more: [["Themes", "Six themes, including light and dark."], ["Color symbols", "Shapes help players distinguish colors."], ["Hints", "A Golden Drop shows the next correct spot."], ["Challenges", "Share a puzzle with a friend."]],
      steps: { title: "How to play", items: [["Pick a tile", "Place a drop of paint."], ["Watch it flow", "Color spreads until it reaches a wall or another color."], ["Fill the board", "Plan your remaining drops to cover every tile."]] },
      plans: { title: "Free to play", free: { name: "Free", items: ["120 levels and daily puzzles", "No banners or between-level ads in the first 30 levels", "Offline play"] }, paid: { name: "Remove ads", note: "One-time purchase", items: ["Removes banner and interstitial ads"] } },
      faq: [["Is Blupo free?", "Yes. Download it free on Google Play. An optional one-time purchase removes banner and interstitial ads."], ["Can I play offline?", "Yes, puzzles can be played offline. Online features may require a connection."], ["When is Blupo coming to iOS?", "The iOS version is coming soon. We'll add the App Store link when it is live."]],
      closing: "Take a little color break.",
    },
  },
};
