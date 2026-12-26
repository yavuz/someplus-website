<?php
// Ortak hatim: veritabanı, doğrulama ve dil yardımcıları. Sözleşme: docs/ezan-hatim.md
// API, sayfa ve server/ezan-hatim/manage.php bu dosyayı içerir; kendisi çıktı üretmez.

if (PHP_SAPI !== 'cli' && realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}

const HATIM_SCHEMA_VERSION = 1;
const HATIM_KEEP_DAYS = 30;
const HATIM_TITLE_MAX = 60;
const HATIM_NAME_MAX = 30;

// ---------------------------------------------------------------- Dil

function hatim_languages(): array
{
    return ['en', 'tr', 'ar', 'de', 'bn', 'fa', 'fr', 'id', 'ur', 'ms', 'ru'];
}

function hatim_is_rtl(string $lang): bool
{
    return in_array($lang, ['ar', 'fa', 'ur'], true);
}

function hatim_match_language(string $tag): ?string
{
    $base = strtolower(preg_split('/[-_]/', trim($tag))[0]);
    // Eski Android ve Java, Endonezceyi "in" diye yollar.
    if ($base === 'in') {
        $base = 'id';
    }
    return in_array($base, hatim_languages(), true) ? $base : null;
}

function hatim_pick_language(?string $explicit, ?string $acceptLanguage): string
{
    $lang = $explicit === null ? null : hatim_match_language($explicit);
    if ($lang !== null) {
        return $lang;
    }

    $best = 'en';
    $bestQ = 0.0;
    foreach (explode(',', substr((string) $acceptLanguage, 0, 1000)) as $part) {
        $pieces = explode(';', $part);
        $q = 1.0;
        foreach (array_slice($pieces, 1) as $param) {
            if (preg_match('/^\s*q\s*=\s*([0-9.]+)\s*$/i', $param, $m)) {
                $q = min(1.0, (float) $m[1]);
            }
        }
        $lang = hatim_match_language($pieces[0]);
        if ($lang !== null && $q > $bestQ) {
            $best = $lang;
            $bestQ = $q;
        }
    }
    return $best;
}

function hatim_texts(string $lang): array
{
    if (!in_array($lang, hatim_languages(), true)) {
        $lang = 'en';
    }
    foreach (array_unique([$lang, 'en']) as $candidate) {
        $file = __DIR__ . '/../ezan/i18n/' . $candidate . '.json';
        $texts = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        if (is_array($texts)) {
            return $texts;
        }
    }
    return [];
}

// ---------------------------------------------------------------- Veritabanı

function hatim_db_path(): string
{
    $path = getenv('EZAN_HATIM_DB');
    if ($path === false || $path === '') {
        $config = is_file(__DIR__ . '/config.php') ? (array) require __DIR__ . '/config.php' : [];
        $path = (string) ($config['EZAN_HATIM_DB'] ?? '');
    }
    return $path !== '' ? $path : '/var/lib/ezan-hatim/hatim.sqlite';
}

// İstisna metni yol ya da değer taşıyabilir; günlüğe yalnız tür, kod ve satır yazılır.
function hatim_log(string $what, ?Throwable $e = null): void
{
    $detail = $e === null ? '' : sprintf(' (%s %s, satır %d)', get_class($e), $e->getCode(), $e->getLine());
    error_log('ezan-hatim: ' . $what . $detail);
}

function hatim_connect(string $path): PDO
{
    $db = new PDO('sqlite:' . $path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $db->exec('PRAGMA busy_timeout = 5000');
    $db->exec('PRAGMA foreign_keys = ON');
    $db->exec('PRAGMA secure_delete = ON');
    return $db;
}

function hatim_open(): ?PDO
{
    $path = hatim_db_path();
    if (!is_dir(dirname($path))) {
        hatim_log('veritabanı klasörü yok');
        return null;
    }
    if (!class_exists('PDO') || !in_array('sqlite', PDO::getAvailableDrivers(), true)) {
        hatim_log('pdo_sqlite yok');
        return null;
    }

    try {
        $isNew = !is_file($path);
        $db = hatim_connect($path);
        if ($isNew) {
            @chmod($path, 0640);
        }
        if ($db->query('PRAGMA journal_mode')->fetchColumn() !== 'wal') {
            hatim_enable_wal($db);
        }
        if ((int) $db->query('PRAGMA user_version')->fetchColumn() < HATIM_SCHEMA_VERSION) {
            hatim_create_schema($db);
        }
        return $db;
    } catch (Throwable $e) {
        hatim_log('veritabanı açılamadı', $e);
        return null;
    }
}

// WAL'a geçiş busy_timeout'u dinlemeyebilir; ilk istekler aynı anda gelirse biri bekler.
function hatim_enable_wal(PDO $db): void
{
    for ($try = 1; ; $try++) {
        try {
            $db->query('PRAGMA journal_mode = WAL')->fetchColumn();
            return;
        } catch (PDOException $e) {
            if ($try >= 40) {
                throw $e;
            }
            usleep(50000);
        }
    }
}

function hatim_create_schema(PDO $db): void
{
    hatim_transaction($db, function () use ($db): void {
        // Kilidi beklerken başka bir istek kurmuş olabilir.
        if ((int) $db->query('PRAGMA user_version')->fetchColumn() >= HATIM_SCHEMA_VERSION) {
            return;
        }
        $db->exec('CREATE TABLE hatim (
            id INTEGER PRIMARY KEY,
            code TEXT NOT NULL UNIQUE,
            admin_hash TEXT NOT NULL,
            title TEXT NOT NULL,
            starter_name TEXT NOT NULL,
            end_date TEXT NOT NULL,
            lang TEXT NOT NULL,
            created_at TEXT NOT NULL,
            completed_at TEXT
        )');
        $db->exec('CREATE INDEX hatim_end_date ON hatim (end_date)');
        $db->exec('CREATE TABLE juz (
            hatim_id INTEGER NOT NULL REFERENCES hatim (id) ON DELETE CASCADE,
            juz INTEGER NOT NULL CHECK (juz BETWEEN 1 AND 30),
            name TEXT,
            owner_hash TEXT,
            taken_at TEXT,
            read_at TEXT,
            PRIMARY KEY (hatim_id, juz)
        )');
        $db->exec('PRAGMA user_version = ' . HATIM_SCHEMA_VERSION);
    });
}

// PDO::beginTransaction DEFERRED açar; yazmaya geçerken busy_timeout beklemeden hata verebilir.
function hatim_transaction(PDO $db, callable $work, string $mode = 'IMMEDIATE'): mixed
{
    $db->exec('BEGIN ' . $mode);
    try {
        $result = $work();
        $db->exec('COMMIT');
        return $result;
    } catch (Throwable $e) {
        try {
            $db->exec('ROLLBACK');
        } catch (Throwable) {
            // SQLite bazı hatalarda işlemi kendisi geri alır.
        }
        throw $e;
    }
}

function hatim_run(PDO $db, string $sql, array $params = []): PDOStatement
{
    $statement = $db->prepare($sql);
    $statement->execute($params);
    return $statement;
}

function hatim_now(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

function hatim_date(string $modify, string $from = 'today'): string
{
    return (new DateTimeImmutable($from, new DateTimeZone('UTC')))->modify($modify)->format('Y-m-d');
}

function hatim_delete_date(string $endDate): string
{
    return hatim_date('+' . HATIM_KEEP_DAYS . ' days', $endDate);
}

function hatim_find(PDO $db, string $code): ?array
{
    if (!preg_match('/^[2-9a-z]{10}$/D', $code)) {
        return null;
    }
    $row = hatim_run($db, 'SELECT * FROM hatim WHERE code = ?', [$code])->fetch();
    return $row !== false && hatim_delete_date($row['end_date']) > hatim_date('today') ? $row : null;
}

// Silinme günü gelen hatimleri siler (sayfada yazan gün, bir sonraki değil); cüzler yabancı anahtarla birlikte gider.
function hatim_delete_expired(PDO $db): int
{
    return hatim_run($db, 'DELETE FROM hatim WHERE end_date <= ?', [hatim_date('-' . HATIM_KEEP_DAYS . ' days')])
        ->rowCount();
}

function hatim_create(PDO $db, string $title, string $name, string $endDate, string $lang): array
{
    $alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
    $adminKey = bin2hex(random_bytes(16));

    $code = hatim_transaction($db, function () use ($db, $alphabet, $adminKey, $title, $name, $endDate, $lang): string {
        do {
            $code = '';
            for ($i = 0; $i < 10; $i++) {
                $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
        } while (hatim_run($db, 'SELECT 1 FROM hatim WHERE code = ?', [$code])->fetchColumn() !== false);

        hatim_run(
            $db,
            'INSERT INTO hatim (code, admin_hash, title, starter_name, end_date, lang, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$code, hash('sha256', $adminKey), $title, $name, $endDate, $lang, hatim_now()]
        );
        $id = (int) $db->lastInsertId();
        for ($juz = 1; $juz <= 30; $juz++) {
            hatim_run($db, 'INSERT INTO juz (hatim_id, juz) VALUES (?, ?)', [$id, $juz]);
        }
        return $code;
    });

    return ['code' => $code, 'adminKey' => $adminKey];
}

function hatim_owner_hash(string $code, ?string $device): ?string
{
    return $device === null ? null : hash('sha256', $code . ':' . $device);
}

function hatim_is_admin(array $hatim, mixed $adminKey): bool
{
    return is_string($adminKey) && hash_equals($hatim['admin_hash'], hash('sha256', $adminKey));
}

// ---------------------------------------------------------------- Doğrulama

function hatim_clean_text(string $text): string
{
    $text = preg_replace('/[\s\p{Z}\x{85}]+/u', ' ', $text);
    // ZWNJ ve ZWJ kalır: Farsça, Urduca ve Bengalce yazımda gerekir.
    $text = preg_replace(
        '/[\p{Cc}\x{AD}\x{61C}\x{200B}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2060}-\x{2064}\x{2066}-\x{206F}\x{FEFF}]+/u',
        '',
        (string) $text
    );
    return trim((string) preg_replace('/ +/', ' ', (string) $text), ' ');
}

function hatim_has_link(string $text): bool
{
    // Görünmez birleştiriciyle bölünen adresler de yakalansın.
    $text = (string) preg_replace('/\p{Cf}+/u', '', $text);
    $tld = 'com|net|org|info|biz|io|me|app|link|xyz|shop|online|site|store|club|live|page|dev|co|gg|tv|gl|be'
        . '|ly|tr|de|fr|ru|id|my|pk|ir|bd|uk|eu';

    return preg_match('~https?:|://|(?<![\p{L}\p{N}])www\.~iu', $text) === 1
        // Noktadan önce en az 2 karakter: "A.My" baş harftir.
        || preg_match('~[\p{L}\p{M}\p{N}-]{2}\.(?:' . $tld . ')(?![\p{L}\p{M}\p{N}])~iu', $text) === 1
        // "Dr.Sa'd" bir addır, "site.sa" değildir.
        || preg_match('~[\p{L}\p{M}\p{N}-]{2}\.sa(?![\p{L}\p{M}\p{N}\'’‘ʼʿʾ`-])~iu', $text) === 1
        // Tek harfli kısaltıcılar (t.me/…) ancak yolla birlikte kesinleşir.
        || preg_match('~[\p{L}\p{N}]\.(?:' . $tld . '|sa|to|in|us|ai|cc)/[^\s]~iu', $text) === 1;
}

// Hata nedenini döndürür; geçerliyse null döner ve $value temizlenmiş olur.
function hatim_check_text(mixed &$value, int $max): ?string
{
    if ($value === null) {
        return 'required';
    }
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return 'invalid';
    }
    $value = hatim_clean_text($value);
    // Yalnız görünmez karakterlerden oluşan ad da boştur.
    if (!preg_match('/[^\p{Z}\p{Cf}\p{Co}\p{M}\x{115F}\x{1160}\x{2800}\x{3164}\x{FFA0}]/u', $value)) {
        return 'required';
    }
    if (mb_strlen($value, 'UTF-8') > $max) {
        return 'too_long';
    }
    return hatim_has_link($value) ? 'link' : null;
}

function hatim_check_date(mixed $value): ?string
{
    if ($value === null || $value === '') {
        return 'required';
    }
    if (
        !is_string($value)
        || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $value, $m)
        || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])
    ) {
        return 'date';
    }
    // Kullanıcının bugünü UTC'den bir gün geri de ileri de olabilir.
    $latest = hatim_date('+1 year', hatim_date('+1 day'));
    return $value < hatim_date('-1 day') || $value > $latest ? 'date' : null;
}
