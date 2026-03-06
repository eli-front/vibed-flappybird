import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Prefer source TS/TSX over stale emitted JS files for extensionless imports.
    extensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json']
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
});
