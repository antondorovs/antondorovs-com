<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

final class AccountProblem extends RuntimeException
{
    public function __construct(public readonly int $status, public readonly string $error)
    {
        parent::__construct($error);
    }
}

function accountConfig(string $path): array
{
    if (!is_file($path)) {
        throw new AccountProblem(503, 'unavailable');
    }
    $config = require $path;
    if (!is_array($config)
        || !in_array($config['environment'] ?? null, ['dev', 'prod'], true)
        || !preg_match('~^https://[a-z0-9.-]+(?::[0-9]+)?$~D', $config['origin'] ?? '')
        || !preg_match('/^[a-f0-9]{64}$/iD', $config['secret'] ?? '')
        || !str_starts_with($config['dsn'] ?? '', 'mysql:')
        || !is_string($config['user'] ?? null) || !is_string($config['password'] ?? null)) {
        throw new AccountProblem(503, 'unavailable');
    }
    return $config;
}

function accountDatabase(array $config): PDO
{
    $db = new PDO($config['dsn'], $config['user'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $db->exec("SET time_zone = '+00:00'");
    return $db;
}

function query(PDO $db, string $sql, mixed ...$values): PDOStatement
{
    $statement = $db->prepare($sql);
    $statement->execute($values);
    return $statement;
}

function transaction(PDO $db, callable $work): mixed
{
    for ($attempt = 0; ; $attempt++) {
        $db->beginTransaction();
        try {
            $result = $work();
            $db->commit();
            return $result;
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            if ($attempt >= 2 || !$error instanceof PDOException
                || !in_array((int) ($error->errorInfo[1] ?? 0), [1205, 1213], true)) {
                throw $error;
            }
            usleep(random_int(10000, 50000));
        }
    }
}

function accountUser(PDO $db, string $id, bool $lock = false): array|false
{
    return query($db, 'SELECT *, temporary_password_expires_at > UTC_TIMESTAMP(6) AS temp_valid
        FROM users WHERE id = ?' . ($lock ? ' FOR UPDATE' : ''), $id)->fetch(PDO::FETCH_ASSOC);
}

function asUtc(?string $value): ?string
{
    return $value === null ? null : str_replace(' ', 'T', substr($value, 0, 23)) . 'Z';
}

function publicUser(array $user): array
{
    return [
        'name' => $user['name'],
        'nickname' => $user['nickname'],
        'email' => $user['email'],
        'phone' => $user['phone'],
        'createdAt' => asUtc($user['created_at']),
        'lastLoginAt' => asUtc($user['last_login_at']),
        'mustChangePassword' => (bool) $user['must_change_password'],
    ];
}

function accountString(array $body, string $key, int $maxBytes, string $error): string
{
    $value = $body[$key] ?? '';
    if (!is_string($value) || strlen($value) > $maxBytes || str_contains($value, "\0")) {
        throw new AccountProblem(422, $error);
    }
    return $value;
}

function profileValue(array $body, string $field): ?string
{
    $error = 'invalid' . ucfirst($field);
    $value = trim(accountString($body, $field, 1024, $error));
    if ($value === '' && $field !== 'nickname') {
        return null;
    }
    switch ($field) {
        case 'name':
            $valid = preg_match('/^[^\p{Cc}]{1,100}$/uD', $value);
            break;
        case 'nickname':
            $valid = preg_match('/^[A-Za-z][A-Za-z0-9_-]{2,23}$/D', $value);
            break;
        case 'email':
            $value = strtolower($value);
            $valid = strlen($value) <= 254 && filter_var($value, FILTER_VALIDATE_EMAIL);
            break;
        case 'phone':
            $value = preg_replace('/[ ().-]/', '', $value);
            if (str_starts_with($value, '00')) {
                $value = '+' . substr($value, 2);
            }
            $valid = preg_match('/^\+[1-9][0-9]{6,14}$/D', $value);
            break;
        default:
            throw new AccountProblem(422, 'invalidRequest');
    }
    if (!$valid) {
        throw new AccountProblem(422, $error);
    }
    return $value;
}

function accountPasswordMinimum(string $environment): int
{
    return $environment === 'dev' ? 1 : 15;
}

function newPassword(array $body, int $minimumLength): string
{
    $password = accountString($body, 'password', 4096, 'invalidPassword');
    $length = preg_match_all('/./us', $password);
    if ($length === false || $length < $minimumLength || $length > 1024) {
        throw new AccountProblem(422, 'invalidPassword');
    }
    if ($password !== accountString($body, 'confirmation', 4096, 'passwordMismatch')) {
        throw new AccountProblem(422, 'passwordMismatch');
    }
    return $password;
}

function bcryptInput(string $password): string
{
    return base64_encode(hash('sha384', "antondorovs password v1\0" . $password, true));
}

function accountPasswordHash(string $password): string
{
    if (in_array('argon2id', password_algos(), true)) {
        return password_hash($password, PASSWORD_ARGON2ID);
    }
    return 'bcrypt-sha384:' . password_hash(bcryptInput($password), PASSWORD_BCRYPT, ['cost' => 12]);
}

function accountPasswordMatches(string $password, string $hash): bool
{
    $prefix = 'bcrypt-sha384:';
    return str_starts_with($hash, $prefix)
        ? password_verify(bcryptInput($password), substr($hash, strlen($prefix)))
        : password_verify($password, $hash);
}

function duplicateProfileField(PDOException $error): never
{
    if ((int) ($error->errorInfo[1] ?? 0) === 1062) {
        foreach (['nickname', 'email', 'phone'] as $field) {
            if (str_contains($error->errorInfo[2] ?? '', 'uq_users_' . $field)) {
                throw new AccountProblem(409, $field . 'Taken');
            }
        }
    }
    throw $error;
}

function limitAccountAction(PDO $db, array $config, string $scope, string $key, int $maximum, int $seconds): void
{
    $hash = hash_hmac('sha256', $scope . "\0" . $key, hex2bin($config['secret']), true);
    $bucket = intdiv(time(), $seconds);
    $expires = gmdate('Y-m-d H:i:s', ($bucket + 2) * $seconds);
    $hits = transaction($db, static function () use ($db, $hash, $bucket, $expires, $maximum) {
        query($db, 'INSERT INTO account_rate_limits (scope_hash, bucket, hits, expires_at) VALUES (?, ?, 1, ?)
            ON DUPLICATE KEY UPDATE hits = LEAST(hits + 1, ?)', $hash, $bucket, $expires, $maximum + 1);
        return (int) query($db, 'SELECT hits FROM account_rate_limits WHERE scope_hash = ? AND bucket = ?',
            $hash, $bucket)->fetchColumn();
    });
    if ($hits > $maximum) {
        throw new AccountProblem(429, 'rateLimited');
    }
}

function revokeUserSessions(PDO $db, string $id): void
{
    query($db, 'UPDATE sessions SET revoked_at = UTC_TIMESTAMP(6) WHERE user_id = ? AND revoked_at IS NULL', $id);
}
