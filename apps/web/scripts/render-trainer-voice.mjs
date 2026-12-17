import { createTrainerVoiceRenderer } from './local-trainer-voices.mjs';

const [, , path, voice] = process.argv;
try {
  const audio = path && await createTrainerVoiceRenderer()(path, voice);
  if (audio) process.stdout.write(audio);
  else process.exitCode = 2;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
