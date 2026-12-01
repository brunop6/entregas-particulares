import { defineConfig } from 'vitest/config';

/** Security Rules and Firestore integration tests; run inside the emulator via `npm run test:firestore`. */
export default defineConfig({
  test: {
    include: ['tests/firestore/**/*.spec.ts'],
    environment: 'node',
    globals: true,
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
