<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

function trainerCheck(bool $valid): void
{
    if (!$valid) {
        throw new AccountProblem(422, 'invalidRequest');
    }
}

function trainerStrings(mixed $values, int $limit, int $length = 128): void
{
    trainerCheck(is_array($values) && array_is_list($values) && count($values) <= $limit);
    foreach ($values as $value) {
        trainerCheck(is_string($value) && strlen($value) <= $length);
    }
}

function validateTrainerSnapshot(string $section, mixed $state): void
{
    trainerCheck($state instanceof stdClass);
    if ($section === 'words') {
        trainerCheck(in_array($state->kind ?? null, ['daily', 'new', 'review'], true)
            && in_array($state->goal ?? null, [10, 20, 30, 40, 50, 100], true)
            && is_string($state->day ?? null) && preg_match('/^\d{4}-\d{2}-\d{2}$/D', $state->day)
            && is_int($state->turn ?? null) && $state->turn >= 0 && is_bool($state->revealed ?? null)
            && is_string($state->draft ?? null) && strlen($state->draft) <= 4096);
        trainerStrings($state->ids ?? null, 5000);
        trainerStrings($state->touched ?? null, 5000);
        trainerStrings($state->wrong ?? null, 4, 4096);
        trainerStrings($state->choices ?? [], 4, 4096);
        foreach (['lastActivityAt', 'dayEndsAt'] as $timestamp) {
            if (property_exists($state, $timestamp)) {
                trainerCheck(is_int($state->$timestamp) && $state->$timestamp > 0 && $state->$timestamp <= 9999999999999);
            }
        }
        if (property_exists($state, 'notice')) {
            $notice = $state->notice;
            trainerCheck($state->kind === 'daily' && $notice instanceof stdClass
                && in_array($notice->total ?? null, [10, 20, 30, 40, 50, 100], true)
                && is_int($notice->done ?? null) && $notice->done >= 0 && $notice->done < $notice->total);
        }
        $ids = array_fill_keys($state->ids, true);
        trainerCheck(count($ids) === count($state->ids) && is_array($state->pending ?? null)
            && array_is_list($state->pending) && count($state->pending) <= 2 * count($ids));
        $seen = [];
        foreach ($state->pending as $item) {
            trainerCheck(is_string($item->id ?? null) && isset($ids[$item->id])
                && in_array($item->direction ?? null, ['ru-en', 'en-ru'], true)
                && is_int($item->needed ?? null) && $item->needed >= 1
                && !isset($seen[$item->id][$item->direction]));
            $seen[$item->id][$item->direction] = true;
        }
        return;
    }

    $round = $state->round ?? null;
    trainerCheck(($round->version ?? null) === 2 && is_string($round->seriesId ?? null)
        && is_int($round->page ?? null) && $round->page >= 0 && is_bool($round->finished ?? null)
        && ($round->answers ?? null) instanceof stdClass && ($state->history ?? null) instanceof stdClass
        && ($state->seen ?? null) instanceof stdClass);
    trainerStrings($round->order ?? null, 100);
    trainerCheck($round->page < count($round->order));
    foreach ($round->order as $id) {
        $answer = $round->answers->{$id} ?? null;
        trainerCheck(is_bool($answer->solved ?? null));
        trainerStrings($answer->wrong ?? null, 32, 4096);
        trainerStrings($answer->choices ?? null, 32, 4096);
    }
    foreach ($state->seen as $questions) {
        trainerStrings($questions, 5000);
    }
    foreach ($state->history as $day => $record) {
        trainerCheck(is_string($day) && preg_match('/^\d{4}-\d{2}-\d{2}$/D', $day)
            && is_int($record->correct ?? null) && is_int($record->total ?? null)
            && $record->total >= $record->correct && $record->correct >= 0);
    }
}

// AccountApi holds the user lock for the entire transaction. Check the revision
// before processing grades so a stale tab can neither rewind a round nor grade twice.
function trainerSession(PDO $db, string $userId, array $body): array
{
    $language = $body['language'] ?? null;
    $section = $body['section'] ?? null;
    $base = $body['revision'] ?? null;
    trainerCheck(in_array($language, TRAINER_LANGUAGES, true)
        && in_array($section, ['words', 'grammar'], true) && is_int($base) && $base >= -1);
    $row = query($db, 'SELECT revision, mutation_id FROM trainer_sessions
        WHERE user_id = ? AND language = ? AND section = ? FOR UPDATE', $userId, $language, $section)->fetch(PDO::FETCH_ASSOC);
    $revision = (int) ($row['revision'] ?? 0);
    $result = ['revision' => $revision];
    if ($section === 'words') {
        $preferences = languagePreferences($db, $userId);
        $result['goal'] = $preferences['languageSettings']->{$language}['dailyWordGoal'] ?? $preferences['dailyWordGoal'];
    }
    if (isset($body['mutation'])) {
        $mutation = $body['mutation'];
        trainerCheck(is_string($mutation) && preg_match('/^[a-f0-9-]{36}$/D', $mutation) && $base >= 0);
        if ($mutation === ($row['mutation_id'] ?? null)) {
            return $result + ['accepted' => true];
        }
        if ($base === $revision) {
            $state = $body['state'] ?? null;
            validateTrainerSnapshot($section, $state);
            $attempts = $body['attempts'] ?? [];
            trainerCheck(is_array($attempts) && array_is_list($attempts) && count($attempts) <= 500
                && (!$attempts || $section === 'words'));
            foreach (array_chunk($attempts, 50) as $batch) {
                languageProgress($db, $userId, ['language' => $language, 'attempts' => $batch, 'full' => false]);
            }
            $snapshot = json_encode($state, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            query($db, 'INSERT INTO trainer_sessions (user_id, language, section, revision, mutation_id, snapshot, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(6))
                ON DUPLICATE KEY UPDATE revision = VALUES(revision), mutation_id = VALUES(mutation_id),
                snapshot = VALUES(snapshot), updated_at = VALUES(updated_at)',
                $userId, $language, $section, $revision + 1, $mutation, $snapshot);
            return ['revision' => $revision + 1, 'accepted' => true] + $result;
        }
        $result['accepted'] = false;
    } elseif ($revision === $base) {
        return $result;
    }
    $result['state'] = $row ? json_decode(query($db, 'SELECT snapshot FROM trainer_sessions
        WHERE user_id = ? AND language = ? AND section = ?', $userId, $language, $section)->fetchColumn(),
        false, 32, JSON_THROW_ON_ERROR) : null;
    if ($section === 'words') {
        $result += languageProgress($db, $userId, ['language' => $language, 'attempts' => [], 'full' => true]);
    }
    return $result;
}
