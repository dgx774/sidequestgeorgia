import { createClient, SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { AuthUser, PlayerStats, CookieConsentPreferences } from '../types';
import {
  sha256Hex,
  generateSecureToken,
  hashPasswordWithSalt,
  verifyPasswordHash,
  hashEmail,
  maskEmail,
  normalizeEmail,
  signPayload,
  verifySignedPayload,
  setHardenedCookie,
  getCookieValue,
  deleteHardenedCookie,
  timingSafeEqual
} from './cryptoSecurity';

const CUSTOM_URL_STORAGE_KEY = 'sidequest_supabase_custom_url';
const CUSTOM_KEY_STORAGE_KEY = 'sidequest_supabase_custom_key';
const MOCK_USERS_STORAGE_KEY = 'sidequest_mock_auth_users';
const MOCK_SESSION_STORAGE_KEY = 'sidequest_mock_auth_session';
const ACTIVE_SESSIONS_STORAGE_KEY = 'sidequest_active_sessions';
const SESSION_COOKIE_NAME = 'sq_session';
const MOCK_USER_STATS_PREFIX = 'sidequest_mock_stats_';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

interface StoredMockUserRecord {
  id: string; // Opaque / hashed subject reference
  email_hash: string;
  masked_email: string;
  password_salt: string;
  password_hash: string;
  username: string;
  avatarId?: string;
  equippedFrameId?: string;
  customAvatarUrl?: string;
  title?: string;
  level?: number;
  xp?: number;
  coins?: number;
  createdAt?: string;
  cookieConsent?: CookieConsentPreferences;
}

interface SignedSessionPayload {
  token: string;
  subject_hash: string;
  email_hash: string;
  masked_email: string;
  username: string;
  avatarId?: string;
  customAvatarUrl?: string;
  isDemo: boolean;
  provider?: string;
  createdAt?: string;
  cookieConsent?: CookieConsentPreferences;
  expires_at: number;
}

interface ActiveSessionRecord {
  token_hash: string;
  subject_hash: string;
  email_hash: string;
  issued_at: number;
  expires_at: number;
}

// Pre-hashed demo explorers (ZERO plaintext passwords or raw emails in storage)
const DEFAULT_DEMO_USERS: StoredMockUserRecord[] = [
  {
    id: 'subj_aa4e6048a7f51e38',
    email_hash: 'aa4e6048a7f51e38a67bf4116e39f34d5603d40f38830fafba8498dd7f013c33',
    masked_email: 'i***a@sidequest.ge',
    password_salt: 'a7c9e2f108b43d619c2e8a1b5f0d4732',
    password_hash: 'ea1669e06640c455162f9fbeee93ea631a9d4008c6052d32a9e36f6ad9de4373',
    username: 'Ilia Wanderer',
    avatarId: 'scout',
    equippedFrameId: 'frame_terracotta',
    title: 'Supreme Tamada of the Realm',
    level: 3,
    xp: 380,
    coins: 650,
    createdAt: '2026-10-15T08:30:00Z',
  },
  {
    id: 'subj_82a98e72cd7dcc6e',
    email_hash: '82a98e72cd7dcc6e2b372a72d28cf6a5007d05abf0b93c75cff7f74957738359',
    masked_email: 'n***o@sidequest.ge',
    password_salt: 'f41e9d0c827b6a35190c4e7d2b8a5316',
    password_hash: '50e9352d7067033fc38dc93d7b9f59107a8379e0babd456b87cdbd0594ccb03b',
    username: 'Nino Sololaki',
    avatarId: 'alchemist',
    equippedFrameId: 'frame_grapevine_gold',
    title: 'Courtyard Balcony Scout',
    level: 5,
    xp: 850,
    coins: 1400,
    createdAt: '2026-10-18T11:20:00Z',
  },
];

// Helper to get environment or custom runtime credentials
export function getSupabaseCredentials(): { url: string; anonKey: string; isCustom: boolean } {
  let customUrl = '';
  let customKey = '';
  try {
    customUrl = localStorage.getItem(CUSTOM_URL_STORAGE_KEY) || '';
    customKey = localStorage.getItem(CUSTOM_KEY_STORAGE_KEY) || '';
  } catch {}

  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || (import.meta as any).env?.SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || (import.meta as any).env?.SUPABASE_ANON_KEY || '';

  const url = (customUrl || envUrl || '').trim();
  const anonKey = (customKey || envKey || '').trim();

  return {
    url,
    anonKey,
    isCustom: Boolean(customUrl && customKey),
  };
}

// Check if credentials are valid Supabase endpoints
export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(
    url &&
    anonKey &&
    url.startsWith('https://') &&
    url.length > 12 &&
    anonKey.length > 20
  );
}

// Client singleton
let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseInstance) return supabaseInstance;

  const { url, anonKey } = getSupabaseCredentials();
  if (isSupabaseConfigured()) {
    try {
      supabaseInstance = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return supabaseInstance;
    } catch (err) {
      console.warn('[SideQuest Supabase] Failed to initialize live client:', err);
      supabaseInstance = null;
    }
  }
  return null;
}

export function resetSupabaseClientInstance(): void {
  supabaseInstance = null;
}

// Set custom credentials at runtime from UI
export function setCustomSupabaseCredentials(url: string, anonKey: string): void {
  try {
    if (url.trim() && anonKey.trim()) {
      localStorage.setItem(CUSTOM_URL_STORAGE_KEY, url.trim());
      localStorage.setItem(CUSTOM_KEY_STORAGE_KEY, anonKey.trim());
    } else {
      localStorage.removeItem(CUSTOM_URL_STORAGE_KEY);
      localStorage.removeItem(CUSTOM_KEY_STORAGE_KEY);
    }
    resetSupabaseClientInstance();
  } catch {}
}

export function clearCustomSupabaseCredentials(): void {
  try {
    localStorage.removeItem(CUSTOM_URL_STORAGE_KEY);
    localStorage.removeItem(CUSTOM_KEY_STORAGE_KEY);
    resetSupabaseClientInstance();
  } catch {}
}

// ========================================================
// DEMO / MOCK USER STORE (ZERO PLAINTEXT PASSWORDS / EMAILS)
// ========================================================

async function getMockUsers(): Promise<StoredMockUserRecord[]> {
  try {
    const raw = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(DEFAULT_DEMO_USERS));
      return [...DEFAULT_DEMO_USERS];
    }

    const parsed = JSON.parse(raw) as any[];
    if (!Array.isArray(parsed)) {
      localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(DEFAULT_DEMO_USERS));
      return [...DEFAULT_DEMO_USERS];
    }

    // Auto-migrate any legacy plaintext user records to salted SHA-256 + hashed emails
    let needsResave = false;
    const migrated: StoredMockUserRecord[] = [];
    for (const u of parsed) {
      if (u && (typeof u.password === 'string' || typeof u.email === 'string') && !u.password_hash) {
        needsResave = true;
        const emailHash = u.email_hash || (u.email ? await hashEmail(u.email) : await sha256Hex(u.id || generateSecureToken(8)));
        const masked = u.masked_email || (u.email ? maskEmail(u.email) : 'u***r@sidequest.ge');
        const { hash, salt } = await hashPasswordWithSalt(u.password || generateSecureToken(16));
        migrated.push({
          id: `subj_${emailHash.slice(0, 16)}`,
          email_hash: emailHash,
          masked_email: masked,
          password_salt: salt,
          password_hash: hash,
          username: u.username || 'Explorer',
          avatarId: u.avatarId || 'scout',
          equippedFrameId: u.equippedFrameId,
          customAvatarUrl: u.customAvatarUrl,
          title: u.title,
          level: u.level,
          xp: u.xp,
          coins: u.coins,
          createdAt: u.createdAt,
          cookieConsent: u.cookieConsent,
        });
      } else if (u && u.email_hash && u.password_hash) {
        // Strip any stray raw fields if present
        if ('password' in u || 'email' in u) {
          needsResave = true;
        }
        const { password: _p, email: _e, ...clean } = u;
        migrated.push(clean as StoredMockUserRecord);
      }
    }

    if (needsResave) {
      localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return [...DEFAULT_DEMO_USERS];
  }
}

function saveMockUsers(users: StoredMockUserRecord[]): void {
  try {
    // Defense-in-depth: strip any plaintext email/password properties before writing
    const sanitized = users.map((u) => {
      const { password: _p, email: _e, ...rest } = u as any;
      return rest;
    });
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {}
}

// ========================================================
// SIGNED & HASHED SESSION TOKEN MANAGEMENT (sq_session)
// ========================================================

function purgeLocalSessionStorage(): void {
  deleteHardenedCookie(SESSION_COOKIE_NAME);
  try {
    localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_SESSIONS_STORAGE_KEY);
  } catch {}
}

async function issueSignedUserSession(user: AuthUser): Promise<AuthUser> {
  const rawToken = generateSecureToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const emailHash = user.emailHash || (user.email ? await hashEmail(user.email) : await sha256Hex(user.id));
  const maskedEmail = user.maskedEmail || maskEmail(user.email);
  const subjectHash = await sha256Hex(user.id);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  const sessionPayload: SignedSessionPayload = {
    token: rawToken,
    subject_hash: subjectHash,
    email_hash: emailHash,
    masked_email: maskedEmail,
    username: user.username,
    avatarId: user.avatarId || 'scout',
    customAvatarUrl: user.customAvatarUrl,
    isDemo: Boolean(user.isDemo),
    provider: user.provider,
    createdAt: user.createdAt,
    cookieConsent: user.cookieConsent,
    expires_at: expiresAt,
  };

  // Active session record stores ONLY token_hash + subject_hash + email_hash + expires_at
  const activeRecord: ActiveSessionRecord = {
    token_hash: tokenHash,
    subject_hash: subjectHash,
    email_hash: emailHash,
    issued_at: now,
    expires_at: expiresAt,
  };

  const signedSessionEnv = await signPayload(sessionPayload, SESSION_TTL_MS);
  const signedActiveRecordEnv = await signPayload(activeRecord, SESSION_TTL_MS);

  const serializedSession = JSON.stringify(signedSessionEnv);
  setHardenedCookie(SESSION_COOKIE_NAME, serializedSession, SESSION_TTL_SECONDS);

  try {
    localStorage.setItem(MOCK_SESSION_STORAGE_KEY, serializedSession);
    localStorage.setItem(ACTIVE_SESSIONS_STORAGE_KEY, JSON.stringify(signedActiveRecordEnv));
  } catch {}

  const enrichedUser: AuthUser = {
    ...user,
    emailHash,
    maskedEmail,
  };

  window.dispatchEvent(new CustomEvent('sidequest_auth_state_change', { detail: { user: enrichedUser } }));
  return enrichedUser;
}

async function getVerifiedLocalSession(): Promise<AuthUser | null> {
  try {
    const rawCookie = getCookieValue(SESSION_COOKIE_NAME);
    const rawStorage = localStorage.getItem(MOCK_SESSION_STORAGE_KEY);
    const rawActiveRecord = localStorage.getItem(ACTIVE_SESSIONS_STORAGE_KEY);

    if (!rawCookie && !rawStorage && !rawActiveRecord) {
      return null;
    }

    // Verify whichever session containers exist; if tampered, purge immediately
    let verifiedCookiePayload: SignedSessionPayload | null = null;
    let verifiedStoragePayload: SignedSessionPayload | null = null;

    if (rawCookie) {
      verifiedCookiePayload = await verifySignedPayload<SignedSessionPayload>(rawCookie);
      if (!verifiedCookiePayload) {
        purgeLocalSessionStorage();
        window.dispatchEvent(
          new CustomEvent('sidequest_session_tampered', {
            detail: { reason: 'Cookie HMAC-SHA256 verification failed or expired.' },
          })
        );
        return null;
      }
    }

    if (rawStorage) {
      verifiedStoragePayload = await verifySignedPayload<SignedSessionPayload>(rawStorage);
      if (!verifiedStoragePayload) {
        purgeLocalSessionStorage();
        window.dispatchEvent(
          new CustomEvent('sidequest_session_tampered', {
            detail: { reason: 'Session payload signature invalid or expired.' },
          })
        );
        return null;
      }
    }

    const activeRecord = await verifySignedPayload<ActiveSessionRecord>(rawActiveRecord);
    const payload = verifiedCookiePayload || verifiedStoragePayload;

    if (!payload || !activeRecord) {
      purgeLocalSessionStorage();
      window.dispatchEvent(
        new CustomEvent('sidequest_session_tampered', {
          detail: { reason: 'Active session registry mismatch or missing.' },
        })
      );
      return null;
    }

    // Cross-check cookie vs localStorage if both exist
    if (
      verifiedCookiePayload &&
      verifiedStoragePayload &&
      !timingSafeEqual(verifiedCookiePayload.token, verifiedStoragePayload.token)
    ) {
      purgeLocalSessionStorage();
      window.dispatchEvent(
        new CustomEvent('sidequest_session_tampered', {
          detail: { reason: 'Session token mismatch between cookie and storage.' },
        })
      );
      return null;
    }

    // Expiration check
    if (Date.now() > payload.expires_at || Date.now() > activeRecord.expires_at) {
      purgeLocalSessionStorage();
      return null;
    }

    // Verify SHA-256(rawToken) === activeRecord.token_hash
    const computedTokenHash = await sha256Hex(payload.token);
    if (!timingSafeEqual(computedTokenHash, activeRecord.token_hash)) {
      purgeLocalSessionStorage();
      window.dispatchEvent(
        new CustomEvent('sidequest_session_tampered', {
          detail: { reason: 'Session token_hash integrity check failed.' },
        })
      );
      return null;
    }

    return {
      id: `subj_${payload.email_hash.slice(0, 16)}`,
      email: payload.masked_email, // Masked email stored safely; zero raw email in localStorage
      emailHash: payload.email_hash,
      maskedEmail: payload.masked_email,
      username: payload.username,
      avatarId: payload.avatarId || 'scout',
      customAvatarUrl: payload.customAvatarUrl,
      isDemo: payload.isDemo,
      provider: payload.provider,
      createdAt: payload.createdAt,
      cookieConsent: payload.cookieConsent,
    };
  } catch {
    purgeLocalSessionStorage();
    return null;
  }
}

export async function getActiveSessionSecuritySnapshot(): Promise<{
  hasCookie: boolean;
  hasActiveRecord: boolean;
  tokenHashPreview: string | null;
  expiresAt: string | null;
  hmacVerified: boolean;
}> {
  const rawCookie = getCookieValue(SESSION_COOKIE_NAME);
  const rawActiveRecord = localStorage.getItem(ACTIVE_SESSIONS_STORAGE_KEY);
  const verifiedRecord = await verifySignedPayload<ActiveSessionRecord>(rawActiveRecord);
  const verifiedCookie = rawCookie ? await verifySignedPayload<SignedSessionPayload>(rawCookie) : null;

  return {
    hasCookie: Boolean(rawCookie),
    hasActiveRecord: Boolean(rawActiveRecord),
    tokenHashPreview: verifiedRecord?.token_hash
      ? `${verifiedRecord.token_hash.slice(0, 16)}...${verifiedRecord.token_hash.slice(-8)}`
      : null,
    expiresAt: verifiedRecord?.expires_at
      ? new Date(verifiedRecord.expires_at).toISOString()
      : null,
    hmacVerified: Boolean(verifiedRecord && (!rawCookie || verifiedCookie)),
  };
}

// Map Supabase User to our App AuthUser
export function mapSupabaseUser(user: SupabaseUser | null): AuthUser | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const rawEmail = user.email || '';
  return {
    id: user.id,
    email: rawEmail,
    emailHash: meta.email_hash,
    maskedEmail: maskEmail(rawEmail),
    username: meta.username || meta.full_name || meta.name || rawEmail.split('@')[0] || 'Adventurer',
    avatarId: meta.avatarId || 'scout',
    customAvatarUrl: meta.customAvatarUrl || meta.avatar_url,
    isDemo: false,
    provider: user.app_metadata?.provider || 'email',
    createdAt: user.created_at,
    cookieConsent: meta.cookie_consent || undefined,
  };
}

// ========================================================
// PUBLIC AUTH SERVICE API
// ========================================================

/**
 * Get current active session user (from Supabase or Verified Local Session)
 */
export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data: { session } } = await client.auth.getSession();
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        if (mapped && !mapped.emailHash && mapped.email) {
          mapped.emailHash = await hashEmail(mapped.email);
        }
        return mapped;
      }
    } catch (err) {
      console.warn('[SideQuest Supabase] Error getting live session:', err);
    }
  }
  return getVerifiedLocalSession();
}

/**
 * Sign up with email, password, and custom explorer username
 */
export async function signUpUser({
  email,
  password,
  username,
}: {
  email: string;
  password: string;
  username: string;
}): Promise<{ user: AuthUser | null; error: string | null; message?: string }> {
  const normalizedEmail = normalizeEmail(email);
  const emailHash = await hashEmail(normalizedEmail);
  const maskedEmail = maskEmail(normalizedEmail);
  const client = getSupabaseClient();

  if (client) {
    try {
      // Production passwords handled exclusively via Supabase Auth (server-side bcrypt/Argon2)
      const { data, error } = await client.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            username,
            avatarId: 'scout',
            email_hash: emailHash,
            masked_email: maskedEmail,
          },
        },
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data?.user) {
        const mapped = mapSupabaseUser(data.user);
        if (mapped) {
          mapped.emailHash = emailHash;
          mapped.maskedEmail = maskedEmail;
        }
        // Upsert public profile with email_hash & masked_email (zero raw email exposure)
        try {
          await client.from('profiles').upsert({
            id: data.user.id,
            email_hash: emailHash,
            masked_email: maskedEmail,
            username,
            avatar_id: 'scout',
            updated_at: new Date().toISOString(),
          });
        } catch {
          // Table may not exist yet in user's project
        }

        const msg = data.session
          ? 'Account created and logged in! (Server-side bcrypt/Argon2 secured)'
          : 'Account created! Please check your email to verify your address.';
        return { user: mapped, error: null, message: msg };
      }
    } catch (err: any) {
      return { user: null, error: err?.message || 'Failed to sign up with Supabase' };
    }
  }

  // Fallback Demo / Mock Mode: Salted SHA-256 Password Hashing + email_hash Duplicate Check
  const users = await getMockUsers();
  const existing = users.find((u) => u.email_hash === emailHash);
  if (existing) {
    return { user: null, error: 'An explorer account with this email already exists!' };
  }

  const { hash: passwordHash, salt: passwordSalt } = await hashPasswordWithSalt(password);
  const subjectId = `subj_${emailHash.slice(0, 16)}`;

  const storedRecord: StoredMockUserRecord = {
    id: subjectId,
    email_hash: emailHash,
    masked_email: maskedEmail,
    password_salt: passwordSalt,
    password_hash: passwordHash,
    username: username || normalizedEmail.split('@')[0],
    avatarId: 'scout',
    createdAt: new Date().toISOString(),
  };

  users.push(storedRecord);
  saveMockUsers(users);

  const sessionUser = await issueSignedUserSession({
    id: subjectId,
    email: normalizedEmail,
    emailHash,
    maskedEmail,
    username: storedRecord.username,
    avatarId: 'scout',
    isDemo: true,
    createdAt: storedRecord.createdAt,
  });

  return {
    user: { ...sessionUser, email: normalizedEmail },
    error: null,
    message: 'Demo account registered! Password hashed with Salted SHA-256 & signed session issued.',
  };
}

/**
 * Log in with email and password
 */
export async function signInUser({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser | null; error: string | null }> {
  const normalizedEmail = normalizeEmail(email);
  const emailHash = await hashEmail(normalizedEmail);
  const maskedEmail = maskEmail(normalizedEmail);
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data?.user) {
        const mapped = mapSupabaseUser(data.user);
        if (mapped) {
          mapped.emailHash = emailHash;
          mapped.maskedEmail = maskedEmail;
        }
        return { user: mapped, error: null };
      }
    } catch (err: any) {
      return { user: null, error: err?.message || 'Login failed' };
    }
  }

  // Fallback Demo / Mock Mode: Lookup via deterministic email_hash + verify salted SHA-256 password
  const users = await getMockUsers();
  const userRecord = users.find((u) => u.email_hash === emailHash);

  if (!userRecord) {
    return {
      user: null,
      error: 'No explorer account found with this email. Switch to Sign Up or use a 1-click Demo Account below!',
    };
  }

  const passwordValid = await verifyPasswordHash(
    password,
    userRecord.password_salt,
    userRecord.password_hash
  );

  if (!passwordValid) {
    return { user: null, error: 'Incorrect password. Try "password123" for demo accounts.' };
  }

  const sessionUser = await issueSignedUserSession({
    id: userRecord.id,
    email: normalizedEmail,
    emailHash: userRecord.email_hash,
    maskedEmail: userRecord.masked_email,
    username: userRecord.username,
    avatarId: userRecord.avatarId || 'scout',
    customAvatarUrl: userRecord.customAvatarUrl,
    isDemo: true,
    createdAt: userRecord.createdAt,
    cookieConsent: userRecord.cookieConsent,
  });

  return { user: { ...sessionUser, email: normalizedEmail }, error: null };
}

/**
 * Passwordless Magic Link Login
 */
export async function sendMagicLink(email: string): Promise<{ success: boolean; error: string | null; message: string }> {
  const normalizedEmail = normalizeEmail(email);
  const masked = maskEmail(normalizedEmail);
  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) {
        return { success: false, error: error.message, message: error.message };
      }
      return {
        success: true,
        error: null,
        message: `Magic link dispatched to ${masked}! Check your inbox to sign in instantly.`,
      };
    } catch (err: any) {
      return { success: false, error: err?.message, message: err?.message || 'Failed to send magic link' };
    }
  }

  const emailHash = await hashEmail(normalizedEmail);
  await issueSignedUserSession({
    id: `subj_${emailHash.slice(0, 16)}`,
    email: normalizedEmail,
    emailHash,
    maskedEmail: masked,
    username: normalizedEmail.split('@')[0],
    avatarId: 'alchemist',
    isDemo: true,
    provider: 'magic_link',
  });

  return {
    success: true,
    error: null,
    message: `✨ Magic link simulation: Signed session issued for ${masked}!`,
  };
}

/**
 * Social Login (Continue with Google)
 */
export async function signInWithGoogle(): Promise<{ error: string | null }> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      if (error) return { error: error.message };
      return { error: null };
    } catch (err: any) {
      return { error: err?.message || 'Google OAuth failed' };
    }
  }

  const email = 'google.explorer@gmail.com';
  const emailHash = await hashEmail(email);
  await issueSignedUserSession({
    id: `subj_${emailHash.slice(0, 16)}`,
    email,
    emailHash,
    maskedEmail: maskEmail(email),
    username: 'Google Explorer 🇬🇪',
    avatarId: 'paladin',
    isDemo: true,
    provider: 'google',
  });
  return { error: null };
}

/**
 * Fast 1-Click Demo Login (Issues HMAC-SHA256 Signed & Hashed Session)
 */
export async function quickSignInDemoUser(presetIndex: number = 0): Promise<AuthUser> {
  const users = await getMockUsers();
  const target = users[presetIndex] || users[0] || DEFAULT_DEMO_USERS[0];

  return issueSignedUserSession({
    id: target.id,
    email: target.masked_email,
    emailHash: target.email_hash,
    maskedEmail: target.masked_email,
    username: target.username,
    avatarId: target.avatarId || 'scout',
    customAvatarUrl: target.customAvatarUrl,
    isDemo: true,
    createdAt: target.createdAt,
    cookieConsent: target.cookieConsent,
  });
}

/**
 * Log Out (Purges Supabase & Local Signed Session + Hardened Cookie)
 */
export async function signOutUser(): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.auth.signOut();
    } catch (err) {
      console.warn('[SideQuest Supabase] Error signing out:', err);
    }
  }
  purgeLocalSessionStorage();
  window.dispatchEvent(new CustomEvent('sidequest_auth_state_change', { detail: { user: null } }));
}

/**
 * Global Auth State Change Listener
 */
export function subscribeToAuthChanges(
  callback: (user: AuthUser | null, mode: 'live' | 'demo') => void
): () => void {
  const client = getSupabaseClient();
  let liveUnsubscribe: (() => void) | null = null;

  if (client) {
    const { data: { subscription } } = client.auth.onAuthStateChange(async (_event, session) => {
      const mapped = mapSupabaseUser(session?.user || null);
      if (mapped && !mapped.emailHash && mapped.email) {
        mapped.emailHash = await hashEmail(mapped.email);
      }
      callback(mapped, 'live');
    });
    liveUnsubscribe = () => subscription.unsubscribe();
  }

  const handleCustomChange = (e: Event) => {
    const customEvt = e as CustomEvent;
    callback(customEvt.detail?.user || null, isSupabaseConfigured() ? 'live' : 'demo');
  };

  window.addEventListener('sidequest_auth_state_change', handleCustomChange);

  return () => {
    if (liveUnsubscribe) liveUnsubscribe();
    window.removeEventListener('sidequest_auth_state_change', handleCustomChange);
  };
}

// ========================================================
// CLOUD STATS & PROGRESS PERSISTENCE
// ========================================================

/**
 * Fetch cloud progression for the user (from Supabase or local mock cache)
 */
export async function fetchUserProgress(user: AuthUser): Promise<Partial<PlayerStats> | null> {
  const client = getSupabaseClient();

  if (client && !user.isDemo) {
    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!error && data) {
        const mapped: Partial<PlayerStats> = {};
        if (data.username || data.display_name || user.username) {
          mapped.displayName = data.username || data.display_name || user.username;
        }
        if (typeof data.level === 'number') mapped.level = data.level;
        if (typeof data.xp === 'number') mapped.xp = data.xp;
        if (typeof data.coins === 'number') mapped.coins = data.coins;
        if (data.avatar_id) mapped.avatarId = data.avatar_id;
        if (data.equipped_frame_id) mapped.equippedFrameId = data.equipped_frame_id;
        if (Array.isArray(data.unlocked_frame_ids)) mapped.unlockedFrameIds = data.unlocked_frame_ids;
        if (data.title) mapped.title = data.title;
        if (Array.isArray(data.unlocked_titles)) mapped.unlockedTitles = data.unlocked_titles;
        if (data.inventory && typeof data.inventory === 'object') mapped.inventory = data.inventory;
        if (Array.isArray(data.active_buffs)) mapped.activeBuffs = data.active_buffs;
        if (Array.isArray(data.unlocked_trophy_ids)) mapped.unlockedTrophyIds = data.unlocked_trophy_ids;
        if (typeof data.quests_completed === 'number') mapped.questsCompleted = data.quests_completed;
        return mapped;
      }
    } catch {
      // Table may not exist or network unavailable
    }
  }

  // Fallback to mock user saved stats (prefer hashed key)
  try {
    const hashedKey = user.emailHash ? `${MOCK_USER_STATS_PREFIX}${user.emailHash.slice(0, 16)}` : null;
    const raw = (hashedKey && localStorage.getItem(hashedKey)) || localStorage.getItem(`${MOCK_USER_STATS_PREFIX}${user.id}`);
    if (raw) return JSON.parse(raw);
  } catch {}

  // Check demo user defaults by email_hash or id
  const demoPreset = DEFAULT_DEMO_USERS.find(
    (d) => d.id === user.id || (user.emailHash && d.email_hash === user.emailHash)
  );
  if (demoPreset) {
    return {
      displayName: demoPreset.username,
      level: demoPreset.level,
      xp: demoPreset.xp,
      coins: demoPreset.coins,
      avatarId: demoPreset.avatarId,
      equippedFrameId: demoPreset.equippedFrameId,
      title: demoPreset.title,
    };
  }

  return null;
}

/**
 * Sync user progression to cloud (storing email_hash & masked_email in profiles, zero raw email)
 */
export async function syncUserProgress(user: AuthUser, stats: PlayerStats): Promise<boolean> {
  const storageSuffix = user.emailHash ? user.emailHash.slice(0, 16) : user.id;
  try {
    localStorage.setItem(`${MOCK_USER_STATS_PREFIX}${storageSuffix}`, JSON.stringify(stats));
  } catch {}

  const client = getSupabaseClient();
  if (client && !user.isDemo) {
    try {
      const emailHash = user.emailHash || (user.email ? await hashEmail(user.email) : '');
      const maskedEmail = user.maskedEmail || maskEmail(user.email);
      const payload = {
        id: user.id,
        email_hash: emailHash,
        masked_email: maskedEmail,
        username: stats.displayName || user.username,
        display_name: stats.displayName,
        level: stats.level,
        xp: stats.xp,
        coins: stats.coins,
        avatar_id: stats.avatarId,
        custom_avatar_url: stats.customAvatarUrl,
        equipped_frame_id: stats.equippedFrameId,
        unlocked_frame_ids: stats.unlockedFrameIds,
        title: stats.title,
        unlocked_titles: stats.unlockedTitles,
        inventory: stats.inventory,
        active_buffs: stats.activeBuffs,
        unlocked_trophy_ids: stats.unlockedTrophyIds,
        quests_completed: stats.questsCompleted,
        updated_at: new Date().toISOString(),
      };

      const { error } = await client.from('profiles').upsert(payload);
      return !error;
    } catch (err) {
      console.warn('[SideQuest Supabase] Cloud sync error:', err);
      return false;
    }
  }

  return true;
}

/**
 * Sync cookie consent preferences to Supabase user metadata (and re-issue signed local session)
 */
export async function syncCookieConsentToSupabase(
  user: AuthUser | null,
  consent: CookieConsentPreferences | null
): Promise<boolean> {
  if (!user) return false;

  const client = getSupabaseClient();
  if (client && !user.isDemo) {
    try {
      const { error } = await client.auth.updateUser({
        data: {
          cookie_consent: consent,
        },
      });
      return !error;
    } catch (err) {
      console.warn('[SideQuest Supabase] Cookie consent metadata sync error:', err);
      return false;
    }
  }

  try {
    const users = await getMockUsers();
    const updatedUsers = users.map((u) =>
      u.id === user.id || (user.emailHash && u.email_hash === user.emailHash)
        ? { ...u, cookieConsent: consent ?? undefined }
        : u
    );
    saveMockUsers(updatedUsers);

    const currentSession = await getVerifiedLocalSession();
    if (currentSession && (currentSession.id === user.id || currentSession.emailHash === user.emailHash)) {
      await issueSignedUserSession({
        ...currentSession,
        cookieConsent: consent ?? undefined,
      });
    }
    return true;
  } catch {
    return false;
  }
}
