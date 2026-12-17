import { realpathSync } from 'node:fs';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(async ({ command, mode }) => {
  const plugins = [react()];
  const server = { port: 5173 };
  if (command === 'serve' && mode === 'trainer-voices') {
    const { localTrainerVoices } = await import('./scripts/local-trainer-voices.mjs');
    plugins.push(localTrainerVoices());
    server.fs = {
      allow: [searchForWorkspaceRoot(process.cwd()), realpathSync(new URL('./node_modules', import.meta.url))],
    };
  }
  return {
    plugins,
    server,
    build: {
      manifest: true,
      outDir: 'dist',
      emptyOutDir: true,
    },
  };
});
