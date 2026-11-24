import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PREFIX = 'enc:v1:';
const PROCESS_FALLBACK_HMAC_SEED = crypto.randomBytes(32).toString('hex');

function isProductionRuntime(): boolean {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
}

function deriveAesKey(secret: string): Buffer {
  return crypto.createHash('sha256').update(`turnio-rag-v1:${secret}`, 'utf8').digest();
}

export function sealApiKey(plainKey: string, cipherSecret: string): string {
  const key = deriveAesKey(cipherSecret);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainKey.trim(), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function unsealApiKey(sealedPayload: string, cipherSecret: string): string {
  if (!sealedPayload.startsWith(PREFIX)) {
    throw new Error('Invalid encrypted API key envelope format.');
  }
  const parts = sealedPayload.slice(PREFIX.length).split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted API key envelope.');
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = deriveAesKey(cipherSecret);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8').trim();
}

function readLocalEnvMap(): Record<string, string> {
  if (isProductionRuntime()) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const file of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
      if (m) {
        result[m[1]] = m[2].replace(/^['"]|['"]$/g, '').trim();
      }
    }
  }
  return result;
}

export function resolveServerApiKey(explicitKey?: string): string {
  const localEnv = readLocalEnvMap();
  const cipherSecret = process.env.GEMINI_CIPHER_SECRET || localEnv.GEMINI_CIPHER_SECRET || '';

  if (explicitKey && explicitKey.trim()) {
    const candidate = explicitKey.trim();
    if (candidate.startsWith(PREFIX)) {
      if (!cipherSecret) throw new Error('Missing cipher secret for encrypted API key.');
      return unsealApiKey(candidate, cipherSecret);
    }
    return candidate;
  }

  const encKey = process.env.GEMINI_API_KEY_ENC || localEnv.GEMINI_API_KEY_ENC || '';
  if (encKey && cipherSecret) {
    return unsealApiKey(encKey, cipherSecret);
  }

  const plainKey = process.env.GEMINI_API_KEY || localEnv.GEMINI_API_KEY || '';
  if (plainKey.startsWith(PREFIX)) {
    if (!cipherSecret) throw new Error('Missing cipher secret for encrypted API key.');
    return unsealApiKey(plainKey, cipherSecret);
  }
  return plainKey;
}

export function resolveChatSigningSecret(): string {
  const localEnv = readLocalEnvMap();
  let rawMaterial =
    process.env.CHAT_SESSION_SECRET ||
    localEnv.CHAT_SESSION_SECRET ||
    process.env.GEMINI_CIPHER_SECRET ||
    localEnv.GEMINI_CIPHER_SECRET ||
    '';

  if (!rawMaterial) {
    try {
      const apiKey = resolveServerApiKey();
      if (apiKey) {
        rawMaterial = `turnio-chat-hmac-v1:${apiKey}`;
      }
    } catch {
      rawMaterial = '';
    }
  }

  if (!rawMaterial && process.env.VERCEL === '1') {
    const deploymentAnchor = [
      process.env.VERCEL_DEPLOYMENT_ID || '',
      process.env.VERCEL_PROJECT_ID || '',
      process.env.VERCEL_ORG_ID || '',
      process.env.VERCEL_GIT_COMMIT_SHA || '',
      process.env.VERCEL_URL || '',
    ]
      .filter(Boolean)
      .join('|');
    if (deploymentAnchor) {
      rawMaterial = `turnio-vercel-deploy-hmac-v2:${deploymentAnchor}`;
    }
  }

  if (!rawMaterial) {
    rawMaterial = PROCESS_FALLBACK_HMAC_SEED;
  }

  return crypto
    .createHash('sha256')
    .update(`turnio-chat-session-v1:${rawMaterial}`, 'utf8')
    .digest('hex');
}

export function scrubSecrets(text: string): string {
  return String(text || '')
    .replace(/AQ\.[A-Za-z0-9._-]{10,}/g, '[REDACTED_KEY]')
    .replace(/AIza[A-Za-z0-9_-]{16,}/g, '[REDACTED_KEY]')
    .replace(/enc:v1:[A-Za-z0-9+/=:-]{12,}/g, '[REDACTED_SEALED]')
    .replace(/\b(?:sk|gsk)_[A-Za-z0-9_-]{14,}\b/g, '[REDACTED_KEY]')
    .replace(/\bsk-[A-Za-z0-9_-]{16,}\b/g, '[REDACTED_KEY]')
    .replace(/\bBearer\s+[A-Za-z0-9._-]{16,}\b/gi, 'Bearer [REDACTED]')
    .replace(/([?&](?:api_?key|key|token)=)[^&\s'"]+/gi, '$1[REDACTED]')
    .replace(
      /((?:x-goog-api-key|gemini_api_key(?:_enc)?|gemini_cipher_secret|chat_session_secret|upstash_redis_rest_token|apps_script_webhook_url|api[_-]?key)\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;'"&}]+)/gi,
      '$1[REDACTED]'
    );
}
