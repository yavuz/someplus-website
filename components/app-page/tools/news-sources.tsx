import type { PageLocale } from "@/lib/app-pages";
import { company } from "@/lib/company";
import styles from "./tools.module.css";

// Google Play'in haber uygulamaları politikası, uygulamanın iletişim ve yayıncı bilgilerini
// gösteren bir web sayfası istiyor; Gündem için o sayfa /gundem/.
const copy: Record<PageLocale, [string, string][]> = {
  tr: [
    ["İletişim", `Soru, öneri ve şikâyetler için ${company.email} adresine yazın. Aynı bilgiler uygulamada Ayarlar → İletişim bölümündedir.`],
    ["Haberler kime ait?", "Haberler, başlıklar ve görseller ilgili yayın kuruluşlarına aittir. Uygulama her haberin kaynağını gösterir ve haberin tamamı için yayıncının sitesini açar."],
    ["Kaynağınızı çıkarmak", `Yayıncıysanız ve kaynağınızın listeden çıkarılmasını istiyorsanız ${company.email} adresine yazmanız yeterli.`],
  ],
  en: [
    ["Contact", `For questions, suggestions and complaints, write to ${company.email}.`],
    ["Who owns the news?", "Headlines, stories and images belong to their publishers. The app shows the source of every story and opens the full text on the publisher’s site."],
    ["Removing a source", `If you’re a publisher and want your source removed from the list, email ${company.email}.`],
  ],
  fr: [
    ["Contact", `Pour toute question, suggestion ou réclamation, écrivez à ${company.email}.`],
    ["À qui appartiennent les articles ?", "Les titres, articles et images appartiennent à leurs éditeurs. L’application indique la source de chaque article et ouvre le texte complet sur le site de l’éditeur."],
    ["Retirer une source", `Vous êtes éditeur et souhaitez retirer votre source de la liste ? Écrivez à ${company.email}.`],
  ],
  ru: [
    ["Контакты", `Вопросы, предложения и жалобы присылайте на ${company.email}.`],
    ["Кому принадлежат новости?", "Заголовки, статьи и изображения принадлежат их издателям. Приложение указывает источник каждой новости и открывает полный текст на сайте издания."],
    ["Удаление источника", `Если вы издатель и хотите убрать свой источник из списка, напишите на ${company.email}.`],
  ],
};

export function NewsSources({ locale }: { locale: PageLocale; slug: string }) {
  return (
    <dl className={styles.info}>
      {copy[locale].map(([title, body]) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>
            {body.split(company.email).map((part, index) => (
              <span key={index}>
                {index > 0 && <a href={`mailto:${company.email}`}>{company.email}</a>}
                {part}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
