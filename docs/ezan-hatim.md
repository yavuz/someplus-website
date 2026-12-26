# Ortak hatim (`/ezan/hatim/`)

Ezan uygulamasının ortak hatim sayfası: biri hatim başlatır, bağlantıyı gruba yollar, herkes üye olmadan cüz alır.
Ürün kararları Ezan deposunda: `docs/plans/2026-12-27-paylasim-aile-hatim-plan.md`, bölüm 1.

## Dosyalar

| Dosya | İş |
|---|---|
| `public/ezan/hatim/index.php` | Sayfa. Dili seçer, Open Graph etiketlerini hatmin adıyla basar |
| `public/ezan/hatim/hatim.js`, `hatim.css` | Arayüz |
| `public/api/ezan-hatim.php` | API (JSON POST) |
| `public/api/ezan-hatim-lib.php` | Veritabanı, doğrulama, dil yardımcıları; API, sayfa ve komut betiği kullanır |
| `server/ezan-hatim/manage.php` | Komut satırı: `init`, `cleanup`, `backup`, `restore`, `show`, `delete`, `stats`. Web kökünün dışında durur |
| `public/ezan/i18n/<dil>.json` | 11 dilin metinleri (`common`, `hatim`). Tek kaynak |
| `public/ezan/fonts/` | OFL yazı tipleri |
| `tests/ezan-hatim-*.test.mjs` | Testler |

## Dil

- Diller: `en, tr, ar, de, bn, fa, fr, id, ur, ms, ru`. Sağdan sola: `ar, fa, ur`.
- Sayfa dili: geçerli `?l=<dil>`, yoksa `Accept-Language` içindeki en uygun dil, yoksa `en`.
- Önizleme (OG) ve hazır paylaşım mesajı hatmi kuranın dilinde (`hatim.lang`).
- Yer tutucular adlıdır: `{title}`, `{number}`. 11 dosyada anahtarlar ve yer tutucular aynı olmalı (test var).
- Rakamlar her dilde 0-9 (iPhone uygulaması da öyle), tarihler miladi: `<dil>-u-ca-gregory-nu-latn`.

## Bağlantılar

- Hatim: `https://someplus.work/ezan/hatim/?k=<kod>`; kurulum aynı adresin kodsuz hâli.
- Yönetici: `…/?k=<kod>#y=<anahtar>`. `#` sonrası sunucuya gitmez. Sayfa anahtarı `localStorage` içine alır ve adresten hemen siler; yoksa adres çubuğunu kopyalayan yönetici, anahtarı da gruba yollar.
- Kod yolda değil parametrede: `site-analytics.js` parametreleri siler, yolu gönderir. `<title>` hatmin adını **taşımaz**, analitik sayfa başlığını da gönderir.

## API

`POST /api/ezan-hatim.php`, `Content-Type: application/json`, gövde `{"op": "…", …}` (en çok 8 KB).
Her yanıt JSON, `Cache-Control: no-store`. Başarı `{"ok": true, …}`, hata `{"error": "<kod>", …}`.

| op | İstek | Başarı | Özel hatalar |
|---|---|---|---|
| `create` | `title, endDate, name, lang, consent: true` | `code, adminKey` | 422 |
| `state` | `code, adminKey?` | durum | |
| `claim` | `code, juz: [int], name, consent: true, adminKey?` | durum + `claimed: [int], conflicts: [int]` | 409 `already_taken` (hiçbiri alınamadıysa; `conflicts` ve durumla) |
| `read` | `code, juz: int, adminKey?` | durum | 409 `not_taken` (durumla) |
| `unread` | `code, juz: int, adminKey?` | durum | |
| `release` | `code, juz: int, adminKey?` | durum | 403 `not_allowed` |
| `update` | `code, adminKey, endDate` | durum | 403 |
| `delete` | `code, adminKey` | `ok` | 403 |

"Durum":

```json
{
  "ok": true,
  "admin": false,
  "hatim": {"code": "…", "title": "…", "starter": "…", "endDate": "2027-02-08", "deleteDate": "2027-03-10",
            "lang": "tr", "completedAt": null, "ended": false},
  "juz": [{"juz": 1, "status": "empty|taken|read", "name": null, "mine": false}]
}
```

Genel hatalar: 400 `invalid_body` / `unknown_op`, 403 `bad_origin`, 404 `not_found` (yanlış kod ya da silinme günü gelmiş), 405 `method_not_allowed`, 415 `unsupported_type`, 422 `invalid_fields` + `field` (`title|name|endDate|consent|juz|lang`) + `reason` (`required|too_long|link|date|invalid`), 503 `unavailable`. 429 nginx'ten gelir, gövdesi JSON değildir.

Kurallar:

- `read` ve `unread` bağlantısı olan herkese açık; `release` yalnız alan cihaza ya da yöneticiye.
- `claim` tek sorgu: `UPDATE … WHERE hatim_id = ? AND juz = ? AND name IS NULL`.
- 30. okundu işareti `completed_at` yazar; herhangi bir `unread`/`release` siler.
- `title` ≤ 60, `name` ≤ 30 karakter (kod noktası). Baş/son boşluk atılır, iç boşluklar teke iner, denetim ve yön değiştirme karakterleri silinir. Bağlantı içeren metin reddedilir ("A.Y." gibi baş harfler geçer).
- `endDate` bugünden en çok 1 yıl sonrası (saat dilimi payı için UTC'ye göre dün de kabul).
- Kod 10 karakter (`random_int`, karışan harfler yok). Yönetici anahtarı 32 hex; veritabanında yalnız SHA-256'sı.
- Cihaz çerezi `ezan_hatim`: yalnız `claim` sırasında konur; `HttpOnly`, `SameSite=Lax`, `Path=/api/ezan-hatim.php`, 400 gün, yerel adres dışında `Secure`. Veritabanında `sha256(kod:çerez)` durur, hatimler birbirine bağlanamaz.
- `Origin` başlığı varsa kendi alan adımız olmalı.

## Veritabanı

SQLite, WAL, `secure_delete`, her bağlantıda `foreign_keys = ON`. Yol: `EZAN_HATIM_DB` (ortam değişkeni ya da `api/config.php`), varsayılan `/var/lib/ezan-hatim/hatim.sqlite`. Klasör yoksa API 503 döner, web kökünde dosya açmaz.

`hatim`: `id, code, admin_hash, title, starter_name, end_date, lang, created_at, completed_at`
`juz`: `hatim_id, juz, name, owner_hash, taken_at, read_at`

Bitiş tarihinden 30 gün sonra `cleanup` siler; aynı komut süresi dolan kayıtları yedeklerden de siler. Yedekler 7 gün tutulur.

## Yayına alma

Sunucu 27 Aralık 2026'da yalnız okunarak kontrol edildi: site `/var/www/someplus.work/out`, PHP 8.4-FPM (`www-data`), `pdo_sqlite` ve `mbstring` var, Cloudflare gerçek IP ayarı var. `index` satırında `index.php` olmadığı için aşağıdaki nginx dosyası şart; yoksa `/ezan/hatim/` açılmaz.

1. **Kod:** `main`'i sunucuda çek, `npm run build`. `out/ezan/hatim/index.php`, `out/api/ezan-hatim*.php` ve `out/ezan/i18n/` oluşmuş olmalı.
2. **Veri klasörü** (web kökünün dışında):
   ```bash
   install -d -o www-data -g www-data -m 0750 /var/lib/ezan-hatim
   sudo -u www-data EZAN_HATIM_DB=/var/lib/ezan-hatim/hatim.sqlite php /var/www/someplus.work/server/ezan-hatim/manage.php init
   ```
3. **nginx:** önce mevcut site dosyasını yedekle.
   - `server/ezan-hatim/nginx-limit.conf` → `/etc/nginx/conf.d/ezan-hatim.conf`
   - `server/ezan-hatim/nginx-locations.conf` → `/etc/nginx/snippets/ezan-hatim.conf`
   - Site dosyasında `location ~ \.php$` satırından önce `include snippets/ezan-hatim.conf;`
   - `nginx -t && systemctl reload nginx`
4. **Zamanlanmış görev:** `server/ezan-hatim/cron` → `/etc/cron.d/ezan-hatim` (sahibi root, 0644).
5. **Cloudflare:** önbelleği temizle. Site HTML'i önbelleğe alıyor; hatim sayfası `no-store` gönderiyor ama iki istekte de `HIT` **çıkmadığını** kontrol et:
   ```bash
   curl -s -o /dev/null -D - https://someplus.work/ezan/hatim/ | grep -i cf-cache-status
   ```
   `HIT` çıkarsa Cloudflare'de `/ezan/hatim/*` ve `/api/ezan-hatim.php` için önbelleği atlayan bir kural gerekir; yoksa Almanya'daki kişi Türkçe sayfa görür.
6. **Dene:** Türkçe hatim kur, başka dildeki telefonla aç, cüz al, yönetici bağlantısıyla sil. WhatsApp'ta önizlemeye bak (iPhone ve Android).

Geri alma: site dosyasındaki `include` satırını kaldırıp nginx'i yeniden yükle. Veri `/var/lib/ezan-hatim/` içinde kalır.

## Yönetim

```bash
php manage.php stats            # isimsiz sayılar
php manage.php show <kod>       # bir hatme bak (bildirim gelirse)
php manage.php delete <kod> --yes
php manage.php restore <dosya> --yes
```
