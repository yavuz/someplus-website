import type { AppPage } from "./types";

const img = (name: string) => `/images/app-pages/potlo/${name}.webp`;

// İngilizce tanıtım sayfası uygulamanın kendi adresinde: https://potlo.someplus.work/
export const potlo: AppPage = {
  slug: "potlo",
  name: "Potlo",
  category: "FinanceApplication",
  icon: "/images/app-pages/icons/potlo.png",
  art: "coins",
  tool: "split",
  appStoreId: "6845472268",
  playId: "app.potlo",
  os: "iOS 16.0+, Android",
  languages: ["cs", "nl", "en", "fr", "de", "it", "pl", "pt", "es", "tr"],
  updated: "2026-12-28",
  paths: { tr: "/potlo", en: "https://potlo.someplus.work/" },
  privacy: { tr: "https://potlo.someplus.work/privacy/" },
  support: { tr: "https://potlo.someplus.work/support/" },
  theme: {
    bg: "#f6f4ef",
    ink: "#14201b",
    muted: "#5d665f",
    card: "#ffffff",
    accent: "#17795a",
    accentInk: "#ffffff",
    link: "#12664b",
    tint: "#dcefe5",
    tint2: "#fbe5d8",
    deep: "#12271f",
    deepInk: "#f2f8f4",
    deepMuted: "#a9c4b7",
    heroBg: "#17795a",
    heroInk: "#ffffff",
    heroMuted: "#d3ebe0",
  },
  content: {
    tr: {
      metaTitle: "Masraf Bölüşme ve Ortak Harcama Takip Uygulaması: Potlo",
      metaDescription:
        "Tatil, kira, fatura ve yemek masraflarını arkadaşlarınla bölüş; kim kime ne kadar borçlu, Potlo hesaplasın. Sınırsız, reklamsız, üyeliksiz. iPhone ve Android.",
      h1: "Kim kime ne kadar borçlu?",
      lead:
        "Tatilde, evde, yemekte harcananı yaz; Potlo hesabı kuruşu kuruşuna böler ve en az ödemeyle nasıl kapanacağını gösterir.",
      notes: ["Ücretsiz ve sınırsız", "Reklam yok", "Üyelik yok"],
      hero: [
        { src: img("balances"), alt: "Potlo grup bakiyeleri: kim alacaklı, kim borçlu" },
        { src: img("settle"), alt: "Potlo hesaplaşma ekranı: üç ödemeyle herkesin hesabı kapanıyor" },
      ],
      what: {
        title: "Potlo nedir?",
        body: [
          "Potlo, ortak harcamaları arkadaş, ev arkadaşı ve tatil gruplarında bölüştüren ücretsiz bir iPhone ve Android uygulamasıdır. Kim ne ödedi yazarsınız; uygulama herkesin payını, borcunu ve alacağını hesaplar.",
          "Gruba katılmak için uygulama şart değildir. Gönderdiğiniz bağlantıyı açan arkadaşınız grubu tarayıcıdan görür ve harcama ekler.",
        ],
      },
      facts: [
        ["Platform", "iPhone (iOS 16 ve üzeri), Android; davetliler için tarayıcı"],
        ["Fiyat", "Ücretsiz; Potlo Pro isteğe bağlı"],
        ["Sınır", "Grup, kişi ve harcama sınırsız"],
        ["Hesap ve reklam", "İkisi de yok"],
        ["Diller", "Türkçe dahil 10 dil"],
        ["Geliştirici", "Yavuz Yıldırım, someplus.work"],
      ],
      storiesTitle: "Hesap kitap derdi kalmasın",
      stories: [
        {
          shot: { src: img("split"), alt: "Harcamayı paylara göre bölme ekranı" },
          title: "Eşit, tam tutarla ya da payla",
          body: "Çift iki pay, tek kişi bir pay. Bir harcamayı birden fazla kişi ödemiş olabilir; toplam her zaman tutar.",
        },
        {
          shot: { src: img("settle"), alt: "Bir borcun hangi harcamalardan oluştuğunu gösteren döküm" },
          title: "“Neden bu kadar?” sorusunun cevabı",
          body: "Bir bakiyeye dokunun; hangi harcamalardan oluştuğu satır satır açılır. Tartışma başlamadan biter.",
        },
        {
          shot: { src: img("groups"), alt: "Tatil, ev ve arkadaş grupları listesi" },
          title: "Tatil, ev ve kahve hesabı ayrı",
          body: "Her grubun bakiyesi ayrı durur, genel durumunuz en üstte. İnternet yokken de yazarsınız, bağlanınca eşitlenir.",
        },
      ],
      more: [
        ["Bağlantıyla davet", "Tek bağlantı gönderin; arkadaşınız uygulama kurmadan katılsın."],
        ["En az ödeme", "On ayrı borç yerine birkaç ödeme: kim kime ne gönderecek, hazır."],
        ["Ücretsiz yedek", "Grubun tüm kayıtlarını istediğiniz an dışa aktarın."],
        ["Söz", "Ücretsiz özellikler ücretli olmaz. Potlo bir gün kapanırsa en az 6 ay önceden haber verilir."],
      ],
      tool: {
        title: "Hesabı şimdi bölüştür",
        intro: "Herkesin ödediği tutarı yazın. Eşit bölüşüm ve hesabı kapatan en az ödeme aşağıda çıkar.",
      },
      steps: {
        title: "Ortak masraf nasıl bölüşülür?",
        items: [
          ["Grup açın", "Adını yazın, para birimini seçin, bağlantıyı gruba gönderin."],
          ["Harcamaları ekleyin", "Kim ödedi, kimler paylaşıyor: eşit, tam tutar ya da pay."],
          ["Hesaplaşın", "Potlo en az ödemeyi önerir. Gönderilen ödemeyi işaretleyin, bakiye sıfırlansın."],
        ],
      },
      plans: {
        title: "Bölüşmek ücretsiz, hep öyle kalacak",
        free: {
          name: "Ücretsiz",
          items: ["Sınırsız grup, kişi ve harcama", "Bağlantıyla davet ve eşitleme", "En az ödemeyle hesaplaşma", "Tam yedek"],
        },
        paid: {
          name: "Potlo Pro",
          note: "Bir kez satın alın ya da abone olun",
          items: ["PDF ve CSV grup raporu", "Kişiye ve aya göre harcama istatistiği"],
        },
      },
      faq: [
        ["Arkadaşlarla masraf bölüşmek için hangi uygulama kullanılır?", "Potlo bunun için yapıldı: harcamaları yazarsınız, herkesin payını ve kimin kime ne ödeyeceğini hesaplar. Grup, kişi ve harcama sayısı sınırsızdır; reklam ve üyelik yoktur."],
        ["Splitwise’a ücretsiz bir alternatif var mı?", "Potlo’da günlük harcama sınırı, bekleme süresi ve reklam yoktur. Ücretli Pro yalnızca rapor ve istatistik ekler. Ayrıntılı karşılaştırma İngilizce olarak [Potlo ve Splitwise sayfasında](https://potlo.someplus.work/splitwise-alternative/)."],
        ["Arkadaşımın uygulamayı indirmesi gerekir mi?", "Hayır. Davet bağlantısını tarayıcıda açan herkes grubu görebilir ve harcama ekleyebilir. Hesap açmak da gerekmez."],
        ["Alman usulü hesap nasıl bölünür?", "Toplamı kişi sayısına bölün, herkesin ödediğinden payını çıkarın. Artıda kalan alacaklı, ekside kalan borçludur. Yukarıdaki hesaplayıcı bunu yapar ve gereken ödemeleri listeler."],
        ["En az ödeme ne demek?", "Dört kişi birbirine karışık borçluysa herkesin herkese para göndermesi gerekmez. Potlo net bakiyelere bakar ve hesabı kapatan kısa ödeme listesini çıkarır."],
        ["Verilerim nerede?", "Gruplarınız telefonunuzda durur. Paylaştığınız gruplar, içindekiler görebilsin diye eşitlenir. Grup içeriği reklam ya da analiz için kullanılmaz."],
      ],
      closing: "Sıradaki tatilin hesabı hazır.",
      disclaimer: "Ekran görüntüleri İngilizce arayüzdendir; uygulama Türkçe kullanılabilir.",
    },
  },
};
