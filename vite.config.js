import fs from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

const DEFAULT_APP_URL = 'https://stack-app.fr';
const CAPTURE_MODULES = ['agenda', 'caisse', 'equipe', 'compta'];

function scanAppCaptures() {
  const capturesDir = resolve(__dirname, 'public/images/app');
  const result = {};
  for (const mod of CAPTURE_MODULES) {
    const findVariant = (variant) => {
      for (const ext of ['webp', 'png']) {
        const fileName = `${mod}-${variant}.${ext}`;
        if (fs.existsSync(resolve(capturesDir, fileName))) {
          return `/images/app/${fileName}`;
        }
      }
      return null;
    };
    const desktop = findVariant('desktop');
    const mobile = findVariant('mobile');
    result[mod] = desktop || mobile ? { desktop: desktop || mobile, mobile: mobile || desktop } : null;
  }
  return result;
}

function normalizeUrl(raw, fallback = DEFAULT_APP_URL) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return fallback;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return parsed.href.replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

function injectAppUrlHtmlPlugin(resolvedAppUrl) {
  return {
    name: 'stack-inject-app-url',
    transformIndexHtml(html) {
      return html
        .replace(/(<a\b[^>]*\bhref=")([^"]*)("[^>]*\bdata-app-link\b[^>]*>)/gi, `$1${resolvedAppUrl}$3`)
        .replace(/(<a\b[^>]*\bdata-app-link\b[^>]*\bhref=")([^"]*)("[^>]*>)/gi, `$1${resolvedAppUrl}$3`);
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const resolvedAppUrl = normalizeUrl(process.env.VITE_APP_URL || env.VITE_APP_URL, DEFAULT_APP_URL);

  return {
    base: '/',
    define: {
      __STACK_APP_CAPTURES__: JSON.stringify(scanAppCaptures())
    },
    plugins: [injectAppUrlHtmlPlugin(resolvedAppUrl)],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      assetsInlineLimit: 4096,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          mentionsLegales: resolve(__dirname, 'mentions-legales/index.html'),
          cgv: resolve(__dirname, 'cgv/index.html'),
          confidentialite: resolve(__dirname, 'confidentialite/index.html'),
          notFound: resolve(__dirname, '404.html')
        }
      }
    }
  };
});
