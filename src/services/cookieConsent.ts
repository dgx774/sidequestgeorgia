import { CookieConsentPreferences } from '../types';
import {
  signPayload,
  verifySignedPayload,
  setHardenedCookie,
  getCookieValue,
  deleteHardenedCookie,
  fromBase64Url,
  SignedEnvelope,
  SignedInnerPayload
} from './cryptoSecurity';

export const COOKIE_CONSENT_STORAGE_KEY = 'sq_cookie_consent';
export const COOKIE_CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60; // 12 months
export const COOKIE_POLICY_VERSION = '1.1.0';

export interface CookieStorageEntryDoc {
  key: string;
  category: 'necessary' | 'preferences' | 'analytics';
  provider: string;
  purpose: string;
  retention: string;
}

export const COOKIE_AND_STORAGE_INVENTORY: CookieStorageEntryDoc[] = [
  {
    key: 'sq_cookie_consent',
    category: 'necessary',
    provider: 'SideQuest Georgia (Hardened Cookie + HMAC-SHA256)',
    purpose: 'Stores your HMAC-signed consent preferences with Secure & SameSite=Strict attributes.',
    retention: '12 months (Max-Age=31536000)',
  },
  {
    key: 'sq_session',
    category: 'necessary',
    provider: 'SideQuest Auth (Hardened Cookie + HMAC-SHA256)',
    purpose: 'Stores an obfuscated, HMAC-SHA256 signed session envelope verified against SHA-256 token_hash.',
    retention: '7 days (Max-Age=604800) / until sign-out',
  },
  {
    key: 'sidequest_active_sessions',
    category: 'necessary',
    provider: 'SideQuest Auth (localStorage)',
    purpose: 'Stores active session SHA-256 token_hash, email_hash, and expires_at (zero plaintext tokens/IDs).',
    retention: '7 days / auto-purged on tamper or logout',
  },
  {
    key: 'sb-*-auth-token',
    category: 'necessary',
    provider: 'Supabase Auth (bcrypt / Argon2 Server-Side)',
    purpose: 'Maintains authenticated Supabase session tokens when connected to a live Supabase project.',
    retention: 'Session / until sign-out',
  },
  {
    key: 'sidequest_admin_session_auth',
    category: 'necessary',
    provider: 'SideQuest Georgia (sessionStorage + HMAC-SHA256)',
    purpose: 'Signed token_hash & expiration authorizing /adminpanel and /base endpoints (zero plaintext passcodes).',
    retention: '4 hours / current browser tab session',
  },
  {
    key: 'sidequest_georgia_active_quest & proposed_quest',
    category: 'necessary',
    provider: 'SideQuest Georgia (localStorage)',
    purpose: 'Preserves live quest steps, speed multiplier timers, and cooldown lockout timers.',
    retention: 'Until quest completion or 3h cooldown expiry',
  },
  {
    key: 'sidequest_georgia_stats & sidequest_georgia_history',
    category: 'necessary',
    provider: 'SideQuest Georgia (localStorage)',
    purpose: 'Saves core adventurer XP, Coins, Level, Trophies, Avatar Frames, and Passport log.',
    retention: 'Persistent until reset by player',
  },
  {
    key: 'sidequest_georgia_city & ui_preferences',
    category: 'preferences',
    provider: 'SideQuest Georgia (localStorage)',
    purpose: 'Remembers your selected Georgian city filter, mood filter, audio toggle, and backpack sorting.',
    retention: 'Persistent across visits (when Preferences enabled)',
  },
  {
    key: 'sidequest_daily_deals & shop_custom_config',
    category: 'preferences',
    provider: 'SideQuest Georgia (localStorage)',
    purpose: 'Tracks 24-hour rotating bazaar deals and personalized UI state.',
    retention: '24 hours / Persistent',
  },
  {
    key: 'sq_quest_telemetry_events',
    category: 'analytics',
    provider: 'SideQuest Telemetry (Optional)',
    purpose: 'Aggregates anonymized quest completion rates using hashed identifiers (email_hash).',
    retention: '90 days (anonymized)',
  },
];

function sanitizeConsent(parsed: Partial<CookieConsentPreferences> | null): CookieConsentPreferences | null {
  if (!parsed || typeof parsed !== 'object') return null;
  return {
    necessary: true,
    preferences: Boolean(parsed.preferences),
    analytics: Boolean(parsed.analytics),
    decisionMade: parsed.decisionMade || 'custom',
    updatedAt: parsed.updatedAt || new Date().toISOString(),
    version: parsed.version || COOKIE_POLICY_VERSION,
  };
}

/**
 * Fast synchronous read for initial render (reads obfuscated envelope payload).
 * Cryptographic HMAC-SHA256 verification runs immediately after mount via getVerifiedCookieConsent().
 */
export function getSavedCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawCookie = getCookieValue(COOKIE_CONSENT_STORAGE_KEY);
    const rawStorage = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    const raw = rawCookie || rawStorage;
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    // Check signed envelope format
    if (parsed && parsed.v === 1 && typeof parsed.p === 'string' && typeof parsed.sig === 'string') {
      const inner = JSON.parse(
        fromBase64Url(parsed.p)
      ) as SignedInnerPayload<CookieConsentPreferences>;
      if (!inner || typeof inner.exp !== 'number' || Date.now() > inner.exp) {
        return null;
      }
      return sanitizeConsent(inner.d);
    }

    // Legacy unsigned JSON will be migrated/invalidated on async verification
    return null;
  } catch {
    return null;
  }
}

/**
 * Full HMAC-SHA256 cryptographic verification of sq_cookie_consent across cookie & localStorage.
 * Automatically wipes and notifies if any tampering is detected.
 */
export async function getVerifiedCookieConsent(): Promise<{
  consent: CookieConsentPreferences | null;
  tampered: boolean;
}> {
  if (typeof window === 'undefined') return { consent: null, tampered: false };

  const rawCookie = getCookieValue(COOKIE_CONSENT_STORAGE_KEY);
  const rawStorage = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);

  if (!rawCookie && !rawStorage) {
    return { consent: null, tampered: false };
  }

  // Verify whichever sources are present; if either is tampered, invalidate all
  let verifiedFromCookie: CookieConsentPreferences | null = null;
  let verifiedFromStorage: CookieConsentPreferences | null = null;

  if (rawCookie) {
    verifiedFromCookie = await verifySignedPayload<CookieConsentPreferences>(rawCookie);
    if (!verifiedFromCookie) {
      clearCookieConsent();
      return { consent: null, tampered: true };
    }
  }

  if (rawStorage) {
    verifiedFromStorage = await verifySignedPayload<CookieConsentPreferences>(rawStorage);
    if (!verifiedFromStorage) {
      // Check if it was legacy unsigned object from before security upgrade -> migrate cleanly if valid
      try {
        const legacy = JSON.parse(rawStorage);
        if (legacy && typeof legacy.preferences === 'boolean' && !legacy.v) {
          const migrated = await saveCookieConsent({
            preferences: legacy.preferences,
            analytics: Boolean(legacy.analytics),
            decisionMade: legacy.decisionMade || 'custom',
          });
          return { consent: migrated, tampered: false };
        }
      } catch {}

      clearCookieConsent();
      return { consent: null, tampered: true };
    }
  }

  // Ensure cookie and storage weren't selectively swapped
  if (verifiedFromCookie && verifiedFromStorage) {
    if (
      verifiedFromCookie.decisionMade !== verifiedFromStorage.decisionMade ||
      verifiedFromCookie.preferences !== verifiedFromStorage.preferences ||
      verifiedFromCookie.analytics !== verifiedFromStorage.analytics
    ) {
      clearCookieConsent();
      return { consent: null, tampered: true };
    }
  }

  return {
    consent: sanitizeConsent(verifiedFromCookie || verifiedFromStorage),
    tampered: false,
  };
}

/**
 * Save consent preferences signed with HMAC-SHA256 into hardened cookie (Secure; SameSite=Strict) + localStorage
 */
export async function saveCookieConsent(
  prefs: Pick<CookieConsentPreferences, 'preferences' | 'analytics' | 'decisionMade'>
): Promise<CookieConsentPreferences> {
  const payload: CookieConsentPreferences = {
    necessary: true,
    preferences: prefs.preferences,
    analytics: prefs.analytics,
    decisionMade: prefs.decisionMade,
    updatedAt: new Date().toISOString(),
    version: COOKIE_POLICY_VERSION,
  };

  try {
    const envelope: SignedEnvelope = await signPayload(
      payload,
      COOKIE_CONSENT_MAX_AGE_SECONDS * 1000
    );
    const serialized = JSON.stringify(envelope);
    setHardenedCookie(
      COOKIE_CONSENT_STORAGE_KEY,
      serialized,
      COOKIE_CONSENT_MAX_AGE_SECONDS
    );
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota issues
  }

  return payload;
}

export function clearCookieConsent(): void {
  deleteHardenedCookie(COOKIE_CONSENT_STORAGE_KEY);
  try {
    localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}
