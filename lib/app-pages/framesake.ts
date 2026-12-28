import type { AppPage } from "./types";

const img = (name: string) => `/images/app-pages/framesake/${name}.webp`;

export const framesake: AppPage = {
  slug: "framesake",
  name: "Framesake",
  category: "HealthApplication",
  icon: "/images/app-pages/icons/framesake.png",
  art: "frames",
  tool: "same-frame",
  appStoreId: "6851408695",
  playId: "app.someplus.framesake",
  os: "iOS 15.0+, Android",
  languages: ["en", "es", "pt", "de", "fr", "tr"],
  updated: "2026-12-28",
  paths: { tr: "/framesake", en: "/en/framesake" },
  privacy: { tr: "/framesake/privacy/", en: "/framesake/privacy/" },
  theme: {
    bg: "#f5f5f0",
    ink: "#17162c",
    muted: "#5b5a70",
    card: "#ffffff",
    accent: "#4335c9",
    accentInk: "#ffffff",
    link: "#3b2fb5",
    tint: "#e6e4fb",
    tint2: "#eef8c4",
    deep: "#1b1745",
    deepInk: "#f6f5ff",
    deepMuted: "#bab5e6",
    heroBg: "#e6e4fb",
    heroInk: "#17162c",
    heroMuted: "#4d4b6b",
  },
  content: {
    tr: {
      metaTitle: "Önce Sonra Fotoğraf Uygulaması: Framesake ile Gelişim Takibi",
      metaDescription:
        "Vücut, saç, bitki ya da tadilat: gelişim fotoğraflarını hep aynı açıdan çek, önce ve sonrayı karşılaştır, videoya dönüştür. Framesake ücretsiz, hesapsız, reklamsız.",
      h1: "Aynı kare, değişen sen.",
      lead:
        "Framesake önceki fotoğrafını kamerada yarı saydam gösterir. Kendini aynı kadraja oturt, çek; haftalar sonra farkı gerçekten gör.",
      notes: ["Ücretsiz", "Hesap ve reklam yok", "Fotoğraflar telefonunda"],
      hero: [
        { src: img("compare"), alt: "Framesake karşılaştırma ekranı: önce ve sonra yan yana" },
        { src: img("timeline"), alt: "Framesake zaman çizelgesi: 12 haftalık proje" },
      ],
      what: {
        title: "Framesake nedir?",
        body: [
          "Framesake, gelişim fotoğraflarını hep aynı açıdan ve mesafeden çekmeni sağlayan bir iPhone ve Android uygulamasıdır. Son fotoğrafın kamerada hayalet katman olarak durur; yeni kareyi onun üstüne oturtursun.",
          "Çektiğin kareleri yan yana ya da sürgüyle karşılaştırır, tarih etiketli tek görsel olarak paylaşır ya da kısa bir videoya dönüştürürsün. Spor için olduğu kadar saç, sakal, bitki ve tadilat için de kullanılır.",
        ],
      },
      facts: [
        ["Platform", "iPhone (iOS 15 ve üzeri), Android"],
        ["Fiyat", "Ücretsiz; Framesake Pro tek seferlik satın alma"],
        ["Hesap", "Gerekmez"],
        ["Fotoğraflar", "Telefonunda durur, hiçbir yere yüklenmez"],
        ["Diller", "Türkçe, İngilizce, İspanyolca, Portekizce, Almanca, Fransızca"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Çek, karşılaştır, izle",
      stories: [
        {
          shot: { src: img("timeline"), alt: "Aynı açıdan çekilmiş fotoğrafların zaman çizelgesi" },
          title: "Her kare bir öncekine oturur",
          body: "Hayalet katman, ızgara ve 3 ya da 10 saniyelik zamanlayıcı. “Sabah, aç karnına, aynı ayna” gibi çekim notun her seferinde karşına çıkar.",
        },
        {
          shot: { src: img("compare"), alt: "Yan yana ve sürgülü karşılaştırma" },
          title: "Farkı tek görselde göster",
          body: "İki kareyi yan yana ya da sürgüyle karşılaştır, parmağınla hizala. Paylaşmadan önce yüzünü bulanıklaştırabilirsin.",
        },
        {
          shot: { src: img("video"), alt: "Gelişim videosu hazırlama ekranı" },
          title: "Haftalar, saniyelik bir video",
          body: "Kareleri seç, süreyi ve 9:16, 1:1 ya da 16:9 oranını belirle. Video telefonunda hazırlanır.",
        },
      ],
      more: [
        ["Hatırlatıcı", "Her gün ya da seçtiğin günlerde “bugünkü kareni çek” bildirimi."],
        ["Uygulama kilidi", "Face ID, Touch ID ya da cihaz parolasıyla."],
        ["Galerine karışmaz", "Fotoğraflar uygulamanın kendi alanında durur."],
        ["Yedekle ve taşı", "Her projeyi tek ZIP dosyası olarak al, yeni telefonda aç."],
      ],
      tool: {
        title: "Aynı kadraj neden önemli?",
        intro: "Sürgüyü kaydır: ilk gün ile 90. gün. Saksı hiç kıpırdamadığı için gözün yalnızca değişeni görür.",
      },
      steps: {
        title: "Önce sonra fotoğrafı nasıl çekilir?",
        items: [
          ["Bir referans kare çek", "Işığı ve mesafeyi seç, telefonu sabitle ya da ayna kullan. Koşulları nota yaz."],
          ["Hayalete oturt", "Bir sonraki çekimde önceki fotoğrafın yarı saydam görünür. Omuz ve kalçayı üstüne getir."],
          ["Düzenli tekrarla", "Haftada bir, aynı saatte. Hatırlatıcı kur; karşılaştırma kendiliğinden anlam kazanır."],
        ],
      },
      plans: {
        title: "Çekim ve karşılaştırma ücretsiz",
        free: {
          name: "Ücretsiz",
          items: ["Hayalet katman, ızgara ve zamanlayıcı", "Yan yana ve sürgülü karşılaştırma", "Video oluşturma", "Hatırlatıcı, kilit ve yüz bulanıklaştırma", "ZIP yedek"],
        },
        paid: {
          name: "Framesake Pro",
          note: "Tek seferlik satın alma, abonelik yok",
          items: ["Otomatik hizalama: beden hep aynı yerde", "Kilo, bel ve yağ oranı değişimi görselin üstünde"],
        },
      },
      faq: [
        [
          "Gelişim fotoğrafları için en iyi yöntem nedir?",
          "Aynı yer, aynı ışık, aynı mesafe ve aynı duruş. Haftada bir, günün aynı saatinde çek. Framesake önceki fotoğrafı kamerada yarı saydam gösterdiği için aynı kadrajı tutturmak kolaylaşır.",
        ],
        ["Fotoğraflarım bir sunucuya yükleniyor mu?", "Hayır. Hesap, sunucu, reklam ve analiz yoktur. Fotoğraflar uygulamanın kendi alanında durur; paylaşılan görsel ve videolarda konum bilgisi bulunmaz."],
        ["Fotoğraflar galeride görünür mü?", "Hayır, uygulamayla çektiğin fotoğraflar galeride görünmez. İstersen uygulamayı Face ID, Touch ID ya da cihaz parolasıyla kilitlersin."],
        ["Yalnızca vücut için mi?", "Hayır. Saç, sakal, bitki, tadilat ya da bir manzara: aynı açıdan izlemek istediğin her şey için ayrı proje açabilirsin."],
        ["Yeni telefona nasıl taşırım?", "Projeyi ZIP dosyası olarak yedekle, yeni telefona aktar ve uygulamada içe al. Fotoğraflar cihazın otomatik yedeklerine dahil edilmez; bu yüzden telefonu değiştirmeden önce yedek almayı unutma."],
        ["Framesake ücretsiz mi?", "Evet. Otomatik hizalama ve rakamlar dışında her şey ücretsizdir. Bu ikisi Framesake Pro’dadır; bir kez alınır, abonelik yoktur."],
      ],
      closing: "İlk kareni bugün çek.",
      disclaimer: "Ekran görüntüleri İngilizce arayüzdendir; uygulama Türkçe kullanılabilir.",
    },
    en: {
      metaTitle: "Progress Photo App with Ghost Overlay: Framesake",
      metaDescription:
        "Take progress photos from the same angle every time. Framesake overlays your last photo on the camera, compares before and after, and makes a video. Free, no account.",
      h1: "Same frame. See the change.",
      lead:
        "Framesake keeps your last photo on the camera as a see-through layer. Line yourself up, take the shot, and weeks later you can actually see the difference.",
      notes: ["Free", "No account, no ads", "Photos stay on your phone"],
      hero: [
        { src: img("compare"), alt: "Framesake comparison screen with before and after side by side" },
        { src: img("timeline"), alt: "Framesake timeline of a 12-week project" },
      ],
      what: {
        title: "What is Framesake?",
        body: [
          "Framesake is an iPhone and Android app for taking progress photos from the same angle and distance every time. Your previous photo sits on the camera as a ghost overlay, and you line the new one up with it.",
          "Compare any two photos side by side or with a slider, share them as one dated image, or turn the series into a short video. It works for fitness, and just as well for hair, beards, plants and renovations.",
        ],
      },
      facts: [
        ["Platforms", "iPhone (iOS 15 or later), Android"],
        ["Price", "Free; Framesake Pro is a one-time purchase"],
        ["Account", "Not needed"],
        ["Photos", "Stay on your phone, never uploaded"],
        ["Languages", "English, Spanish, Portuguese, German, French, Turkish"],
        ["Developer", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Shoot, compare, watch",
      stories: [
        {
          shot: { src: img("timeline"), alt: "Timeline of photos taken from the same angle" },
          title: "Every shot lines up with the last",
          body: "Ghost overlay, grid and a 3 or 10 second timer. Your note, such as “morning, before breakfast, same mirror”, comes up every time.",
        },
        {
          shot: { src: img("compare"), alt: "Side by side and slider comparison" },
          title: "Show the difference in one image",
          body: "Compare two photos side by side or with a slider and nudge them into place. You can blur your face before sharing.",
        },
        {
          shot: { src: img("video"), alt: "Progress video settings" },
          title: "Weeks in a few seconds",
          body: "Pick the frames, the speed and a 9:16, 1:1 or 16:9 shape. The video is made on your phone.",
        },
      ],
      more: [
        ["Reminders", "A “time for today’s photo” notification every day or on the days you choose."],
        ["App lock", "With Face ID, Touch ID or your passcode."],
        ["Out of your gallery", "Photos live in the app’s own storage."],
        ["Back up and move", "Export each project as one ZIP file and open it on a new phone."],
      ],
      tool: {
        title: "Why the same frame matters",
        intro: "Drag the slider from day 1 to day 90. The pot never moves, so all you notice is what changed.",
      },
      steps: {
        title: "How to take before and after photos",
        items: [
          ["Take a reference shot", "Choose the light and distance, prop up the phone or use a mirror. Write the conditions in the note."],
          ["Line up with the ghost", "Next time, your last photo shows through. Match your shoulders and hips to it."],
          ["Repeat on schedule", "Once a week, same time of day. Set a reminder and the comparison builds itself."],
        ],
      },
      plans: {
        title: "Shooting and comparing are free",
        free: {
          name: "Free",
          items: ["Ghost overlay, grid and timer", "Side by side and slider comparison", "Video export", "Reminders, lock and face blur", "ZIP backup"],
        },
        paid: {
          name: "Framesake Pro",
          note: "One-time purchase, no subscription",
          items: ["Auto-align keeps your body in place", "Weight, waist and body fat change on the image"],
        },
      },
      faq: [
        ["What is the best way to take progress photos?", "Same place, same light, same distance, same pose. Once a week at the same time of day is enough. Framesake shows your previous photo on the camera, which makes matching the frame easy."],
        ["Are my photos uploaded to a server?", "No. There is no account, server, ad or analytics. Photos stay in the app’s own storage, and shared images and videos carry no location data."],
        ["Do the photos show up in my gallery?", "No, photos taken in the app don’t appear in your gallery. You can also lock the app with Face ID, Touch ID or your passcode."],
        ["Is it only for fitness?", "No. Hair, beards, plants, renovations or a view: start a separate project for anything you want to follow from the same angle."],
        ["How do I move to a new phone?", "Back up the project as a ZIP file, move it to the new phone and import it. Photos are kept out of automatic device backups, so make this backup before you switch."],
        ["Is Framesake free?", "Yes. Everything except auto-align and numbers is free. Those two are in Framesake Pro, bought once with no subscription."],
      ],
      closing: "Take the first frame today.",
    },
  },
};
