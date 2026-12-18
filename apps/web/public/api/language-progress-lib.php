<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

const TRAINER_LANGUAGES = ['en', 'fr', 'sr', 'es', 'de', 'zh'];

function languagePreferences(PDO $db, string $userId): array
{
    $row = query($db, 'SELECT daily_word_goal, autoplay FROM language_preferences WHERE user_id = ?', $userId)->fetch(PDO::FETCH_ASSOC);
    $courses = [];
    $saved = query($db, 'SELECT language, daily_word_goal, voice_mode, autoplay FROM language_course_preferences WHERE user_id = ?', $userId);
    foreach ($saved->fetchAll(PDO::FETCH_ASSOC) as $course) {
        $courses[$course['language']] = array_filter([
            'dailyWordGoal' => $course['daily_word_goal'] === null ? null : (int) $course['daily_word_goal'],
            'voiceMode' => $course['voice_mode'],
            'autoplay' => $course['autoplay'] === null ? null : (bool) $course['autoplay'],
        ], static fn ($value) => $value !== null);
    }
    return [
        'dailyWordGoal' => (int) ($row['daily_word_goal'] ?? 20),
        'autoplayWords' => (bool) ($row['autoplay'] ?? 1),
        'languageSettings' => (object) $courses,
    ];
}

function saveLanguagePreferences(PDO $db, string $userId, array $body): array
{
    $goal = $body['dailyWordGoal'] ?? null;
    $autoplay = $body['autoplayWords'] ?? null;
    $hasGoal = array_key_exists('dailyWordGoal', $body);
    $hasAutoplay = array_key_exists('autoplayWords', $body);
    $wordGoals = [10, 20, 30, 50, 100];
    $settings = array_key_exists('languageSettings', $body) ? $body['languageSettings'] : [];
    if (!is_array($settings) || !array_is_list($settings) || count($settings) > count(TRAINER_LANGUAGES)
        || (!$settings && !$hasGoal && !$hasAutoplay) || ($hasGoal && !in_array($goal, $wordGoals, true))
        || ($hasAutoplay && !is_bool($autoplay))) {
        throw new AccountProblem(422, 'invalidRequest');
    }
    $courses = [];
    foreach ($settings as $course) {
        if (!$course instanceof stdClass || !in_array($course->language ?? null, TRAINER_LANGUAGES, true)
            || isset($courses[$course->language])) {
            throw new AccountProblem(422, 'invalidRequest');
        }
        $courseGoal = $course->dailyWordGoal ?? null;
        $voice = $course->voiceMode ?? null;
        $courseAutoplay = $course->autoplay ?? null;
        if (($courseGoal === null && $voice === null && $courseAutoplay === null)
            || (property_exists($course, 'autoplay') && !is_bool($courseAutoplay))
            || (property_exists($course, 'dailyWordGoal') && !in_array($courseGoal, $wordGoals, true))
            || (property_exists($course, 'voiceMode') && !in_array($voice, ['male', 'female', 'combo'], true))) {
            throw new AccountProblem(422, 'invalidRequest');
        }
        $courses[$course->language] = [$courseGoal, $voice, $courseAutoplay === null ? null : (int) $courseAutoplay];
    }
    if ($hasGoal || $hasAutoplay) {
        $autoplay = $autoplay === null ? null : (int) $autoplay;
        query($db, 'INSERT INTO language_preferences (user_id, daily_word_goal, autoplay) VALUES (?, COALESCE(?, 20), COALESCE(?, 1))
            ON DUPLICATE KEY UPDATE daily_word_goal = COALESCE(?, daily_word_goal), autoplay = COALESCE(?, autoplay)',
            $userId, $goal, $autoplay, $goal, $autoplay);
    }
    foreach ($courses as $language => [$courseGoal, $voice, $courseAutoplay]) {
        query($db, 'INSERT INTO language_course_preferences (user_id, language, daily_word_goal, voice_mode, autoplay) VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE daily_word_goal = COALESCE(?, daily_word_goal), voice_mode = COALESCE(?, voice_mode),
                autoplay = COALESCE(?, autoplay)',
            $userId, $language, $courseGoal, $voice, $courseAutoplay, $courseGoal, $voice, $courseAutoplay);
    }
    return languagePreferences($db, $userId);
}

// The previous account endpoint stays compatible while the release is being published.
function dailyWordGoal(PDO $db, string $userId): int
{
    return languagePreferences($db, $userId)['dailyWordGoal'];
}

function saveDailyWordGoal(PDO $db, string $userId, array $body): int
{
    return saveLanguagePreferences($db, $userId, $body)['dailyWordGoal'];
}

function languageProgress(PDO $db, string $userId, array $body): array
{
    $language = $body['language'] ?? null;
    $attempts = $body['attempts'] ?? null;
    $full = $body['full'] ?? null;
    if (!in_array($language, TRAINER_LANGUAGES, true)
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
