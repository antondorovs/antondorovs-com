<?php
declare(strict_types=1);

require __DIR__ . '/account-lib.php';
require __DIR__ . '/game-records-lib.php';
require __DIR__ . '/language-progress-lib.php';
require __DIR__ . '/trainer-session-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

function sessionCookie(string $name, string $token, int $expires): void
{
    setcookie($name, $token, [
        'expires' => $expires,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

final class AccountApi
{
    private string $cookieName;
    private string $token;
    private string $sessionHash;
    private int $minimumPasswordLength;

    public function __construct(private PDO $db, private array $config)
    {
        $this->cookieName = '__Host-advs-account-' . $config['environment'];
        $token = $_COOKIE[$this->cookieName] ?? '';
        $this->token = is_string($token) && preg_match('/^[a-f0-9]{64}$/D', $token) ? $token : '';
        $this->sessionHash = hash('sha256', $this->token, true);
        $this->minimumPasswordLength = accountPasswordMinimum();
    }

    public function dispatch(string $action, array $body): array
    {
        if ($action === 'leaderboards') {
            return ['leaderboards' => leaderboards($this->db)];
        }
        if ($action === 'me') {
            $user = $this->sessionUser();
            return $user
                ? $this->sessionResponse($user, $this->token)
                : ['user' => null, 'minimumPasswordLength' => $this->minimumPasswordLength];
        }
        if ($action === 'register' || $action === 'login') {
            return $this->authenticate($action, $body);
        }

        $user = $this->sessionUser();
        if (!$user) {
            throw new AccountProblem(401, 'signedOut');
        }
        $id = (string) $user['id'];
        if (!hash_equals($this->csrf($this->token), $_SERVER['HTTP_X_ACCOUNT_CSRF'] ?? '')) {
            throw new AccountProblem(403, 'sessionChanged');
        }
        if (!in_array($action, ['logout', 'password'], true)) {
            $this->requirePersonalPassword($user);
        }
        if ($action === 'records') {
            return ['records' => personalRecords($this->db, $id)];
        }

        if (in_array($action, ['roundStart', 'roundProgress', 'roundFinish'], true)) {
            $scope = $action === 'roundProgress' ? 'roundFinish' : $action;
            limitAccountAction($this->db, $this->config, $scope, $id, 60, 60);
        } elseif ($action === 'trainerSession') {
            limitAccountAction($this->db, $this->config, $action, $id, 360, 60);
        } elseif ($action === 'languageProgress') {
            limitAccountAction($this->db, $this->config, $action, $id, 120, 60);
        } elseif (in_array($action, ['profile', 'password', 'deleteAccount', 'languageGoal'], true)) {
            limitAccountAction($this->db, $this->config, 'profile', $id, 20, 600);
        }

        $result = transaction($this->db, function () use ($action, $id, $body) {
            // All account mutations lock the user first, then the session or round.
            accountUser($this->db, $id, true);
            $user = $this->sessionUser(true);
            if (!$user) {
                throw new AccountProblem(401, 'signedOut');
            }
            if (!in_array($action, ['logout', 'password'], true)) {
                $this->requirePersonalPassword($user);
            }
            return match ($action) {
                'logout' => $this->revokeCurrentSession(),
                'profile' => ['user' => $this->userProfile($this->editProfile($user, $body))],
                'languageGoal' => ['user' => $this->trainerProfile($user) + saveLanguagePreferences($this->db, $id, $body)],
                'password' => $this->changePassword($user, $body),
                'deleteAccount' => $this->deleteAccount($user, $body),
                'trainerSession' => trainerSession($this->db, $id, $body),
                'languageProgress' => languageProgress($this->db, $id, $body),
                'roundStart' => createGameRound($this->db, $this->sessionHash, $body),
                'roundFinish', 'roundProgress' => submitGameRound($this->db, $this->sessionHash, $id, $body, $action === 'roundProgress'),
            };
        });
        if ($action === 'logout' || $action === 'deleteAccount') {
            sessionCookie($this->cookieName, '', 1);
        } elseif ($action === 'password') {
            return $this->deliverSession($result);
        }
        return $result;
    }

    private function sessionUser(bool $lock = false): array|false
    {
        if ($this->token === '') {
            return false;
        }
        return query($this->db, 'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP(6)
            AND (u.must_change_password = 0 OR u.temporary_password_expires_at > UTC_TIMESTAMP(6))'
            . ($lock ? ' FOR UPDATE' : ''), $this->sessionHash)->fetch(PDO::FETCH_ASSOC);
    }

    private function csrf(string $token): string
    {
        return hash_hmac('sha256', 'csrf:' . $token, hex2bin($this->config['secret']));
    }

    private function sessionResponse(array $user, string $token): array
    {
        $profile = $user['must_change_password']
            ? ['nickname' => $user['nickname'], 'mustChangePassword' => true]
            : $this->userProfile($user);
        return [
            'user' => $profile,
            'csrf' => $this->csrf($token),
            'minimumPasswordLength' => $this->minimumPasswordLength,
        ];
    }

    private function trainerProfile(array $user): array
    {
        return publicUser($user) + ['practiceKey' => hash_hmac('sha256', 'practice:' . $user['id'], hex2bin($this->config['secret']))];
    }

    private function userProfile(array $user): array
    {
        return $this->trainerProfile($user) + languagePreferences($this->db, (string) $user['id']);
    }

    private function issueSession(array $user): array
    {
        $token = bin2hex(random_bytes(32));
        $expires = $user['must_change_password']
            ? strtotime($user['temporary_password_expires_at'] . ' UTC')
            : time() + 14 * 86400;
        query($this->db, 'INSERT INTO sessions (token_hash, user_id, created_at, expires_at)
            VALUES (?, ?, UTC_TIMESTAMP(6), ?)', hash('sha256', $token, true), $user['id'], gmdate('Y-m-d H:i:s', $expires));
        return [$user, $token, $expires];
    }

    private function deliverSession(array $session): array
    {
        [$user, $token, $expires] = $session;
        sessionCookie($this->cookieName, $token, $expires);
        return $this->sessionResponse($user, $token);
    }

    private function revokeCurrentSession(): array
    {
        query($this->db, 'UPDATE sessions SET revoked_at = UTC_TIMESTAMP(6) WHERE token_hash = ?', $this->sessionHash);
        return ['user' => null];
    }

    private function requirePersonalPassword(array $user): void
    {
        if ($user['must_change_password']) {
            throw new AccountProblem(403, 'passwordRequired');
        }
    }

    private function authenticate(string $action, array $body): array
    {
        if ($this->sessionUser()) {
            throw new AccountProblem(409, 'sessionChanged');
        }
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $registration = $action === 'register';
        limitAccountAction($this->db, $this->config, $action, $ip, $registration ? 8 : 40, 900);

        if ($registration) {
            $session = $this->register($body);
        } else {
            $session = $this->login($body);
        }
        return $this->deliverSession($session);
    }

    private function register(array $body): array
    {
        $name = profileValue($body, 'name');
        $nickname = profileValue($body, 'nickname');
        $country = profileValue($body, 'country');
        $email = profileValue($body, 'email');
        $phone = profileValue($body, 'phone');
        $hash = accountPasswordHash(newPassword($body, $this->minimumPasswordLength));
        try {
            return transaction($this->db, function () use ($name, $nickname, $country, $email, $phone, $hash) {
                query($this->db, 'INSERT INTO users (name, nickname, nickname_key, country, email, phone,
                    password_hash, created_at, updated_at, last_login_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))',
                    $name, $nickname, strtolower($nickname), $country, $email, $phone, $hash);
                return $this->issueSession(accountUser($this->db, $this->db->lastInsertId()));
            });
        } catch (PDOException $error) {
            duplicateProfileField($error);
        }
    }

    private function login(array $body): array
    {
        $identifier = trim(accountString($body, 'identifier', 1024, 'invalidIdentifier'));
        $password = accountString($body, 'password', 4096, 'invalidLogin');
        $columns = str_contains($identifier, '@') ? ['email' => 'email'] : ['nickname' => 'nickname_key', 'phone' => 'phone'];
        $identifiers = [];
        foreach ($columns as $field => $column) {
            try {
                $key = profileValue([$field => $identifier], $field, forLogin: true);
            } catch (AccountProblem) {
                continue;
            }
            if ($key !== null) {
                $identifiers[$column] = strtolower($key);
            }
        }
        if ($identifiers === []) {
            throw new AccountProblem(422, 'invalidIdentifier');
        }
        if ($password === '') {
            throw new AccountProblem(422, 'invalidLogin');
        }
        $found = false;
        foreach ($identifiers as $column => $key) {
            $found = query($this->db, "SELECT id, password_hash FROM users WHERE $column = ?", $key)->fetch(PDO::FETCH_ASSOC);
            if ($found) {
                break;
            }
        }
        // Limit attempts against the account across all its login identifiers.
        limitAccountAction($this->db, $this->config, 'login-identifier',
            $found ? 'user:' . $found['id'] : $column . ':' . $key, 15, 900);
        $dummy = '$argon2id$v=19$m=65536,t=4,p=1$d0NHZUxRdjBNN0Y0NlNPNg$Th1+oz+Hv4GEYQEHW/u3CY7Sbb11HEuVFmD7JByVeR4';
        if (!in_array('argon2id', password_algos(), true)) {
            $dummy = 'bcrypt-sha384:$2y$12$' . str_repeat('A', 53);
        }
        $matches = accountPasswordMatches($password, $found['password_hash'] ?? $dummy);
        if (!$found) {
            throw new AccountProblem(401, 'accountNotFound');
        }
        if (!$matches) {
            throw new AccountProblem(401, 'invalidLogin');
        }
        return transaction($this->db, function () use ($found, $column, $key) {
            $id = (string) $found['id'];
            $user = accountUser($this->db, $id, true);
            if (!$user || $user['password_hash'] !== $found['password_hash'] || $user[$column] !== $key
                || ($user['must_change_password'] && !$user['temp_valid'])) {
                throw new AccountProblem(401, 'invalidLogin');
            }
            query($this->db, 'UPDATE users SET last_login_at = UTC_TIMESTAMP(6) WHERE id = ?', $id);
            return $this->issueSession(accountUser($this->db, $id));
        });
    }

    private function verifyCurrentPassword(array $user, array $body): string
    {
        $password = accountString($body, 'currentPassword', 4096, 'invalidCurrentPassword');
        if (!accountPasswordMatches($password, $user['password_hash'])) {
            throw new AccountProblem(422, 'invalidCurrentPassword');
        }
        return $password;
    }

    private function editProfile(array $user, array $body): array
    {
        $allowed = ['name', 'nickname', 'country', 'email', 'phone'];
        $changes = $body['changes'] ?? null;
        if ($changes instanceof stdClass) {
            $changes = (array) $changes;
        } elseif (is_string($body['field'] ?? null) && array_key_exists('value', $body)) {
            $changes = [$body['field'] => $body['value']];
        }
        if (!is_array($changes) || !$changes || array_diff(array_keys($changes), $allowed)) {
            throw new AccountProblem(422, 'invalidRequest');
        }

        $values = [];
        foreach ($changes as $field => $input) {
            if (!is_string($input)) {
                throw new AccountProblem(422, 'invalidRequest');
            }
            $value = profileValue([$field => $input], $field);
            if ($value !== ($user[$field] ?? null)) {
                $values[$field] = $value;
            }
        }
        if (!$values) {
            return $user;
        }
        if (isset($values['nickname'])) {
            $values['nickname_key'] = strtolower($values['nickname']);
        }
        $assignments = implode(', ', array_map(static fn ($field) => "$field = ?", array_keys($values)));
        try {
            query($this->db, "UPDATE users SET $assignments, updated_at = UTC_TIMESTAMP(6) WHERE id = ?",
                ...[...array_values($values), $user['id']]);
        } catch (PDOException $error) {
            duplicateProfileField($error);
        }
        return accountUser($this->db, (string) $user['id']);
    }

    private function deleteAccount(array $user, array $body): array
    {
        if (($body['confirm'] ?? false) !== true) {
            throw new AccountProblem(422, 'invalidRequest');
        }
        $this->verifyCurrentPassword($user, $body);
        query($this->db, 'DELETE FROM users WHERE id = ?', $user['id']);
        return ['user' => null];
    }

    private function changePassword(array $user, array $body): array
    {
        $password = newPassword($body, $this->minimumPasswordLength);
        if (accountPasswordMatches($password, $user['password_hash'])) {
            throw new AccountProblem(422, 'passwordReused');
        }
        $id = (string) $user['id'];
        query($this->db, 'UPDATE users SET password_hash = ?, updated_at = UTC_TIMESTAMP(6),
            must_change_password = 0, temporary_password_expires_at = NULL WHERE id = ?', accountPasswordHash($password), $id);
        revokeUserSessions($this->db, $id);
        return $this->issueSession(accountUser($this->db, $id));
    }
}

try {
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if (!$root) {
        throw new AccountProblem(503, 'unavailable');
    }
    $config = accountConfig(dirname($root) . '/account-config.php');
    $secure = in_array(strtolower($_SERVER['HTTPS'] ?? ''), ['on', '1'], true);
    $origin = $config['origin'];
    if (!$secure || 'https://' . strtolower($_SERVER['HTTP_HOST'] ?? '') !== $origin) {
        throw new AccountProblem(403, 'httpsRequired');
    }
    $methods = [
        'me' => 'GET', 'records' => 'GET', 'leaderboards' => 'GET', 'login' => 'POST', 'register' => 'POST',
        'logout' => 'POST', 'profile' => 'POST', 'password' => 'POST', 'deleteAccount' => 'POST',
        'trainerSession' => 'POST', 'languageProgress' => 'POST', 'languageGoal' => 'POST',
        'roundStart' => 'POST', 'roundProgress' => 'POST', 'roundFinish' => 'POST',
    ];
    $action = $_GET['action'] ?? '';
    if (!is_string($action) || !isset($methods[$action])) {
        throw new AccountProblem(404, 'invalidRequest');
    }
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method !== $methods[$action]) {
        header('Allow: ' . $methods[$action]);
        throw new AccountProblem(405, 'invalidRequest');
    }
    $body = [];
    if ($method === 'POST') {
        // Origin and the non-CORS JSON request guard anonymous login and registration too.
        if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origin || ($_SERVER['HTTP_X_ACCOUNT_REQUEST'] ?? '') !== '1') {
            throw new AccountProblem(403, 'invalidOrigin');
        }
        if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
            throw new AccountProblem(415, 'invalidRequest');
        }
        $limit = $action === 'trainerSession' ? 1048576 : 16384;
        $json = file_get_contents('php://input', false, null, 0, $limit + 1);
        if (strlen($json) > $limit) {
            throw new AccountProblem(413, 'invalidRequest');
        }
        $decoded = json_decode($json, false, 32);
        if (!$decoded instanceof stdClass) {
            throw new AccountProblem(400, 'invalidRequest');
        }
        $body = (array) $decoded;
    }
    $result = (new AccountApi(accountDatabase($config), $config))->dispatch($action, $body);
    echo json_encode($result, JSON_THROW_ON_ERROR);
} catch (AccountProblem $error) {
    http_response_code($error->status);
    echo json_encode(['error' => $error->error]);
} catch (Throwable $error) {
    error_log('Accounts API failure: ' . get_class($error) . ' (' . $error->getCode() . ')');
    http_response_code(503);
    echo '{"error":"unavailable"}';
}
