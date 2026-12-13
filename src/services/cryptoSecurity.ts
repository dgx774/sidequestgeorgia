/**
 * SideQuest Georgia — Cryptographic Security & Data Protection Module
 * Uses native Web Crypto API (SHA-256, HMAC-SHA256, CSPRNG) for:
 * 1. Salted password hashing (zero plaintext password storage)
 * 2. Deterministic email hashing (email_hash) & UI email masking
 * 3. Cryptographically random session tokens stored as SHA-256 token_hash + expires_at
 * 4. HMAC-SHA256 payload signing & tamper detection for cookies/localStorage/sessionStorage
 * 5. Hardened cookie attributes (Secure; SameSite=Strict; Max-Age)
 */

export interface SignedEnvelope {
  v: 1;
  /** Base64Url-encoded obfuscated JSON payload */
  p: string;
  /** Hex-encoded HMAC-SHA256 signature over `v1.${p}` */
  sig: string;
}

export interface SignedInnerPayload<T> {
  d: T;
  iat: number;
  exp: number;
}

export interface AdminSessionRecord {
  token_hash: string;
  scope: 'admin_console';
  issued_at: number;
  expires_at: number;
}

// Salted SHA-256 verifier for default admin passcode (zero plaintext passcode in storage/comparison)
const ADMIN_PASSCODE_SALT = 'sq_ge_admin_v1_9f4b2a';
const ADMIN_PASSCODE_HASH = '850f420a888440aee3acbee9f724129027f4edbcfb2722876b00d59f5bec1580';
const ADMIN_SESSION_STORAGE_KEY = 'sidequest_admin_session_auth';
const ADMIN_TOKEN_RUNTIME_KEY = 'sidequest_admin_token_ephemeral';

// Keystore settings for HMAC-SHA256 signing
const IDB_NAME = 'sq_security_keystore';
const IDB_STORE = 'keys';
const IDB_HMAC_KEY_ID = 'sq_hmac_sha256_v1';
const FALLBACK_PEPPER = 'sq-ge-hmac-integrity-v1-2026-tbilisi-kakh-9c4f';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

// ========================================================
// 1. LOW-LEVEL WEB CRYPTO PRIMITIVES
// ========================================================

export function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export function hexToBytes(hex: string): Uint8Array {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return new Uint8Array(0);
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function toBase64Url(str: string): string {
  const bytes = textEncoder.encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function fromBase64Url(b64url: string): string {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return textDecoder.decode(bytes);
}

/**
 * Constant-time string comparison to avoid timing side-channels
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const lenA = a.length;
  const lenB = b.length;
  const maxLen = Math.max(lenA, lenB);
  let diff = lenA ^ lenB;
  for (let i = 0; i < maxLen; i++) {
    const codeA = i < lenA ? a.charCodeAt(i) : 0;
    const codeB = i < lenB ? b.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}

/**
 * Compute SHA-256 hex digest using Web Crypto API
 */
export async function sha256Hex(input: string): Promise<string> {
  const data = textEncoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

/**
 * Generate a cryptographically random token (base64url) using CSPRNG
 */
export function generateSecureToken(byteLength: number = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/**
 * Generate a cryptographically random hex salt
 */
export function generateSalt(byteLength: number = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

// ========================================================
// 2. PASSWORD HASHING (SALTED SHA-256 VIA WEB CRYPTO)
// ========================================================

export async function hashPasswordWithSalt(
  password: string,
  existingSalt?: string
): Promise<{ hash: string; salt: string }> {
  const salt = existingSalt || generateSalt(16);
  const hash = await sha256Hex(`sq_ge_pw_v1:${salt}:${password}`);
  return { hash, salt };
}

export async function verifyPasswordHash(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  if (!password || !salt || !expectedHash) return false;
  const { hash } = await hashPasswordWithSalt(password, salt);
  return timingSafeEqual(hash, expectedHash);
}

// ========================================================
// 3. EMAIL HASHING & MASKING (PRIVACY PROTECTION)
// ========================================================

export function normalizeEmail(email: string): string {
  return (email || '').trim().toLowerCase();
}

export async function hashEmail(email: string): Promise<string> {
  const normalized = normalizeEmail(email);
  if (!normalized) return '';
  return sha256Hex(normalized);
}

/**
 * Mask an email for safe UI & /base table display: e.g. d***i@gmail.com
 */
export function maskEmail(email: string): string {
  const clean = (email || '').trim();
  if (!clean || !clean.includes('@')) {
    return '***@hidden';
  }
  const atIdx = clean.indexOf('@');
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  if (!domain) return '***@hidden';

  if (local.length <= 1) {
    return `*@${domain}`;
  }
  if (local.length === 2) {
    return `${local[0]}*@${domain}`;
  }
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

// ========================================================
// 4. HMAC-SHA256 KEY MANAGEMENT, SIGNING & INTEGRITY
// ========================================================

let cachedHmacKeyPromise: Promise<CryptoKey> | null = null;

function openKeystoreDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function getOrCreateIndexedDbHmacKey(): Promise<CryptoKey | null> {
  try {
    const db = await openKeystoreDb();
    const existing = await new Promise<CryptoKey | undefined>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_HMAC_KEY_ID);
      req.onsuccess = () => resolve(req.result as CryptoKey | undefined);
      req.onerror = () => reject(req.error);
    });

    if (existing) {
      db.close();
      return existing;
    }

    // Generate non-extractable HMAC-SHA256 CryptoKey stored securely in IndexedDB
    const freshKey = await crypto.subtle.generateKey(
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign', 'verify']
    );

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(freshKey, IDB_HMAC_KEY_ID);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    db.close();
    return freshKey;
  } catch {
    return null;
  }
}

async function getDerivedFallbackHmacKey(): Promise<CryptoKey> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://sidequest.ge';
  const rawMaterial = await sha256Hex(`${FALLBACK_PEPPER}::${origin}`);
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(rawMaterial),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function getHmacKey(): Promise<CryptoKey> {
  if (!cachedHmacKeyPromise) {
    cachedHmacKeyPromise = (async () => {
      const idbKey = await getOrCreateIndexedDbHmacKey();
      if (idbKey) return idbKey;
      return getDerivedFallbackHmacKey();
    })();
  }
  return cachedHmacKeyPromise;
}

/**
 * Sign and obfuscate a payload with HMAC-SHA256 and an expiration timestamp
 */
export async function signPayload<T>(data: T, ttlMs: number): Promise<SignedEnvelope> {
  const key = await getHmacKey();
  const now = Date.now();
  const inner: SignedInnerPayload<T> = {
    d: data,
    iat: now,
    exp: now + ttlMs,
  };
  const encodedPayload = toBase64Url(JSON.stringify(inner));
  const messageBytes = textEncoder.encode(`v1.${encodedPayload}`);
  const sigBuffer = await crypto.subtle.sign('HMAC', key, messageBytes);
  return {
    v: 1,
    p: encodedPayload,
    sig: bytesToHex(new Uint8Array(sigBuffer)),
  };
}

/**
 * Verify an HMAC-SHA256 signed envelope and check expiration.
 * Returns null if tampered, malformed, or expired.
 */
export async function verifySignedPayload<T>(
  rawOrEnvelope: string | SignedEnvelope | null | undefined
): Promise<T | null> {
  if (!rawOrEnvelope) return null;

  let env: SignedEnvelope;
  try {
    env =
      typeof rawOrEnvelope === 'string'
        ? (JSON.parse(rawOrEnvelope) as SignedEnvelope)
        : rawOrEnvelope;
  } catch {
    return null;
  }

  if (!env || env.v !== 1 || typeof env.p !== 'string' || typeof env.sig !== 'string') {
    return null;
  }

  const sigBytes = hexToBytes(env.sig);
  if (sigBytes.length === 0) return null;

  try {
    const key = await getHmacKey();
    const messageBytes = textEncoder.encode(`v1.${env.p}`);
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
      messageBytes
    );
    if (!isValid) return null;

    const decoded = JSON.parse(fromBase64Url(env.p)) as SignedInnerPayload<T>;
    if (!decoded || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return null;
    }

    return decoded.d;
  } catch {
    return null;
  }
}

// ========================================================
// 5. HARDENED BROWSER COOKIES (Secure; SameSite=Strict)
// ========================================================

export function setHardenedCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  try {
    const expires = new Date(Date.now() + maxAgeSeconds * 1000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(
      value
    )}; Max-Age=${maxAgeSeconds}; Expires=${expires}; Path=/; Secure; SameSite=Strict`;
  } catch {
    // Ignore cookie errors in restricted contexts
  }
}

export function getCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const prefix = `${name}=`;
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i++) {
      const item = parts[i].trim();
      if (item.startsWith(prefix)) {
        return decodeURIComponent(item.slice(prefix.length));
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function deleteHardenedCookie(name: string): void {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; Secure; SameSite=Strict`;
  } catch {
    // Ignore cookie errors
  }
}

// ========================================================
// 6. ADMIN /BASE SESSION SECURITY (NO PLAINTEXT PASSCODES)
// ========================================================

const ADMIN_SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

/**
 * Verify admin passcode attempt against salted SHA-256 verifier hash
 */
export async function verifyAdminPasscode(attempt: string): Promise<boolean> {
  if (!attempt) return false;
  const digest = await sha256Hex(`${ADMIN_PASSCODE_SALT}:${attempt.trim()}`);
  return timingSafeEqual(digest, ADMIN_PASSCODE_HASH);
}

/**
 * Issue a signed admin session storing ONLY the token_hash & expires_at in sessionStorage
 */
export async function issueAdminSession(): Promise<void> {
  const rawToken = generateSecureToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const now = Date.now();

  const record: AdminSessionRecord = {
    token_hash: tokenHash,
    scope: 'admin_console',
    issued_at: now,
    expires_at: now + ADMIN_SESSION_TTL_MS,
  };

  const signedRecord = await signPayload(record, ADMIN_SESSION_TTL_MS);
  const signedToken = await signPayload({ token: rawToken }, ADMIN_SESSION_TTL_MS);

  try {
    sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(signedRecord));
    sessionStorage.setItem(ADMIN_TOKEN_RUNTIME_KEY, JSON.stringify(signedToken));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Verify admin session integrity (HMAC-SHA256 + SHA-256(token) === token_hash + not expired).
 * Automatically revokes and invalidates if tampered.
 */
export async function verifyAdminSession(): Promise<boolean> {
  try {
    const rawRecord = sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    const rawTokenEnv = sessionStorage.getItem(ADMIN_TOKEN_RUNTIME_KEY);
    if (!rawRecord || !rawTokenEnv) {
      if (rawRecord || rawTokenEnv) revokeAdminSession();
      return false;
    }

    const record = await verifySignedPayload<AdminSessionRecord>(rawRecord);
    const tokenPayload = await verifySignedPayload<{ token: string }>(rawTokenEnv);

    if (!record || !tokenPayload || !tokenPayload.token) {
      revokeAdminSession();
      return false;
    }

    if (Date.now() > record.expires_at || record.scope !== 'admin_console') {
      revokeAdminSession();
      return false;
    }

    const computedHash = await sha256Hex(tokenPayload.token);
    if (!timingSafeEqual(computedHash, record.token_hash)) {
      revokeAdminSession();
      return false;
    }

    return true;
  } catch {
    revokeAdminSession();
    return false;
  }
}

export function revokeAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(ADMIN_TOKEN_RUNTIME_KEY);
  } catch {
    // Ignore errors
  }
}
