import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // added automatic GITHUB_REPOSITORY detection
  const ciBase = process.env.GITHUB_REPOSITORY
    ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}`
    : '';

  return {
    plugins: [react(), tailwindcss()],
    base: env.BASE_DIR || ciBase || '/my_Artifacts',
  };
});
