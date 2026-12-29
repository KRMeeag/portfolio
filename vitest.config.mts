import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const path = (address: string) => fileURLToPath(new URL(address, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { '@': path('./src'), 'server-only': path('./tests/server-only.ts') },
  },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});
