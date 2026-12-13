import React, { useState, useEffect } from 'react';
import {
  X,
  Cookie,
  Lock,
  ShieldCheck,
  Sliders,
  BarChart3,
  CheckCircle2,
  ArrowLeft,
  Copy,
  RotateCcw,
  Cloud,
  Database,
  Clock,
  FileText,
  Sparkles,
  Info
} from 'lucide-react';
import { CookieConsentPreferences, AuthUser } from '../types';
import {
  COOKIE_AND_STORAGE_INVENTORY,
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_POLICY_VERSION
} from '../services/cookieConsent';
import { playClayClick, playCoinClink, playVictoryFanfare } from '../utils/audio';

interface CookiePolicyModalProps {
  currentConsent: CookieConsentPreferences | null;
  currentUser: AuthUser | null;
  onSavePreferences: (prefs: {
    preferences: boolean;
    analytics: boolean;
    decisionMade: 'accepted_all' | 'essential_only' | 'custom';
  }) => void;
  onRevokeConsent: () => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const CookiePolicyModal: React.FC<CookiePolicyModalProps> = ({
  currentConsent,
  currentUser,
  onSavePreferences,
  onRevokeConsent,
  onClose,
  onShowToast,
}) => {
  const [preferencesEnabled, setPreferencesEnabled] = useState<boolean>(
    currentConsent ? currentConsent.preferences : true
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(
    currentConsent ? currentConsent.analytics : false
  );
  const [activeSection, setActiveSection] = useState<'preferences' | 'breakdown'>('preferences');

  useEffect(() => {
    if (currentConsent) {
      setPreferencesEnabled(currentConsent.preferences);
      setAnalyticsEnabled(currentConsent.analytics);
    }
  }, [currentConsent]);

  const handleSaveCustom = () => {
    playVictoryFanfare();
    const decisionMade =
      preferencesEnabled && analyticsEnabled
        ? 'accepted_all'
        : !preferencesEnabled && !analyticsEnabled
        ? 'essential_only'
        : 'custom';

    onSavePreferences({
      preferences: preferencesEnabled,
      analytics: analyticsEnabled,
      decisionMade,
    });
    onClose();
  };

  const handleAcceptAll = () => {
    playCoinClink();
    setPreferencesEnabled(true);
    setAnalyticsEnabled(true);
    onSavePreferences({
      preferences: true,
      analytics: true,
      decisionMade: 'accepted_all',
    });
    onClose();
  };

  const handleEssentialOnly = () => {
    playClayClick();
    setPreferencesEnabled(false);
    setAnalyticsEnabled(false);
    onSavePreferences({
      preferences: false,
      analytics: false,
      decisionMade: 'essential_only',
    });
    onClose();
  };

  const handleCopyLink = () => {
    try {
      const url = `${window.location.origin}/cookies`;
      navigator.clipboard.writeText(url);
      onShowToast(`📋 Cookie Policy URL copied: ${url}`);
    } catch {
      onShowToast('📋 Direct URL: /cookies');
    }
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col clay-card-warm border-2 border-[#E07A5F]/35 shadow-2xl overflow-hidden">
        {/* TOP MODAL HEADER */}
        <div className="p-5 sm:p-6 pb-4 border-b border-[#EFE8DC] bg-gradient-to-br from-[#FFFDF9] via-[#FFF9F2] to-[#F9F1E7] shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md shrink-0">
                <Cookie className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-black text-xl sm:text-2xl text-[#2B2D42]">
                    Cookie Policy &amp; Privacy Preferences
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-mono font-bold text-amber-900">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>/cookies</span>
                  </span>
                </div>
                <p className="text-xs text-[#6C757D] font-medium">
                  Control how SideQuest Georgia stores your quest progress, UI preferences, and telemetry.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="p-2 rounded-2xl bg-white clay-badge text-[#2B2D42] hover:text-[#E07A5F] hover:scale-105 transition-all cursor-pointer shrink-0"
              title="Close Cookie Policy"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Status Strip + View Switcher */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 p-1 bg-[#F2EBE0] rounded-2xl clay-badge">
              <button
                type="button"
                onClick={() => {
                  playClayClick();
                  setActiveSection('preferences');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSection === 'preferences'
                    ? 'bg-white text-[#E07A5F] shadow-sm'
                    : 'text-[#6C757D] hover:text-[#2B2D42]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Consent Toggles</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClayClick();
                  setActiveSection('breakdown');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSection === 'breakdown'
                    ? 'bg-white text-[#E07A5F] shadow-sm'
                    : 'text-[#6C757D] hover:text-[#2B2D42]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Legal &amp; Technical Breakdown</span>
              </button>
            </div>

            {/* Consent & Sync Status */}
            <div className="flex items-center gap-2 flex-wrap">
              {currentConsent ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    Saved ({currentConsent.decisionMade === 'accepted_all'
                      ? 'All Accepted'
                      : currentConsent.decisionMade === 'essential_only'
                      ? 'Essential Only'
                      : 'Custom'})
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">
                  <Info className="w-3.5 h-3.5 text-amber-600" />
                  <span>No Decision Saved Yet</span>
                </span>
              )}

              {currentUser && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-800"
                  title="Preferences automatically sync with your authenticated Supabase user metadata"
                >
                  <Cloud className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Synced to {currentUser.username}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {activeSection === 'preferences' ? (
            <>
              {/* Category 1: Strictly Necessary (Locked / Always Active) */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-emerald-200/80 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-base text-[#2B2D42]">
                          1. Strictly Necessary
                        </h3>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Always Active • Locked
                        </span>
                      </div>
                      <p className="text-xs text-[#555B6E] leading-relaxed">
                        Essential for core adventure functionality. Powers <strong>Supabase authentication sessions</strong>, live <strong>active quest countdown timers</strong>, 3-hour cooldown enforcement, and <strong>/adminpanel</strong> / <strong>/base</strong> security tokens.
                      </p>
                    </div>
                  </div>

                  {/* Locked ON Toggle */}
                  <button
                    type="button"
                    disabled
                    aria-label="Strictly Necessary cookies are always active"
                    className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full bg-emerald-500 opacity-85 cursor-not-allowed p-1 shadow-inner"
                  >
                    <span className="inline-block h-5 w-5 transform translate-x-5 rounded-full bg-white shadow-md transition-transform" />
                  </button>
                </div>
              </div>

              {/* Category 2: Gameplay & Preferences (Toggleable) */}
              <div
                className={`bg-white p-4 sm:p-5 rounded-3xl border-2 transition-colors shadow-xs space-y-2.5 ${
                  preferencesEnabled ? 'border-[#F4A261]/60' : 'border-[#EFE8DC]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-base text-[#2B2D42]">
                          2. Gameplay &amp; Preferences
                        </h3>
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            preferencesEnabled
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-gray-100 text-gray-500 border-gray-200'
                          }`}
                        >
                          {preferencesEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-xs text-[#555B6E] leading-relaxed">
                        Saves your personalized expedition settings including <strong>UI themes</strong>, last selected <strong>Georgian city filters</strong> (Tbilisi, Batumi, Kutaisi, etc.), <strong>sound &amp; audio effects</strong> toggles, and <strong>backpack inventory sorting</strong>.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferencesEnabled}
                    onClick={() => {
                      playClayClick();
                      setPreferencesEnabled((prev) => !prev);
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer p-1 shadow-inner ${
                      preferencesEnabled ? 'bg-[#E07A5F]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                        preferencesEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Category 3: Analytics & Quest Telemetry (Toggleable) */}
              <div
                className={`bg-white p-4 sm:p-5 rounded-3xl border-2 transition-colors shadow-xs space-y-2.5 ${
                  analyticsEnabled ? 'border-indigo-300' : 'border-[#EFE8DC]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-base text-[#2B2D42]">
                          3. Analytics &amp; Quest Telemetry
                        </h3>
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            analyticsEnabled
                              ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                              : 'bg-gray-100 text-gray-500 border-gray-200'
                          }`}
                        >
                          {analyticsEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-xs text-[#555B6E] leading-relaxed">
                        Helps us understand which Georgian neighborhoods and quest types squads enjoy most, track TCG pack balance telemetry, and monitor app performance without storing personal identities.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsEnabled}
                    onClick={() => {
                      playClayClick();
                      setAnalyticsEnabled((prev) => !prev);
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer p-1 shadow-inner ${
                      analyticsEnabled ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                        analyticsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Revoke Consent Strip (visible if user already made a choice) */}
              {currentConsent && (
                <div className="bg-[#FAF5EE] p-3.5 rounded-2xl border border-[#EFE8DC] flex items-center justify-between gap-3 flex-wrap text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#2B2D42]">
                      Need to reset or revoke your consent decision?
                    </div>
                    <div className="text-[11px] text-[#6C757D]">
                      Last updated: {new Date(currentConsent.updatedAt).toLocaleString()} (Policy v{currentConsent.version})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playClayClick();
                      onRevokeConsent();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Revoke Consent</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            /* LEGAL & TECHNICAL BREAKDOWN SECTION */
            <div className="space-y-4 text-xs text-[#555B6E]">
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EFE8DC] space-y-3">
                <h3 className="font-display font-bold text-base text-[#2B2D42] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#81B29A]" />
                  <span>How SideQuest Georgia Uses Cookies &amp; Local Storage</span>
                </h3>
                <p className="leading-relaxed">
                  SideQuest Georgia operates primarily as an offline-first urban RPG web app. Rather than invasive cross-site ad trackers, we rely on browser <strong>localStorage</strong>, <strong>sessionStorage</strong>, and optional <strong>Supabase Auth</strong> session tokens to keep your active quests, coins, and cosmetics safe between visits.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-1">
                    <div className="font-bold text-[#2B2D42] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#E07A5F]" />
                      <span>Data Retention Periods</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Consent choices (<code className="font-mono bg-white px-1 rounded">{COOKIE_CONSENT_STORAGE_KEY}</code>) are kept for 12 months. Tab security tokens expire immediately when the browser closes. Telemetry events expire after 90 days.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-1">
                    <div className="font-bold text-[#2B2D42] flex items-center gap-1.5">
                      <Cloud className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Cross-Device Cloud Sync</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      If you sign in with Supabase Auth, your consent state is stored in your encrypted user metadata (<code className="font-mono bg-white px-1 rounded">cookie_consent</code>) so your choices travel with you across devices.
                    </p>
                  </div>
                </div>
              </div>

              {/* Technical Key Inventory Table */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EFE8DC] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-display font-bold text-base text-[#2B2D42] flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-600" />
                    <span>Technical Storage &amp; Cookie Inventory (v{COOKIE_POLICY_VERSION})</span>
                  </h3>
                  <span className="text-[10px] font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg">
                    {COOKIE_AND_STORAGE_INVENTORY.length} Documented Keys
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-[#EFE8DC] text-[#8C92AC] uppercase font-black">
                        <th className="py-2 pr-3">Key / Token</th>
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3">Purpose</th>
                        <th className="py-2">Retention</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE8DC]/70">
                      {COOKIE_AND_STORAGE_INVENTORY.map((item) => (
                        <tr key={item.key} className="align-top">
                          <td className="py-2.5 pr-3 font-mono font-bold text-[#2B2D42] whitespace-nowrap">
                            {item.key}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                item.category === 'necessary'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.category === 'preferences'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-indigo-100 text-indigo-800'
                              }`}
                            >
                              {item.category}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 text-[#555B6E] leading-relaxed min-w-[200px]">
                            {item.purpose}
                          </td>
                          <td className="py-2.5 text-[#6C757D] whitespace-nowrap">
                            {item.retention}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-[#FAF5EE] p-4 rounded-2xl border border-[#EFE8DC] space-y-1.5">
                <div className="font-bold text-[#2B2D42]">How to Revoke Consent at Any Time</div>
                <p className="text-[11px] leading-relaxed">
                  You can reopen this dialog anytime via the <strong>Cookie Policy</strong> link in the footer or by visiting <code className="font-mono bg-white px-1 rounded">/cookies</code>. Toggle off any optional category and click <strong>Save Preferences</strong>, or click <strong>Revoke Consent</strong> to wipe your saved consent state and reopen the consent prompt.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM FOOTER ACTIONS */}
        <div className="p-4 sm:p-5 border-t border-[#EFE8DC] bg-[#FFFDF9] shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="text-[11px] text-[#555B6E] hover:text-[#2B2D42] font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span>Copy Link (/cookies)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="text-[11px] text-[#6C757D] hover:text-[#2B2D42] font-bold flex items-center gap-1 cursor-pointer sm:hidden"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleEssentialOnly}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#EFE8DC] hover:bg-[#F8F5EE] text-xs font-bold text-[#555B6E] cursor-pointer transition-colors"
            >
              Essential Only
            </button>

            <button
              type="button"
              onClick={handleSaveCustom}
              className="px-4 py-2 rounded-xl bg-[#2B2D42] hover:bg-[#3D405B] text-white text-xs font-bold cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#81B29A]" />
              <span>Save Preferences</span>
            </button>

            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F4A261] via-[#E07A5F] to-[#D46247] text-white text-xs font-black cursor-pointer shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Accept All</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
