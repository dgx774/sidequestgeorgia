import React, { useState, useRef } from 'react';
import { PlayerStats, Quest, FrameRarity, AvatarFrame, PowerUpItem, PowerUpType, ActiveBuff, AuthUser } from '../types';
import { AVATAR_FRAMES, PRESET_AVATARS, ALL_PLAYER_TITLES } from '../data/shopData';
import { POWER_UP_CATALOG, getPowerUpById, cleanExpiredBuffs } from '../data/powerUpsData';
import { AvatarWithFrame } from './AvatarWithFrame';
import { PowerUpActivationModal } from './PowerUpActivationModal';
import {
  X,
  User,
  Coins,
  Trophy,
  ShoppingBag,
  Sparkles,
  Upload,
  RotateCcw,
  Check,
  Edit2,
  Lock,
  Unlock,
  MapPin,
  Swords,
  Clock,
  Compass,
  CheckCircle2,
  ExternalLink,
  Zap,
  Package,
  ShieldCheck,
  HelpCircle,
  LogOut,
  LogIn,
  Cloud,
  Eye,
  EyeOff,
  Sun,
  Moon
} from 'lucide-react';
import { playClayClick, playCoinClink, playPurchaseSuccess } from '../utils/audio';
import { maskEmail } from '../services/cryptoSecurity';
import { AppTheme } from '../services/theme';

interface ProfileModalProps {
  stats: PlayerStats;
  questHistory: Quest[];
  currentUser?: AuthUser | null;
  onUpdateStats: (newStats: Partial<PlayerStats>) => void;
  onOpenTrophyCabinet: () => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onOpenAuth?: () => void;
  onLogout?: () => void;
  initialTab?: 'profile' | 'inventory' | 'shop' | 'frames' | 'avatar';
  theme?: AppTheme;
  onToggleTheme?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  stats,
  questHistory,
  currentUser,
  onUpdateStats,
  onOpenTrophyCabinet,
  onClose,
  onShowToast,
  onOpenAuth,
  onLogout,
  initialTab = 'profile',
  theme = 'dark',
  onToggleTheme,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'inventory' | 'shop' | 'frames' | 'avatar'>(initialTab);
  const [rarityFilter, setRarityFilter] = useState<'all' | FrameRarity>('all');
  
  // Display Name editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(stats.displayName || 'Ilia Wanderer');

  // Preview frame inside shop (for trying out before buying)
  const [previewFrameId, setPreviewFrameId] = useState<string>(stats.equippedFrameId || 'frame_terracotta');

  // Item selected to activate from inventory
  const [selectedPowerUpToActivate, setSelectedPowerUpToActivate] = useState<PowerUpItem | null>(null);
  const [showFullEmail, setShowFullEmail] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const unlockedFrameIds = stats.unlockedFrameIds || ['frame_terracotta'];
  const userCoins = stats.coins || 0;
  const inventory = stats.inventory || {
    time_expander: 1,
    xp_booster: 0,
    coin_booster: 0,
    ultimate_booster: 0,
  };

  const activeBuffs = cleanExpiredBuffs(stats.activeBuffs || []);
  const totalInventoryCount = Object.values(inventory).reduce((sum, count) => sum + (count || 0), 0);

  // Save display name
  const handleSaveName = () => {
    playClayClick();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      onShowToast('Name cannot be empty!');
      return;
    }
    onUpdateStats({ displayName: trimmed });
    setIsEditingName(false);
    onShowToast(`Display name updated to "${trimmed}"! ✨`);
  };

  // Upload custom photo
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      onShowToast('Image size exceeds 2MB limit. Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        playClayClick();
        onUpdateStats({ customAvatarUrl: base64 });
        onShowToast('Custom avatar photo uploaded successfully! 📸');
      }
    };
    reader.readAsDataURL(file);
  };

  // Reset to preset avatar
  const handleSelectPreset = (presetId: string) => {
    playClayClick();
    onUpdateStats({
      avatarId: presetId,
      customAvatarUrl: undefined, // Clear custom image
    });
    const found = PRESET_AVATARS.find((p) => p.id === presetId);
    onShowToast(`Avatar set to ${found?.name || 'preset'}!`);
  };

  // Select milestone title
  const handleSelectTitle = (title: string) => {
    playClayClick();
    onUpdateStats({ title });
    onShowToast(`Equipped title: "${title}"! 🎖️`);
  };

  // Buy or Equip Frame
  const handleFrameAction = (frame: AvatarFrame) => {
    const isOwned = unlockedFrameIds.includes(frame.id);

    if (isOwned) {
      playClayClick();
      onUpdateStats({ equippedFrameId: frame.id });
      setPreviewFrameId(frame.id);
      onShowToast(`Equipped frame: ${frame.name}! 🎨`);
    } else {
      if (userCoins < frame.price) {
        playClayClick();
        onShowToast(`Not enough Coins! Need ${frame.price - userCoins} more coins.`);
        return;
      }

      playPurchaseSuccess();
      const updatedCoins = userCoins - frame.price;
      const updatedFrames = [...unlockedFrameIds, frame.id];

      onUpdateStats({
        coins: updatedCoins,
        unlockedFrameIds: updatedFrames,
        equippedFrameId: frame.id,
      });

      setPreviewFrameId(frame.id);
      onShowToast(`🎉 Purchased and equipped ${frame.name} for ${frame.price} Coins!`);
    }
  };

  // Buy Power-Up from Coin Store
  const handleBuyPowerUp = (powerUp: PowerUpItem) => {
    if (userCoins < powerUp.price) {
      playClayClick();
      onShowToast(`Not enough Coins! Need ${powerUp.price - userCoins} more coins.`);
      return;
    }

    playPurchaseSuccess();
    const updatedCoins = userCoins - powerUp.price;
    const currentCount = inventory[powerUp.id] || 0;
    const updatedInventory = {
      ...inventory,
      [powerUp.id]: currentCount + 1,
    };

    onUpdateStats({
      coins: updatedCoins,
      inventory: updatedInventory,
    });

    onShowToast(`🎉 Purchased 1x ${powerUp.name} for ${powerUp.price} Coins! Added to Inventory.`);
  };

  // Activate Power-Up from Inventory
  const handleActivatePowerUp = (powerUp: PowerUpItem) => {
    const currentCount = inventory[powerUp.id] || 0;
    if (currentCount <= 0) {
      onShowToast('You do not have any of this item in your inventory!');
      return;
    }

    const now = Date.now();
    const durationMs = powerUp.durationHours * 60 * 60 * 1000;

    // Check if existing buff of this type is already active -> extend expiration!
    const existingIndex = activeBuffs.findIndex((b) => b.powerUpType === powerUp.id);
    let updatedActiveBuffs: ActiveBuff[];

    if (existingIndex >= 0) {
      const existing = activeBuffs[existingIndex];
      const newExpiresAt = Math.max(now, existing.expiresAt) + durationMs;
      updatedActiveBuffs = activeBuffs.map((b, idx) =>
        idx === existingIndex ? { ...b, expiresAt: newExpiresAt } : b
      );
    } else {
      const newBuff: ActiveBuff = {
        id: `buff_${Date.now()}_${powerUp.id}`,
        powerUpType: powerUp.id,
        name: powerUp.name,
        emoji: powerUp.iconEmoji,
        activatedAt: now,
        expiresAt: now + durationMs,
        durationHours: powerUp.durationHours,
      };
      updatedActiveBuffs = [...activeBuffs, newBuff];
    }

    // Deduct 1 from inventory
    const updatedInventory = {
      ...inventory,
      [powerUp.id]: Math.max(0, currentCount - 1),
    };

    onUpdateStats({
      inventory: updatedInventory,
      activeBuffs: updatedActiveBuffs,
    });

    setSelectedPowerUpToActivate(null);
    onShowToast(`⚡ Activated ${powerUp.name}! Active for ${powerUp.durationHours} hours.`);
  };

  // Filter frames
  const filteredFrames = AVATAR_FRAMES.filter((frame) => {
    if (rarityFilter === 'all') return true;
    return frame.rarity === rarityFilter;
  });

  const rarityColorMap: Record<FrameRarity, { text: string; bg: string; border: string }> = {
    common: { text: 'text-amber-800 dark:text-amber-300', bg: 'bg-amber-100/60 dark:bg-amber-500/15', border: 'border-amber-300 dark:border-amber-400/35' },
    rare: { text: 'text-blue-800 dark:text-blue-300', bg: 'bg-blue-100/60 dark:bg-blue-500/15', border: 'border-blue-300 dark:border-blue-400/35' },
    epic: { text: 'text-purple-800 dark:text-purple-300', bg: 'bg-purple-100/60 dark:bg-purple-500/15', border: 'border-purple-300 dark:border-purple-400/35' },
    legendary: { text: 'text-rose-800 dark:text-rose-300', bg: 'bg-rose-100/60 dark:bg-rose-500/15', border: 'border-rose-300 dark:border-rose-400/35' }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl clay-card-warm p-5 sm:p-7 max-h-[92vh] overflow-y-auto space-y-5 relative border-2 border-[#E07A5F]/30 shadow-2xl text-[#2B2D42] dark:text-slate-100">
        {/* Close Button */}
        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-white dark:bg-[#1E2742] clay-badge text-[#2B2D42] dark:text-slate-100 hover:scale-105 transition-transform cursor-pointer"
          title="Close profile"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HERO PLAYER BANNER */}
        <div className="bg-gradient-to-br from-[#FFF9F3] via-white to-[#FBF4EB] dark:from-[#1B243B] dark:via-[#151D33] dark:to-[#111728] p-5 sm:p-6 rounded-3xl border border-[#F0EAE1] dark:border-white/10 clay-badge space-y-4">
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap sm:flex-nowrap">
            {/* Live Interactive Avatar with Equipped Frame */}
            <div className="relative group">
              <AvatarWithFrame
                avatarId={stats.avatarId}
                customAvatarUrl={stats.customAvatarUrl}
                frameId={stats.equippedFrameId}
                size="xl"
                showBadge={true}
                onClick={() => {
                  playClayClick();
                  setActiveTab('avatar');
                }}
              />
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTab('avatar');
                }}
                className="absolute -bottom-1 -right-1 bg-white text-[#E07A5F] p-1.5 rounded-full shadow-md border border-gray-200 hover:scale-110 transition-transform cursor-pointer"
                title="Customize Avatar & Photo"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Player Details & Title */}
            <div className="flex-1 min-w-0 space-y-1.5">
              {/* Display Name Edit Row */}
              <div className="flex items-center gap-2">
                {isEditingName ? (
                  <div className="flex items-center gap-2 w-full max-w-xs">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={24}
                      className="bg-white dark:bg-[#0D1324] border-2 border-[#E07A5F] px-3 py-1 rounded-xl font-display font-black text-lg text-[#2B2D42] dark:text-white w-full focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="bg-[#81B29A] text-white p-1.5 rounded-xl hover:scale-105 active:scale-95 transition-transform"
                      title="Save name"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingName(false);
                        setNameInput(stats.displayName || 'Ilia Wanderer');
                      }}
                      className="text-gray-400 p-1.5 hover:text-gray-600 dark:hover:text-slate-200"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-black text-xl sm:text-2xl text-[#2B2D42] dark:text-white truncate">
                      {stats.displayName || 'Ilia Wanderer'}
                    </h2>
                    <button
                      onClick={() => {
                        playClayClick();
                        setIsEditingName(true);
                      }}
                      className="text-[#6C757D] dark:text-slate-400 hover:text-[#E07A5F] transition-colors p-1 cursor-pointer"
                      title="Edit display name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Title & Rank */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-sm text-[#E07A5F] dark:text-[#F4A261] bg-[#E07A5F]/15 dark:bg-[#E07A5F]/20 px-2.5 py-0.5 rounded-full">
                  {stats.title}
                </span>
                <span className="text-xs font-bold text-[#81B29A] dark:text-emerald-300 bg-[#81B29A]/15 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full">
                  Level {stats.level} Wanderer
                </span>
              </div>

              {/* XP Progress Bar */}
              <div className="space-y-1 pt-1 max-w-sm">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#6C757D] dark:text-slate-400">
                  <span>{stats.xp} Total XP</span>
                  <span>{stats.xp % 250} / 250 XP to Lvl {stats.level + 1}</span>
                </div>
                <div className="w-full bg-[#EFE8DC] dark:bg-[#0B101D] h-2.5 rounded-full overflow-hidden p-0.5 clay-badge">
                  <div
                    className="bg-gradient-to-r from-[#F4A261] to-[#E07A5F] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (stats.xp % 250) / 2.5)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Coins Balance & Quick Shop Switcher */}
            <div className="bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] dark:from-[#2B2213] dark:to-[#1F1A12] p-3.5 sm:p-4 rounded-2xl border-2 border-[#F59E0B]/40 clay-badge flex sm:flex-col items-center justify-between sm:justify-center gap-2 shrink-0 shadow-md">
              <div className="flex items-center gap-1.5 text-[#B45309] dark:text-amber-300">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-black shadow-inner animate-pulse">
                  🪙
                </div>
                <div className="text-left sm:text-center">
                  <div className="text-[10px] uppercase font-black tracking-wider text-amber-800 dark:text-amber-300">
                    Quest Coins
                  </div>
                  <div className="font-display font-black text-xl sm:text-2xl text-amber-950 dark:text-amber-200">
                    {userCoins}
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTab('shop');
                }}
                className="clay-btn-warm px-2.5 py-1 rounded-xl text-xs font-black text-amber-900 dark:text-amber-950 bg-white/80 hover:bg-white flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Get Boosters</span>
              </button>
            </div>
          </div>
        </div>

        {/* ACCOUNT STATUS & CLOUD SYNC BANNER */}
        <div className="bg-gradient-to-r from-white via-[#FFFDF9] to-[#F8F5EE] dark:from-[#161F35] dark:via-[#141C30] dark:to-[#12192B] p-3.5 sm:p-4 rounded-2xl border border-[#F0EAE1] dark:border-white/10 flex items-center justify-between gap-3 flex-wrap clay-badge shadow-xs">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${currentUser ? 'bg-emerald-500 shadow-emerald-500/20 shadow-md' : 'bg-amber-500 shadow-amber-500/20 shadow-md'}`}>
              {currentUser ? <Cloud className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-black text-[#2B2D42] dark:text-white flex items-center gap-1.5">
                  {currentUser ? (
                    <>
                      <span>
                        Account:{' '}
                        {showFullEmail && !currentUser.email.includes('***')
                          ? currentUser.email
                          : currentUser.maskedEmail || maskEmail(currentUser.email)}
                      </span>
                      {!currentUser.email.includes('***') && (
                        <button
                          type="button"
                          onClick={() => {
                            playClayClick();
                            setShowFullEmail((prev) => !prev);
                          }}
                          className="p-1 rounded-lg hover:bg-black/5 text-[#6C757D] hover:text-[#2B2D42] cursor-pointer"
                          title={showFullEmail ? 'Hide full email' : 'Reveal email'}
                        >
                          {showFullEmail ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </>
                  ) : (
                    'Playing in Guest Mode (Offline Cache)'
                  )}
                </span>
                {currentUser ? (
                  <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                    Supabase Synced
                  </span>
                ) : (
                  <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                    Local Only
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6C757D] dark:text-slate-400">
                {currentUser
                  ? 'Your adventurer rank, coin treasury, trophies, and power-up backpack are safely synced with cloud storage.'
                  : 'Log in or create an account to save your trophies, level, and cosmetics to the cloud.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                {onOpenAuth && (
                  <button
                    onClick={() => {
                      playClayClick();
                      onOpenAuth();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E2742] border border-[#EFE8DC] dark:border-white/10 text-xs font-bold text-[#555B6E] dark:text-slate-200 hover:text-[#2B2D42] dark:hover:text-white shadow-2xs hover:bg-[#F8F5EE] dark:hover:bg-[#263254] cursor-pointer transition-colors"
                  >
                    Switch Account
                  </button>
                )}
                {onLogout && (
                  <button
                    onClick={() => {
                      playClayClick();
                      onLogout();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 cursor-pointer flex items-center gap-1 transition-colors"
                    title="Log Out of Supabase Session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                )}
              </>
            ) : (
              onOpenAuth && (
                <button
                  onClick={() => {
                    playClayClick();
                    onOpenAuth();
                  }}
                  className="clay-btn-warm px-3.5 py-1.5 rounded-xl text-xs font-black text-amber-950 flex items-center gap-1.5 cursor-pointer shadow-xs hover:scale-105 active:scale-95 transition-transform"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-900" />
                  <span>Log In / Sign Up</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* APPEARANCE / THEME PREFERENCE CARD */}
        {onToggleTheme && (
          <div className="bg-white/90 dark:bg-[#141C30] p-3.5 sm:p-4 rounded-2xl border border-[#F0EAE1] dark:border-white/10 flex items-center justify-between gap-3 flex-wrap clay-badge">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F5EFE6] dark:bg-[#1E2742] flex items-center justify-center border border-[#EFE8DC] dark:border-white/10 shrink-0">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-amber-300" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black text-[#2B2D42] dark:text-white">
                  Appearance Theme · {theme === 'dark' ? 'Claymorphic Dark' : 'Claymorphic Light'}
                </div>
                <p className="text-[11px] text-[#6C757D] dark:text-slate-400">
                  Saved to your browser preferences and synced across reloads.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playClayClick();
                onToggleTheme();
              }}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={theme === 'dark'}
              className="clay-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Switch to Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Switch to Dark</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TACTICAL NAVIGATION TABS */}
        <div className="flex items-center justify-between border-b border-[#F0EAE1] dark:border-white/10 pb-2 gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] dark:bg-[#0D1322] rounded-2xl clay-badge text-xs sm:text-sm font-bold text-[#3D405B] dark:text-slate-300 flex-wrap">
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('profile');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-[#1E2742] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <Trophy className="w-4 h-4 text-[#F4A261]" />
              <span>Achievements</span>
            </button>

            {/* Inventory Tab */}
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('inventory');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'inventory'
                  ? 'bg-white dark:bg-[#1E2742] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <Package className="w-4 h-4 text-[#81B29A]" />
              <span>Inventory</span>
              {totalInventoryCount > 0 && (
                <span className="text-[10px] font-black bg-emerald-600 text-white px-1.5 py-0.2 rounded-full">
                  {totalInventoryCount}
                </span>
              )}
            </button>

            {/* Power-Up Coin Store Tab */}
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('shop');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'shop'
                  ? 'bg-white dark:bg-[#1E2742] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Power-Up Store</span>
            </button>

            {/* Avatar Frame Shop */}
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('frames');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'frames'
                  ? 'bg-white dark:bg-[#1E2742] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#E07A5F]" />
              <span>Avatar Frames</span>
              <span className="text-[10px] font-black bg-amber-500 text-white px-1.5 py-0.2 rounded-full">
                {AVATAR_FRAMES.length}
              </span>
            </button>

            {/* Avatar & Titles */}
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('avatar');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'avatar'
                  ? 'bg-white dark:bg-[#1E2742] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <User className="w-4 h-4 text-[#81B29A]" />
              <span>Avatar & Titles</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: ACHIEVEMENTS & STATS SHOWCASE */}
        {/* ======================================================== */}
        {activeTab === 'profile' && (
          <div className="space-y-5 animate-fade-in">
            {/* Stats Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#FAF6F0] dark:bg-[#141C30] p-3.5 rounded-2xl clay-badge text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 block">
                  Completed Quests
                </span>
                <span className="font-display font-black text-2xl text-[#2B2D42] dark:text-white">
                  {stats.questsCompleted}
                </span>
              </div>
              <div className="bg-[#FAF6F0] dark:bg-[#141C30] p-3.5 rounded-2xl clay-badge text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 block">
                  Objectives Done
                </span>
                <span className="font-display font-black text-2xl text-[#81B29A] dark:text-emerald-400">
                  {stats.stepsFinished}
                </span>
              </div>
              <div className="bg-[#FAF6F0] dark:bg-[#141C30] p-3.5 rounded-2xl clay-badge text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 block">
                  Duels Won
                </span>
                <span className="font-display font-black text-2xl text-[#E07A5F] dark:text-[#F4A261]">
                  {stats.duelsWon || 0}
                  <span className="text-xs font-normal text-gray-400">/{stats.duelsPlayed || 0}</span>
                </span>
              </div>
              <div className="bg-[#FAF6F0] dark:bg-[#141C30] p-3.5 rounded-2xl clay-badge text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 block">
                  Cities Visited
                </span>
                <span className="font-display font-black text-2xl text-[#F4A261]">
                  {(stats.citiesVisited || []).length} / 6
                </span>
              </div>
            </div>

            {/* Active Buffs Status Banner (if any) */}
            {activeBuffs.length > 0 && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-[#261E14] dark:to-[#1F1722] border border-amber-300 dark:border-amber-400/35 p-4 rounded-3xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-bounce" />
                    <h5 className="font-display font-black text-sm text-[#2B2D42] dark:text-white">
                      Active Mission Buffs Running!
                    </h5>
                  </div>
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    {activeBuffs.length} Buff{activeBuffs.length > 1 ? 's' : ''} Active
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {activeBuffs.map((buff) => (
                    <div
                      key={buff.id}
                      className="bg-white dark:bg-[#141C30] px-3 py-1 rounded-xl text-xs font-bold border border-amber-200 dark:border-amber-400/30 flex items-center gap-1.5 shadow-xs"
                    >
                      <span>{buff.emoji}</span>
                      <span className="text-[#2B2D42] dark:text-white">{buff.name}</span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-mono text-[11px]">
                        ({buff.durationHours}h buff)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unlocked Trophies Showcase Banner */}
            <div className="bg-white dark:bg-[#141C30] p-4 sm:p-5 rounded-3xl border border-[#F0EAE1] dark:border-white/10 clay-badge space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#F4A261]" />
                  <h4 className="font-display font-bold text-base text-[#2B2D42] dark:text-white">
                    Unlocked Trophies Showcase
                  </h4>
                  <span className="text-xs font-bold text-[#81B29A] dark:text-emerald-300 bg-[#81B29A]/15 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    {(stats.unlockedTrophyIds || []).length} Collected
                  </span>
                </div>
                <button
                  onClick={() => {
                    playClayClick();
                    onOpenTrophyCabinet();
                  }}
                  className="clay-btn-secondary px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1 hover:text-[#E07A5F] cursor-pointer"
                >
                  <span>Grand Trophy Cabinet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Horizontal showcase of badges */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1">
                {(stats.unlockedTrophyIds || []).map((tId) => (
                  <div
                    key={tId}
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFF5EE] to-[#FFEBE0] dark:from-[#261D22] dark:to-[#1C1726] border border-[#F4A261]/40 flex flex-col items-center justify-center p-1 text-center shrink-0 clay-badge shadow-xs"
                    title={`Trophy ID: ${tId}`}
                  >
                    <span className="text-xl">🏆</span>
                    <span className="text-[9px] font-black uppercase text-[#D46247] dark:text-[#F4A261] truncate w-full">
                      {tId.replace('lvl_', 'Lvl ').replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Completed Quests Passport Log */}
            <div className="space-y-2.5">
              <h4 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#E07A5F]" />
                <span>Recent Expedition Log</span>
              </h4>

              {questHistory.length === 0 ? (
                <div className="text-center py-8 bg-[#FAF6F0] dark:bg-[#141C30] rounded-3xl border border-dashed border-gray-300 dark:border-white/15 text-xs text-[#8C92AC] dark:text-slate-400">
                  No completed expeditions yet! Roll your first quest and explore the cobblestones.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {questHistory.slice(0, 5).map((q) => (
                    <div
                      key={q.id}
                      className="bg-white dark:bg-[#141C30] p-3 rounded-2xl border border-[#F0EAE1] dark:border-white/10 clay-badge flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#81B29A]/20 text-[#406855] dark:text-emerald-300 flex items-center justify-center font-bold shrink-0">
                          ✓
                        </span>
                        <div className="min-w-0">
                          <h6 className="font-display font-bold text-[#2B2D42] dark:text-white truncate">
                            {q.title}
                          </h6>
                          <span className="text-[11px] text-[#6C757D] dark:text-slate-400">
                            {q.district} • {q.difficulty}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-400/30 font-bold font-mono">
                          +{q.earnedXp || q.totalXp} XP
                        </span>
                        <span className="text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-400/30 font-bold font-mono">
                          +{q.earnedCoins || 100} 🪙
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: INVENTORY MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'inventory' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h4 className="font-display font-black text-base text-[#2B2D42] dark:text-white">
                  Power-Up Backpack & Stash
                </h4>
                <p className="text-xs text-[#6C757D] dark:text-slate-400">
                  Click any power-up to review its buff details and activate it.
                </p>
              </div>

              <button
                onClick={() => {
                  playClayClick();
                  setActiveTab('shop');
                }}
                className="clay-btn-warm px-3 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Buy More in Coin Store</span>
              </button>
            </div>

            {totalInventoryCount === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-[#141C30] rounded-3xl border border-dashed border-gray-300 dark:border-white/15 space-y-3 p-6">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center text-3xl clay-badge">
                  🎒
                </div>
                <div className="space-y-1">
                  <h5 className="font-display font-bold text-base text-[#2B2D42] dark:text-white">
                    Your Backpack is Empty!
                  </h5>
                  <p className="text-xs text-[#6C757D] dark:text-slate-400 max-w-sm mx-auto">
                    Complete quests to earn Coins and purchase boosters, or reach Level Milestones (every 5 & 10 levels) to unlock free power-ups!
                  </p>
                </div>
                <button
                  onClick={() => {
                    playClayClick();
                    setActiveTab('shop');
                  }}
                  className="clay-btn-warm px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                >
                  Visit Power-Up Store
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {POWER_UP_CATALOG.map((powerUp) => {
                  const count = inventory[powerUp.id] || 0;
                  const isBuffRunning = activeBuffs.some((b) => b.powerUpType === powerUp.id);

                  return (
                    <div
                      key={powerUp.id}
                      onClick={() => {
                        if (count > 0) {
                          playClayClick();
                          setSelectedPowerUpToActivate(powerUp);
                        }
                      }}
                      className={`p-4 rounded-3xl border transition-all flex flex-col justify-between space-y-3 ${
                        count > 0
                          ? 'bg-white dark:bg-[#151D33] border-[#F0EAE1] dark:border-white/10 hover:border-amber-300 hover:shadow-md cursor-pointer'
                          : 'bg-gray-50 dark:bg-[#101626] border-gray-200 dark:border-white/5 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${powerUp.colorGradient} flex items-center justify-center text-2xl shadow-md shrink-0`}
                        >
                          {powerUp.iconEmoji}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h5 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white truncate">
                              {powerUp.name}
                            </h5>
                            <span className="font-mono font-black text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-400/35">
                              x{count}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#8C92AC] dark:text-slate-400 font-bold block">
                            {powerUp.nameGe}
                          </span>
                          <p className="text-[11px] text-[#6C757D] dark:text-slate-300 leading-tight line-clamp-2 pt-1">
                            {powerUp.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10 text-xs">
                        <span className="text-[#8C92AC] dark:text-slate-400 font-semibold text-[11px]">
                          Duration: {powerUp.durationHours}h
                        </span>

                        {isBuffRunning ? (
                          <span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full font-bold text-[11px] border border-emerald-200 dark:border-emerald-400/30 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            <span>Buff Active</span>
                          </span>
                        ) : count > 0 ? (
                          <span className="text-amber-800 dark:text-amber-300 font-bold text-xs flex items-center gap-1 bg-amber-50 dark:bg-amber-500/15 px-2.5 py-1 rounded-xl border border-amber-200 dark:border-amber-400/30">
                            <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>Click to Use</span>
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">0 Owned</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: POWER-UP COIN STORE */}
        {/* ======================================================== */}
        {activeTab === 'shop' && (
          <div className="space-y-5 animate-fade-in">
            {/* Store Banner */}
            <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 dark:from-[#261E14] dark:via-[#221A1B] dark:to-[#1F1A14] p-4 rounded-3xl border border-amber-200 dark:border-amber-400/30 clay-badge flex items-center justify-between gap-4 flex-wrap">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-300 tracking-wider">
                  Adventurer Relic Store
                </span>
                <h4 className="font-display font-black text-base text-[#2B2D42] dark:text-white">
                  Acquire Timed Mission Boosters
                </h4>
                <p className="text-xs text-[#6C757D] dark:text-slate-300">
                  Boosters are stored in your inventory until activated.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-white dark:bg-[#141C30] px-3.5 py-1.5 rounded-2xl clay-badge border border-amber-200 dark:border-amber-400/30 shadow-xs">
                <span className="text-base">🪙</span>
                <span className="text-xs font-bold text-gray-500 dark:text-slate-400">Your Purse:</span>
                <span className="font-display font-black text-base text-amber-950 dark:text-amber-300">
                  {userCoins} Coins
                </span>
              </div>
            </div>

            {/* Store Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {POWER_UP_CATALOG.map((powerUp) => {
                const canAfford = userCoins >= powerUp.price;
                const owned = inventory[powerUp.id] || 0;

                return (
                  <div
                    key={powerUp.id}
                    className="bg-white dark:bg-[#151D33] rounded-3xl p-4 border border-[#F0EAE1] dark:border-white/10 hover:border-amber-300 transition-all flex flex-col justify-between space-y-3 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${powerUp.colorGradient} flex items-center justify-center text-3xl shadow-md shrink-0`}
                      >
                        {powerUp.iconEmoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="font-display font-black text-sm text-[#2B2D42] dark:text-white">
                            {powerUp.name}
                          </h5>
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-400/30">
                            {powerUp.durationHours}h Buff
                          </span>
                        </div>
                        <span className="text-[10px] text-[#8C92AC] dark:text-slate-400 font-bold block">
                          {powerUp.nameGe}
                        </span>
                        <p className="text-[11px] text-[#6C757D] dark:text-slate-300 leading-tight line-clamp-2 pt-1">
                          {powerUp.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#8C92AC] dark:text-slate-400 italic bg-[#FFFDF9] dark:bg-[#0D1324] p-2 rounded-xl border border-dashed border-gray-200 dark:border-white/10">
                      🇬🇪 {powerUp.culturalLore}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10 gap-2">
                      <span className="text-xs text-gray-500 dark:text-slate-400 font-semibold">
                        Owned: <strong className="text-gray-800 dark:text-white">{owned}</strong>
                      </span>

                      <button
                        onClick={() => handleBuyPowerUp(powerUp)}
                        disabled={!canAfford}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                          canAfford
                            ? 'clay-btn-warm text-amber-950 hover:scale-102 active:scale-98 shadow-md cursor-pointer'
                            : 'bg-gray-100 dark:bg-white/5 text-gray-400 cursor-not-allowed opacity-75'
                        }`}
                        title={canAfford ? `Purchase for ${powerUp.price} Coins` : `Need ${powerUp.price - userCoins} more coins`}
                      >
                        <span>🪙</span>
                        <span>{powerUp.price} Coins</span>
                        {!canAfford && (
                          <span className="text-[10px] text-red-500 font-semibold">
                            (Need +{powerUp.price - userCoins})
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: AVATAR FRAMES SHOP */}
        {/* ======================================================== */}
        {activeTab === 'frames' && (
          <div className="space-y-5 animate-fade-in">
            {/* Live Preview Spotlight */}
            <div className="bg-gradient-to-r from-[#FFF5EE] via-[#FFF9F3] to-[#FEF3C7] dark:from-[#241B23] dark:via-[#1B1D30] dark:to-[#241E14] p-4 rounded-3xl border border-[#F4A261]/30 clay-badge flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3.5">
                <AvatarWithFrame
                  avatarId={stats.avatarId}
                  customAvatarUrl={stats.customAvatarUrl}
                  frameId={previewFrameId}
                  size="lg"
                  showBadge={true}
                />
                <div>
                  <span className="text-[10px] font-black uppercase text-[#D46247] dark:text-[#F4A261] tracking-wider block">
                    Live Frame Fitting Room
                  </span>
                  <h4 className="font-display font-black text-base text-[#2B2D42] dark:text-white">
                    {AVATAR_FRAMES.find((f) => f.id === previewFrameId)?.name || 'Terracotta Rim'}
                  </h4>
                  <p className="text-xs text-[#6C757D] dark:text-slate-300">
                    Click any frame below to preview! Unlock new frames in the Shop or Mystery Packs.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-white dark:bg-[#141C30] px-3.5 py-1.5 rounded-2xl clay-badge border border-amber-200 dark:border-amber-400/30 shadow-xs">
                <span className="text-base">🪙</span>
                <span className="text-xs font-bold text-gray-500 dark:text-slate-400">Your Wallet:</span>
                <span className="font-display font-black text-base text-amber-950 dark:text-amber-300">
                  {userCoins} Coins
                </span>
              </div>
            </div>

            {/* Rarity Filter Selector */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-[#6C757D] dark:text-slate-400 mr-1">Rarity:</span>
              {(['all', 'common', 'rare', 'epic', 'legendary'] as const).map((rarity) => (
                <button
                  key={rarity}
                  onClick={() => {
                    playClayClick();
                    setRarityFilter(rarity);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    rarityFilter === rarity
                      ? 'bg-[#E07A5F] text-white shadow-xs font-black'
                      : 'bg-white dark:bg-[#151D33] text-[#555B6E] dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-[#1E2742]'
                  }`}
                >
                  {rarity}
                </button>
              ))}
            </div>

            {/* Frames Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredFrames.map((frame) => {
                const isOwned = unlockedFrameIds.includes(frame.id);
                const isEquipped = stats.equippedFrameId === frame.id;
                const isPreviewing = previewFrameId === frame.id;
                const rStyle = rarityColorMap[frame.rarity];

                return (
                  <div
                    key={frame.id}
                    onClick={() => {
                      playClayClick();
                      setPreviewFrameId(frame.id);
                    }}
                    className={`bg-white dark:bg-[#151D33] rounded-3xl p-4 border transition-all cursor-pointer relative flex flex-col justify-between space-y-3 ${
                      isPreviewing
                        ? 'border-2 border-[#E07A5F] shadow-md ring-2 ring-[#E07A5F]/20'
                        : 'border-[#F0EAE1] dark:border-white/10 hover:border-gray-300 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${rStyle.text} ${rStyle.bg} ${rStyle.border}`}
                      >
                        {frame.rarity}
                      </span>
                      <span className="text-sm">{frame.badgeEmoji}</span>
                    </div>

                    <div className="flex items-center justify-center py-2">
                      <AvatarWithFrame
                        avatarId={stats.avatarId}
                        customAvatarUrl={stats.customAvatarUrl}
                        frameId={frame.id}
                        size="md"
                      />
                    </div>

                    <div className="text-center space-y-0.5">
                      <h5 className="font-display font-black text-sm text-[#2B2D42] dark:text-white">
                        {frame.name}
                      </h5>
                      <span className="text-[10px] text-[#A0A4B8] dark:text-slate-400 font-bold block">
                        {frame.nameGe}
                      </span>
                      <p className="text-[11px] text-[#6C757D] dark:text-slate-300 leading-tight line-clamp-2 pt-1">
                        {frame.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-gray-100 dark:border-white/10">
                      {isEquipped ? (
                        <div className="w-full bg-[#81B29A]/20 text-[#406855] dark:text-emerald-300 text-xs font-black py-1.5 rounded-xl text-center flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Equipped</span>
                        </div>
                      ) : isOwned ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFrameAction(frame);
                          }}
                          className="w-full clay-btn-sage text-xs font-bold py-1.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer hover:scale-102 active:scale-98 transition-transform"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Equip</span>
                        </button>
                      ) : (
                        <div className="w-full bg-[#FAF6F0] dark:bg-[#0D1324] text-[#8C92AC] dark:text-slate-400 text-xs font-bold py-1.5 rounded-xl text-center flex items-center justify-center gap-1.5 border border-[#EFE8DC] dark:border-white/10 cursor-not-allowed select-none">
                          <Lock className="w-3.5 h-3.5 text-[#8C92AC]" />
                          <span>Locked</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: AVATAR CUSTOMIZER & TITLES */}
        {/* ======================================================== */}
        {activeTab === 'avatar' && (
          <div className="space-y-5 animate-fade-in">
            {/* Custom Photo Upload Card */}
            <div className="bg-white dark:bg-[#151D33] p-4 rounded-3xl border border-[#F0EAE1] dark:border-white/10 clay-badge flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E07A5F]/15 text-[#E07A5F] flex items-center justify-center shrink-0">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white">
                    Upload Custom Photo
                  </h4>
                  <p className="text-xs text-[#6C757D] dark:text-slate-400">
                    Use your real portrait, squad picture, or camera photo.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => {
                    playClayClick();
                    fileInputRef.current?.click();
                  }}
                  className="clay-btn-warm px-3.5 py-2 rounded-xl text-xs font-bold text-[#E07A5F] flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Photo</span>
                </button>
                {stats.customAvatarUrl && (
                  <button
                    onClick={() => {
                      playClayClick();
                      onUpdateStats({ customAvatarUrl: undefined });
                      onShowToast('Reverted back to Georgian Archetype icon.');
                    }}
                    className="clay-btn-secondary px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
                    title="Remove custom photo and use preset"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Preset Archetypes Gallery */}
            <div className="space-y-2.5">
              <h4 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white">
                Or Select a Georgian Adventurer Archetype
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_AVATARS.map((preset) => {
                  const isSelected = stats.avatarId === preset.id && !stats.customAvatarUrl;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer relative space-y-1.5 ${
                        isSelected
                          ? 'bg-[#FFF5EE] dark:bg-[#2A1D24] border-2 border-[#E07A5F] shadow-sm'
                          : 'bg-white dark:bg-[#151D33] border-[#F0EAE1] dark:border-white/10 hover:border-gray-300 dark:hover:border-white/25'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 mx-auto rounded-full bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center text-2xl shadow-inner`}
                      >
                        {preset.emoji}
                      </div>
                      <div className="font-display font-bold text-xs text-[#2B2D42] dark:text-white truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] text-[#A0A4B8] dark:text-slate-400 font-semibold truncate">
                        {preset.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Milestone Title Selector */}
            <div className="space-y-2.5 pt-2 border-t border-[#F0EAE1] dark:border-white/10">
              <h4 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white flex items-center justify-between">
                <span>Earned Titles & Milestones</span>
                <span className="text-xs text-[#8C92AC] dark:text-slate-400 font-normal">
                  Unlocked via Level & Quests
                </span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ALL_PLAYER_TITLES.map((t) => {
                  const isUnlocked = stats.level >= t.minLevel;
                  const isEquipped = stats.title === t.title;

                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        if (isUnlocked && !isEquipped) {
                          handleSelectTitle(t.title);
                        }
                      }}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition-all ${
                        isEquipped
                          ? 'bg-[#FFF5EE] dark:bg-[#2A1D24] border-2 border-[#E07A5F] shadow-xs'
                          : isUnlocked
                          ? 'bg-white dark:bg-[#151D33] border-[#F0EAE1] dark:border-white/10 hover:border-gray-300 dark:hover:border-white/25 cursor-pointer'
                          : 'bg-gray-50 dark:bg-[#101626] border-gray-200 dark:border-white/5 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-black text-xs text-[#2B2D42] dark:text-white truncate">
                            {t.title}
                          </span>
                          {isEquipped && (
                            <span className="text-[9px] font-black uppercase text-[#E07A5F] bg-[#E07A5F]/15 px-1.5 py-0.2 rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#8C92AC] dark:text-slate-400 block truncate">
                          {t.desc}
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        {isUnlocked ? (
                          <span className="text-[10px] font-bold text-[#81B29A] dark:text-emerald-300 bg-[#81B29A]/15 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full">
                            Lvl {t.minLevel}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>Lvl {t.minLevel}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ACTIVATION FLOW MODAL: [ Use ] or [ Close ] */}
        {selectedPowerUpToActivate && (
          <PowerUpActivationModal
            powerUp={selectedPowerUpToActivate}
            ownedCount={inventory[selectedPowerUpToActivate.id] || 0}
            isAlreadyActive={activeBuffs.some((b) => b.powerUpType === selectedPowerUpToActivate.id)}
            onUse={() => handleActivatePowerUp(selectedPowerUpToActivate)}
            onClose={() => setSelectedPowerUpToActivate(null)}
          />
        )}
      </div>
    </div>
  );
};
