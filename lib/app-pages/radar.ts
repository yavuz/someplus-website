import type { AppPage } from "./types";

const img = (locale: string, name: string) => `/images/app-pages/radar/${locale}/${name}.webp`;

export const radar: AppPage = {
  slug: "radar",
  name: "Radar WiFi",
  category: "UtilitiesApplication",
  icon: "/images/app-pages/icons/radar.png",
  art: "radar",
  tool: "stranger-guide",
  appStoreId: "1312632062",
  playId: "com.yapps.radar",
  os: "iOS 18.6+, Android",
  languages: ["ar", "nl", "en", "fr", "de", "id", "it", "ja", "ko", "pl", "pt", "ru", "zh", "es", "tr", "vi"],
  updated: "2026-12-28",
  paths: { tr: "/radar", en: "/en/radar" },
  privacy: { tr: "/privacy/radar/", en: "/privacy/radar/" },
  theme: {
    bg: "#fcf8fa",
    ink: "#26161e",
    muted: "#6f5b65",
    card: "#ffffff",
    accent: "#c03a65",
    accentInk: "#ffffff",
    link: "#a82c55",
    tint: "#fbe4ec",
    tint2: "#fdf1e3",
    deep: "#2c1420",
    deepInk: "#fff3f7",
    deepMuted: "#d9b4c3",
    heroBg: "#fbe9ef",
    heroInk: "#26161e",
    heroMuted: "#6d5160",
  },
  content: {
    tr: {
      metaTitle: "Wi-Fi’ıma Kim Bağlı? Radar WiFi Ağ Tarayıcı (iPhone, Android)",
      metaDescription:
        "Wi-Fi’ınıza bağlı cihazları saniyeler içinde görün. Radar WiFi cihazların adını ve türünü gösterir, yeni katılanları ve olası kameraları işaretler. Ücretsiz.",
      h1: "Wi-Fi’ınıza kim bağlı?",
      lead:
        "Radar WiFi ağınızdaki cihazları saniyeler içinde bulur, ne olduklarını söyler ve dün orada olmayanları işaretler.",
      notes: ["Ücretsiz", "Hesap gerekmez", "16 dil"],
      hero: [
        { src: img("tr", "devices"), alt: "Radar WiFi: ev ağındaki cihaz listesi, yeni cihaz ve olası kamera etiketleri" },
        { src: img("tr", "scan"), alt: "Radar WiFi: tarama ayrıntısında türlerine göre gruplanmış cihazlar" },
      ],
      what: {
        title: "Radar WiFi nedir?",
        body: [
          "Radar WiFi, telefonunuzun bağlı olduğu Wi-Fi ağını tarayan ücretsiz bir iPhone ve Android uygulamasıdır. Ağdaki telefon, bilgisayar, televizyon, yazıcı, akıllı ev ürünü ve kameraları adları, modelleri ve IP adresleriyle listeler.",
          "Her tarama telefonunuzda saklanır. Bir sonraki taramada daha önce görülmeyen cihazlar “Yeni” etiketi alır; ağınıza yabancı biri katıldığında bunu buradan anlarsınız.",
        ],
      },
      facts: [
        ["Platform", "iPhone (iOS 18.6 ve üzeri), Android"],
        ["Fiyat", "Ücretsiz; Radar Pro tek seferlik satın alma"],
        ["Hesap", "Gerekmez"],
        ["Tarama sonuçları", "Yalnızca telefonunuzda saklanır"],
        ["Diller", "Türkçe dahil 16 dil"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Bir taramada görecekleriniz",
      stories: [
        {
          shot: { src: img("tr", "devices"), alt: "Cihaz listesinde “Yeni” ve “Kamera?” etiketleri" },
          title: "Yeni katılan hemen belli olur",
          body: "Radar bu taramayı öncekilerle karşılaştırır. İlk kez görülen cihaz “Yeni” etiketiyle ayrılır; kamera olabilecek cihazlar da ayrıca işaretlenir.",
        },
        {
          shot: { src: img("tr", "history"), alt: "Ağ geçmişi: tarama başına cihaz sayısı grafiği" },
          title: "Ağın geçmişi elinizin altında",
          body: "Taradığınız her ağın geçmişi güne göre gruplanır. Hangi gün kaç cihaz vardı, kim ne zaman katıldı, tek ekranda.",
        },
        {
          shot: { src: img("tr", "ports"), alt: "Modemin açık portları ve riskli Telnet uyarısı" },
          title: "Riskli açık kapılar işaretlenir",
          body: "Radar Pro ile bir cihazın açık portlarını görün. Telnet gibi riskli servisler uyarı alır ve ne yapmanız gerektiği yazılıdır.",
        },
      ],
      more: [
        ["Cihaza ad verin", "“Salon TV” ya da “Annemin telefonu”: verdiğiniz ad ve ikon sonraki taramalarda da görünür."],
        ["Otelde ve kiralık evde", "Aynı Wi-Fi ağındaki olası kameraları kontrol edin."],
        ["Güvenlik Kontrolü", "Cihazlarınızı yaygın riskli servisler için denetler; parola denemesi yapmaz. Radar Pro’da."],
        ["Gizlilik", "Ağ adları, adresler ve cihaz bilgileri telefonunuzdan çıkmaz."],
      ],
      tool: {
        title: "Listede tanımadığınız bir cihaz mı var?",
        intro: "Çoğu zaman unutulmuş bir priz, eski bir tablet ya da yazıcıdır. Emin olmak için bu sırayla ilerleyin.",
      },
      steps: {
        title: "Wi-Fi’a bağlı cihazlar nasıl görülür?",
        items: [
          ["Ağınıza bağlanın", "Telefonunuzu taramak istediğiniz Wi-Fi’a bağlayın. Mobil veriyle tarama yapılamaz."],
          ["Tara düğmesine dokunun", "iPhone’da “Yerel Ağ” iznini verin. Radar cihazları saniyeler içinde listeler."],
          ["Listeyi inceleyin", "Tanıdıklarınıza ad verin. Kalan ve “Yeni” yazan cihazlar bakmanız gerekenlerdir."],
        ],
      },
      plans: {
        title: "Tarama ücretsiz, Pro bir kez alınır",
        free: {
          name: "Ücretsiz",
          items: ["Ağ taraması", "Yeni cihaz ve olası kamera etiketleri", "Tarama geçmişi", "Cihazlara ad ve ikon verme"],
        },
        paid: {
          name: "Radar Pro",
          note: "Tek seferlik satın alma, abonelik yok",
          items: ["Güvenlik Kontrolü", "Port Tarama", "Reklamsız kullanım"],
        },
      },
      faq: [
        [
          "Wi-Fi’ıma kimin bağlandığını nasıl görebilirim?",
          "Telefonunuzu kendi Wi-Fi ağınıza bağlayın, Radar WiFi’ı açıp Tara’ya dokunun. Uygulama ağdaki cihazları adları, türleri ve IP adresleriyle listeler. Daha önce görülmeyen cihazlar “Yeni” etiketi alır.",
        ],
        [
          "Radar WiFi gizli kamera bulur mu?",
          "Aynı Wi-Fi ağına bağlı olan ve ağ kamerasına benzeyen cihazları işaretler. Wi-Fi’a bağlı olmayan, başka bir ağda duran ya da karta kayıt yapan kameraları göremez; kızılötesi veya manyetik algılama yapmaz.",
        ],
        [
          "Yabancı bir cihazı ağımdan atabilir mi?",
          "Hayır. Radar cihazları gösterir ama bağlantılarını kesmez. Yabancı bir cihazı çıkarmanın kesin yolu modemin Wi-Fi şifresini değiştirmektir; tüm cihazlar yeni şifreyle yeniden bağlanır.",
        ],
        [
          "Neden konum izni istiyor?",
          "iOS ve Android, bağlı olduğunuz Wi-Fi’ın adını okumak için konum iznini şart koşar. Radar bu izni yalnızca ağ adını göstermek için kullanır; konumunuz toplanmaz. İzin vermezseniz tarama yine çalışır, ağ adı görünmez.",
        ],
        [
          "Tarama sonuçları bir yere gönderiliyor mu?",
          "Hayır. Ağ adları, IP ve MAC adresleri, cihaz adları ve port sonuçları telefonunuzda kalır. Uygulamadaki kullanım ölçümü (Firebase) ve reklamlar (AdMob) bu bilgileri almaz; ölçümü Ayarlar’dan kapatabilirsiniz. Ayrıntılar [gizlilik politikasında](/privacy/radar/).",
        ],
        [
          "Radar WiFi ücretsiz mi?",
          "Evet. Tarama, geçmiş ve cihaz etiketleri ücretsizdir; ücretsiz sürümde reklam vardır. Radar Pro tek seferlik bir satın almadır ve Güvenlik Kontrolü ile Port Tarama’yı açar, reklamları kaldırır.",
        ],
      ],
      closing: "Ağınızda kim var, şimdi bakın.",
      disclaimer: "Radar, telefonunuzun bağlı olduğu Wi-Fi ağındaki cihazları görür. Tam bir güvenlik denetimi değildir.",
    },
    en: {
      metaTitle: "Who’s on My Wi-Fi? Radar WiFi Scanner for iPhone & Android",
      metaDescription:
        "See every device on your Wi-Fi in seconds. Radar WiFi names each device, flags new ones and marks possible cameras on the same network. Free, no account.",
      h1: "Who’s on your Wi-Fi?",
      lead:
        "Radar WiFi finds the devices on your network in seconds, tells you what they are, and marks the ones that weren’t there yesterday.",
      notes: ["Free", "No account", "16 languages"],
      hero: [
        { src: img("en", "devices"), alt: "Radar WiFi listing devices on a home network with new and possible camera labels" },
        { src: img("en", "scan"), alt: "Radar WiFi scan details with devices grouped by type" },
      ],
      what: {
        title: "What is Radar WiFi?",
        body: [
          "Radar WiFi is a free iPhone and Android app that scans the Wi-Fi network your phone is connected to. It lists the phones, computers, TVs, printers, smart home gear and cameras on it, with their names, models and IP addresses.",
          "Every scan is saved on your phone. Devices that weren’t there before get a “New” label on the next scan, so an unknown guest stands out.",
        ],
      },
      facts: [
        ["Platforms", "iPhone (iOS 18.6 or later), Android"],
        ["Price", "Free; Radar Pro is a one-time purchase"],
        ["Account", "Not needed"],
        ["Scan results", "Stored only on your phone"],
        ["Languages", "16, including English"],
        ["Developer", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "What one scan shows you",
      stories: [
        {
          shot: { src: img("en", "devices"), alt: "Device list with New and Camera? labels" },
          title: "Newcomers stand out",
          body: "Radar compares this scan with earlier ones. A device seen for the first time is labelled “New”, and devices that may be cameras are marked separately.",
        },
        {
          shot: { src: img("en", "security"), alt: "Security Check warning about open Telnet on the router" },
          title: "Risky services, explained",
          body: "With Radar Pro, Security Check looks for common risky services such as open Telnet and tells you in plain words what to do about each one.",
        },
        {
          shot: { src: img("en", "history"), alt: "Network history with a chart of devices per scan" },
          title: "Every network has a history",
          body: "Scans are grouped by day for each network: how many devices there were, and who joined when.",
        },
      ],
      more: [
        ["Name your devices", "“Living room TV” or “Mum’s phone”: your names and icons stay for later scans."],
        ["Hotels and rentals", "Check for possible cameras on the same Wi-Fi network."],
        ["Port scan", "See the open ports of any device, with risky ones marked. In Radar Pro."],
        ["Privacy", "Network names, addresses and device details never leave your phone."],
      ],
      tool: {
        title: "Don’t recognise a device on the list?",
        intro: "Most of the time it’s a forgotten smart plug, an old tablet or a printer. Work through this order to be sure.",
      },
      steps: {
        title: "How to see who is connected to your Wi-Fi",
        items: [
          ["Join the network", "Connect your phone to the Wi-Fi you want to scan. Scanning doesn’t work over mobile data."],
          ["Tap Scan", "On iPhone, allow Local Network access. Radar lists the devices in seconds."],
          ["Go through the list", "Name the ones you know. What’s left, and anything marked “New”, is worth a look."],
        ],
      },
      plans: {
        title: "Scanning is free, Pro is bought once",
        free: {
          name: "Free",
          items: ["Network scans", "New device and possible camera labels", "Scan history", "Custom names and icons"],
        },
        paid: {
          name: "Radar Pro",
          note: "One-time purchase, no subscription",
          items: ["Security Check", "Port scan", "No ads"],
        },
      },
      faq: [
        [
          "How can I see who is using my Wi-Fi?",
          "Connect your phone to your own Wi-Fi, open Radar WiFi and tap Scan. It lists the devices on the network with their names, types and IP addresses. Devices it hasn’t seen before get a “New” label.",
        ],
        [
          "Can Radar WiFi find hidden cameras?",
          "It marks devices on the same Wi-Fi network that look like network cameras. It can’t see cameras that aren’t on Wi-Fi, sit on another network or record to a card, and it doesn’t use infrared or magnetic detection.",
        ],
        [
          "Can it kick a device off my network?",
          "No. Radar shows devices but doesn’t disconnect them. The reliable way to remove a stranger is to change your router’s Wi-Fi password, so every device has to join again with the new one.",
        ],
        [
          "Why does it ask for location access?",
          "iOS and Android require location permission to read the name of the Wi-Fi network you’re on. Radar uses it only to show that name; your location isn’t collected. Without it, scanning still works but the network name is hidden.",
        ],
        [
          "Are my scan results sent anywhere?",
          "No. Network names, IP and MAC addresses, device names and port results stay on your phone. The app’s usage statistics (Firebase) and ads (AdMob) never receive them, and you can turn statistics off in Settings. Details are in the [privacy policy](/privacy/radar/).",
        ],
        [
          "Is Radar WiFi free?",
          "Yes. Scanning, history and device labels are free, with ads. Radar Pro is a one-time purchase that adds Security Check and port scan and removes the ads.",
        ],
      ],
      closing: "See who’s on your network right now.",
      disclaimer: "Radar sees devices on the Wi-Fi network your phone is connected to. It isn’t a full security audit.",
    },
  },
};
