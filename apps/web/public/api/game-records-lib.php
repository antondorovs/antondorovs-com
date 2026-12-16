<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

const RECORD_GAMES = [
    'dino' => ['dino_records', ['standard'], 1000000],
    // A 17×15 field starts with one occupied cell. Each fruit adds one cell and up to four points.
    'snake' => ['snake_records', ['normal'], 1016],
    'flappy-bird' => ['flappy_bird_records', ['standard'], 1000000],
    'game-of-life' => ['game_of_life_records', ['20x20', '42x42'], 2000000],
    'tanks' => ['tanks_records', ['solo'], 100000],
    'night-circuit' => ['night_circuit_records', ['standard'], 1000000],
    'ember-court' => ['ember_court_records', ['standard', 'returns'], 1000000],
    'prism-foundry' => ['prism_foundry_records', ['standard'], 1000000],
    'signal-yard' => ['signal_yard_records', ['standard'], 1000000],
    'lantern-relay' => ['lantern_relay_records', ['standard'], 1000000],
];

const LIVE_RECORD_GAMES = ['night-circuit', 'ember-court', 'prism-foundry', 'signal-yard'];

// Keep the API in whole points while the physical storage is upgraded on each host.
const TANKS_STORAGE_FACTOR = "(CASE WHEN EXISTS (
    SELECT 1 FROM advs_account_migrations WHERE version = '005_tanks_single_points.data.sql'
) THEN 1 ELSE 100 END)";

function recordScoreSql(string $game, string $column): string
{
    return $game === 'tanks' ? "$column DIV " . TANKS_STORAGE_FACTOR : $column;
}

function recordValue(array $row): array
{
    return ['score' => (int) $row['best_score'], 'achievedAt' => asUtc($row['achieved_at'])];
}

function personalRecords(PDO $db, string $id): array
{
    $records = [];
    foreach (RECORD_GAMES as $game => [$table]) {
        $score = recordScoreSql($game, 'best_score');
        $rows = query($db, "SELECT category, $score AS best_score, achieved_at FROM $table WHERE user_id = ?", $id);
        foreach ($rows as $row) {
            $records[$game][$row['category']] = recordValue($row);
        }
    }
    return $records;
}

function leaderboards(PDO $db): array
{
    $leaderboards = [];
    foreach (RECORD_GAMES as $game => [$table, $categories]) {
        $score = recordScoreSql($game, 'r.best_score');
        foreach ($categories as $category) {
            $rows = query($db, "SELECT u.nickname, u.country, $score AS score FROM $table r
                JOIN users u ON r.user_id = u.id WHERE r.category = ?
                ORDER BY r.best_score DESC, r.achieved_at, r.user_id LIMIT 3", $category);
            $leaderboards[$game][$category] = leaderboardEntries($rows);
        }
    }
    [$table, $sizes] = RECORD_GAMES['game-of-life'];
    $rows = query($db, "SELECT u.nickname, u.country, r.best_score AS score FROM $table r
        JOIN users u ON r.user_id = u.id
        WHERE r.category IN (?, ?) AND NOT EXISTS (
            SELECT 1 FROM $table better
            WHERE better.user_id = r.user_id AND better.category IN (?, ?)
                AND (better.best_score > r.best_score
                    OR (better.best_score = r.best_score AND better.achieved_at < r.achieved_at)
                    OR (better.best_score = r.best_score AND better.achieved_at = r.achieved_at
                        AND better.category < r.category))
        )
        ORDER BY r.best_score DESC, r.achieved_at, r.user_id LIMIT 3", ...$sizes, ...$sizes);
    $leaderboards['game-of-life']['overall'] = leaderboardEntries($rows);
    return $leaderboards;
}

function leaderboardEntries(PDOStatement $rows): array
{
    return array_map(
        static fn ($row) => ['nickname' => $row['nickname'], 'country' => $row['country'], 'score' => (int) $row['score']],
        $rows->fetchAll(PDO::FETCH_ASSOC)
    );
}

function createGameRound(PDO $db, string $sessionHash, array $body): array
{
    $game = accountString($body, 'game', 24, 'invalidRequest');
    $category = accountString($body, 'category', 24, 'invalidRequest');
    // The category of the round identifies the point unit used by the player's tab.
    $recordCategory = $game === 'tanks' && $category === 'solo-v2' ? 'solo' : $category;
    if (!isset(RECORD_GAMES[$game]) || !in_array($recordCategory, RECORD_GAMES[$game][1], true)) {
        throw new AccountProblem(422, 'invalidCategory');
    }
    $token = accountString($body, 'round', 64, 'invalidRequest');
    if (!preg_match('/^[a-f0-9]{64}$/D', $token)) {
        throw new AccountProblem(422, 'invalidRequest');
    }
    $hash = hash('sha256', $token, true);
    query($db, 'INSERT INTO game_rounds (token_hash, session_hash, game_key, category, created_at, expires_at)
        VALUES (?, ?, ?, ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6) + INTERVAL 24 HOUR)
        ON DUPLICATE KEY UPDATE token_hash = token_hash', $hash, $sessionHash, $game, $category);
    if (!query($db, 'SELECT 1 FROM game_rounds WHERE token_hash = ? AND session_hash = ?
        AND game_key = ? AND category = ? AND expires_at > UTC_TIMESTAMP(6)',
        $hash, $sessionHash, $game, $category)->fetchColumn()) {
        throw new AccountProblem(409, 'roundExpired');
    }
    return ['round' => $token];
}

function submitGameRound(PDO $db, string $sessionHash, string $id, array $body, bool $checkpoint = false): array
{
    $token = accountString($body, 'round', 64, 'invalidRequest');
    if (!preg_match('/^[a-f0-9]{64}$/D', $token)) {
        throw new AccountProblem(422, 'invalidRequest');
    }
    $hash = hash('sha256', $token, true);
    // Acquire this lock before any round lock. The data migration uses the same row
    // exclusively so score writes cannot interleave with the conversion.
    query($db, "SELECT version FROM advs_account_migrations WHERE version = '002_records.sql' LOCK IN SHARE MODE")->fetchColumn();
    $round = query($db, 'SELECT * FROM game_rounds
        WHERE token_hash = ? AND session_hash = ? AND expires_at > UTC_TIMESTAMP(6) FOR UPDATE',
        $hash, $sessionHash)->fetch(PDO::FETCH_ASSOC);
    if (!$round) {
        throw new AccountProblem(409, 'roundExpired');
    }
    $game = $round['game_key'];
    if ($checkpoint && !in_array($game, LIVE_RECORD_GAMES, true)) {
        throw new AccountProblem(422, 'invalidRequest');
    }
    [$table, , $maximum] = RECORD_GAMES[$game];
    $category = $game === 'tanks' ? 'solo' : $round['category'];
    $clientFactor = $game === 'tanks' && $round['category'] === 'solo' ? 100 : 1;
    $score = $body['score'] ?? null;
    if (!is_int($score) || $score < 0 || $score > $maximum * $clientFactor || $score % $clientFactor !== 0) {
        throw new AccountProblem(422, 'invalidScore');
    }
    $storageFactor = $game === 'tanks' && !query($db, "SELECT version FROM advs_account_migrations
        WHERE version = '005_tanks_single_points.data.sql' LOCK IN SHARE MODE")->fetchColumn() ? 100 : 1;
    $storedScore = intdiv($score, $clientFactor) * $storageFactor;
    if ($round['submitted_score'] === null) {
        // MySQL evaluates assignments left to right. Check the previous score before replacing it.
        query($db, "INSERT INTO $table (user_id, category, best_score, achieved_at)
            VALUES (?, ?, ?, UTC_TIMESTAMP(6))
            ON DUPLICATE KEY UPDATE
                achieved_at = IF(VALUES(best_score) > best_score, VALUES(achieved_at), achieved_at),
                best_score = GREATEST(best_score, VALUES(best_score))", $id, $category, $storedScore);
        if (!$checkpoint) {
            query($db, 'UPDATE game_rounds SET submitted_score = ? WHERE token_hash = ?', $storedScore, $hash);
        }
    } elseif (!$checkpoint && (int) $round['submitted_score'] !== $storedScore) {
        throw new AccountProblem(409, 'roundSubmitted');
    }
    $record = query($db, "SELECT best_score DIV $storageFactor AS best_score, achieved_at FROM $table
        WHERE user_id = ? AND category = ?",
        $id, $category)->fetch(PDO::FETCH_ASSOC);
    return ['record' => recordValue($record)];
}
