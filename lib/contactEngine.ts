import net from 'node:net';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { scrubSecrets } from './keyCipher.js';

export const DEFAULT_APPS_SCRIPT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbw3rzpfXvneN7mAVgvUFAmrP0BvkdU1yK1JCyiCAJp49bI_HRTr1Lkp07Q4BahEzYko2w/exec';

const EXPECTED_CONTACT_XHR = 'turnio-web-contact';
const MAX_BODY_BYTES = 16 * 1024;
const IP_SHORT_WINDOW_MS = 10 * 60_000;
const IP_SHORT_MAX = 3;
const IP_HOURLY_WINDOW_MS = 3_600_000;
const IP_HOURLY_MAX = 10;
const GLOBAL_WINDOW_MS = 60_000;
const GLOBAL_MAX = 60;
const MAX_TRACKED_KEYS = 3000;

const BOT_UA_RE =
  /curl\/|wget\/|python-requests|python-urllib|httpx|aiohttp|scrapy|go-http-client|libwww-perl|java\/|postmanruntime|insomnia|httpie|undici|node-fetch|axios/i;
const OWN_TURNIO_PREVIEW_RE = /^(?:porfo-turnio|portfo|turnio-port|port)-[a-z0-9-]+\.vercel\.app$/;

const ipShortBuckets = new Map<string, number[]>();
const ipHourlyBuckets = new Map<string, number[]>();
const globalTimestamps: number[] = [];

interface ContactPayload {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  service?: string;
  message?: string;
  pageUrl?: string;
  website?: string;
  hp?: string;
}

function getHeader(req: IncomingMessage, name: string): string {
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return String(val[0] || '').trim();
  return typeof val === 'string' ? val.trim() : '';
}

function isStrictSecurity(req: IncomingMessage): boolean {
  return (
    process.env.VERCEL === '1' ||
    process.env.NODE_ENV === 'production' ||
    getHeader(req, 'x-test-enforce-security') === '1'
  );
}

function normalizeRawIp(raw: string): string {
  const trimmed = raw.trim().replace(/^\[|\]$/g, '');
  const zoneIdx = trimmed.indexOf('%');
  const withoutZone = zoneIdx !== -1 ? trimmed.slice(0, zoneIdx) : trimmed;
  return withoutZone.toLowerCase().replace(/^::ffff:/, '');
}

function isPrivateOrLoopbackIp(rawIp: string): boolean {
  const ip = normalizeRawIp(rawIp);
  const ipType = net.isIP(ip);
  if (ipType === 0) return false;
  if (ipType === 4) {
    if (
      ip.startsWith('0.') ||
      ip.startsWith('127.') ||
      ip.startsWith('10.') ||
      ip.startsWith('192.168.') ||
      ip.startsWith('169.254.')
    ) {
      return true;
    }
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return true;
    return false;
  }
  return ip === '::' || ip === '::1' || /^f[cd][0-9a-f]{2}:/.test(ip) || /^fe[89ab][0-9a-f]:/.test(ip);
}

function getClientIp(req: IncomingMessage): string {
  const vercelFwd = getHeader(req, 'x-vercel-forwarded-for');
  if (vercelFwd) {
    const firstValid = vercelFwd
      .split(',')
      .map((part) => normalizeRawIp(part))
      .find((part) => net.isIP(part) !== 0);
    if (firstValid) return firstValid.slice(0, 80);
  }
  const realIp = normalizeRawIp(getHeader(req, 'x-real-ip'));
  if (realIp && net.isIP(realIp) !== 0) return realIp.slice(0, 80);

  const xff = getHeader(req, 'x-forwarded-for');
  if (xff) {
    const hops = xff
      .split(',')
      .map((part) => normalizeRawIp(part))
      .filter((part) => net.isIP(part) !== 0);
    for (let i = hops.length - 1; i >= 0; i--) {
      if (!isPrivateOrLoopbackIp(hops[i])) return hops[i].slice(0, 80);
    }
    if (hops.length > 0) return hops[hops.length - 1].slice(0, 80);
  }
  const sockIp = normalizeRawIp(req.socket?.remoteAddress || '');
  return sockIp ? sockIp.slice(0, 80) : 'unknown';
}

function isAllowedHost(host: string, allowLocalhost: boolean): boolean {
  const clean = host.trim().toLowerCase();
  if (!clean) return false;
  if (
    clean === 'turnio-port.vercel.app' ||
    clean === 'turnio.vercel.app' ||
    clean === 'portfo-turnio.vercel.app'
  ) {
    return true;
  }
  if (clean === 'turnio.dev' || clean.endsWith('.turnio.dev')) return true;
  if (clean === 'domation.net' || clean.endsWith('.domation.net')) return true;
  for (const key of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
    const raw = (process.env[key] || '').trim().toLowerCase();
    if (!raw) continue;
    const cleaned = raw.replace(/^https?:\/\//, '').split('/')[0].split(':')[0];
    if (cleaned && clean === cleaned) return true;
  }
  if (OWN_TURNIO_PREVIEW_RE.test(clean)) return true;
  if (allowLocalhost && (clean === 'localhost' || clean === '127.0.0.1')) return true;
  return false;
}

function validateOriginPolicy(
  req: IncomingMessage,
  strict: boolean
): { allowed: boolean; corsOrigin: string | null } {
  const allowLocalhost = !strict;
  const secFetchSite = getHeader(req, 'sec-fetch-site').toLowerCase();
  if (secFetchSite === 'cross-site') {
    return { allowed: false, corsOrigin: null };
  }

  const reqHost = (getHeader(req, 'x-forwarded-host') || getHeader(req, 'host'))
    .toLowerCase()
    .split(',')[0]
    .trim()
    .split(':')[0];
  const isSameHost = (host: string) =>
    Boolean(reqHost && host.toLowerCase() === reqHost && secFetchSite === 'same-origin');

  for (const raw of [getHeader(req, 'origin'), getHeader(req, 'referer')]) {
    if (!raw) continue;
    try {
      const u = new URL(raw);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') {
        return { allowed: false, corsOrigin: null };
      }
      if (!isAllowedHost(u.hostname, allowLocalhost) && !isSameHost(u.hostname)) {
        return { allowed: false, corsOrigin: null };
      }
      return { allowed: true, corsOrigin: u.origin };
    } catch {
      return { allowed: false, corsOrigin: null };
    }
  }

  if (secFetchSite === 'same-origin') {
    return { allowed: true, corsOrigin: null };
  }

  return { allowed: !strict, corsOrigin: null };
}

function isBotUserAgent(req: IncomingMessage): boolean {
  const ua = getHeader(req, 'user-agent');
  if (!ua || ua.length < 8) return true;
  return BOT_UA_RE.test(ua);
}

function checkSlidingWindow(
  buckets: Map<string, number[]>,
  key: string,
  windowMs: number,
  maxReq: number,
  now: number
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - windowMs;
  const existing = (buckets.get(key) || []).filter((ts) => ts > cutoff);
  if (existing.length >= maxReq) {
    const oldest = existing[0] ?? now;
    buckets.set(key, existing);
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  existing.push(now);
  if (!buckets.has(key) && buckets.size >= MAX_TRACKED_KEYS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) buckets.delete(oldestKey);
  }
  buckets.set(key, existing);
  return { allowed: true, retryAfterSec: 0 };
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>
) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}

class PayloadTooLargeError extends Error {
  constructor() {
    super('Request payload exceeds 16KB limit.');
  }
}

async function readBody(req: IncomingMessage): Promise<string> {
  const contentLengthHeader = getHeader(req, 'content-length');
  if (contentLengthHeader) {
    const declaredLen = Number(contentLengthHeader);
    if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function handleContactHttp(
  req: IncomingMessage,
  res: ServerResponse,
  explicitWebhookUrl?: string
) {
  const strict = isStrictSecurity(req);
  const originPolicy = validateOriginPolicy(req, strict);

  if (originPolicy.allowed && originPolicy.corsOrigin) {
    res.setHeader('Access-Control-Allow-Origin', originPolicy.corsOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
  }

  if (!originPolicy.allowed) {
    return sendJson(res, 403, { ok: false, error: 'Origin not permitted by API policy.' });
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
  }

  if (getHeader(req, 'x-requested-with') !== EXPECTED_CONTACT_XHR) {
    return sendJson(res, 403, { ok: false, error: 'Missing required client header.' });
  }

  if (strict && isBotUserAgent(req)) {
    return sendJson(res, 403, { ok: false, error: 'Automated clients are not permitted.' });
  }

  const contentType = getHeader(req, 'content-type').toLowerCase();
  if (!contentType.includes('application/json')) {
    return sendJson(res, 415, { ok: false, error: 'Unsupported Media Type. Expecting application/json.' });
  }

  const clientIp = getClientIp(req);
  const now = Date.now();
  while (globalTimestamps.length > 0 && globalTimestamps[0] <= now - GLOBAL_WINDOW_MS) {
    globalTimestamps.shift();
  }
  if (globalTimestamps.length >= GLOBAL_MAX) {
    return sendJson(res, 429, { ok: false, error: 'Hệ thống đang nhận nhiều yêu cầu. Vui lòng thử lại sau ít phút.' }, { 'Retry-After': '60' });
  }
  const shortRes = checkSlidingWindow(ipShortBuckets, clientIp, IP_SHORT_WINDOW_MS, IP_SHORT_MAX, now);
  if (!shortRes.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: 'Bạn đã gửi quá nhiều yêu cầu liên tiếp. Vui lòng thử lại sau ít phút.' },
      { 'Retry-After': String(shortRes.retryAfterSec) }
    );
  }
  const hourRes = checkSlidingWindow(ipHourlyBuckets, clientIp, IP_HOURLY_WINDOW_MS, IP_HOURLY_MAX, now);
  if (!hourRes.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: 'Đã đạt giới hạn gửi liên hệ theo giờ. Vui lòng nhắn Zalo 0378.859.736.' },
      { 'Retry-After': String(hourRes.retryAfterSec) }
    );
  }
  globalTimestamps.push(now);

  let parsed: ContactPayload;
  try {
    const raw = await readBody(req);
    parsed = JSON.parse(raw || '{}') as ContactPayload;
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return sendJson(res, 413, { ok: false, error: err.message });
    }
    return sendJson(res, 400, { ok: false, error: 'JSON không hợp lệ.' });
  }

  // Honeypot trap
  if (
    (typeof parsed.website === 'string' && parsed.website.trim().length > 0) ||
    (typeof parsed.hp === 'string' && parsed.hp.trim().length > 0)
  ) {
    return sendJson(res, 400, { ok: false, error: 'Yêu cầu không hợp lệ.' });
  }

  const name = String(parsed.name ?? '').trim().slice(0, 120);
  const phone = String(parsed.phone ?? '').trim().slice(0, 30);
  const email = String(parsed.email ?? '').trim().slice(0, 200);
  const company = String(parsed.company ?? '').trim().slice(0, 200);
  const service = String(parsed.service ?? 'Tư vấn Hệ thống / AI / Martech').trim().slice(0, 200);
  const message = String(parsed.message ?? '').trim().slice(0, 2000);
  const pageUrl = String(parsed.pageUrl ?? '').trim().slice(0, 500);

  if (!name || name.length < 2) {
    return sendJson(res, 400, { ok: false, error: 'Vui lòng nhập Họ và Tên.' });
  }
  if (!phone || !/^[0-9+\s().-]{8,18}$/.test(phone)) {
    return sendJson(res, 400, { ok: false, error: 'Số điện thoại chưa đúng định dạng.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Email chưa đúng định dạng.' });
  }
  if (!company || company.length < 2) {
    return sendJson(res, 400, { ok: false, error: 'Vui lòng nhập tên Đơn vị / Công ty.' });
  }

  const webhookUrl = (
    explicitWebhookUrl ||
    process.env.APPS_SCRIPT_WEBHOOK_URL ||
    DEFAULT_APPS_SCRIPT_WEBHOOK_URL
  ).trim();

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify({
        name,
        phone,
        email,
        company,
        service,
        message,
        pageUrl,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const text = await upstream.text();
    let result: Record<string, unknown> = {};
    try {
      result = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return sendJson(res, 502, {
        ok: false,
        error: 'Cổng tiếp nhận thông tin phản hồi chưa đúng định dạng.',
      });
    }

    if (!upstream.ok || result.ok === false) {
      return sendJson(res, 502, {
        ok: false,
        error: 'Không thể ghi nhận yêu cầu lúc này. Vui lòng thử lại sau giây lát.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      mode: 'apps_script',
      rowNumber: result.rowNumber ?? null,
      emailSent: Boolean(result.emailSent),
      timestamp: result.timestamp ?? null,
    });
  } catch (err) {
    console.error('[CONTACT] Upstream error:', scrubSecrets(String(err)));
    return sendJson(res, 504, {
      ok: false,
      error: 'Kết nối cổng tiếp nhận quá thời gian. Vui lòng thử lại sau hoặc nhắn Zalo 0378.859.736.',
    });
  }
}
