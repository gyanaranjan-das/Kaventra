import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    include: [
      'packages/**/__tests__/**/*.test.{ts,tsx}',
      'apps/**/__tests__/**/*.test.{ts,tsx}',
      'tests/**/*.test.{ts,tsx}',
    ],
  },
  resolve: {
    alias: {
      '@tavryqo/ui': path.resolve(__dirname, './packages/ui/src/index.tsx'),
      '@tavryqo/query-core': path.resolve(__dirname, './packages/query-core/src/index.ts'),
      '@tavryqo/testing': path.resolve(__dirname, './packages/testing/src/index.ts'),
      '@tavryqo/database': path.resolve(__dirname, './packages/database/src/index.ts'),
    },
  },
});
