import { newsTheme } from "./gundem";
import type { AppPage, AppPageContent, PageLocale, Theme } from "./types";

// Gündem'in Avustralya, Fransa ve Rusya sürümleri. Her biri kendi dilinde tek sayfadır.
const theme: Theme = { ...newsTheme, heroBg: "#121317", heroMuted: "#c3c6ce" };

const page = (
  key: "au" | "fr" | "ru",
  locale: PageLocale,
  path: string,
  name: string,
  appStoreId: string,
  language: string,
  content: AppPageContent,
): AppPage => ({
  slug: `papers-${key}`,
  name,
  category: "NewsApplication",
  icon: `/images/app-pages/icons/papers-${key}.png`,
  art: "columns",
  tool: "news-sources",
  appStoreId,
  os: "iOS 15.0+",
  languages: [language],
  updated: "2026-12-28",
  paths: { [locale]: path },
  privacy: { [locale]: "/privacy/papers/" },
  theme,
  content: { [locale]: content },
});

const img = (key: string, name: string) => `/images/app-pages/papers/${key}/${name}.webp`;

export const papersAu = page("au", "en", "/en/australian-papers", "Australian Papers", "716039893", "en", {
  metaTitle: "Australian News App: All AU Papers in One Feed | Australian Papers",
  metaDescription:
    "ABC News, The Sydney Morning Herald, The Age, 7NEWS, SBS and more in one feed for iPhone and iPad. Pick your sources and see each story once. Free.",
  h1: "Australia’s papers in one feed.",
  lead:
    "ABC News, The Sydney Morning Herald, The Age, 7NEWS, The Guardian Australia, SBS News and more, newest first. The same story from two sister sites shows up once.",
  notes: ["Free", "Choose your sources", "iPhone and iPad"],
  hero: [
    { src: img("au", "sources"), alt: "Australian Papers source list with ABC News, The Age and SBS News" },
    { src: img("au", "feed"), alt: "Australian Papers news feed" },
  ],
  what: {
    title: "What is Australian Papers?",
    body: [
      "Australian Papers is a free iPhone and iPad app that brings the public RSS feeds of Australian news sites into one list. You choose the sources, and every headline shows who published it.",
      "You read the summary in the app and the full story on the publisher’s own site with one tap.",
    ],
  },
  facts: [
    ["Platforms", "iPhone and iPad (iOS 15 or later)"],
    ["Price", "Free; Papers Pro is a one-time purchase"],
    ["Sources", "National and local titles, plus any site you add"],
    ["Account", "Not needed"],
    ["Publisher", "Yavuz Yıldırım, someplus.work"],
  ],
  storiesTitle: "Your morning read, without the tabs",
  stories: [
    {
      shot: { src: img("au", "sources"), alt: "Source list" },
      title: "National and local, side by side",
      body: "Brisbane Times, The West Australian, WAtoday, Perth Now, The Canberra Times, Newcastle Herald, Crikey and The Conversation sit next to the big names.",
    },
    {
      shot: { src: img("au", "dark"), alt: "Dark mode" },
      title: "Light or dark, your colour",
      body: "Five theme colours and a dark mode. The app opens instantly with your last stories and refreshes when you come back.",
    },
  ],
  more: [
    ["Headlines", "The top story from each source in a swipeable carousel."],
    ["Add any site", "Type its address and Papers finds the feed. Your first one is free."],
    ["Your order", "Drag sources into place and hide the ones you don’t read."],
    ["No duplicates", "Stories shared by sister sites appear once."],
  ],
  tool: { title: "Contact and publisher information", intro: "Papers is developed and published by someplus.work. It isn’t affiliated with any news publisher." },
  steps: {
    title: "All your news in one place",
    items: [
      ["Open the app", "The feed fills with the built-in sources. No sign-up."],
      ["Tidy your list", "Reorder, hide, or add a site by its address."],
      ["Read", "Summary in the app, full story on the publisher’s site."],
    ],
  },
  plans: {
    title: "Reading is free",
    free: { name: "Free", items: ["All built-in sources", "One source of your own", "Dark mode and theme colours"] },
    paid: { name: "Papers Pro", note: "One-time purchase, no subscription", items: ["No ads", "As many sources as you like"] },
  },
  faq: [
    ["Which Australian newspapers are included?", "ABC News, The Sydney Morning Herald, The Age, 7NEWS, The Guardian Australia, SBS News, Brisbane Times, The West Australian, WAtoday, Perth Now, The Canberra Times, Newcastle Herald, The Conversation, Crikey and more."],
    ["Does it bypass paywalls?", "No. The app shows what publishers put in their public RSS feeds and opens the full story on their site, where their own rules apply."],
    ["Can I add my own news site?", "Yes. Type the site’s address and Papers looks for its feed. One source is free; Papers Pro removes the limit."],
    ["Is Australian Papers free?", "Yes, with ads. Papers Pro is bought once, removes the ads and lets you add as many sources as you like."],
  ],
  closing: "Read the country in one feed.",
  disclaimer: "Headlines, stories and images belong to their publishers.",
});

export const papersFr = page("fr", "fr", "/fr/papers", "Papers : Actualités France", "734638869", "fr", {
  metaTitle: "Application d’actualités : toute la presse française | Papers",
  metaDescription:
    "Le Monde, Le Figaro, Franceinfo, France 24, BFMTV et la presse régionale dans un seul fil d’actu. Choisissez vos sources. Gratuit sur iPhone et iPad.",
  h1: "Toute la presse française dans un seul fil.",
  lead:
    "Le Monde, Le Figaro, Franceinfo, France 24, BFMTV, Libération, L’Équipe et la presse régionale : Papers réunit leurs articles, les plus récents en premier.",
  notes: ["Gratuit", "Vos sources", "iPhone et iPad"],
  hero: [
    { src: img("fr", "sources"), alt: "Liste des sources de Papers" },
    { src: img("fr", "feed"), alt: "Fil d’actualité de Papers" },
  ],
  what: {
    title: "Qu’est-ce que Papers ?",
    body: [
      "Papers est une application gratuite pour iPhone et iPad qui rassemble les flux RSS publics des sites d’information français dans une seule liste. Vous choisissez les sources, et chaque titre indique son éditeur.",
      "Le résumé se lit dans l’application ; l’article complet s’ouvre d’un geste sur le site de l’éditeur.",
    ],
  },
  facts: [
    ["Plateformes", "iPhone et iPad (iOS 15 ou version ultérieure)"],
    ["Prix", "Gratuit ; Papers Pro en achat unique"],
    ["Sources", "Presse nationale et régionale, plus vos propres sites"],
    ["Compte", "Aucun"],
    ["Éditeur de l’application", "Yavuz Yıldırım, someplus.work"],
  ],
  storiesTitle: "L’essentiel, sans dix onglets ouverts",
  stories: [
    {
      shot: { src: img("fr", "sources"), alt: "Sources nationales et régionales" },
      title: "National et régional au même endroit",
      body: "Ouest-France, La Dépêche, Le Progrès et Nice-Matin à côté des grands titres nationaux. Masquez ce que vous ne lisez pas.",
    },
    {
      shot: { src: img("fr", "dark"), alt: "Thème sombre" },
      title: "Clair ou sombre",
      body: "Cinq couleurs et un thème sombre. L’application s’ouvre sur vos derniers articles et s’actualise à votre retour.",
    },
  ],
  more: [
    ["À la une", "Le grand titre de chaque source dans un carrousel en haut du fil."],
    ["Ajoutez un site", "Saisissez son adresse, Papers trouve le flux. Une source est gratuite."],
    ["Votre ordre", "Réorganisez les sources selon vos habitudes."],
    ["Sources en anglais", "La France vue par la presse anglophone, si vous le souhaitez."],
  ],
  tool: { title: "Contact et éditeur", intro: "Papers est développée et publiée par someplus.work. Elle n’est affiliée à aucun éditeur de presse." },
  steps: {
    title: "Suivre l’actualité au même endroit",
    items: [
      ["Ouvrez l’application", "Le fil se remplit avec les sources proposées, sans inscription."],
      ["Adaptez la liste", "Réorganisez, masquez ou ajoutez un site."],
      ["Lisez", "Le résumé dans l’application, l’article sur le site de l’éditeur."],
    ],
  },
  plans: {
    title: "La lecture est gratuite",
    free: { name: "Gratuit", items: ["Toutes les sources proposées", "Une source personnelle", "Thème sombre et couleurs"] },
    paid: { name: "Papers Pro", note: "Achat unique, sans abonnement", items: ["Sans publicité", "Autant de sources que vous voulez"] },
  },
  faq: [
    ["Quels journaux sont disponibles ?", "Le Monde, Le Figaro, Franceinfo, France 24, BFMTV, Libération, 20 Minutes, RFI, La Croix, Le HuffPost, Le Parisien, L’Obs, L’Express, Mediapart, L’Humanité, Courrier international, L’Équipe et plusieurs titres régionaux."],
    ["Papers donne-t-elle accès aux articles payants ?", "Non. L’application affiche ce que les éditeurs publient dans leurs flux RSS publics et ouvre l’article sur leur site, avec leurs propres conditions d’accès."],
    ["Puis-je ajouter un autre site ?", "Oui. Saisissez l’adresse du site et Papers cherche son flux. Une source est gratuite ; Papers Pro supprime la limite."],
    ["L’application est-elle gratuite ?", "Oui, avec de la publicité. Papers Pro est un achat unique qui la supprime et permet d’ajouter autant de sources que vous voulez."],
  ],
  closing: "Votre revue de presse, en une minute.",
  disclaimer: "Les titres, articles et images appartiennent à leurs éditeurs.",
});

export const papersRu = page("ru", "ru", "/ru/papers", "Papers: Российские новости", "846321885", "ru", {
  metaTitle: "Приложение новостей: российские СМИ в одной ленте | Papers",
  metaDescription:
    "Новости российских изданий в одной ленте на iPhone и iPad: выбирайте источники, сохраняйте статьи, следите за курсами ЦБ. Поиск работает без сети. Бесплатно.",
  h1: "Новости разных изданий в одной ленте.",
  lead:
    "Papers собирает свежие материалы выбранных вами изданий, самые новые сверху. Одна и та же новость с разных сайтов показывается один раз.",
  notes: ["Бесплатно", "Источники выбираете вы", "iPhone и iPad"],
  hero: [
    { src: img("ru", "sources"), alt: "Список источников в Papers" },
    { src: img("ru", "feed"), alt: "Лента новостей Papers" },
  ],
  what: {
    title: "Что такое Papers?",
    body: [
      "Papers — бесплатное приложение для iPhone и iPad, которое собирает открытые RSS-ленты новостных сайтов в один список. Источники выбираете вы, и у каждого заголовка указано издание.",
      "Краткий текст читается в приложении, полный открывается одним касанием на сайте издания.",
    ],
  },
  facts: [
    ["Платформы", "iPhone и iPad (iOS 15 и новее)"],
    ["Цена", "Бесплатно"],
    ["Источники", "Готовый список и любые сайты, которые вы добавите"],
    ["Курсы валют", "Официальные курсы ЦБ РФ"],
    ["Регистрация", "Не нужна"],
    ["Разработчик", "Yavuz Yıldırım, someplus.work"],
  ],
  storiesTitle: "Читать удобнее, чем листать сайты",
  stories: [
    {
      shot: { src: img("ru", "sources"), alt: "Источники новостей" },
      title: "Свой набор источников",
      body: "Меняйте порядок, скрывайте лишнее. Введите адрес нового сайта, и Papers сам найдёт его ленту.",
    },
    {
      shot: { src: img("ru", "dark"), alt: "Тёмная тема" },
      title: "Светлая и тёмная тема",
      body: "Пять цветов оформления. Приложение сразу открывается с последними новостями и обновляется при возвращении.",
    },
  ],
  more: [
    ["Сохранённые статьи", "Остаются на устройстве и открываются без интернета."],
    ["Поиск", "По всем загруженным новостям, даже без сети."],
    ["Курсы ЦБ", "Доллар, евро и юань в ленте, ещё семь валют одним касанием."],
    ["Главное", "Ведущий заголовок каждого источника в начале ленты."],
  ],
  tool: { title: "Контакты и сведения об издателе", intro: "Papers разрабатывает и публикует someplus.work. Приложение не связано с новостными изданиями." },
  steps: {
    title: "Как читать новости в одном месте",
    items: [
      ["Откройте приложение", "Лента сразу заполнится готовыми источниками, без регистрации."],
      ["Настройте список", "Измените порядок, скройте лишнее или добавьте сайт."],
      ["Читайте", "Краткий текст в приложении, полный на сайте издания."],
    ],
  },
  plans: {
    title: "Чтение бесплатно",
    free: { name: "Бесплатно", items: ["Все готовые источники", "Свои источники", "Поиск и сохранённые статьи", "Курсы валют", "Тёмная тема"] },
  },
  faq: [
    ["Какие издания есть в приложении?", "В готовом списке информационные агентства, деловые и общественно-политические издания, спортивные сайты и источники на английском языке. Любой можно скрыть, а другой добавить по адресу сайта."],
    ["Работает ли приложение без интернета?", "Сохранённые статьи и поиск по загруженным новостям доступны без сети. Для обновления ленты нужен интернет."],
    ["Можно ли добавить свой сайт?", "Да. Введите адрес сайта, и Papers попробует найти его RSS-ленту."],
    ["Кому принадлежат новости?", "Заголовки, статьи и изображения принадлежат их издателям и берутся из открытых RSS-лент. Papers показывает источник каждой новости."],
  ],
  closing: "Одна лента вместо десяти вкладок.",
  disclaimer: "Заголовки, статьи и изображения принадлежат их издателям.",
});
