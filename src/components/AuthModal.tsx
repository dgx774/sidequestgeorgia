import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Unlock,
  Mail,
  User,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Zap,
  Globe,
  Database,
  Sliders,
  Compass,
  Copy,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { AuthUser } from '../types';
import {
  signUpUser,
  signInUser,
  sendMagicLink,
  signInWithGoogle,
  quickSignInDemoUser,
  isSupabaseConfigured,
  getSupabaseCredentials,
  setCustomSupabaseCredentials,
  clearCustomSupabaseCredentials
} from '../services/supabaseClient';
import { playClayClick, playVictoryFanfare, playCoinClink } from '../utils/audio';

interface AuthModalProps {
  currentUser: AuthUser | null;
  onAuthSuccess: (user: AuthUser, welcomeMessage?: string) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  initialMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onAuthSuccess,
  onClose,
  onShowToast,
  initialMode = 'login',
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>(initialMode);

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  // Status & Validation
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Supabase Configuration Drawer
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [isConfigured, setIsConfigured] = useState(() => isSupabaseConfigured());
  const [credentials, setCredentials] = useState(() => getSupabaseCredentials());

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setCredentials(creds);
    setCustomUrlInput(creds.url);
    setCustomKeyInput(creds.anonKey);
    setIsConfigured(isSupabaseConfigured());
  }, []);

  // Validation helpers
  const isValidEmail = (str: string) => /\S+@\S+\.\S+/.test(str);
  const passwordsMatch = tab === 'login' || (password === confirmPassword && confirmPassword.length > 0);
  const isPasswordStrongEnough = password.length >= 6;

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation
    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      playClayClick();
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      playClayClick();
      return;
    }

    if (tab === 'signup') {
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match. Please verify your confirmation.');
        playClayClick();
        return;
      }
      if (!username.trim()) {
        setErrorMessage('Please enter a username or explorer callsign.');
        playClayClick();
        return;
      }
    }

    setLoading(true);

    try {
      if (tab === 'signup') {
        const result = await signUpUser({
          email: cleanEmail,
          password,
          username: username.trim(),
        });

        if (result.error) {
          setErrorMessage(result.error);
          playClayClick();
        } else if (result.user) {
          playVictoryFanfare();
          const welcome = result.message || `Welcome to SideQuest Georgia, ${result.user.username}! 🇬🇪`;
          setSuccessMessage(welcome);
          setTimeout(() => {
            onAuthSuccess(result.user!, welcome);
          }, 800);
        }
      } else {
        const result = await signInUser({
          email: cleanEmail,
          password,
        });

        if (result.error) {
          setErrorMessage(result.error);
          playClayClick();
        } else if (result.user) {
          playVictoryFanfare();
          const welcome = `Welcome back, ${result.user.username}! Quest data synchronized.`;
          setSuccessMessage(welcome);
          setTimeout(() => {
            onAuthSuccess(result.user!, welcome);
          }, 800);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Magic Link handler
  const handleMagicLink = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setErrorMessage('Please enter an email address above to receive your magic link.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    const res = await sendMagicLink(cleanEmail);
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setMagicLinkSent(true);
      setSuccessMessage(res.message);
      playCoinClink();
      onShowToast('✨ Magic link request processed!');
    }
  };

  // Google OAuth handler
  const handleGoogleLogin = async () => {
    playClayClick();
    setLoading(true);
    setErrorMessage(null);
    const res = await signInWithGoogle();
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      playVictoryFanfare();
      onShowToast('Signed in via Google account!');
      onClose();
    }
  };

  // 1-Click Quick Demo Login
  const handleQuickDemo = async (index: number) => {
    playVictoryFanfare();
    setLoading(true);
    const demoUser = await quickSignInDemoUser(index);
    setLoading(false);
    const msg = `Signed in as Demo Explorer: ${demoUser.username} (${demoUser.maskedEmail || demoUser.email})`;
    onAuthSuccess(demoUser, msg);
  };

  // Save custom Supabase credentials
  const handleSaveCustomConfig = () => {
    playClayClick();
    if (!customUrlInput.trim() || !customKeyInput.trim()) {
      clearCustomSupabaseCredentials();
      setIsConfigured(isSupabaseConfigured());
      setCredentials(getSupabaseCredentials());
      onShowToast('Reverted to default / mock demo authentication.');
      return;
    }

    setCustomSupabaseCredentials(customUrlInput, customKeyInput);
    const conf = isSupabaseConfigured();
    setIsConfigured(conf);
    setCredentials(getSupabaseCredentials());

    if (conf) {
      playVictoryFanfare();
      onShowToast('🟢 Custom Supabase URL & Key connected!');
    } else {
      onShowToast('⚠️ Saved keys, but URL or Anon Key appears incomplete.');
    }
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-lg bg-[#FFFDF9] rounded-[32px] p-5 sm:p-7 border-2 border-amber-400/80 shadow-2xl clay-card space-y-4 max-h-[94vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-white border border-[#EFE8DC] text-[#3D405B] hover:text-[#E07A5F] hover:bg-[#F8F5EE] shadow-2xs cursor-pointer transition-colors"
          title="Return to Dashboard"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header & Status Indicator */}
        <div className="text-center space-y-1 pt-1">
          {/* Endpoint Tag & Live Connection Badge */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-[10px] font-mono text-amber-900 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Endpoint: <strong>/login</strong></span>
            </span>

            {isConfigured ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[10px] font-bold text-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Supabase Live Auth</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-amber-900">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>Demo / Mock Auth Mode</span>
              </span>
            )}
          </div>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md shadow-[#E07A5F]/20 mt-2">
            <Compass className="w-6 h-6 stroke-[2.2]" />
          </div>

          <h3 className="font-display font-black text-2xl text-[#2B2D42]">
            {tab === 'login' ? 'Welcome Back, Explorer' : 'Begin Your Campaign'}
          </h3>
          <p className="text-xs text-[#6C757D] max-w-sm mx-auto">
            {tab === 'login'
              ? 'Log in to sync your level, coins, trophies, and active power-ups across Georgia.'
              : 'Create an adventurer account to safeguard your trophies, passport, and custom cosmetics.'}
          </p>
        </div>

        {/* Tab Switcher: Log In vs Sign Up */}
        <div className="grid grid-cols-2 p-1.5 bg-[#F4EFE6] rounded-2xl border border-[#EFE8DC]">
          <button
            type="button"
            onClick={() => {
              playClayClick();
              setTab('login');
              setErrorMessage(null);
            }}
            className={`py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-white text-[#2B2D42] shadow-sm'
                : 'text-[#6C757D] hover:text-[#2B2D42]'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClayClick();
              setTab('signup');
              setErrorMessage(null);
            }}
            className={`py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'signup'
                ? 'bg-white text-[#2B2D42] shadow-sm'
                : 'text-[#6C757D] hover:text-[#2B2D42]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E07A5F]" />
            <span>Sign Up</span>
          </button>
        </div>

        {/* Dynamic Alerts */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-start gap-2 animate-shake">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <div className="flex-1 leading-tight">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <div className="flex-1 leading-tight">{successMessage}</div>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Username Field (Sign Up Only) */}
          {tab === 'signup' && (
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-[#555B6E] tracking-wider flex items-center justify-between">
                <span>Explorer Callsign</span>
                <span className="text-[10px] text-amber-800 font-normal">Public Name</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Nino Sololaki, Ilia Wanderer"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={24}
                  className="w-full py-2.5 px-4 pl-10 rounded-2xl bg-[#F8F5EE] border-2 border-[#EFE8DC] text-sm font-bold text-[#2B2D42] placeholder-[#A0A4B8] focus:outline-none focus:border-[#E07A5F] transition-colors"
                  required={tab === 'signup'}
                />
                <User className="w-4 h-4 text-[#A0A4B8] absolute left-3.5 top-3" />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase text-[#555B6E] tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="adventurer@sidequest.ge"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-2.5 px-4 pl-10 rounded-2xl bg-[#F8F5EE] border-2 border-[#EFE8DC] text-sm font-bold text-[#2B2D42] placeholder-[#A0A4B8] focus:outline-none focus:border-[#E07A5F] transition-colors"
                required
              />
              <Mail className="w-4 h-4 text-[#A0A4B8] absolute left-3.5 top-3" />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase text-[#555B6E] tracking-wider">
                Password
              </label>
              {tab === 'login' && (
                <button
                  type="button"
                  onClick={handleMagicLink}
                  className="text-[11px] text-[#E07A5F] hover:underline font-bold cursor-pointer"
                >
                  Forgot or Passwordless?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full py-2.5 px-4 pl-10 pr-10 rounded-2xl bg-[#F8F5EE] border-2 border-[#EFE8DC] text-sm font-bold text-[#2B2D42] placeholder-[#A0A4B8] focus:outline-none focus:border-[#E07A5F] transition-colors font-mono"
                required
              />
              <KeyRound className="w-4 h-4 text-[#A0A4B8] absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#A0A4B8] hover:text-[#555B6E] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Sign Up Only) */}
          {tab === 'signup' && (
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-[#555B6E] tracking-wider flex items-center justify-between">
                <span>Confirm Password</span>
                {confirmPassword && (
                  <span
                    className={`text-[10px] font-bold ${
                      passwordsMatch ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {passwordsMatch ? '✓ Passwords match' : '✕ Passwords must match'}
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full py-2.5 px-4 pl-10 rounded-2xl bg-[#F8F5EE] border-2 text-sm font-bold text-[#2B2D42] placeholder-[#A0A4B8] focus:outline-none transition-colors font-mono ${
                    confirmPassword && !passwordsMatch
                      ? 'border-rose-400'
                      : 'border-[#EFE8DC] focus:border-[#E07A5F]'
                  }`}
                  required={tab === 'signup'}
                />
                <KeyRound className="w-4 h-4 text-[#A0A4B8] absolute left-3.5 top-3" />
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full clay-btn-warm py-3 rounded-2xl text-xs sm:text-sm font-black text-amber-950 shadow-md cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-transform disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : tab === 'login' ? (
              <Unlock className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {loading
                ? 'Authenticating...'
                : tab === 'login'
                ? 'Sign In to Account'
                : 'Create Adventurer Profile'}
            </span>
          </button>
        </form>

        {/* Alternative Auth Methods */}
        <div className="space-y-2 pt-1 border-t border-[#EFE8DC]">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="py-2 px-3 rounded-xl bg-white border border-[#EFE8DC] hover:border-gray-300 text-xs font-bold text-[#555B6E] flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google Account</span>
            </button>

            <button
              type="button"
              onClick={handleMagicLink}
              className="py-2 px-3 rounded-xl bg-white border border-[#EFE8DC] hover:border-gray-300 text-xs font-bold text-[#555B6E] flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Magic Link</span>
            </button>
          </div>
        </div>

        {/* 1-Click Fast Demo Accounts */}
        <div className="p-3 bg-[#FAF7F0] rounded-2xl border border-[#EFE8DC] space-y-2">
          <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#555B6E] tracking-wider">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-600" />
              <span>1-Click Test Demo Accounts</span>
            </span>
            <span className="text-[10px] text-amber-800 font-normal">Instant Sandbox</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo(0)}
              className="p-2 rounded-xl bg-white border border-[#EFE8DC] hover:border-amber-400 text-left transition-all cursor-pointer shadow-2xs hover:scale-102 active:scale-98"
            >
              <div className="font-bold text-xs text-[#2B2D42] truncate">Ilia Wanderer</div>
              <div className="text-[10px] text-[#8C92AC] flex items-center gap-1">
                <span>Lvl 3</span>
                <span>•</span>
                <span>🪙 650</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo(1)}
              className="p-2 rounded-xl bg-white border border-[#EFE8DC] hover:border-amber-400 text-left transition-all cursor-pointer shadow-2xs hover:scale-102 active:scale-98"
            >
              <div className="font-bold text-xs text-[#2B2D42] truncate">Nino Sololaki</div>
              <div className="text-[10px] text-[#8C92AC] flex items-center gap-1">
                <span>Lvl 5</span>
                <span>•</span>
                <span>🪙 1,400</span>
              </div>
            </button>
          </div>
        </div>

        {/* Expandable Supabase Keys Settings */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            className="w-full py-1.5 px-3 rounded-xl text-left text-[11px] font-bold text-[#8C92AC] hover:text-[#2B2D42] flex items-center justify-between cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-amber-700" />
              <span>Supabase Connection Settings</span>
            </span>
            {showConfigDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showConfigDrawer && (
            <div className="mt-2 p-3.5 bg-white rounded-2xl border border-[#EFE8DC] space-y-2.5 text-left animate-fade-in text-xs">
              <div className="space-y-1">
                <label className="font-black text-[10px] uppercase text-[#6C757D]">
                  Supabase Project URL
                </label>
                <input
                  type="text"
                  placeholder="https://xyzcompany.supabase.co"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  className="w-full p-2 rounded-xl bg-[#F8F5EE] border border-[#EFE8DC] font-mono text-[11px] text-[#2B2D42] focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-black text-[10px] uppercase text-[#6C757D]">
                  Supabase Anon Key
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  value={customKeyInput}
                  onChange={(e) => setCustomKeyInput(e.target.value)}
                  className="w-full p-2 rounded-xl bg-[#F8F5EE] border border-[#EFE8DC] font-mono text-[11px] text-[#2B2D42] focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveCustomConfig}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] cursor-pointer shadow-xs"
                >
                  Save & Connect
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCustomSupabaseCredentials();
                    setCustomUrlInput('');
                    setCustomKeyInput('');
                    setIsConfigured(false);
                    onShowToast('Reverted to demo local storage.');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#555B6E] font-bold text-[11px] cursor-pointer"
                >
                  Reset to Demo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#EFE8DC] text-xs">
          <button
            type="button"
            onClick={() => {
              try {
                const url = `${window.location.origin}/login`;
                navigator.clipboard.writeText(url);
                onShowToast(`📋 Direct Auth URL copied: ${url}`);
              } catch {
                onShowToast('📋 Direct URL: /login');
              }
            }}
            className="text-[11px] text-[#555B6E] hover:text-[#2B2D42] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
          >
            <Copy className="w-3 h-3 text-amber-700" />
            <span>Copy Direct Link (/login)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="w-full sm:w-auto py-1.5 px-4 rounded-xl bg-white border border-[#EFE8DC] text-xs font-bold text-[#555B6E] hover:text-[#2B2D42] hover:bg-[#F8F5EE] shadow-2xs cursor-pointer flex items-center justify-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
