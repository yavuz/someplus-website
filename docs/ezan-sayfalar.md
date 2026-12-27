# Ezan kart, davet ve TV sayfaları

Ezan uygulamasından giden bağlantıların açıldığı sayfalar. Ürün kararları Ezan deposunda: `docs/plans/2026-12-27-paylasim-aile-hatim-plan.md`, bölüm 2-4. Ortak hatim ayrı: `docs/ezan-hatim.md`.

## Adresler

Sayfalar **`https://ezan.someplus.work`** altında. 27 Aralık 2026'da `someplus.work/ezan/…` adreslerinden taşındı; eskileri 301 ile yenisine gider.

| Sayfa | Türkçe | Öteki 10 dil |
|---|---|---|
| Kart | `/cuma/`, `/kandil/`, `/ramazan/`, `/bayram/` | `/<dil>/<tür>/` (tür adı çevrilmez) |
| Davet | `/ekle/#n=…` | `/<dil>/ekle/#n=…` |
| Hatim | `/hatim/` | `/hatim/?l=<dil>` |
| TV kodu | `/tv/` | `/en/tv/` (yalnız İngilizce) |
| Uygulamayı paylaş | `/get/` | `/en/get/` (yalnız İngilizce) |
| Kök (kartların altında yazan adres) | `someplus.work/ezan/` | `someplus.work/en/ezan/`; tarayıcı diline göre 302 |

`someplus.work`'te kalanlar: tanıtım (`/ezan/`), gizlilik (`/privacy/ezan/`), Kur'an sesleri (`/ezan/audio/`) ve `/ezan/get/`. Sonuncusu yönlendirilmez, 5.6.5'e kadarki uygulamalar onu paylaşıyor; **silinmez**.

Diller: `en, tr, ar, de, bn, fa, fr, id, ur, ms, ru`. Sağdan sola: `ar, fa, ur`.

Dosyalar repoda eski yerinde (`public/ezan/<ad>/`, `public/<dil>/ezan/<ad>/`); kısa adresleri bu dosyalara nginx eşler. Yerel sunucuda sayfa `/ezan/cuma/` adresinde açılır ama içindeki dil ve kart bağlantıları yalnız canlıda çalışır.

## Dosyalar

| Dosya | İş |
|---|---|
| `scripts/ezan-pages.mjs` | 55 kart ve davet sayfasını üretir (`npm run ezan:pages`). Üretilen `index.html` dosyaları commit edilir, elle değiştirilmez |
| `scripts/ezan-app-texts.mjs` | Uygulamadaki kart mesajlarını ve renk adlarını `i18n/<dil>.json` → `app` bölümüne aktarır |
| `public/ezan/pages/pages.css`, `card.js`, `invite.js` | Sayfaların stili ve davranışı. Temel stil `public/ezan/hatim/hatim.css`'ten gelir |
| `public/ezan/store.js` | Kampanya etiketli mağaza bağlantıları; `/get/` ve `/tv/` yönlendirmesi |
| `components/ezan-get.tsx` | `/get/` ve `/tv/` (Next.js) |
| `public/ezan/sitemap.xml`, `robots.txt` | Yeni adresin site haritası (üretilir) ve robots dosyası |
| `public/ezan/i18n/<dil>.json` | Metinler: `common`, `card`, `invite`, `app` (`hatim` hatim sayfasının) |
| `public/.well-known/` | iPhone ve Android'in bağlantıyı uygulamada açmasını sağlayan dosyalar |
| `server/ezan-site/nginx-site.conf` | `ezan.someplus.work` sitesinin tamamı; listede olmayan her yol 404 |
| `server/ezan-site/nginx-moved.conf` | `someplus.work`'teki eski adreslerin yönlendirmesi |
| `server/ezan-site/nginx-limit.conf` | Hatim için hız sınırı |

Kart ve davet sayfaları Next.js değil: ortak yerleşimde `<html lang="tr">` sabit, bu sayfalar 11 dilde ve sağdan sola da açılıyor. Hatim sayfası gibi düz HTML, CSS ve JavaScript.

## Kart sayfası

- Hazır mesajlar uygulamanınkiyle aynı (`app.friday1`…). İsteyen kendi mesajını yazar (en çok 90 karakter), ismini ekler (en çok 40), dört renkten birini seçer.
- Görsel 1080×1920 PNG, tarayıcıda çizilir; uygulamadaki "Hikâye" kartının aynısı (`Ezan/ShareCard.swift` → `ShareCardView`, yalnız mesaj, ayet ve hadis yok).
- İsim ve mesaj sunucuya ya da analitiğe gitmez. Analitiğe giden: `ezan_card_made` `{kind: friday|kandil|ramadan|eid, action: share|save}`, paylaşım tamamlanınca.
- Uygulamadan gelen bağlantı: `?utm_source=app&utm_medium=card&utm_campaign=<cuma|kandil|ramazan|bayram>`.

## Davet sayfası

`https://ezan.someplus.work/ekle/#n=Yavuz&c=İstanbul&cc=TR&lat=41.0&lon=29.0&tz=Europe/Istanbul&m=turkey`

**Biçim donmuştur; giden bağlantılar sonradan değiştirilemez.** Değerler `URLSearchParams` biçiminde (`encodeURIComponent`) yazılır. Bilinmeyen anahtar yok sayılır.

| Anahtar | Değer | Zorunlu |
|---|---|---|
| `n` | İsim, 1-30 karakter | evet |
| `c` | Şehir, 1-60 karakter | evet |
| `cc` | Ülke, iki harf (ISO 3166-1) | evet |
| `lat`, `lon` | Koordinat, bir ondalık basamak (evin yerini göstermez) | evet |
| `tz` | IANA saat dilimi | evet |
| `m` | Adhan hesap yöntemi, iOS'taki ham değer: `turkey`, `muslimWorldLeague`, `ummAlQura`, `egyptian`, `karachi`, `northAmerica`, `moonsightingCommittee`, `dubai`, `qatar`, `kuwait`, `singapore`, `tehran`, `other` | evet |

- Bilgi `#` sonrasında olduğu için sunucuya gitmez; `site-analytics.js` de `#` sonrasını siler. Sayfa bu değerleri hiçbir isteğe, başlığa ya da mağaza bağlantısına koymaz.
- "Ezan'da aç": iPhone'da `ezan://family?<aynı parametreler>`, Android'de aynı adresin `intent://` hâli, yedeği Play Store. Bu yol uygulamaya 5.7 ile girer; eski sürüm yalnız açılır.
- Uygulama her alanı yeniden doğrular ve onaysız eklemez.

## Mağaza kampanyaları

`store.js` App Store'a `pt=107666803` + `ct`, Play'e `referrer` ekler. `ct` = `<medium>-<campaign>`, ikisi aynıysa tek ad.

| Nereden | App Store Connect'te görünen ad |
|---|---|
| Uygulamadan gelen Cuma kartı | `card-cuma` |
| Cuma sayfasını doğrudan açan | `web-cuma` |
| Davet | `invite` |
| TV kodu | `tv` |
| Uygulamayı paylaş | `get` |
| Ortak hatim | `hatim` |

App Store Connect bir kampanyayı en az 5 indirmeden sonra gösterir.

## Uygulama bağlantıları (`.well-known`)

- `apple-app-site-association`: davet ve dört kart sayfası, 11 dilde. Hatim, `get` ve `tv` bilerek yok; uygulamada karşılıkları yok.
- `assetlinks.json`: dört parmak izi, sırayla: Play'in 5 Kasım 2026'daki ilk imza anahtarı (bugünkü kurulumların tamamı), Play'in yenilenen klasik anahtarı, kuantum sonrası anahtarı ve yükleme anahtarı (`store` sürümü bununla imzalı). Play Console → Uygulama bütünlüğü → Uygulama imzalama. Anahtar yeniden yükseltilirse listeye eklenir, eskisi silinmez.
- Bu dosyalar tek başına bir şey değiştirmez; uygulama tarafı (iOS Associated Domains, Android `autoVerify`) 5.7 ile gelir. O sürüm çıkmadan **önce** canlıda olmaları gerekir. Apple dosyayı kendi önbelleğinden okur, değişiklik telefonlara bir günü bulan gecikmeyle ulaşır.

## Yayın

Sunucuda: `/etc/nginx/sites-available/ezan.someplus.work` (yeni site), `/etc/nginx/snippets/ezan-moved.conf` (site dosyasında tek `include`), `/etc/nginx/conf.d/ezan-hatim.conf` (hız sınırı). DNS ve sertifika için iş yok: Cloudflare'deki `*.someplus.work` kaydı ve sertifikası bu adresi kapsar.

Sunucuda `npm run build` çalıştırma (`out/demo` ve `out/games` yalnız canlıda). Kart, davet ve hatim sayfaları derleme istemez; `get`, `tv` ve `sitemap.xml` yerelde derlenip kopyalanır.

1. Yerelde: `npm run ezan:pages` (değişiklik kalmamalı), testler, `npm run build`.
2. Commit'i sunucuya gönder, sonra `public/` altındaki yeni dosyalar `out/` içine: `ezan/{cuma,kandil,ramazan,bayram,ekle,pages,hatim,i18n}`, `ezan/{store.js,sitemap.xml,robots.txt}`, 10 dilin `<dil>/ezan/` klasörü, `.well-known/`, `site-analytics.js`.
3. Yerel `out/` içinden: `ezan/get/`, `ezan/tv/`, `en/ezan/get/`, `en/ezan/tv/`, `sitemap.xml` ve bu sayfaların istediği, sunucuda olmayan `_next/static` dosyaları.
4. nginx dosyaları değiştiyse yerlerine kopyala, `nginx -t && systemctl reload nginx`.
5. Cloudflare HTML'i önbelleğe alıyor (30 dakikadan uzun): değişen adresleri Cloudflare panelinden temizle ya da önbelleğin düşmesini bekle.
   Cloudflare sayfalara kendi bot denetimini ve ölçüm betiğini ekler; sayfaların CSP'si ikisini de çalıştırmaz, konsoldaki iki hata bundandır.
6. Kontrol: iki `.well-known` adresi 200 ve `application/json`; Apple'ın gördüğü hâl `https://app-site-association.cdn-apple.com/a/v1/ezan.someplus.work`; Google'ın denetleyicisi `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://ezan.someplus.work&relation=delegate_permission/common.handle_all_urls`.

Geri alma: taşımadan önceki dosyalar sunucuda `/root/ezan-tasima-yedek-20261227/` (`out-ezan.tgz`, nginx dosyaları, `commit.txt`). `tar xzf` ile `out/` geri gelir, nginx dosyaları yerlerine kopyalanır, `sites-enabled/ezan.someplus.work` silinir, `nginx -t && systemctl reload nginx`. 5.7 yayındaysa geri alınmaz: uygulama yeni adresleri kullanır.
