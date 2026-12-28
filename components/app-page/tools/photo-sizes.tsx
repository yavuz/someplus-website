import styles from "./tools.module.css";

type Row = { tr: string; en: string; size: string; head?: string; source: string; host: string };

// Kaynak: Okshot'ın belge kuralları (Passport-Photo/Packages/PhotoKit/…/document-specs.json), 26 Kasım 2026.
// Resmi sayfada baş ölçüsü yazmıyorsa alan boş bırakılır.
const rows: Row[] = [
  { tr: "Türkiye pasaportu", en: "Türkiye passport", size: "50 × 60 mm", source: "https://www.nvi.gov.tr/istanbul/biyometrik-fotograf-nasil-olmalidir", host: "nvi.gov.tr" },
  { tr: "Schengen vizesi", en: "Schengen visa", size: "35 × 45 mm", source: "https://mzv.gov.cz/jnp/en/information_for_aliens/supporting_documents_overview/photo.html", host: "mzv.gov.cz" },
  { tr: "ABD pasaportu (basılı)", en: "US passport (printed)", size: "51 × 51 mm (2 × 2 in)", head: "25–35 mm", source: "https://tr.usembassy.gov/immigrant-visa-photo-requirements/", host: "usembassy.gov" },
  { tr: "Birleşik Krallık pasaportu (basılı)", en: "UK passport (printed)", size: "35 × 45 mm", head: "29–34 mm", source: "https://www.gov.uk/photos-for-passports/photo-requirements", host: "gov.uk" },
  { tr: "Kanada vizesi", en: "Canada visa", size: "35 × 45 mm", head: "31–36 mm", source: "https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html", host: "canada.ca" },
  { tr: "Kanada PR kartı", en: "Canada PR card", size: "50 × 70 mm", head: "31–36 mm", source: "https://www.canada.ca/en/immigration-refugees-citizenship/services/permanent-residents/card/photos.html", host: "canada.ca" },
  { tr: "Avustralya pasaportu", en: "Australia passport", size: "35 × 45 mm", head: "32–36 mm", source: "https://uk.embassy.gov.au/lhlh/passportFAQ.html", host: "embassy.gov.au" },
  { tr: "Çin vizesi", en: "China visa", size: "33 × 48 mm", head: "28–33 mm", source: "https://au.china-embassy.gov.cn/eng/lsfw_12/vc/201611/t20161123_1002346.htm", host: "china-embassy.gov.cn" },
  { tr: "Fransa pasaport ve kimlik", en: "France passport and ID", size: "35 × 45 mm", head: "32–36 mm", source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F10619?lang=en", host: "service-public.gouv.fr" },
  { tr: "Hollanda pasaport ve kimlik", en: "Netherlands passport and ID", size: "35 × 45 mm", head: "26–30 mm", source: "https://www.rijksoverheid.nl/themas/migratie-en-reizen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart", host: "rijksoverheid.nl" },
];

const head = {
  tr: ["Belge", "Fotoğraf (en × boy)", "Baş yüksekliği", "Kaynak"],
  en: ["Document", "Photo (width × height)", "Head height", "Source"],
};
const missing = { tr: "Kaynakta sayı yok", en: "No figure in source" };

export function PhotoSizes({ locale }: { locale: "tr" | "en" }) {
  return (
    <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={locale === "tr" ? "Fotoğraf ölçüleri tablosu" : "Photo size table"}>
      <table className={styles.table}>
        <thead>
          <tr>
            {head[locale].map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.en}>
              <th scope="row">{row[locale]}</th>
              <td>{row.size}</td>
              <td>{row.head ?? missing[locale]}</td>
              <td>
                <a href={row.source} rel="noopener">
                  {row.host}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
