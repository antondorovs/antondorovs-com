<?php
declare(strict_types=1);

require_once __DIR__ . '/account-lib.php';

function trainerVoiceResponse(int $status): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    exit;
}

function renderTrainerClip(string $node, string $script, string $clip, string $voice, string $output): int
{
    $command = ['/usr/bin/timeout', '20', $node, $script, $clip, $voice];
    $process = proc_open($command, [0 => ['file', '/dev/null', 'r'], 1 => ['file', $output, 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
    return is_resource($process) ? proc_close($process) : 1;
}

try {
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if ($root === false) trainerVoiceResponse(404);
    $site = dirname($root);
    $config = accountConfig($site . '/account-config.php');
    if ($config['environment'] !== 'dev' || 'https://' . strtolower($_SERVER['HTTP_HOST'] ?? '') !== $config['origin']) {
        trainerVoiceResponse(404);
    }

    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    $clip = $_GET['clip'] ?? '';
    $voice = $_GET['voice'] ?? '';
    if (!in_array($method, ['GET', 'HEAD'], true) || !in_array($voice, ['male', 'female'], true)
        || !is_string($clip) || !preg_match("~\A/__trainer-voice/(en|fr|sr|es|de|zh)/(?:grammar/)?[a-zA-Z0-9_%.':-]{1,300}/(word|definition|example|all|prompt|answer)\.wav\z~D", $clip)) {
        trainerVoiceResponse(404);
    }

    $node = $site . '/.trainer-runtime/node/bin/node';
    $scripts = $site . '/.trainer-voice-release/apps/web/scripts';
    $script = $scripts . '/render-trainer-voice.mjs';
    if (!is_executable($node) || !is_file($script) || !function_exists('proc_open')) trainerVoiceResponse(503);
    $cache = $site . '/.trainer-audio-cache';
    if (!is_dir($cache) && !@mkdir($cache, 0700) && !is_dir($cache)) trainerVoiceResponse(503);
    $key = hash('sha256', $clip . ':' . $voice . ':' . filemtime($scripts . '/local-trainer-voices.mjs'));
    $file = $cache . '/' . $key . '.wav';

    if (!is_file($file)) {
        $lock = fopen($cache . '/render.lock', 'c');
        if (!$lock) trainerVoiceResponse(503);
        $maxAttempts = str_contains($clip, '/grammar/') ? 140 : 40;
        for ($attempt = 0; !flock($lock, LOCK_EX | LOCK_NB); ++$attempt) {
            clearstatcache(true, $file);
            if (is_file($file)) break;
            if ($attempt === $maxAttempts) {
                fclose($lock);
                header('Retry-After: 1');
                trainerVoiceResponse(503);
            }
            usleep(50000);
        }
        $pending = null;
        try {
            clearstatcache(true, $file);
            if (!is_file($file)) {
                $pending = tempnam($cache, 'render-');
                if ($pending === false) trainerVoiceResponse(503);
                $status = renderTrainerClip($node, $script, $clip, $voice, $pending);
                if ($status !== 0 || file_get_contents($pending, false, null, 0, 4) !== 'RIFF'
                    || filesize($pending) < 44 || !rename($pending, $file)) {
                    unlink($pending);
                    trainerVoiceResponse($status === 2 ? 404 : 503);
                }
                $pending = null;
            }
        } finally {
            if (is_string($pending) && is_file($pending)) unlink($pending);
            fclose($lock);
        }
    }

    header('Content-Type: audio/wav');
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=86400');
    if ($method === 'GET') readfile($file);
} catch (Throwable $error) {
    trainerVoiceResponse(503);
}
