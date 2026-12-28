<?php
// Ortak hatim bakım betiği. Sözleşme: docs/ezan-hatim.md

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

const BACKUP_KEEP_DAYS = 7;
const HELP = <<<'TEXT'
Ortak hatim bakım betiği

Kullanım: php manage.php <komut>

  init                  Veritabanı klasörünü (0750) ve veritabanını (0640) açar
  cleanup               Bitişinden 30 gün geçen hatimleri veritabanından ve yedeklerden,
                        7 günden eski yedekleri klasörden siler
  backup                <veritabanı klasörü>/backups/hatim-YYYYMMDD-HHMMSS.sqlite yedeğini alır (UTC)
  restore <dosya> --yes Yedeği denetler, şimdiki veriyi yedeklere ayırır, yedeği geri yükler
  show <kod>            Bir hatmi ve cüzlerini gösterir (adlar dahil)
  delete <kod> --yes    Bir hatmi siler (yedeklerde en çok 7 gün daha kalır)
  stats                 Yalnız sayılar: hatim, tamamlanan, hatim başına ortalama katılımcı

Ortam değişkenleri:
  EZAN_HATIM_DB         Veritabanı yolu (varsayılan /var/lib/ezan-hatim/hatim.sqlite)
  EZAN_HATIM_LIB        ezan-hatim-lib.php yolu (varsayılan ../../public/api/ezan-hatim-lib.php)

Komutları web sunucusunun kullanıcısıyla çalıştırın: sudo -u www-data php manage.php …

TEXT;

function fail(string $message): never
{
    fwrite(STDERR, 'Hata: ' . $message . PHP_EOL);
    exit(1);
}

function say(string $message): void
{
    echo $message, PHP_EOL;
}

function backup_dir(): string
{
    return dirname(hatim_db_path()) . '/backups';
}

// Yalnız bu betiğin adlandırdığı düz dosyalar; bağlantılar ve başka dosyalar hiç ele alınmaz.
function backup_files(): array
{
    $files = [];
    foreach (is_dir(backup_dir()) ? scandir(backup_dir()) : [] as $entry) {
        $path = backup_dir() . '/' . $entry;
        if (preg_match('/^hatim-(\d{8}-\d{6})\.sqlite$/D', $entry, $m) && is_file($path) && !is_link($path)) {
            $time = DateTimeImmutable::createFromFormat('!Ymd-His', $m[1], new DateTimeZone('UTC'));
            if ($time !== false) {
                $files[$path] = $time->getTimestamp();
            }
        }
    }
    return $files;
}

function new_backup_path(): string
{
    $dir = backup_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0750)) {
        fail('yedek klasörü açılamadı.');
    }
    // Aynı saniyedeki ikinci yedek birincinin üstüne yazmasın.
    for ($time = time(); ; $time++) {
        $path = $dir . '/hatim-' . gmdate('Ymd-His', $time) . '.sqlite';
        if (!file_exists($path)) {
            return $path;
        }
    }
}

function write_backup(PDO $db): string
{
    $path = new_backup_path();
    try {
        hatim_run($db, 'VACUUM INTO ?', [$path]);
        if (!chmod($path, 0640)) {
            throw new RuntimeException();
        }
    } catch (Throwable $e) {
        // Yarım yedek geçerli sanılmasın.
        if (is_file($path)) {
            @unlink($path);
        }
        throw $e;
    }
    return $path;
}

function open_db(): PDO
{
    if (!is_file(hatim_db_path())) {
        fail('veritabanı yok; önce init çalıştırın.');
    }
    return hatim_open() ?? fail('veritabanı açılamadı.');
}

function command_init(): void
{
    $dir = dirname(hatim_db_path());
    if (!is_dir($dir) && !@mkdir($dir, 0750)) {
        fail('klasör açılamadı: ' . $dir);
    }
    if (!@chmod($dir, 0750)) {
        fail('klasör izni ayarlanamadı: ' . $dir);
    }
    $db = hatim_open() ?? fail('veritabanı açılamadı.');
    $db = null;
    chmod(hatim_db_path(), 0640);
    say('Hazır: ' . hatim_db_path());
}

function command_cleanup(): void
{
    $db = open_db();
    $deleted = hatim_delete_expired($db);
    // Silinen adlar WAL dosyasında da kalmasın.
    $db->query('PRAGMA wal_checkpoint(TRUNCATE)')->fetchAll();

    $failed = $removed = 0;
    foreach (backup_files() as $path => $time) {
        // Süresi dolan yedek zaten bütünüyle gidiyor.
        if ($time < time() - BACKUP_KEEP_DAYS * 86400) {
            $ok = @unlink($path);
            foreach (['-wal', '-shm', '-journal'] as $suffix) {
                if (is_file($path . $suffix) && !is_link($path . $suffix)) {
                    $ok = @unlink($path . $suffix) && $ok;
                }
            }
            $ok ? $removed++ : $failed++;
            continue;
        }
        try {
            $backup = hatim_connect($path);
            $backup->query('PRAGMA journal_mode = DELETE')->fetchColumn();
            hatim_delete_expired($backup);
        } catch (Throwable) {
            $failed++;
        }
        $backup = null;
    }

    if ($failed > 0) {
        fail("$deleted hatim, $removed eski yedek silindi; $failed yedek işlenemedi.");
    }
    say("$deleted hatim, $removed eski yedek silindi.");
}

function command_backup(): void
{
    say('Yedek: ' . write_backup(open_db()));
}

// 11 = SQLITE_CORRUPT, 26 = SQLITE_NOTADB; meşgul ya da izinsiz dosya bozuk sayılmaz.
function is_healthy(string $path): bool
{
    try {
        return hatim_connect($path)->query('PRAGMA integrity_check')->fetchColumn() === 'ok';
    } catch (PDOException $e) {
        if (in_array($e->errorInfo[1] ?? null, [11, 26], true)) {
            return false;
        }
        throw $e;
    }
}

function command_restore(?string $file, bool $yes): void
{
    if ($file === null || !is_file($file)) {
        fail('yedek dosyası bulunamadı.');
    }
    $live = hatim_db_path();
    if (realpath($file) === realpath($live)) {
        fail('yedek, kullanılan veritabanının kendisi.');
    }
    if (!is_healthy($file)) {
        fail('yedek bozuk; hiçbir şey değiştirilmedi.');
    }
    $backup = hatim_connect($file);
    if (
        (int) $backup->query('PRAGMA user_version')->fetchColumn() !== HATIM_SCHEMA_VERSION
        || $backup->query('PRAGMA foreign_key_check')->fetch() !== false
    ) {
        fail('dosya bu sürümün hatim yedeği değil; hiçbir şey değiştirilmedi.');
    }
    $count = (int) $backup->query('SELECT COUNT(*) FROM hatim')->fetchColumn();
    $backup = null;
    if (!$yes) {
        fail("yedek sağlam ($count hatim). Geri yüklemek için komutu --yes ile yineleyin.");
    }

    $aside = null;
    if (is_file($live)) {
        if (is_healthy($live)) {
            $aside = write_backup(open_db());
        } else {
            // Yedek kalıbıyla adlandırılır ki temizlik bu dosyayı da 7 gün sonra silsin.
            $aside = new_backup_path();
            foreach (['-wal', '-shm', ''] as $suffix) {
                if (is_file($live . $suffix) && !rename($live . $suffix, $aside . $suffix)) {
                    fail('bozuk veritabanı kenara alınamadı.');
                }
            }
        }
    }

    // Dosya değiştirmek açık bağlantıların WAL'ını karıştırır; satırlar tek işlemde taşınır.
    $db = hatim_open() ?? fail('veritabanı açılamadı.');
    hatim_run($db, 'ATTACH DATABASE ? AS yedek', [realpath($file)]);
    hatim_transaction($db, function () use ($db): void {
        $db->exec('DELETE FROM main.hatim');
        $hatim = 'id, code, admin_hash, title, starter_name, end_date, lang, created_at, completed_at';
        $juz = 'hatim_id, juz, name, owner_hash, taken_at, read_at';
        $db->exec("INSERT INTO main.hatim ($hatim) SELECT $hatim FROM yedek.hatim");
        $db->exec("INSERT INTO main.juz ($juz) SELECT $juz FROM yedek.juz");
    });
    say("$count hatim geri yüklendi." . ($aside === null ? '' : ' Önceki veri: ' . $aside));
}

function command_show(?string $code): void
{
    $db = open_db();
    $hatim = hatim_find($db, (string) $code) ?? fail('hatim bulunamadı.');
    say("{$hatim['code']}  {$hatim['title']}");
    say("Başlatan: {$hatim['starter_name']}  Dil: {$hatim['lang']}  Açılış: {$hatim['created_at']}");
    say("Bitiş: {$hatim['end_date']}  Silinme: " . hatim_delete_date($hatim['end_date'])
        . '  Tamamlanma: ' . ($hatim['completed_at'] ?? '-'));
    foreach (hatim_run($db, 'SELECT * FROM juz WHERE hatim_id = ? ORDER BY juz', [$hatim['id']]) as $row) {
        $status = $row['name'] === null ? 'boş' : ($row['read_at'] === null ? 'alındı' : 'okundu');
        say(sprintf('%2d  %s  %s', $row['juz'], $status, $row['name'] ?? ''));
    }
}

function command_delete(?string $code, bool $yes): void
{
    $db = open_db();
    $hatim = hatim_find($db, (string) $code) ?? fail('hatim bulunamadı.');
    if (!$yes) {
        fail('silmek için komutu --yes ile yineleyin.');
    }
    hatim_run($db, 'DELETE FROM hatim WHERE id = ?', [$hatim['id']]);
    $db->query('PRAGMA wal_checkpoint(TRUNCATE)')->fetchAll();
    say('Silindi: ' . $hatim['code']);
}

function command_stats(): void
{
    $db = open_db();
    $row = $db->query('SELECT COUNT(*) AS total, COUNT(completed_at) AS done FROM hatim')->fetch();
    // owner_hash hatme özgü olduğundan genel DISTINCT, hatim başına ayrı kişileri sayar.
    $people = (int) $db->query('SELECT COUNT(DISTINCT owner_hash) FROM juz')->fetchColumn();
    say('Hatim: ' . $row['total']);
    say('Tamamlanan: ' . $row['done']);
    say('Hatim başına ortalama katılımcı: ' . number_format($row['total'] > 0 ? $people / $row['total'] : 0, 1, '.', ''));
}

$args = array_slice($argv, 1);
$yes = in_array('--yes', $args, true);
$help = array_intersect(['--help', '-h', 'help'], $args) !== [];
$args = array_values(array_diff($args, ['--yes']));
if ($help || $args === []) {
    echo HELP;
    exit($help ? 0 : 1);
}

$lib = getenv('EZAN_HATIM_LIB') ?: __DIR__ . '/../../public/api/ezan-hatim-lib.php';
if (!is_file($lib)) {
    fail('ezan-hatim-lib.php bulunamadı; EZAN_HATIM_LIB ile yolunu verin.');
}
require $lib;

umask(0027);
// Cron tek satır bekliyor; kütüphanenin günlük satırı yerine fail() konuşur.
ini_set('error_log', '/dev/null');

try {
    match ($args[0]) {
        'init' => command_init(),
        'cleanup' => command_cleanup(),
        'backup' => command_backup(),
        'restore' => command_restore($args[1] ?? null, $yes),
        'show' => command_show($args[1] ?? null),
        'delete' => command_delete($args[1] ?? null, $yes),
        'stats' => command_stats(),
        default => fail('bilinmeyen komut; --help yazın.'),
    };
} catch (Throwable $e) {
    fail('işlem tamamlanamadı (' . get_class($e) . ' ' . $e->getCode() . ', satır ' . $e->getLine() . ').');
}
