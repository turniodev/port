import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { ragChatApiPlugin } from './lib/viteChatMiddleware';

const FORBIDDEN_BUNDLE_SECRET_PATTERNS: readonly { name: string; re: RegExp }[] = [
  { name: 'Google API key', re: /AIza[A-Za-z0-9_-]{20,}/ },
  { name: 'Google interaction token/key', re: /AQ\.[A-Za-z0-9._-]{15,}/ },
  { name: 'Sealed cipher envelope', re: /enc:v1:[A-Za-z0-9+/=:-]{16,}/ },
  { name: 'GEMINI_CIPHER_SECRET identifier', re: /\bGEMINI_CIPHER_SECRET\b/ },
  { name: 'GEMINI_API_KEY_ENC identifier', re: /\bGEMINI_API_KEY_ENC\b/ },
  { name: 'GEMINI_API_KEY identifier', re: /\bGEMINI_API_KEY\b/ },
  { name: 'CHAT_SESSION_SECRET identifier', re: /\bCHAT_SESSION_SECRET\b/ },
  { name: 'APPS_SCRIPT_WEBHOOK_URL identifier', re: /\bAPPS_SCRIPT_WEBHOOK_URL\b/ },
];

function secretLeakGuardPlugin(): Plugin {
  return {
    name: 'turnio-secret-leak-guard',
    resolveId(source, importer) {
      const normImporter = (importer || '').replace(/\\/g, '/');
      if (
        !normImporter ||
        normImporter.includes('/node_modules/') ||
        normImporter.includes('/lib/') ||
        normImporter.includes('/api/') ||
        normImporter.includes('/scripts/')
      ) {
        return null;
      }
      const normSource = source.replace(/\\/g, '/');
      if (
        normSource === '@google/genai' ||
        normSource.includes('keyCipher') ||
        normSource.includes('ragEngine') ||
        normSource.includes('contactEngine') ||
        normSource.includes('api/chat') ||
        normSource.includes('api/contact')
      ) {
        throw new Error(
          `[secretLeakGuard] Server-only dependency "${source}" must never be imported from client source (${normImporter}).`
        );
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        const text =
          item.type === 'chunk' && item.fileName.endsWith('.js')
            ? item.code
            : item.type === 'asset' &&
                /\.(css|html|js)$/i.test(item.fileName) &&
                typeof item.source === 'string'
              ? item.source
              : null;
        if (!text) continue;
        for (const { name, re } of FORBIDDEN_BUNDLE_SECRET_PATTERNS) {
          if (re.test(text)) {
            throw new Error(
              `[secretLeakGuard] Refusing build: detected ${name} in output bundle ${item.fileName}.`
            );
          }
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), ragChatApiPlugin(env.GEMINI_API_KEY, env.APPS_SCRIPT_WEBHOOK_URL), secretLeakGuardPlugin()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        sourcemap: false,
        cssMinify: true,
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules')) {
                if (id.includes('lucide-react') || id.includes('lucide')) return 'vendor-lucide';
                if (id.includes('embla-carousel')) return 'vendor-embla';
                if (id.includes('framer-motion') || id.includes('motion-')) return 'vendor-framer';
                if (id.includes('react')) return 'vendor-react';
                return 'vendor';
              }
            }
          }
        }
      }
    };
});
