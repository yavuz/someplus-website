import type { AppPage } from "./types";

const img = (locale: string, name: string) => `/images/app-pages/okshot/${locale}/${name}.webp`;

export const okshot: AppPage = {
  slug: "okshot",
  name: "Okshot",
  category: "PhotographyApplication",
  icon: "/images/app-pages/icons/okshot.png",
  art: "measure",
  tool: "photo-sizes",
  appStoreId: "6839543786",
  playId: "work.someplus.okshot",
  os: "iOS 17.0+, Android",
  languages: ["en", "tr"],
  updated: "2026-12-28",
  paths: { tr: "/okshot", en: "/en/okshot" },
  privacy: { tr: "/privacy/okshot/", en: "/privacy/okshot/" },
  theme: {
    bg: "#f3f4f8",
    ink: "#0b1633",
    muted: "#566079",
    card: "#ffffff",
    accent: "#ffc857",
    accentInk: "#0b1633",
    link: "#2b4fd8",
    tint: "#e4eaff",
    tint2: "#fff3d8",
    deep: "#0b1633",
    deepInk: "#ffffff",
    deepMuted: "#b6c1de",
    heroBg: "#0b1633",
    heroInk: "#ffffff",
    heroMuted: "#bcc7e4",
  },
  content: {
    tr: {
      metaTitle: "Evde Vesikalık ve Biyometrik Fotoğraf Çekme Uygulaması: Okshot",
      metaDescription:
        "Pasaport ve vize fotoğrafını evde çek. Okshot baş ölçüsünü, göz hizasını ve arka planı resmi kurallara göre ödeme yapmadan önce kontrol eder. Fotoğrafın telefonunda kalır.",
      h1: "Biyometrik fotoğraf, ilk seferde doğru.",
      lead:
        "Pasaport ya da vize fotoğrafınızı evde çekin. Okshot, belgeyi veren kurumun yayımladığı ölçülere göre kontrol eder; neyin geçtiğini ödeme yapmadan önce görürsünüz.",
      notes: ["Kontrol ücretsiz", "Abonelik yok", "Fotoğraf telefonda kalır"],
      hero: [
        { src: img("tr", "report"), alt: "Okshot raporu: baş yüksekliği 30 mm, göz hizası 31 mm, 9 kontrolün 9’u geçti" },
        { src: img("tr", "home"), alt: "Okshot belge listesi: ABD, Birleşik Krallık, Schengen ve Türkiye" },
      ],
      what: {
        title: "Okshot nedir?",
        body: [
          "Okshot, vesikalık ve biyometrik fotoğrafı evde çekmenizi sağlayan bir iPhone ve Android uygulamasıdır. Baş ölçüsü, göz hizası, eğim, açık gözler, kapalı ağız, netlik, ışık ve arka planı belgenin resmi kurallarına göre ölçer.",
          "Fotoğraf geçerse iki dosya alırsınız: online başvuru için yüklemeye hazır görsel ve herhangi bir baskı noktasında bastırabileceğiniz 10×15 cm sayfa.",
        ],
      },
      facts: [
        ["Platform", "iPhone (iOS 17 ve üzeri), Android"],
        ["Fiyat", "Kontrol ücretsiz; dosyalar kişi başı tek seferlik ücretle"],
        ["Belgeler", "13 pasaport, vize ve kimlik fotoğrafı"],
        ["Fotoğraflar", "Telefonunuzda incelenir, hiçbir yere yüklenmez"],
        ["Diller", "Türkçe, İngilizce"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Çekimden baskıya üç ekran",
      stories: [
        {
          shot: { src: img("tr", "mode"), alt: "Fotoğrafı kim çekecek ekranı: biri yardım ediyor, tek başımayım" },
          title: "Tek başınıza da çekebilirsiniz",
          body: "Biri arka kamerayla çeksin ya da telefonu bir yere dayayın; her şey uygun olunca Okshot kendisi çeker. Elinizdeki bir fotoğraf da olur.",
        },
        {
          shot: { src: img("tr", "report"), alt: "Dokuz maddelik fotoğraf kontrol raporu" },
          title: "Neyin geçtiğini milimetreyle görün",
          body: "Baş yüksekliği ve göz hizası, izin verilen aralıkla birlikte yazılır. Geçmeyen madde varsa nasıl düzelteceğiniz de yazar.",
        },
        {
          shot: { src: img("tr", "export"), alt: "Hazır dosyalar: fotoğraf dosyası ve 10×15 cm baskı sayfası" },
          title: "Yükleyin ya da bastırın",
          body: "Dosyalar fotoğraflarınıza kaydedilir. Aynı kişi için diğer belgelerin fotoğrafını ek ücret ödemeden hazırlarsınız.",
        },
      ],
      more: [
        ["Bebek ve çocuk", "Yaşı seçin; kuralların küçük çocuklar için gevşettiği maddeler hata değil ipucu olur."],
        ["Kaynağı gösterir", "Her belgenin hangi resmi sayfaya göre, ne zaman kontrol edildiği yazılıdır."],
        ["Arka planı değiştirmez", "Resmi kurallar düzenlenmiş fotoğrafa izin vermediği için dijital oynama yapılmaz."],
        ["Hesap yok, reklam yok", "Üyelik gerekmez; fotoğrafınız telefonunuzdan çıkmaz."],
      ],
      tool: {
        title: "Pasaport ve vize fotoğrafı ölçüleri",
        intro: "Okshot’ın kullandığı ölçüler ve kaynakları. 26 Kasım 2026’da resmi sayfalardan kontrol edildi; başvurudan önce kaynağa bir kez daha bakın.",
      },
      steps: {
        title: "Evde vesikalık fotoğraf nasıl çekilir?",
        items: [
          ["Yeri hazırlayın", "Düz, açık renk bir duvarın yaklaşık 1 metre önünde, yüzünüz pencereye dönük durun. Gözlük ve şapkayı çıkarın."],
          ["Belgeyi seçip çekin", "Ülkeyi ve belgeyi seçin. Telefonu göz hizasında tutturun ya da bir yere dayayın."],
          ["Raporu kontrol edin", "Tüm maddeler geçince dosyayı alın; geçmeyen varsa ipucuna göre yeniden çekin."],
        ],
      },
      plans: {
        title: "Önce kontrol, sonra ödeme",
        free: {
          name: "Ücretsiz",
          items: ["Çekim ve kontrol", "Maddeli rapor ve düzeltme ipuçları", "Tüm belge kuralları"],
        },
        paid: {
          name: "Kişi başı bir kredi",
          note: "Tek seferlik satın alma, abonelik yok",
          items: ["Yüklemeye hazır fotoğraf dosyası", "10×15 cm baskı sayfası", "O kişi için tüm belgeler ek ücretsiz"],
        },
      },
      faq: [
        [
          "Vesikalık fotoğrafı telefonla çekebilir miyim?",
          "Evet, belgenin ölçü ve kalite kurallarını karşılıyorsa. Arka kamera, düz açık renk duvar ve önden gelen gün ışığı en iyi sonucu verir. Bazı kurumlar fotoğrafı başvuru sırasında kendisi çeker; başvuru sayfasına bakın.",
        ],
        [
          "Türkiye pasaportu için fotoğraf ölçüsü nedir?",
          "Nüfus ve Vatandaşlık İşleri 50×60 mm biyometrik fotoğraf ister: beyaz ve düz arka plan, son 6 ayda çekilmiş, yüz ortada ve tamamen görünür. 35×45 mm’ye kesilmemelidir.",
        ],
        [
          "Fotoğrafım kesin kabul edilir mi?",
          "Okshot fotoğrafınızı belgeyi veren kurumun yayımladığı kurallara göre ölçer ve hangi resmi sayfaya baktığını gösterir. Son kararı her zaman kurum verir; bu yüzden kabulü garanti edemeyiz.",
        ],
        [
          "Fotoğrafı basıp gönderiyor musunuz?",
          "Hayır. Yüklemeye hazır dosyayı ve basılı belgeler için 10×15 cm baskı sayfasını alırsınız. Sayfayı bir fotoğraf kiosku ya da baskı dükkânında bastırıp fotoğrafları kesersiniz.",
        ],
        [
          "Arka plan kontrolü sürekli geçmiyor. Ne yapabilirim?",
          "Düz, beyaz ya da açık gri bir duvarın yaklaşık 1 m önünde, arkanızda hiçbir şey olmadan durun. Düz duvar yoksa arkanıza büyük beyaz bir çarşaf ya da karton yapıştırın ve gölge düşmemesi için yüzünüzü pencereye dönün.",
        ],
        [
          "Bir kredi neyi kapsar?",
          "Bir kredi bir kişinin kilidini açar. Sonra o kişinin fotoğrafını desteklenen tüm belgeler için “Fotoğraflarınız” bölümünden ek ücret ödemeden hazırlayabilirsiniz.",
        ],
        [
          "Uygulamayı silip yeniden yükledim. Kredilerim nerede?",
          "Krediler cihazınızda saklanır. iPhone’da genellikle yeniden yüklemeden sonra da durur. Android’de Google yedeklemesi açıksa geri gelir. Kayıpsa sipariş numaranızla [info@someplus.work](mailto:info@someplus.work) adresine yazın.",
        ],
        [
          "Nasıl iade alırım?",
          "Satın almalar Apple veya Google tarafından yönetilir. iPhone’da [reportaproblem.apple.com](https://reportaproblem.apple.com) adresinden isteyebilirsiniz. Android’de Google Play sipariş geçmişinizi açın ya da [Google Play iade rehberini](https://support.google.com/googleplay/answer/2479637?hl=tr) izleyin.",
        ],
        [
          "Fotoğraflarım bir yere yükleniyor mu?",
          "Hayır. Fotoğraflar yalnızca cihazınızda işlenir ve saklanır. Ayrıntılar [gizlilik politikasında](/privacy/okshot/).",
        ],
      ],
      closing: "Fotoğrafçıya gitmeden hazır olsun.",
      disclaimer: "Kabul kararını her zaman belgeyi veren kurum verir.",
    },
    en: {
      metaTitle: "Passport & Visa Photo App, Checked at Home: Okshot",
      metaDescription:
        "Take a passport or visa photo at home. Okshot checks head size, eye line and background against official rules before you pay. Your photo never leaves your phone.",
      h1: "Passport photos, right the first time.",
      lead:
        "Take your passport or visa photo at home. Okshot measures it against the issuing office’s published rules, and you see what passed before you pay.",
      notes: ["Free to check", "No subscription", "Photo stays on your phone"],
      hero: [
        { src: img("en", "report"), alt: "Okshot report: head height 30 mm, eye line 31 mm, 9 of 9 checks passed" },
        { src: img("en", "home"), alt: "Okshot document list: US, UK, Schengen and Türkiye" },
      ],
      what: {
        title: "What is Okshot?",
        body: [
          "Okshot is an iPhone and Android app for taking passport, visa and ID photos at home. It measures head size, eye position, tilt, open eyes, closed mouth, sharpness, lighting and background against the document’s official rules.",
          "When the photo passes you get two files: an upload-ready image for online applications and a 4×6 in (10×15 cm) sheet you can print at any kiosk or print shop.",
        ],
      },
      facts: [
        ["Platforms", "iPhone (iOS 17 or later), Android"],
        ["Price", "Checking is free; files are a one-time price per person"],
        ["Documents", "13 passport, visa and ID photos"],
        ["Photos", "Analysed on your phone, never uploaded"],
        ["Languages", "English, Turkish"],
        ["Developer", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Three screens from camera to print",
      stories: [
        {
          shot: { src: img("en", "mode"), alt: "Choosing who takes the photo: someone helps, or on my own" },
          title: "You can do it on your own",
          body: "Have someone use the back camera, or prop your phone up and Okshot takes the shot when everything is right. A photo you already have works too.",
        },
        {
          shot: { src: img("en", "report"), alt: "Photo report with nine checks" },
          title: "See what passed, in millimetres",
          body: "Head height and eye line are shown with the allowed range. If something fails, the report tells you how to fix it.",
        },
        {
          shot: { src: img("en", "export"), alt: "Finished files: photo file and 4×6 in print sheet" },
          title: "Upload it or print it",
          body: "Both files are saved to your photos. The same person’s photo for any other document costs nothing extra.",
        },
      ],
      more: [
        ["Babies and children", "Pick the age; rules that are relaxed for young children become tips instead of failures."],
        ["Shows its source", "Every document lists the official page it was checked against, and when."],
        ["No background swaps", "Official rules don’t allow edited photos, so Okshot doesn’t retouch yours."],
        ["No account, no ads", "No sign-up, and your photo never leaves your phone."],
      ],
      tool: {
        title: "Passport and visa photo sizes",
        intro: "The measurements Okshot uses, with sources. Checked against official pages on 26 November 2026; look at the source once more before you apply.",
      },
      steps: {
        title: "How to take a passport photo at home",
        items: [
          ["Set up the spot", "Stand about 1 m in front of a plain light wall, facing a window. Take off glasses and hats."],
          ["Pick the document and shoot", "Choose the country and document. Hold the phone at eye level or prop it up."],
          ["Read the report", "When everything passes, get the files. If not, follow the tip and take another."],
        ],
      },
      plans: {
        title: "Check first, pay after",
        free: {
          name: "Free",
          items: ["Taking and checking photos", "Itemised report with tips", "Rules for every document"],
        },
        paid: {
          name: "One credit per person",
          note: "One-time purchase, no subscription",
          items: ["Upload-ready photo file", "4×6 in (10×15 cm) print sheet", "Every other document for that person"],
        },
      },
      faq: [
        [
          "Can I take my own passport photo with a phone?",
          "Yes, as long as it meets the size and quality rules for the document. The back camera, a plain light wall and daylight from the front give the best result. Some offices take the photo themselves, so check the application page.",
        ],
        [
          "What size is a US passport photo?",
          "2 × 2 inches (51 × 51 mm), with the head between 1 and 1 3/8 inches (25–35 mm) from chin to top of head, a white background and no glasses.",
        ],
        [
          "Will my photo definitely be accepted?",
          "Okshot measures your photo against the issuing office’s published rules and shows which official page it used. The final decision is always made by the office, so we can’t guarantee acceptance.",
        ],
        [
          "Do you print or mail photos?",
          "No. You get an upload-ready file and, for printed documents, a 4×6 in (10×15 cm) sheet. Print it at any photo kiosk, pharmacy or print shop, then cut out the photos.",
        ],
        [
          "The background check keeps failing. What can I do?",
          "Stand about 1 m in front of a plain white or light grey wall with nothing behind you. No plain wall? Tape up a large white sheet or poster board, and face a window so no shadow falls behind you.",
        ],
        [
          "What does one credit cover?",
          "One credit unlocks one person. After that you can make that person’s photo for every supported document at no extra cost from “Your photos”.",
        ],
        [
          "I reinstalled the app. Where are my credits?",
          "Credits are stored on your device. On iPhone they usually remain after a reinstall. On Android they come back if your Google backup is on. If they are missing, email [info@someplus.work](mailto:info@someplus.work) with your order number.",
        ],
        [
          "How do I get a refund?",
          "Purchases are handled by Apple or Google. On iPhone, request one at [reportaproblem.apple.com](https://reportaproblem.apple.com). On Android, open your Google Play order history or follow [Google Play’s refund guide](https://support.google.com/googleplay/answer/2479637).",
        ],
        [
          "Are my photos uploaded anywhere?",
          "No. Photos are processed and stored only on your device. See the [privacy policy](/privacy/okshot/).",
        ],
      ],
      closing: "Skip the photo booth.",
      disclaimer: "Acceptance is always decided by the office that issues the document.",
    },
  },
};
