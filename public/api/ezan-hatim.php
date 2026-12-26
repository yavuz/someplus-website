<?php
// Ortak hatim API'si. Sözleşme: docs/ezan-hatim.md

ini_set('display_errors', '0');
require __DIR__ . '/ezan-hatim-lib.php';

const DEVICE_COOKIE = 'ezan_hatim';
const MAX_BODY = 8192;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
// Cloudflare kuralı HTML'i önbelleğe alıyor; bu yanıtlar kişiye özel.
header('CDN-Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin');
header('X-Robots-Tag: noindex');

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function invalid_field(string $field, string $reason): never
{
    respond(422, ['error' => 'invalid_fields', 'field' => $field, 'reason' => $reason]);
}

set_exception_handler(function (Throwable $e): void {
    hatim_log('istek tamamlanamadı', $e);
    respond(503, ['error' => 'unavailable']);
});

function origin_allowed(): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;
    if ($origin === null || in_array($origin, ['https://someplus.work', 'https://www.someplus.work'], true)) {
        return true;
    }
    // Yerel sunucu ve önizleme: tarayıcı Host başlığını başka siteye uyduramaz.
    $host = (string) ($_SERVER['HTTP_HOST'] ?? '');
    return $host !== '' && in_array($origin, ['http://' . $host, 'https://' . $host], true);
}

function is_local_host(): bool
{
    $host = strtolower((string) preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
    return in_array($host, ['localhost', '127.0.0.1', '[::1]'], true) || str_ends_with($host, '.localhost');
}

function device_cookie(): ?string
{
    $value = $_COOKIE[DEVICE_COOKIE] ?? null;
    return is_string($value) && preg_match('/^[0-9a-f]{32}$/D', $value) ? $value : null;
}

function check_text(array $body, string $field, int $max): string
{
    $value = $body[$field] ?? null;
    $reason = hatim_check_text($value, $max);
    if ($reason !== null) {
        invalid_field($field, $reason);
    }
    return $value;
}

function check_end_date(array $body): string
{
    $reason = hatim_check_date($body['endDate'] ?? null);
    if ($reason !== null) {
        invalid_field('endDate', $reason);
    }
    return $body['endDate'];
}

function check_consent(array $body): void
{
    if (($body['consent'] ?? null) !== true) {
        invalid_field('consent', 'required');
    }
}

function check_juz(array $body): int
{
    $juz = $body['juz'] ?? null;
    if ($juz === null) {
        invalid_field('juz', 'required');
    }
    if (!is_int($juz) || $juz < 1 || $juz > 30) {
        invalid_field('juz', 'invalid');
    }
    return $juz;
}

function check_juz_list(array $body): array
{
    $list = $body['juz'] ?? null;
    if ($list === null || $list === []) {
        invalid_field('juz', 'required');
    }
    if (!is_array($list) || !array_is_list($list) || count($list) > 30) {
        invalid_field('juz', 'invalid');
    }
    foreach ($list as $juz) {
        if (!is_int($juz) || $juz < 1 || $juz > 30) {
            invalid_field('juz', 'invalid');
        }
    }
    $list = array_values(array_unique($list));
    sort($list);
    return $list;
}

function juz_row(PDO $db, int $id, int $juz): array
{
    return hatim_run($db, 'SELECT * FROM juz WHERE hatim_id = ? AND juz = ?', [$id, $juz])->fetch();
}

function state_body(PDO $db, int $id, bool $admin, ?string $device): array
{
    $hatim = hatim_run($db, 'SELECT * FROM hatim WHERE id = ?', [$id])->fetch();
    $owner = hatim_owner_hash($hatim['code'], $device);
    $juz = [];
    foreach (hatim_run($db, 'SELECT * FROM juz WHERE hatim_id = ? ORDER BY juz', [$id]) as $row) {
        $juz[] = [
            'juz' => $row['juz'],
            'status' => $row['name'] === null ? 'empty' : ($row['read_at'] === null ? 'taken' : 'read'),
            'name' => $row['name'],
            'mine' => $owner !== null && $row['owner_hash'] === $owner,
        ];
    }
    return [
        'ok' => true,
        'admin' => $admin,
        'hatim' => [
            'code' => $hatim['code'],
            'title' => $hatim['title'],
            'starter' => $hatim['starter_name'],
            'endDate' => $hatim['end_date'],
            'deleteDate' => hatim_delete_date($hatim['end_date']),
            'lang' => $hatim['lang'],
            'completedAt' => $hatim['completed_at'],
            'ended' => $hatim['end_date'] < hatim_date('today'),
        ],
        'juz' => $juz,
    ];
}

// Hata yanıtına eklenen durumda "ok" bulunmaz.
function error_state(array $state): array
{
    unset($state['ok']);
    return $state;
}

// ---------------------------------------------------------------- İstek

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'method_not_allowed']);
}
if (!origin_allowed()) {
    respond(403, ['error' => 'bad_origin']);
}
$type = strtolower(trim(explode(';', (string) ($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
if ($type !== 'application/json') {
    respond(415, ['error' => 'unsupported_type']);
}

$raw = (string) file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
$body = strlen($raw) <= MAX_BODY && mb_check_encoding($raw, 'UTF-8') ? json_decode($raw, true, 8) : null;
if (!is_array($body)) {
    respond(400, ['error' => 'invalid_body']);
}

$op = $body['op'] ?? null;
if (!in_array($op, ['create', 'state', 'claim', 'read', 'unread', 'release', 'update', 'delete'], true)) {
    respond(400, ['error' => 'unknown_op']);
}

// Alanlar veritabanına dokunmadan önce doğrulanır.
$title = $op === 'create' ? check_text($body, 'title', HATIM_TITLE_MAX) : '';
$name = in_array($op, ['create', 'claim'], true) ? check_text($body, 'name', HATIM_NAME_MAX) : '';
$endDate = in_array($op, ['create', 'update'], true) ? check_end_date($body) : '';
$juzList = $op === 'claim' ? check_juz_list($body) : [];
$juz = in_array($op, ['read', 'unread', 'release'], true) ? check_juz($body) : 0;
if ($op === 'create' && !in_array($body['lang'] ?? null, hatim_languages(), true)) {
    invalid_field('lang', isset($body['lang']) ? 'invalid' : 'required');
}
if (in_array($op, ['create', 'claim'], true)) {
    check_consent($body);
}

$db = hatim_open();
if ($db === null) {
    respond(503, ['error' => 'unavailable']);
}

if ($op === 'create') {
    respond(200, ['ok' => true] + hatim_create($db, $title, $name, $endDate, $body['lang']));
}

$device = device_cookie();
if ($op === 'claim' && $device === null) {
    $device = bin2hex(random_bytes(16));
}

$work = function () use ($db, $body, $op, $device, $name, $juz, $juzList, $endDate): array {
    $code = $body['code'] ?? null;
    $hatim = is_string($code) ? hatim_find($db, $code) : null;
    if ($hatim === null) {
        return [404, ['error' => 'not_found']];
    }
    $id = $hatim['id'];
    $admin = hatim_is_admin($hatim, $body['adminKey'] ?? null);
    $state = fn (): array => state_body($db, $id, $admin, $device);

    if (in_array($op, ['update', 'delete'], true) && !$admin) {
        return [403, ['error' => 'not_allowed']];
    }

    switch ($op) {
        case 'claim':
            $claimed = $conflicts = [];
            foreach ($juzList as $number) {
                $won = hatim_run(
                    $db,
                    'UPDATE juz SET name = ?, owner_hash = ?, taken_at = ?, read_at = NULL
                     WHERE hatim_id = ? AND juz = ? AND name IS NULL',
                    [$name, hatim_owner_hash($hatim['code'], $device), hatim_now(), $id, $number]
                )->rowCount() === 1;
                if ($won) {
                    $claimed[] = $number;
                } else {
                    $conflicts[] = $number;
                }
            }
            if ($claimed === []) {
                return [409, ['error' => 'already_taken', 'conflicts' => $conflicts] + error_state($state())];
            }
            return [200, $state() + ['claimed' => $claimed, 'conflicts' => $conflicts]];

        case 'read':
            if (juz_row($db, $id, $juz)['name'] === null) {
                return [409, ['error' => 'not_taken'] + error_state($state())];
            }
            hatim_run(
                $db,
                'UPDATE juz SET read_at = ? WHERE hatim_id = ? AND juz = ? AND read_at IS NULL',
                [hatim_now(), $id, $juz]
            );
            hatim_run(
                $db,
                'UPDATE hatim SET completed_at = ? WHERE id = ? AND completed_at IS NULL
                 AND (SELECT COUNT(*) FROM juz WHERE hatim_id = ? AND read_at IS NOT NULL) = 30',
                [hatim_now(), $id, $id]
            );
            return [200, $state()];

        case 'unread':
            hatim_run($db, 'UPDATE juz SET read_at = NULL WHERE hatim_id = ? AND juz = ?', [$id, $juz]);
            hatim_run($db, 'UPDATE hatim SET completed_at = NULL WHERE id = ?', [$id]);
            return [200, $state()];

        case 'release':
            $row = juz_row($db, $id, $juz);
            // Boş cüz zaten bırakılmıştır; çift dokunuş hata vermesin.
            if ($row['name'] !== null) {
                $owner = hatim_owner_hash($hatim['code'], $device);
                if (!$admin && ($owner === null || $row['owner_hash'] !== $owner)) {
                    return [403, ['error' => 'not_allowed']];
                }
                hatim_run(
                    $db,
                    'UPDATE juz SET name = NULL, owner_hash = NULL, taken_at = NULL, read_at = NULL
                     WHERE hatim_id = ? AND juz = ?',
                    [$id, $juz]
                );
                hatim_run($db, 'UPDATE hatim SET completed_at = NULL WHERE id = ?', [$id]);
            }
            return [200, $state()];

        case 'update':
            hatim_run($db, 'UPDATE hatim SET end_date = ? WHERE id = ?', [$endDate, $id]);
            return [200, $state()];

        case 'delete':
            hatim_run($db, 'DELETE FROM hatim WHERE id = ?', [$id]);
            return [200, ['ok' => true]];
    }
    return [200, $state()];
};

[$status, $answer] = hatim_transaction($db, $work, $op === 'state' ? 'DEFERRED' : 'IMMEDIATE');

if ($op === 'claim' && $status === 200) {
    setcookie(DEVICE_COOKIE, $device, [
        'expires' => time() + 400 * 86400,
        'path' => '/api/ezan-hatim.php',
        'secure' => !is_local_host(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}
respond($status, $answer);
