<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/../web/public/api/account-lib.php';

function migrationTables(string $sql): array
{
    preg_match_all('/^CREATE TABLE ([a-z_]+)/m', $sql, $matches);
    return $matches[1];
}

function manageSchema(PDO $db, bool $apply): void
{
    $database = $db->query('SELECT DATABASE()')->fetchColumn();
    $lock = 'advs:' . substr(hash('sha256', $database), 0, 55);
    if ($apply && (int) query($db, 'SELECT GET_LOCK(?, 10)', $lock)->fetchColumn() !== 1) {
        throw new RuntimeException('Could not lock migration.');
    }
    try {
        $tables = $db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        printf("Database: %s (%s)\nTables: %s\n", $database, $db->getAttribute(PDO::ATTR_SERVER_VERSION),
            $tables ? implode(', ', $tables) : '(empty)');
        $applied = in_array('advs_account_migrations', $tables, true)
            ? $db->query('SELECT version, checksum FROM advs_account_migrations')->fetchAll(PDO::FETCH_KEY_PAIR)
            : [];
        $pending = [];
        foreach (glob(__DIR__ . '/migrations/*.sql') as $path) {
            $version = basename($path);
            $sql = str_replace("\r\n", "\n", file_get_contents($path));
            $checksum = hash('sha256', $sql);
            $expected = migrationTables($sql);
            if (isset($applied[$version])) {
                printf("Applied: %s\n", $version);
                if ($applied[$version] !== $checksum || array_diff($expected, $tables)) {
                    throw new RuntimeException('Applied migration differs from expected: ' . $version);
                }
                continue;
            }
            printf("Pending: %s\n", $version);
            if ($overlap = array_intersect($expected, $tables)) {
                throw new RuntimeException('Existing tables require inspection before migration: ' . implode(', ', $overlap));
            }
            $pending[$version] = [$sql, $checksum];
        }
        if (!$apply || !$pending) {
            return;
        }
        $db->exec('CREATE TABLE IF NOT EXISTS advs_account_migrations (
            version VARCHAR(100) CHARACTER SET ascii NOT NULL PRIMARY KEY,
            checksum CHAR(64) CHARACTER SET ascii NOT NULL,
            applied_at DATETIME(6) NOT NULL
        ) ENGINE=InnoDB');
        foreach ($pending as $version => [$sql, $checksum]) {
            $applyMigration = static function () use ($db, $sql, $version, $checksum): void {
                foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
                    $db->exec($statement);
                }
                query($db, 'INSERT INTO advs_account_migrations VALUES (?, ?, UTC_TIMESTAMP(6))', $version, $checksum);
            };
            // Data migrations contain only transactional statements. Include the checksum in the same commit.
            if (str_ends_with($version, '.data.sql')) {
                transaction($db, $applyMigration);
            } else {
                $applyMigration();
            }
            printf("Applied: %s\n", $version);
        }
    } finally {
        if ($apply) {
            query($db, 'SELECT RELEASE_LOCK(?)', $lock);
        }
    }
}

function resetPassword(PDO $db, string $nickname, string $operator): void
{
    $key = strtolower(profileValue(['nickname' => $nickname], 'nickname'));
    $operator = profileValue(['name' => $operator], 'name');
    if ($operator === null) {
        throw new RuntimeException('Supply an operator identifier.');
    }
    $temporary = rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    $hash = accountPasswordHash($temporary);
    transaction($db, function () use ($db, $key, $operator, $hash) {
        $id = query($db, 'SELECT id FROM users WHERE nickname_key = ? FOR UPDATE', $key)->fetchColumn();
        if ($id === false) {
            throw new RuntimeException('Unknown nickname.');
        }
        query($db, 'UPDATE users SET password_hash = ?, must_change_password = 1, updated_at = UTC_TIMESTAMP(6),
            temporary_password_expires_at = UTC_TIMESTAMP(6) + INTERVAL 30 MINUTE WHERE id = ?', $hash, $id);
        revokeUserSessions($db, (string) $id);
        query($db, 'INSERT INTO password_reset_audit (user_id, operator_name, performed_at) VALUES (?, ?, UTC_TIMESTAMP(6))',
            $id, $operator);
    });
    fwrite(STDERR, "Temporary password expires in 30 minutes. Share securely. Do not log stdout.\n");
    fwrite(STDOUT, $temporary . PHP_EOL);
}

try {
    $command = $argv[2] ?? '';
    if (count($argv) !== ($command === 'reset-password' ? 5 : 3)
        || !in_array($command, ['status', 'migrate', 'reset-password', 'cleanup'], true)) {
        throw new RuntimeException('Usage: php manage.php /private/account-config.php status|migrate|cleanup|reset-password [nickname operator]');
    }
    $db = accountDatabase(accountConfig($argv[1]));
    match ($command) {
        'status' => manageSchema($db, false),
        'migrate' => manageSchema($db, true),
        'reset-password' => resetPassword($db, $argv[3], $argv[4]),
        'cleanup' => (function () use ($db) {
            $db->exec('DELETE FROM account_rate_limits WHERE expires_at <= UTC_TIMESTAMP()');
            $db->exec('DELETE FROM game_rounds WHERE expires_at <= UTC_TIMESTAMP(6)');
            $db->exec('DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP(6) OR revoked_at <= UTC_TIMESTAMP(6) - INTERVAL 1 DAY');
        })(),
    };
} catch (PDOException $error) {
    fwrite(STDERR, 'Database operation failed (SQLSTATE ' . $error->getCode() . '). Check database, permissions and migration status.' . PHP_EOL);
    exit(1);
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
