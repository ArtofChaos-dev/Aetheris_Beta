import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// Default build (`npm run build`, also run by Gradle's buildReactApp task) feeds
// the Android WebView: app/src/main/assets/grimoire_ui.
// `npm run build:web` (mode "web") writes the browser demo to dist/ instead;
// relative base './' works on GitHub Pages under any repo path.
// Web mode added by Applejack, Lead Development Agent (Art of Chaos), 2026-11-23.

// In the headset the logo loads from file:///android_res/...; a browser can't
// reach that, so the dev server and the web build serve the same PNG as
// ./aetheris-logo.png (see WEB_LOGO in src/components/Header.tsx).
// The Android build doesn't use this plugin, so its output is unchanged.
const WEB_LOGO = 'aetheris-logo.png';
const LOGO_SRC = path.resolve(__dirname, 'app/src/main/res/drawable-nodpi/ic_launcher_foreground.png');
const browserDemoAssets = (): Plugin => ({
  name: 'aetheris-browser-demo-assets',
  configureServer(server) {
    server.middlewares.use(`/${WEB_LOGO}`, (_req, res) => {
      res.setHeader('Content-Type', 'image/png');
      res.end(fs.readFileSync(LOGO_SRC));
    });
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: WEB_LOGO, source: fs.readFileSync(LOGO_SRC) });
  },
  // public/tarotDeckMetadata.json isn't read by the web UI, and Tarot is not a
  // demo tab, so it is left out of the browser demo.
  writeBundle(options) {
    if (options.dir) fs.rmSync(path.join(options.dir, 'tarotDeckMetadata.json'), { force: true });
  },
});

// Web build only: App.tsx's imports of the hidden-tab panels resolve to stubs,
// so Tarot/Training/Combat code and data don't ship in the public bundle.
const HIDDEN_PANEL_IMPORT = /^\.\/components\/(TarotPanel|QiGongBarbellPanel|CombatTelemetryPanel)$/;
const HIDDEN_PANELS_STUB = path.resolve(__dirname, 'src/web-demo/hiddenPanels.tsx');
const stubHiddenPanels = (): Plugin => ({
  name: 'aetheris-web-demo-hidden-panels',
  enforce: 'pre',
  resolveId(source, importer) {
    if (importer && /[\\/]src[\\/]App\.tsx$/.test(importer) && HIDDEN_PANEL_IMPORT.test(source)) {
      return HIDDEN_PANELS_STUB;
    }
    return null;
  },
});

export default defineConfig(({ mode, command }) => {
  const web = mode === 'web';
  const outDir = web ? 'dist' : 'app/src/main/assets/grimoire_ui';
  return {
    base: './',
    build: {
      outDir: path.resolve(__dirname, outDir),
      emptyOutDir: true,
      assetsDir: 'assets',
      sourcemap: false,
      minify: 'terser' as const,
    },
    plugins: [
      react(),
      tailwindcss(),
      ...(web || command === 'serve' ? [browserDemoAssets()] : []),
      ...(web && command === 'build' ? [stubHiddenPanels()] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
