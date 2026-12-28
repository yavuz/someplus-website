import type { AppPage } from "./types";

const img = (name: string) => `/images/app-pages/emeka/tr/${name}.webp`;

export const emeka: AppPage = {
  slug: "emeka",
  name: "Emeka",
  category: "FinanceApplication",
  icon: "/images/app-pages/icons/emeka.png",
  art: "shifts",
  tool: "overtime",
  appStoreId: "6828809503",
  playId: "com.someplus.emeka",
  os: "iOS 17.0+, Android",
  languages: ["tr", "en", "de"],
  updated: "2026-12-28",
  paths: { tr: "/emeka", en: "/en/emeka" },
  privacy: { tr: "/emeka/privacy.html", en: "/emeka/privacy.html" },
  support: { tr: "/emeka/support.html", en: "/emeka/support.html" },
  theme: {
    bg: "#f0f4f1",
    ink: "#0d1512",
    muted: "#56645e",
    card: "#ffffff",
    accent: "#3ddc97",
    accentInk: "#0d1512",
    link: "#08704a",
    tint: "#dff0e7",
    tint2: "#fdeedd",
    deep: "#0d1512",
    deepInk: "#f1f8f4",
    deepMuted: "#a5b7ae",
    heroBg: "#dff0e7",
    heroInk: "#0d1512",
    heroMuted: "#465850",
  },
  content: {
    tr: {
      metaTitle: "Mesai Hesaplama ve Vardiya Takip Uygulaması: Emeka",
      metaDescription:
        "Fazla mesai, gece ve resmî tatil ücretiyle maaşını maaş gününden önce hesapla. Emeka, vardiyalı ve saatlik çalışanlar için ücretsiz mesai takip uygulaması.",
      h1: "Maaşını maaş gününden önce bil.",
      lead:
        "Çalıştığın saatleri gir; Emeka fazla mesaiyi, gece ekini, resmî tatili ve kesintileri hesaplar. Para yattığında eksik varsa gör.",
      notes: ["Ücretsiz", "Hesap gerekmez", "Veriler telefonunda"],
      hero: [
        { src: img("summary"), alt: "Emeka özet ekranı: maaş gününde beklenen net tutar" },
        { src: img("calendar"), alt: "Emeka vardiya takvimi: çalışılan günler ve fazla mesai" },
      ],
      what: {
        title: "Emeka nedir?",
        body: [
          "Emeka, vardiyalı ve saatlik çalışanlar için maaş tahmin uygulamasıdır. Vardiyalarını girersin; normal çalışma, fazla mesai, gece eki, resmî tatil ücreti ve kesintiler hesaplanır, maaş gününde eline geçecek tutar görünür.",
          "Maaş yatınca tutarı yazarsın. Beklenenle arada fark varsa Emeka nedenini kalem kalem aramana yardım eder ve işverenine gönderebileceğin tek sayfalık bir PDF hazırlar.",
        ],
      },
      facts: [
        ["Platform", "iPhone (iOS 17 ve üzeri), Android"],
        ["Fiyat", "Ücretsiz, küçük bir banner reklam var"],
        ["Hesap", "Gerekmez"],
        ["Veriler", "Yalnızca telefonunda; dosyaya yedeklenebilir"],
        ["Diller", "Türkçe, İngilizce, Almanca"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Vardiyadan bordroya",
      stories: [
        {
          shot: { src: img("overtime"), alt: "Vardiya ekleme: fazla mesai, gece ve resmî tatil ekleri" },
          title: "Vardiyayı gir, ekler hesaplansın",
          body: "Gece yarısını geçen vardiya, mola, fazla mesai, resmî tatil ve prim. O günün kazancı sen yazarken altta görünür.",
        },
        {
          shot: { src: img("calendar"), alt: "Aylık vardiya takvimi" },
          title: "Düzenini bir kez kur",
          body: "Haftanın günlerini seç, takvim kendiliğinden dolsun. Çalıştığın, planladığın ve mesaiye kaldığın günler ayrı işaretlenir.",
        },
        {
          shot: { src: img("period"), alt: "Beklenen maaş ile yatan tutar arasındaki 484 liralık fark" },
          title: "Eksik yatanı fark et",
          body: "Yatan tutarı gir, beklenenle karşılaştır. Bordro kalemlerini tek tek yazınca farkın nereden geldiği ortaya çıkar.",
        },
      ],
      more: [
        ["İşverene PDF özet", "Farkı, mesai günlerini ve talep notunu tek sayfada topla."],
        ["Birden fazla iş yeri", "Her işin saat ücreti, dönemi ve para birimi ayrı."],
        ["Kesintiler", "Sigorta ve vergi oranını gir; brütten nete tahmin görünür."],
        ["Yedek", "Telefon değiştirirken dosyaya yedekle, yeni telefonda geri yükle."],
      ],
      tool: {
        title: "Fazla mesai ücreti hesapla",
        intro: "Aylık ücretini ve mesai saatini yaz. Hesap İş Kanunu’ndaki genel kurala göre brüt yapılır.",
      },
      steps: {
        title: "Mesai takibi nasıl yapılır?",
        items: [
          ["Ücretini tanımla", "Saat ücretini, maaş dönemini ve mesai katsayısını bir kez gir."],
          ["Vardiyaları işle", "Hazır şablondan seç ya da haftalık düzen kur; mesaiyi yarım saat adımlarla ekle."],
          ["Maaş gününde karşılaştır", "Yatan tutarı yaz. Eksikse kalemleri kontrol et, PDF’i gönder."],
        ],
      },
      plans: {
        title: "Tüm özellikleri ücretsiz",
        free: {
          name: "Ücretsiz",
          items: ["Vardiya ve maaş dönemi kaydı", "Fazla mesai, gece ve tatil hesabı", "Bordro karşılaştırma ve PDF özet", "Birden fazla iş yeri ve para birimi", "Dosyaya yedek"],
        },
      },
      faq: [
        [
          "Fazla mesai ücreti nasıl hesaplanır?",
          "İş Kanunu’na göre haftalık 45 saati aşan her saat, normal saat ücretinin en az yüzde 50 fazlasıyla ödenir. Aylık ücretli çalışanda saat ücreti genelde aylık ücretin 225’e bölünmesiyle bulunur. Örnek: 45.000 TL brüt ücrette saat ücreti 200 TL, bir saat fazla mesai 300 TL’dir.",
        ],
        [
          "Resmî tatilde çalışınca ne kadar ödenir?",
          "Ulusal bayram ve genel tatilde çalışana, o günün normal ücretine ek olarak çalıştığı her gün için bir günlük ücret daha ödenir. İş sözleşmen ya da toplu sözleşmen daha yüksek bir oran belirleyebilir.",
        ],
        [
          "Hesaplanan tutar bordromla neden farklı?",
          "Emeka tahmin yapar. Vergi ve kesintileri girdiğin oranlara göre hesaplar; girmediğin bir kesinti ya da prim farka yol açabilir. Bordro kalemlerini girersen farkın hangi kalemden geldiğini görürsün.",
        ],
        ["Gece yarısını geçen vardiyayı girebilir miyim?", "Evet. 22:00–06:00 gibi bir vardiyayı tek kayıt olarak girersin; gece saatleri ve varsa gece eki kendiliğinden ayrılır."],
        ["Verilerimi işverenim görebilir mi?", "Hayır. Kayıtların yalnızca telefonunda durur, hesap ya da sunucu yoktur. PDF özet yalnızca sen paylaşırsan cihazından çıkar."],
        ["Emeka ücretsiz mi?", "Evet, tüm özellikleri ücretsizdir. Uygulamada küçük bir banner reklam gösterilir."],
      ],
      closing: "Bu ay ne yatacak, şimdiden gör.",
      disclaimer: "Tutarlar tahminidir; resmî bordro veya hukuki danışmanlık yerine geçmez.",
    },
    en: {
      metaTitle: "Shift Pay & Overtime Tracker for Hourly Workers: Emeka",
      metaDescription:
        "Log your shifts and see your take-home pay before payday, with overtime, night and holiday premiums included. Emeka is free for iPhone and Android, no account.",
      h1: "Know your pay before payday.",
      lead:
        "Log the hours you work. Emeka adds overtime, night premiums, public holidays and deductions, then shows whether what you were paid adds up.",
      notes: ["Free", "No account", "Data stays on your phone"],
      hero: [
        { src: img("summary"), alt: "Emeka summary with the estimated net pay for payday (Turkish interface)" },
        { src: img("calendar"), alt: "Emeka shift calendar with worked days and overtime (Turkish interface)" },
      ],
      what: {
        title: "What is Emeka?",
        body: [
          "Emeka is a pay estimator for shift and hourly workers. You log your shifts, and it works out regular hours, overtime, night and holiday premiums and deductions to show what you’ll take home on payday.",
          "When you’re paid, enter the amount. If it doesn’t match, Emeka helps you find which line is off and makes a one-page PDF you can send to your employer.",
        ],
      },
      facts: [
        ["Platforms", "iPhone (iOS 17 or later), Android"],
        ["Price", "Free, with a small banner ad"],
        ["Account", "Not needed"],
        ["Data", "Only on your phone; can be backed up to a file"],
        ["Languages", "English, Turkish, German"],
        ["Developer", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "From shift to payslip",
      stories: [
        {
          shot: { src: img("overtime"), alt: "Adding a shift with overtime, night and holiday extras (Turkish interface)" },
          title: "Enter the shift, extras add up",
          body: "Overnight shifts, breaks, overtime, public holidays and bonuses. The earnings for that day update as you type.",
        },
        {
          shot: { src: img("calendar"), alt: "Monthly shift calendar (Turkish interface)" },
          title: "Set your pattern once",
          body: "Choose your weekdays and the calendar fills itself. Worked, planned and overtime days are marked differently.",
        },
        {
          shot: { src: img("period"), alt: "Pay period showing the difference between expected and received pay (Turkish interface)" },
          title: "Catch what’s missing",
          body: "Enter what arrived and compare it with the estimate. Add your payslip lines to see exactly where the difference is.",
        },
      ],
      more: [
        ["PDF summary for your employer", "The difference, your overtime days and a short note on one page."],
        ["Several workplaces", "Each job keeps its own rate, pay period and currency."],
        ["Deductions", "Enter your tax and insurance rate to estimate net from gross."],
        ["Backup", "Save a file on the old phone and restore it on the new one."],
      ],
      tool: {
        title: "Work out your overtime pay",
        intro: "Enter your hourly rate and overtime hours. Rules differ by country and contract, so choose the multiplier that applies to you.",
      },
      steps: {
        title: "How to track shift pay",
        items: [
          ["Set your rate", "Enter your hourly pay, pay period and overtime multiplier once."],
          ["Log your shifts", "Use a preset or a weekly pattern, and add overtime in half-hour steps."],
          ["Compare on payday", "Enter what you received. If it’s short, check the lines and send the PDF."],
        ],
      },
      plans: {
        title: "Every feature is free",
        free: {
          name: "Free",
          items: ["Shift and pay period records", "Overtime, night and holiday pay", "Payslip comparison and PDF summary", "Several workplaces and currencies", "Backup to a file"],
        },
      },
      faq: [
        ["How do I calculate overtime pay?", "Multiply your hourly rate by the overtime multiplier and the number of overtime hours. At 20 an hour with a 1.5 multiplier, four overtime hours pay 20 × 1.5 × 4 = 120. The multiplier depends on your country and contract."],
        ["Why is the estimate different from my payslip?", "Emeka uses the tax and deduction rates you enter. A deduction or bonus you haven’t entered causes a difference. Add your payslip lines and compare them one by one to see where it comes from."],
        ["Can I log shifts that cross midnight?", "Yes. A 22:00–06:00 shift is a single entry, and night hours and any night premium are separated for you."],
        ["Can my employer see my data?", "No. Records stay on your phone and there is no account or server. The PDF leaves your device only when you share it."],
        ["Is Emeka free?", "Yes, all features are free. The app shows a small banner ad."],
      ],
      closing: "See this month’s pay today.",
      disclaimer: "Amounts are estimates; they are not an official payslip or legal advice. Screenshots show the Turkish interface.",
    },
  },
};
