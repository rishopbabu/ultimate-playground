// Builds public/vendor/react-sandbox.js (git-ignored): React + ReactDOM client + JSX runtime in ONE file.
// The playground inlines it into the sandboxed iframe, so the iframe never makes a cross-origin request.
// Run with: vite build --config scripts/vendor/vite.config.mjs  (wired into pnpm dev / pnpm build).
import { resolve } from 'node:path';
export default {
  root: resolve(import.meta.dirname, '../..'),
  publicDir: false,
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': '"development"' }, // dev build keeps React's helpful warnings for learners
  build: {
    outDir: 'public/vendor',
    emptyOutDir: true,
    minify: true,
    chunkSizeWarningLimit: 4000,
    lib: { entry: resolve(import.meta.dirname, 'react-sandbox.js'), formats: ['es'], fileName: () => 'react-sandbox.js' },
  },
};
