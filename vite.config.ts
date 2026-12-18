import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv, type UserConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import legacy from '@vitejs/plugin-legacy';
import type { Plugin } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { LOCALE_CODES } from './src/locales/codes.ts';

const STARTUP_ICONS = new Set([
  'modem.png',
  'win_start.png',
  'conn_pcs_on_on.png',
  'conn_pcs_on_off.png',
  'conn_pcs_off_on.png',
  'ball.png',
]);

const STARTUP_IMAGES = new Set(['dialup-connecting.png', 'dialup-connecting@2x.png']);

function localeMetaPlugin(): Plugin {
  const virtualId = 'virtual:locale-meta';
  const resolvedVirtualId = `\0${virtualId}`;

  return {
    name: 'plaza-locale-meta',
    resolveId(id) {
      if (id === virtualId) {
        return resolvedVirtualId;
      }
    },
    load(id) {
      if (id !== resolvedVirtualId) {
        return;
      }

      const meta: Record<string, { name: string; authorName: string; authorLink: string }> = {};

      for (const code of LOCALE_CODES) {
        const filePath = resolve(import.meta.dirname, 'src/locales', `${code}.json`);
        this.addWatchFile(filePath);
        const json = JSON.parse(readFileSync(filePath, 'utf8')) as {
          name?: unknown;
          win?: {
            settings_language?: {
              translation_author_name?: unknown;
              translation_author_link?: unknown;
            };
          };
        };
        const langSection = json.win?.settings_language;
        meta[code] = {
          name: typeof json.name === 'string' && json.name ? json.name : code,
          authorName:
            typeof langSection?.translation_author_name === 'string'
              ? langSection.translation_author_name.trim()
              : '',
          authorLink:
            typeof langSection?.translation_author_link === 'string'
              ? langSection.translation_author_link.trim()
              : '',
        };
      }

      return `export default ${JSON.stringify(meta)};`;
    },
  };
}

export default ({ mode }: { mode: string }): UserConfig => {
  const env = loadEnv(mode, process.cwd(), '');

  const appType = env.VITE_APP;

  if (appType !== 'web' && appType !== 'mobile') {
    throw new Error(
      'Target is not set. Run a target script such as `yarn dev:web`, `yarn dev:mobile`, `yarn build:web`, or `yarn build:mobile`.',
    );
  }

  const root: string = resolve(import.meta.dirname, 'src/' + appType);
  const minify: boolean = env.NODE_ENV !== 'development';
  const base: string = env.VITE_APP === 'mobile' ? '' : '/';

  return defineConfig({
    plugins: [
      localeMetaPlugin(),
      vue({
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('altcha-'),
          },
        },
      }),
      getLegacyPlugin(env),
      env.VITE_DISABLE_SSL === '1' ? null : basicSsl(),
    ],

    root,
    base,
    publicDir: 'assets/public',
    envDir: resolve(import.meta.dirname),
    build: {
      outDir: resolve(import.meta.dirname, env.VITE_BUILD_PATH ?? 'dist'),
      emptyOutDir: true,
      manifest: false,
      rollupOptions: {
        input: '/index.html',
        output: {
          manualChunks: id => {
            const normalizedId = id.replace(/\\/g, '/');
            if (normalizedId.includes('hls.js')) {
              return 'hls';
            }
            if (normalizedId.includes('/node_modules/altcha/')) {
              return undefined;
            }
            if (normalizedId.includes('/node_modules/')) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
      target: env.VITE_APP === 'web' ? ['es2020'] : ['es2015'],
      assetsInlineLimit: (filePath, content) => {
        const normalizedPath = filePath.replace(/\\/g, '/');
        if (normalizedPath.includes('/src/app/assets/icons/') && normalizedPath.endsWith('.png')) {
          const fileName = normalizedPath.split('/').pop() ?? '';
          return STARTUP_ICONS.has(fileName) ? content.byteLength < 4096 : false;
        }
        if (normalizedPath.includes('/src/app/assets/img/')) {
          const fileName = normalizedPath.split('/').pop() ?? '';
          return STARTUP_IMAGES.has(fileName) ? content.byteLength < 4096 : false;
        }
        return content.byteLength < 4096;
      },
      minify,
    },

    define: {
      __APP_VERSION__: JSON.stringify(getBuildDate()),
      __VUE_I18N_LEGACY_API__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
    },

    resolve: {
      alias: {
        '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
        '@web': fileURLToPath(new URL('./src/web', import.meta.url)),
        '@mobile': fileURLToPath(new URL('./src/mobile', import.meta.url)),
        '@locales': fileURLToPath(new URL('./src/locales', import.meta.url)),
        '@ui': fileURLToPath(new URL('./src/ui', import.meta.url)),
        'hls.js': 'hls.js/dist/hls.light.mjs',
      },
    },

    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['import'],
        },
      },
    },
  });
};

function getLegacyPlugin(env: NodeJS.ProcessEnv): Plugin[] | null {
  if (env.VITE_APP !== 'mobile' || env.NODE_ENV === 'development') {
    return null;
  }

  return legacy({
    targets: ['chrome >= 51', 'ios >= 12'],
    polyfills: [
      'es.symbol',
      'es.promise',
      'es.promise.finally',
      'es.array.iterator',
      'es.object.assign',
    ],
    renderLegacyChunks: true,
    modernPolyfills: true,
  });
}

function getBuildDate(): string {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}
