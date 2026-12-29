import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
  const env = loadEnv(mode, process.cwd(), '');
  if (mode !== 'development' && !env.VITE_API_URL?.trim()) {
    throw new Error('Câu hỏi chuyên đề production build requires VITE_API_URL.');
  }

  return {
    plugins: [react()],
    server: {
      port: 3200,
      fs: { allow: [path.resolve(currentDirectory, '..')] },
    },
  };
});
