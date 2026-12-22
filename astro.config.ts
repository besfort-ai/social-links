import { defineConfig } from 'astro/config';
import { address } from './src/config';

export default defineConfig({
  site: new URL(address).origin,
  base: new URL(address).pathname,
  trailingSlash: 'never',
  // Styles and scripts stay in their own files, so that the security headers can forbid inline code.
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
