import { AuthUser } from '../types';
import { getSupabaseClient } from './supabaseClient';

export type AppTheme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'sq_theme_preference_v1';

export function getSavedThemePreference(): AppTheme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function getSystemPreferredTheme(): AppTheme {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: light)').matches
    ) {
      return 'light';
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'dark';
}

export function getInitialTheme(): AppTheme {
  return getSavedThemePreference() ?? getSystemPreferredTheme();
}

export function applyThemeToDocument(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function saveThemePreference(theme: AppTheme, currentUser?: AuthUser | null): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
  applyThemeToDocument(theme);

  if (currentUser && !currentUser.isDemo) {
    const client = getSupabaseClient();
    if (client) {
      void client.auth
        .updateUser({
          data: {
            theme_preference: theme,
          },
        })
        .catch(() => {
          // Best-effort sync only
        });
    }
  }
}

export function extractSupabaseThemePreference(user: AuthUser | null): AppTheme | null {
  if (!user) return null;
  const client = getSupabaseClient();
  if (!client || user.isDemo) return null;
  // Handled asynchronously if needed via auth session user metadata
  return null;
}
