import { spawn } from 'node:child_process';

const ffmpeg = process.env.TRAINER_FFMPEG || 'ffmpeg';

export function encodeMp3(wav, file) {
  return new Promise((resolveEncode, reject) => {
    const process = spawn(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-nostats', '-threads', '1', '-f', 'wav', '-i', 'pipe:0',
      '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', '-y', file,
    ], { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true });
    process.once('error', reject);
    process.stdin.once('error', reject);
    process.once('close', code => code === 0 ? resolveEncode() : reject(new Error('FFmpeg failed with code ' + code)));
    process.stdin.end(wav);
  });
}
