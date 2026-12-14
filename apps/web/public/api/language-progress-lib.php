<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

function dailyWordGoal(PDO $db, string $userId): int
{
    return (int) (query($db, 'SELECT daily_word_goal FROM language_preferences WHERE user_id = ?', $userId)->fetchColumn() ?: 20);
}

function saveDailyWordGoal(PDO $db, string $userId, array $body): int
{
    $goal = $body['dailyWordGoal'] ?? null;
    if (!in_array($goal, [10, 20, 30, 40, 50], true)) {
        throw new AccountProblem(422, 'invalidRequest');
    }
    query($db, 'INSERT INTO language_preferences (user_id, daily_word_goal) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE daily_word_goal = VALUES(daily_word_goal)', $userId, $goal);
    return $goal;
}

function languageProgress(PDO $db, string $userId, array $body): array
{
    $language = $body['language'] ?? null;
    $attempts = $body['attempts'] ?? null;
    $full = $body['full'] ?? null;
    if (!in_array($language, ['en', 'fr', 'sr', 'es', 'de', 'zh'], true)
        || !is_array($attempts) || !array_is_list($attempts) || count($attempts) > 50 || !is_bool($full)) {
        throw new AccountProblem(422, 'invalidRequest');
    }

    $ids = [];
    $insert = $db->prepare('INSERT INTO language_word_attempts
        (user_id, language, attempt_key, word_id, studied_on, grade, rated_at, mastered)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE attempt_key = VALUES(attempt_key)');
    foreach ($attempts as $attempt) {
        if (!$attempt instanceof stdClass) {
            throw new AccountProblem(422, 'invalidRequest');
        }
        $id = $attempt->id ?? '';
        $key = $attempt->key ?? '';
        $day = $attempt->day ?? '';
        $level = $attempt->level ?? '';
        $at = $attempt->at ?? null;
        $mastered = $attempt->mastered ?? null;
        $validDay = is_string($day) && preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D', $day, $parts)
            && checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1]);
        if (!is_string($id) || !preg_match('/^[a-z0-9][a-z0-9-]{0,127}$/D', $id)
            || !is_string($key) || !preg_match('/^[a-z0-9][a-z0-9-]{0,149}$/D', $key)
            || !$validDay || !in_array($level, ['Again', 'Hard', 'Good', 'Easy'], true)
            || !is_int($at) || $at < 1 || $at > 9999999999999 || !is_bool($mastered)
            || ($mastered && in_array($level, ['Again', 'Hard'], true))) {
            throw new AccountProblem(422, 'invalidRequest');
        }
        $insert->execute([$userId, $language, $key, $id, $day, $level, $at, (int) $mastered]);
        $ids[$id] = true;
    }

    if (!$full && !$ids) {
        return ['history' => (object) []];
    }
    $wordFilter = $full ? '' : ' AND word_id IN (' . implode(', ', array_fill(0, count($ids), '?')) . ')';
    $select = query($db, "SELECT word_id,
        SUM(grade = 'Again') AS again_count, SUM(grade = 'Hard') AS hard_count,
        SUM(grade = 'Good') AS good_count, SUM(grade = 'Easy') AS easy_count,
        MAX(IF(grade = 'Again', studied_on, NULL)) AS last_again,
        MAX(IF(grade = 'Hard', studied_on, NULL)) AS last_hard,
        MIN(IF(mastered = 1, studied_on, NULL)) AS first_done,
        MAX(IF(mastered = 1, studied_on, NULL)) AS last_done,
        MAX(CONCAT(LPAD(rated_at, 13, '0'), '|', studied_on, '|', grade)) AS last_grade
        FROM language_word_attempts WHERE user_id = ? AND language = ?$wordFilter GROUP BY word_id",
        $userId, $language, ...($full ? [] : array_keys($ids)));
    $history = [];
    while ($row = $select->fetch(PDO::FETCH_ASSOC)) {
        [$at, $day, $level] = explode('|', $row['last_grade']);
        $history[$row['word_id']] = [
            'counts' => [(int) $row['again_count'], (int) $row['hard_count'], (int) $row['good_count'], (int) $row['easy_count']],
            'againDay' => $row['last_again'],
            'hardDay' => $row['last_hard'],
            'firstDone' => $row['first_done'],
            'lastDone' => $row['last_done'],
            'last' => ['at' => (int) $at, 'day' => $day, 'level' => $level],
        ];
    }
    return ['history' => (object) $history];
}
