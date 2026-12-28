import type { AppPage } from "./types";

const img = (locale: string, name: string) => `/images/app-pages/teznot/${locale}/${name}.webp`;

export const teznot: AppPage = {
  slug: "teznot",
  name: "TezNot",
  category: "BusinessApplication",
  icon: "/images/app-pages/icons/teznot.png",
  art: "ledger",
  tool: "debt-reminder",
  playId: "app.teznot",
  os: "Android",
  languages: ["tr", "en", "es", "pt", "de", "fr"],
  updated: "2026-12-28",
  paths: { tr: "/teznot", en: "/en/teznot" },
  privacy: { tr: "https://tzgah.com/teznot/gizlilik/", en: "https://tzgah.com/teznot/gizlilik/" },
  support: { tr: "mailto:destek@tzgah.com", en: "mailto:destek@tzgah.com" },
  theme: {
    bg: "#f4f8f7",
    ink: "#0f2523",
    muted: "#53696a",
    card: "#ffffff",
    accent: "#0b7a70",
    accentInk: "#ffffff",
    link: "#0a6b62",
    tint: "#d9f3ee",
    tint2: "#fdeadd",
    deep: "#0c2f2b",
    deepInk: "#effaf7",
    deepMuted: "#a3cbc4",
    heroBg: "#d9f3ee",
    heroInk: "#0f2523",
    heroMuted: "#3f5e5b",
  },
  content: {
    tr: {
      metaTitle: "Veresiye Defteri ve İş Takip Uygulaması: TezNot",
      metaDescription:
        "TezNot, usta ve küçük esnaf için veresiye defteri, iş ajandası ve cari takip uygulaması. Borcu WhatsApp’tan hatırlat, imzalı iş fişi ver. Ücretsiz, hesap gerekmez.",
      h1: "İşin de alacağın da aynı defterde.",
      lead:
        "TezNot, kendi işini yapan esnaf için iş ajandası ve veresiye defteridir. İşi yaz, yap, tahsil et; kim ne kadar borçlu, telefonunda dursun.",
      notes: ["Ücretsiz", "Hesap gerekmez", "Kayıtların telefonunda"],
      hero: [
        { src: img("tr", "jobs"), alt: "TezNot ana ekranı: sıradaki iş, tahsil edilecek ve veresiye tutarları" },
        { src: img("tr", "customers"), alt: "TezNot müşteri listesi: borçlular ve geciken ödemeler" },
      ],
      what: {
        title: "TezNot nedir?",
        body: [
          "TezNot; tesisatçı, elektrikçi, boyacı, tamirci, teknik servis, temizlikçi ve kuaför gibi kendi hesabına çalışanlar için bir Android uygulamasıdır. İş planını, müşteri carisini, geliri, gideri ve veresiyeyi tek yerde tutar.",
          "Kâğıt defterin, WhatsApp’ın ve takvimin arasında dağılan bilgiyi toplar: iş bitince parayı al ya da veresiyeye yaz, ödemesi bekleyen iş unutulmasın.",
        ],
      },
      facts: [
        ["Platform", "Android (Google Play)"],
        ["Fiyat", "Ücretsiz; isteğe bağlı Plus ve Pro abonelik"],
        ["Hesap", "Gerekmez"],
        ["Kayıtlar", "Telefonunda durur, sunucumuza gitmez"],
        ["Diller", "Türkçe, İngilizce, İspanyolca, Portekizce, Almanca, Fransızca"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Sabah işten akşam tahsilata",
      stories: [
        {
          shot: { src: img("tr", "jobs"), alt: "Sıradaki iş kartı: ara, yol tarifi ve İş bitti düğmesi" },
          title: "Sıradaki iş hep karşında",
          body: "Saat, adres, arama ve yol tarifi ana ekranda. “İş bitti” dediğinde parayı al ya da veresiyeye yaz; ikisi de tek dokunuş.",
        },
        {
          shot: { src: img("tr", "remind"), alt: "Müşteriye borç hatırlatma mesajı ve ekstre görseli" },
          title: "Borcu kırmadan hatırlat",
          body: "Kibar, kısa ya da resmi: mesaj hazır gelir. Ekstreyi ve istersen IBAN’ını ekleyip WhatsApp’tan gönder.",
        },
        {
          shot: { src: img("tr", "slip"), alt: "Müşteri imzalı iş fişi" },
          title: "İmzalı iş fişi, PDF olarak",
          body: "A4 ya da dar fiş. Öncesi ve sonrası fotoğrafını ekle, müşteriye ekranda imzalat, oracıkta paylaş.",
        },
      ],
      more: [
        ["Gelir gider defteri", "Kasa, banka ve kart hesapları; tekrarlayan giderler, bütçe ve aylık hedef."],
        ["Cari ve eski borç", "Müşterileri rehberden al, eski borcu açılış bakiyesi olarak gir."],
        ["Taksitli satış", "Taksitleri böl, günü gelince hatırlat."],
        ["Teklif", "Teklifi hazırla; müşteri onaylayınca işe dönüşsün."],
        ["Bakım ve garanti", "“Yağ değişiminin 6 ayı doldu” hatırlatması ve hazır mesajı."],
        ["İşine göre alanlar", "Araçta plaka, cihazda seri no, kuaförde hizmet: tipini seç, alanlar gelsin."],
      ],
      tool: {
        title: "Borç hatırlatma mesajı hazırla",
        intro: "Adı ve tutarı yaz, tonunu seç. Mesajı kopyala ya da WhatsApp’ta aç; yazdıkların bu sayfadan çıkmaz.",
      },
      steps: {
        title: "Veresiye defteri telefonda nasıl tutulur?",
        items: [
          ["Müşteriyi ekle", "Rehberden seç ya da adını yaz. Eski borcu varsa açılışta gir."],
          ["Veresiyeyi yaz", "+ düğmesine bas, Veresiye’yi seç, tutarı ve vadeyi yaz."],
          ["Hatırlat ve kapat", "Vade gelince mesajı gönder. Ödeme gelince “Para aldım” de, bakiye kendiliğinden düşer."],
        ],
      },
      plans: {
        title: "Günlük işin tamamı ücretsiz",
        free: {
          name: "Ücretsiz",
          items: ["İşler, takvim ve hatırlatmalar", "Defter, cari ve veresiye", "İş fişi, imza ve teklif", "Dosyaya yedek alma", "Uygulama kilidi ve widget"],
        },
        paid: {
          name: "Plus ve Pro",
          note: "Aylık ya da yıllık abonelik",
          items: ["Kendi Google Drive alanına otomatik yedek", "Markasız fiş ve raporlar", "Toplu borç hatırlatma, reklamsız", "Pro: ekip, iş atama ve gün sonu kasa"],
        },
      },
      faq: [
        [
          "Ücretsiz veresiye defteri uygulaması var mı?",
          "TezNot’ta veresiye, cari hesap, gelir gider ve iş takibi ücretsizdir; müşteri ya da kayıt sayısı için ücret istenmez. Otomatik bulut yedeği, raporlar ve ekip özellikleri isteğe bağlı aboneliktedir.",
        ],
        [
          "Müşteriye borcunu WhatsApp’tan nasıl hatırlatırım?",
          "Müşterinin sayfasında Hatırlat’a dokun, kibar, kısa ya da resmi tonu seç, istersen ekstreyi ve IBAN’ı ekle, paylaş menüsünden WhatsApp’ı seç. Mesaj kendiliğinden gönderilmez; son dokunuş sende.",
        ],
        [
          "Telefonum kaybolursa defterim gider mi?",
          "Yedek aldıysan gitmez. Dosyaya yedek almak ücretsizdir. Plus’ta yedek her gün kendi Google Drive alanına, fotoğraflarla birlikte alınır.",
        ],
        [
          "İnternet olmadan çalışır mı?",
          "Evet. Kayıtlar telefonda tutulduğu için iş yazmak, tahsilat girmek ve defteri görmek internet istemez. Paylaşma, bulut yedeği ve ekip eşitlemesi için internet gerekir.",
        ],
        ["Kimler için uygun?", "Tesisat, elektrik, boya, tamir, teknik servis, temizlik ve kuaförlük gibi tek başına ya da küçük ekiple çalışanlar için. Stoklu mağaza ya da resmi muhasebe programı değildir."],
        ["iPhone’da var mı?", "TezNot şu an Google Play’de, Android telefonlar için yayında."],
      ],
      closing: "Defteri kapat, telefonu aç.",
    },
    en: {
      metaTitle: "Job Planner & Customer Ledger App for Tradespeople: TezNot",
      metaDescription:
        "TezNot keeps jobs, payments and who owes you in one Android app. Send friendly payment reminders and signed job slips. Free, no account, data stays on your phone.",
      h1: "Your jobs and your money, one notebook.",
      lead:
        "TezNot is a job diary and customer ledger for people who work for themselves. Write the job down, do it, get paid, and always know who still owes you.",
      notes: ["Free", "No account", "Records stay on your phone"],
      hero: [
        { src: img("en", "jobs"), alt: "TezNot home screen with the next job and amounts to collect" },
        { src: img("en", "customers"), alt: "TezNot customer list with open balances and overdue payments" },
      ],
      what: {
        title: "What is TezNot?",
        body: [
          "TezNot is an Android app for plumbers, electricians, painters, repair shops, cleaners, hairdressers and anyone else who works for themselves. It keeps the job schedule, customer balances, income and expenses in one place.",
          "When a job is done you either take the payment or put it on the customer’s tab, so unpaid work doesn’t get lost between paper, chats and your calendar.",
        ],
      },
      facts: [
        ["Platform", "Android (Google Play)"],
        ["Price", "Free; optional Plus and Pro subscriptions"],
        ["Account", "Not needed"],
        ["Records", "Kept on your phone, not on our servers"],
        ["Languages", "English, Turkish, Spanish, Portuguese, German, French"],
        ["Developer", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "From the morning job to the evening payment",
      stories: [
        {
          shot: { src: img("en", "jobs"), alt: "Next job card with call, directions and Done buttons" },
          title: "The next job is always in front of you",
          body: "Time, address, call and directions sit on the home screen. Mark it done, then take the payment or add it to the customer’s tab.",
        },
        {
          shot: { src: img("en", "remind"), alt: "Payment reminder message with a statement image" },
          title: "Reminders that don’t sour the relationship",
          body: "Friendly, short or formal: the message is ready. Attach a statement and send it with WhatsApp or any other app.",
        },
        {
          shot: { src: img("en", "slip"), alt: "Job slip signed by the customer" },
          title: "A signed job slip as PDF",
          body: "A4 or narrow receipt format. Add before and after photos, have the customer sign on screen and share it on the spot.",
        },
      ],
      more: [
        ["Income and expenses", "Cash, bank and card accounts, recurring costs, budget and a monthly goal."],
        ["Old balances", "Import customers from your contacts and enter what they already owe."],
        ["Installments", "Split a sale into payments and get reminded when one is due."],
        ["Quotes", "Prepare a quote and turn it into a job when the customer says yes."],
        ["Service reminders", "“Your oil change is six months old”, with the message ready to send."],
        ["Fields for your trade", "Plate number, serial number or service: pick your trade and they appear."],
      ],
      tool: {
        title: "Write a payment reminder",
        intro: "Enter a name and an amount, pick a tone, then copy the message or open it in WhatsApp. What you type stays on this page.",
      },
      steps: {
        title: "How to keep a customer ledger on your phone",
        items: [
          ["Add the customer", "Pick them from your contacts or type a name. Enter any old balance at the start."],
          ["Record what they owe", "Tap +, choose Owed, then set the amount and due date."],
          ["Remind and settle", "Send the message when it’s due. Record the payment and the balance updates itself."],
        ],
      },
      plans: {
        title: "Everything for the daily work is free",
        free: {
          name: "Free",
          items: ["Jobs, calendar and reminders", "Ledger and customer balances", "Job slips, signatures and quotes", "Backup to a file", "App lock and widget"],
        },
        paid: {
          name: "Plus and Pro",
          note: "Monthly or yearly subscription",
          items: ["Automatic backup to your own Google Drive", "Unbranded slips and reports", "Bulk reminders, no ads", "Pro: team, job assignment and daily cash-up"],
        },
      },
      faq: [
        [
          "Is there a free app to track who owes me money?",
          "TezNot tracks customer balances, income, expenses and jobs for free, with no charge per customer or record. Automatic cloud backup, reports and team features are in optional subscriptions.",
        ],
        [
          "How do I send a payment reminder?",
          "Open the customer, tap Remind, choose friendly, short or formal, add a statement if you like and pick an app from the share menu. Nothing is sent automatically; you always press send.",
        ],
        [
          "What happens if I lose my phone?",
          "If you have a backup, nothing is lost. Backing up to a file is free. With Plus, a backup including photos goes to your own Google Drive every day.",
        ],
        [
          "Does it work offline?",
          "Yes. Records live on the phone, so adding jobs, payments and debts needs no internet. Sharing, cloud backup and team sync do.",
        ],
        ["Who is it for?", "People working alone or in a small team in trades, repair, cleaning or personal services. It isn’t a stock system for shops or official accounting software."],
        ["Is there an iPhone version?", "TezNot is currently available on Google Play for Android phones."],
      ],
      closing: "Close the notebook, open the app.",
    },
  },
};
