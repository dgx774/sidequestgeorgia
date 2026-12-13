import React, { useState, useEffect } from 'react';
import {
  Compass,
  Lock,
  Unlock,
  Mail,
  User,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Database,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldCheck,
  Cookie,
  ArrowRight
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

interface AuthGatewayViewProps {
  onAuthSuccess: (user: AuthUser, welcomeMessage?: string) => void;
  onShowToast: (msg: string) => void;
  onOpenCookies: () => void;
  initialMode?: 'login' | 'signup';
}

export const AuthGatewayView: React.FC<AuthGatewayViewProps> = ({
  onAuthSuccess,
  onShowToast,
  onOpenCookies,
  initialMode = 'login',
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>(initialMode);

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & Validation
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Supabase Configuration Drawer
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [isConfigured, setIsConfigured] = useState(() => isSupabaseConfigured());

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setCustomUrlInput(creds.url);
    setCustomKeyInput(creds.anonKey);
    setIsConfigured(isSupabaseConfigured());
  }, []);

  const isValidEmail = (str: string) => /\S+@\S+\.\S+/.test(str);
  const passwordsMatch = tab === 'login' || (password === confirmPassword && confirmPassword.length > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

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
      if (!username.trim()) {
        setErrorMessage('Please enter a username.');
        playClayClick();
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match. Please verify your confirmation.');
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
          const welcome = result.message || `Welcome to SideQuest Georgia, ${result.user.username}!`;
          setSuccessMessage(welcome);
          setTimeout(() => {
            onAuthSuccess(result.user!, welcome);
          }, 400);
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
          }, 400);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setErrorMessage('Please enter your email address first to send a magic link.');
      playClayClick();
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    const res = await sendMagicLink(cleanEmail);
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setSuccessMessage(res.message);
      playCoinClink();
      onShowToast('Magic link request processed!');
    }
  };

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
    }
  };

  const handleQuickDemo = async (index: number) => {
    playVictoryFanfare();
    setLoading(true);
    const demoUser = await quickSignInDemoUser(index);
    setLoading(false);
    const msg = `Signed in as ${demoUser.username} (${demoUser.maskedEmail || demoUser.email})`;
    onAuthSuccess(demoUser, msg);
  };

  const handleSaveCustomConfig = () => {
    playClayClick();
    if (!customUrlInput.trim() || !customKeyInput.trim()) {
      clearCustomSupabaseCredentials();
      setIsConfigured(isSupabaseConfigured());
      onShowToast('Reverted to local cryptographic auth mode.');
      return;
    }

    setCustomSupabaseCredentials(customUrlInput, customKeyInput);
    const conf = isSupabaseConfigured();
    setIsConfigured(conf);

    if (conf) {
      playVictoryFanfare();
      onShowToast('Custom Supabase URL & Anon Key connected!');
    } else {
      onShowToast('Saved keys, but URL or Anon Key appears incomplete.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FFFFFF] text-[#1F2937] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Minimal Geometric Brand Accents on Crisp White Canvas */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 -right-28 w-[420px] h-[420px] rounded-full border border-[#E07A5F]/15 bg-[#E07A5F]/[0.03]" />
        <div className="absolute -top-16 -right-16 w-[280px] h-[280px] rounded-full border border-[#F4A261]/20" />
        <div className="absolute -bottom-32 -left-24 w-[460px] h-[460px] rounded-full border border-[#F4A261]/18 bg-[#F4A261]/[0.035]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(#E5E7EB 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      {/* Main Centered Branded Portal */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center space-y-6">
        {/* Branded Compass Logo & Georgian Catchphrase */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white shadow-lg shadow-[#E07A5F]/25">
            <Compass className="w-9 h-9 stroke-[2.1]" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight text-[#1F2937]">
              SideQuest <span className="text-[#E07A5F]">Georgia</span>
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#2B2D42] tracking-wide">
              იცხოვრე არა სქრინით, არამედ სქვესთით!
            </p>
            <p className="text-xs text-[#6B7280] font-medium">
              Log in or create an account to enter the platform and start exploring.
            </p>
          </div>
        </div>

        {/* Elevated White Authentication Card */}
        <div className="w-full bg-[#FFFFFF] border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-lg shadow-slate-200/70 space-y-5">
          {/* High-Contrast Mode Switcher: Log In (შესვლა) / Register (რეგისტრაცია) */}
          <div className="grid grid-cols-2 p-1 bg-[#F3F4F6] rounded-2xl border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => {
                playClayClick();
                setTab('login');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'login'
                  ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Log In (შესვლა)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClayClick();
                setTab('signup');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'signup'
                  ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Register (რეგისტრაცია)</span>
            </button>
          </div>

          {/* Validation & Status Alerts */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <div className="flex-1 leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <div className="flex-1 leading-relaxed">{successMessage}</div>
            </div>
          )}

          {/* Main Authentication Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#374151] block">
                  Username
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Nino Sololaki"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={24}
                    className="w-full py-2.5 px-4 pl-10 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm font-medium text-[#111827] placeholder-[#9CA3AF] focus:bg-white focus:outline-none focus:border-[#E07A5F] focus:ring-2 focus:ring-[#E07A5F]/15 transition-all"
                    required={tab === 'signup'}
                  />
                  <User className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] block">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="adventurer@sidequest.ge"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-2.5 px-4 pl-10 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm font-medium text-[#111827] placeholder-[#9CA3AF] focus:bg-white focus:outline-none focus:border-[#E07A5F] focus:ring-2 focus:ring-[#E07A5F]/15 transition-all"
                  required
                />
                <Mail className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#374151]">
                  Password
                </label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={handleMagicLink}
                    className="text-xs text-[#D46247] hover:text-[#E07A5F] hover:underline font-semibold cursor-pointer"
                  >
                    Send Magic Link
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-2.5 px-4 pl-10 pr-10 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm font-medium text-[#111827] placeholder-[#9CA3AF] focus:bg-white focus:outline-none focus:border-[#E07A5F] focus:ring-2 focus:ring-[#E07A5F]/15 transition-all font-mono"
                  required
                />
                <KeyRound className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-3 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {tab === 'signup' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#374151]">
                    Confirm Password
                  </label>
                  {confirmPassword && (
                    <span
                      className={`text-[11px] font-semibold ${
                        passwordsMatch ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full py-2.5 px-4 pl-10 rounded-xl bg-[#FAFAFA] border text-sm font-medium text-[#111827] placeholder-[#9CA3AF] focus:bg-white focus:outline-none focus:ring-2 transition-all font-mono ${
                      confirmPassword && !passwordsMatch
                        ? 'border-rose-400 focus:ring-rose-500/15'
                        : 'border-[#E5E7EB] focus:border-[#E07A5F] focus:ring-[#E07A5F]/15'
                    }`}
                    required={tab === 'signup'}
                  />
                  <KeyRound className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4A261] via-[#E07A5F] to-[#D46247] hover:brightness-105 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-[#E07A5F]/25 cursor-pointer flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : tab === 'login' ? (
                <Unlock className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              <span>
                {loading
                  ? 'Authenticating...'
                  : tab === 'login'
                  ? 'Log In'
                  : 'Create Account'}
              </span>
            </button>
          </form>

          {/* Alternative Sign-In Methods */}
          <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="py-2 px-3 rounded-xl bg-[#FAFAFA] hover:bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-semibold text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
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
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={handleMagicLink}
                disabled={loading}
                className="py-2 px-3 rounded-xl bg-[#FAFAFA] hover:bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-semibold text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#F4A261]" />
                <span>Magic Link</span>
              </button>
            </div>

            {/* Instant Verified Account Presets (issues full signed session) */}
            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                <span className="font-semibold">Quick Test Accounts</span>
                <span>{isConfigured ? 'Supabase Live' : 'Local Crypto Session'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo(0)}
                  disabled={loading}
                  className="p-2.5 rounded-xl bg-[#FAFAFA] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#F4A261] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-xs text-[#1F2937] truncate">Ilia Wanderer</div>
                  <div className="text-[11px] text-[#6B7280]">Level 3 · 650 Coins</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo(1)}
                  disabled={loading}
                  className="p-2.5 rounded-xl bg-[#FAFAFA] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#F4A261] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-xs text-[#1F2937] truncate">Nino Sololaki</div>
                  <div className="text-[11px] text-[#6B7280]">Level 5 · 1,400 Coins</div>
                </button>
              </div>
            </div>

            {/* Collapsible Supabase Connection Settings */}
            <div>
              <button
                type="button"
                onClick={() => setShowConfigDrawer(!showConfigDrawer)}
                className="w-full py-1.5 px-1 text-left text-[11px] font-medium text-[#6B7280] hover:text-[#111827] flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-[#E07A5F]" />
                  <span>Supabase Connection Settings</span>
                </span>
                {showConfigDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showConfigDrawer && (
                <div className="mt-2 p-3 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-2.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#4B5563] block">
                      Supabase Project URL
                    </label>
                    <input
                      type="text"
                      placeholder="https://xyzcompany.supabase.co"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      className="w-full p-2 rounded-lg bg-white border border-[#E5E7EB] font-mono text-[11px] text-[#111827] focus:outline-none focus:border-[#E07A5F]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#4B5563] block">
                      Supabase Anon Key
                    </label>
                    <input
                      type="password"
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                      value={customKeyInput}
                      onChange={(e) => setCustomKeyInput(e.target.value)}
                      className="w-full p-2 rounded-lg bg-white border border-[#E5E7EB] font-mono text-[11px] text-[#111827] focus:outline-none focus:border-[#E07A5F]"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveCustomConfig}
                      className="px-3 py-1.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46247] text-white font-semibold text-[11px] cursor-pointer"
                    >
                      Save &amp; Connect
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearCustomSupabaseCredentials();
                        setCustomUrlInput('');
                        setCustomKeyInput('');
                        setIsConfigured(false);
                        onShowToast('Reverted to local cryptographic auth mode.');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#E5E7EB] hover:bg-[#D1D5DB] text-[#374151] font-semibold text-[11px] cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Gateway Footer (Security Note + Public /cookies Access) */}
        <div className="flex items-center justify-center gap-3 text-xs text-[#6B7280] flex-wrap">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Protected Access · Salted SHA-256 &amp; HMAC Sessions</span>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              playClayClick();
              onOpenCookies();
            }}
            className="text-[#374151] hover:text-[#E07A5F] hover:underline font-medium flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Cookie className="w-3.5 h-3.5 text-[#E07A5F]" />
            <span>Cookie Policy</span>
          </button>
        </div>
      </div>
    </div>
  );
};
