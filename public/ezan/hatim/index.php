<?php
declare(strict_types=1);

require __DIR__ . '/../../api/ezan-hatim-lib.php';

const HATIM_SITE = 'https://ezan.someplus.work';
const HATIM_LOCALES = [
    'en' => 'en_US', 'tr' => 'tr_TR', 'ar' => 'ar_AR', 'de' => 'de_DE', 'bn' => 'bn_BD', 'fa' => 'fa_IR',
    'fr' => 'fr_FR', 'id' => 'id_ID', 'ur' => 'ur_PK', 'ms' => 'ms_MY', 'ru' => 'ru_RU',
];
const HATIM_NAMES = [
    'en' => 'English', 'tr' => 'Türkçe', 'ar' => 'العربية', 'de' => 'Deutsch', 'bn' => 'বাংলা', 'fa' => 'فارسی',
    'fr' => 'Français', 'id' => 'Bahasa Indonesia', 'ur' => 'اردو', 'ms' => 'Bahasa Melayu', 'ru' => 'Русский',
];
// Yalnız sayfa dilinin dosyaları önden yüklenir; geri kalanını hatim.css unicode-range ile ayırır.
const HATIM_FONTS = [
    'tr' => ['jakarta-latin', 'jakarta-latin-ext'],
    'ru' => ['manrope-cyrillic', 'manrope-latin'],
    'ar' => ['vazirmatn-arabic'],
    'fa' => ['vazirmatn-arabic'],
    'bn' => ['noto-sans-bengali'],
    'ur' => ['noto-nastaliq-urdu'],
];

function e(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function asset(string $file): string
{
    return '/ezan/hatim/' . $file . '?v=' . (int) @filemtime(__DIR__ . '/' . $file);
}

$askedLang = is_string($_GET['l'] ?? null) ? $_GET['l'] : null;
$accept = is_string($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? null) ? $_SERVER['HTTP_ACCEPT_LANGUAGE'] : null;
$languages = array_values(array_intersect(array_keys(HATIM_NAMES), hatim_languages()));
$lang = hatim_pick_language($askedLang, $accept);
$texts = hatim_texts($lang);
$dir = hatim_is_rtl($lang) ? 'rtl' : 'ltr';

// Bağlantıda kod varsa ama boş ya da bozuksa kurulum formu değil "bulunamadı" görünür.
$hasCode = isset($_GET['k']);
$code = is_string($_GET['k'] ?? null) ? trim($_GET['k']) : '';
$view = 'create';
$hatim = null;
try {
    $db = hatim_open();
    if ($db === null) {
        $view = 'unavailable';
    } elseif ($hasCode) {
        $hatim = preg_match('/^[A-Za-z0-9]{4,32}$/D', $code) ? hatim_find($db, $code) : null;
        $view = $hatim ? 'table' : 'notFound';
    }
} catch (Throwable) {
    $view = 'unavailable';
}
if (!$hatim) {
    $code = '';
}

$shareLang = $hatim && in_array($hatim['lang'], $languages, true) ? $hatim['lang'] : $lang;
$shareTexts = $shareLang === $lang ? $texts : hatim_texts($shareLang);
$ogTitle = $hatim ? (string) $hatim['title'] : $texts['hatim']['createTitle'];
$ogDescription = $hatim ? $shareTexts['hatim']['previewDescription'] : $texts['hatim']['createIntro'];
$ogUrl = HATIM_SITE . '/hatim/' . ($hatim ? '?k=' . rawurlencode($code) : '');

$nonce = base64_encode(random_bytes(18));
http_response_code(['notFound' => 404, 'unavailable' => 503][$view] ?? 200);
header_remove('X-Powered-By');
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('CDN-Cache-Control: no-store');
header('Vary: Accept-Language');
header('Referrer-Policy: strict-origin');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
header('Content-Security-Policy: ' . implode('; ', [
    "default-src 'self'",
    "script-src 'self' 'nonce-$nonce' https://stats.listln.com",
    "connect-src 'self' https://stats.listln.com",
    "img-src 'self' data: blob:",
    "style-src 'self'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
]));

$boot = [
    'view' => $view,
    'code' => $code,
    'lang' => $lang,
    'explicitLang' => $askedLang !== null && hatim_match_language($askedLang) !== null,
    'languages' => array_map(static fn(string $l): array => ['code' => $l, 'name' => HATIM_NAMES[$l]], $languages),
    // Aynı dosyada kart ve davet sayfalarının metinleri de var; buraya yalnız gerekenler gider.
    'texts' => ['common' => $texts['common'], 'hatim' => $texts['hatim']],
    'shareTexts' => [
        'shareMessage' => $shareTexts['hatim']['shareMessage'],
        'adminMessage' => $shareTexts['hatim']['adminMessage'],
    ],
];
$bootJson = json_encode($boot, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
    | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);

$heading = ['notFound' => $texts['hatim']['notFoundTitle'], 'create' => $texts['hatim']['createTitle']][$view]
    ?? $texts['hatim']['pageTitle'];
$message = [
    'create' => $texts['hatim']['createIntro'],
    'notFound' => $texts['hatim']['notFoundText'],
    'unavailable' => $texts['hatim']['errorServer'],
][$view] ?? $texts['common']['loading'];
?>
<!doctype html>
<html lang="<?= e($lang) ?>" dir="<?= $dir ?>">
<head>
<meta charset="utf-8">
<?php /* nginx daha gevşek bir Referrer-Policy ekleyebilir; bu etiket son sözü söyler. */ ?>
<meta name="referrer" content="strict-origin">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($texts['hatim']['pageTitle']) ?> · Ezan</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1E5B52">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
<meta name="apple-itunes-app" content="app-id=713708943">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ezan">
<meta property="og:title" content="<?= e($ogTitle) ?>">
<meta property="og:description" content="<?= e($ogDescription) ?>">
<meta property="og:locale" content="<?= e(HATIM_LOCALES[$shareLang]) ?>">
<meta property="og:url" content="<?= e($ogUrl) ?>">
<meta property="og:image" content="<?= HATIM_SITE ?>/images/ezan/icon.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">
<link rel="icon" type="image/png" href="/images/ezan/icon.png">
<link rel="apple-touch-icon" href="/images/ezan/icon.png">
<?php foreach (HATIM_FONTS[$lang] ?? ['jakarta-latin'] as $font): ?>
<link rel="preload" href="/ezan/fonts/<?= $font ?>.woff2" as="font" type="font/woff2" crossorigin>
<?php endforeach; ?>
<link rel="stylesheet" href="<?= asset('hatim.css') ?>">
<script nonce="<?= $nonce ?>">
// Yönetici anahtarı analitik yüklenmeden adresten çıkar; kopyalanan adresle gruba gitmesin.
(() => {
  const take = () => {
    const match = /^#y=([0-9a-f]*)/i.exec(location.hash);
    if (!match) return;
    const code = new URLSearchParams(location.search).get('k');
    history.replaceState(history.state, '', location.pathname + location.search);
    if (!code || match[1].length !== 32) return;
    window.ezanHatimKeys = { ...window.ezanHatimKeys, [code]: match[1] };
    try { localStorage.setItem('ezanHatimAdmin:' + code, match[1]); } catch { /* depolama kapalı: anahtar yalnız bellekte */ }
    dispatchEvent(new Event('ezanhatimadmin'));
  };
  take();
  addEventListener('hashchange', take);
})();
</script>
<script src="/site-analytics.js" defer></script>
<script src="https://stats.listln.com/script.js" defer data-website-id="1e26cc16-defc-4570-a7b8-d5c0213dbc12" data-domains="ezan.someplus.work" data-do-not-track="true" data-before-send="someplusBeforeTrack"></script>
<script src="<?= asset('hatim.js') ?>" defer></script>
</head>
<body>
<div id="app">
<header class="hero"><div class="wrap hero-body">
<h1><?= e($heading) ?></h1>
<p class="lead"><?= e($message) ?></p>
</div></header>
<noscript><p class="wrap card noscript"><?= e($texts['hatim']['noScript']) ?></p></noscript>
</div>
<script type="application/json" id="hatim-data"><?= $bootJson ?></script>
</body>
</html>
