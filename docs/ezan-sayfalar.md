# Ezan kart, davet ve TV sayfaları

Ezan uygulamasından giden bağlantıların açıldığı sayfalar. Ürün kararları Ezan deposunda: `docs/plans/2026-12-27-paylasim-aile-hatim-plan.md`, bölüm 2-4. Ortak hatim ayrı: `docs/ezan-hatim.md`.

## Adresler

| Sayfa | Türkçe | Öteki 10 dil |
|---|---|---|
| Kart | `/ezan/cuma/`, `/ezan/kandil/`, `/ezan/ramazan/`, `/ezan/bayram/` | `/<dil>/ezan/<tür>/` (tür adı çevrilmez) |
| Davet | `/ezan/ekle/#n=…` | `/<dil>/ezan/ekle/#n=…` |
| TV kodu | `/ezan/tv/` | `/en/ezan/tv/` (yalnız İngilizce) |
| Uygulamayı paylaş | `/ezan/get/` | `/en/ezan/get/` (yalnız İngilizce) |

Diller: `en, tr, ar, de, bn, fa, fr, id, ur, ms, ru`. Sağdan sola: `ar, fa, ur`.

## Dosyalar

| Dosya | İş |
|---|---|
| `scripts/ezan-pages.mjs` | 55 kart ve davet sayfasını üretir (`npm run ezan:pages`). Üretilen `index.html` dosyaları commit edilir, elle değiştirilmez |
| `scripts/ezan-app-texts.mjs` | Uygulamadaki kart mesajlarını ve renk adlarını `i18n/<dil>.json` → `app` bölümüne aktarır |
| `public/ezan/pages/pages.css`, `card.js`, `invite.js` | Sayfaların stili ve davranışı. Temel stil `public/ezan/hatim/hatim.css`'ten gelir |
| `public/ezan/store.js` | Kampanya etiketli mağaza bağlantıları; `/ezan/get/` ve `/ezan/tv/` yönlendirmesi |
| `components/ezan-get.tsx` | `/ezan/get/` ve `/ezan/tv/` (Next.js) |
| `public/ezan/i18n/<dil>.json` | Metinler: `common`, `card`, `invite`, `app` (`hatim` hatim sayfasının) |
| `public/.well-known/` | iPhone ve Android'in bağlantıyı uygulamada açmasını sağlayan dosyalar |
| `server/ezan-links/nginx-locations.conf` | `.well-known` için nginx ayarı |

Kart ve davet sayfaları Next.js değil: ortak yerleşimde `<html lang="tr">` sabit, bu sayfalar 11 dilde ve sağdan sola da açılıyor. Hatim sayfası gibi düz HTML, CSS ve JavaScript.

## Kart sayfası

- Hazır mesajlar uygulamanınkiyle aynı (`app.friday1`…). İsteyen kendi mesajını yazar (en çok 90 karakter), ismini ekler (en çok 40), dört renkten birini seçer.
- Görsel 1080×1920 PNG, tarayıcıda çizilir; uygulamadaki "Hikâye" kartının aynısı (`Ezan/ShareCard.swift` → `ShareCardView`, yalnız mesaj, ayet ve hadis yok).
- İsim ve mesaj sunucuya ya da analitiğe gitmez. Analitiğe giden: `ezan_card_made` `{kind: friday|kandil|ramadan|eid, action: share|save}`, paylaşım tamamlanınca.
- Uygulamadan gelen bağlantı: `?utm_source=app&utm_medium=card&utm_campaign=<cuma|kandil|ramazan|bayram>`.

## Davet sayfası

`https://someplus.work/ezan/ekle/#n=Yavuz&c=İstanbul&cc=TR&lat=41.0&lon=29.0&tz=Europe/Istanbul&m=turkey`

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

**27 Aralık 2026'da canlıya alındı** (`01c3d3f`). nginx: `/etc/nginx/snippets/ezan-links.conf` ve site dosyasında tek `include`. Eski dosyalar sunucuda `/root/ezan-sayfalar-yedek-20261227/` (`out-ezan.tgz`, `nginx-someplus.work`, `commit.txt`).

Geri alma: `cd /var/www/someplus.work && tar xzf /root/ezan-sayfalar-yedek-20261227/out-ezan.tgz` eski `out/ezan`, `out/en/ezan/get` ve `sitemap.xml` dosyalarını geri koyar; yeni klasörler ayrıca silinir. nginx için yedekteki dosyayı geri kopyala, `nginx -t && systemctl reload nginx`.

Sonraki güncellemeler:

Sunucuda `npm run build` çalıştırma (`out/demo` ve `out/games` yalnız canlıda). Kart ve davet sayfaları derleme istemez; `get`, `tv` ve `sitemap.xml` yerelde derlenip kopyalanır.

1. Yerelde: `npm run ezan:pages` (değişiklik kalmamalı), testler, `npm run build`.
2. Commit'i sunucuya gönder (`docs/ezan-hatim.md` içindeki yol), sonra `public/` altındaki yeni dosyalar `out/` içine: `ezan/{cuma,kandil,ramazan,bayram,ekle,pages,hatim,i18n}`, `ezan/store.js`, 10 dilin `<dil>/ezan/` klasörü, `.well-known/`.
3. Yerel `out/` içinden: `ezan/get/`, `ezan/tv/`, `en/ezan/get/`, `en/ezan/tv/`, `sitemap.xml` ve bu sayfaların istediği, sunucuda olmayan `_next/static` dosyaları.
4. nginx: `server/ezan-links/nginx-locations.conf` → `/etc/nginx/snippets/ezan-links.conf`; site dosyasında `location ~ /\.` satırından önce `include snippets/ezan-links.conf;`, sonra `nginx -t && systemctl reload nginx`.
5. Cloudflare HTML'i önbelleğe alıyor (30 dakikadan uzun): değişen adresleri Cloudflare panelinden temizle ya da önbelleğin düşmesini bekle. Yeni adreslerde sorun olmaz.
   Cloudflare sayfalara kendi bot denetimini ve ölçüm betiğini ekler; sayfaların CSP'si ikisini de çalıştırmaz, konsoldaki iki hata bundandır.
6. Kontrol: iki `.well-known` adresi 200 ve `application/json`; Apple'ın gördüğü hâl `https://app-site-association.cdn-apple.com/a/v1/someplus.work`; Google'ın denetleyicisi `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://someplus.work&relation=delegate_permission/common.handle_all_urls`.
