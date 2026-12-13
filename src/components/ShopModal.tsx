import React, { useState, useEffect, useRef } from 'react';
import {
  PlayerStats,
  AvatarFrame,
  PowerUpItem,
  PowerUpType,
  FrameRarity,
  SubscriptionTier
} from '../types';
import {
  SUBSCRIPTION_PLANS,
  QUEST_TIER_META
} from '../services/subscription';
import {
  DailyDealItem,
  CoinBundle,
  COIN_BUNDLES,
  MYSTERY_PACK_PRICES,
  getShopPricingConfig,
  getDailyDealsForDate,
  rollCosmeticsPack,
  rollMegaCosmeticsPack,
  rollMegaCosmeticsPackMulti,
  rollPowerUpPack,
  rollPowerUpPackMulti,
} from '../data/storeData';
import { AvatarWithFrame } from './AvatarWithFrame';
import { DailyDealIllustration, CoinBundleIllustration } from './ShopArtComponents';
import { TCGPackOpeningModal } from './TCGPackOpeningModal';
import {
  X,
  Coins,
  Sparkles,
  ShoppingBag,
  Clock,
  Package,
  Zap,
  Check,
  Gift,
  HelpCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Flame,
  Award,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Crown
} from 'lucide-react';
import {
  playClayClick,
  playCoinClink,
  playPurchaseSuccess,
  playPackOpen,
  playVictoryFanfare,
} from '../utils/audio';

interface ShopModalProps {
  stats: PlayerStats;
  subscriptionTier?: SubscriptionTier;
  onSelectSubscription?: (tier: SubscriptionTier) => void;
  onUpdateStats: (newStats: Partial<PlayerStats>) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  stats,
  subscriptionTier = 'free',
  onSelectSubscription,
  onUpdateStats,
  onClose,
  onShowToast,
}) => {
  const userCoins = stats.coins || 0;
  const unlockedFrames = stats.unlockedFrameIds || ['frame_terracotta'];

  // Current date string for daily deals key
  const todayStr = new Date().toISOString().split('T')[0];
  const dealsStorageKey = `sidequest_daily_deals_sold_${todayStr}`;

  // Track purchased/claimed deal IDs for today
  const [soldDealIds, setSoldDealIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(dealsStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [dailyDeals, setDailyDeals] = useState<DailyDealItem[]>(() =>
    getDailyDealsForDate(todayStr)
  );

  // 24-Hour Countdown Timer until next reset
  const [timeUntilReset, setTimeUntilReset] = useState<string>('00:00:00');

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setUTCHours(24, 0, 0, 0); // Next UTC midnight
      const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());

      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

      setTimeUntilReset(
        `${hours.toString().padStart(2, '0')}:${mins
          .toString()
          .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Lock document body & html scroll while shop modal is open
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, []);

  // Horizontal Scroll Container Ref & Navigation
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<'daily' | 'packs' | 'coins' | 'plans'>('daily');

  // Prevent vertical page scroll and translate wheel gestures into smooth horizontal track navigation
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      el.scrollLeft += delta;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const scrollToCategory = (category: 'daily' | 'packs' | 'coins' | 'plans') => {
    setActiveCategory(category);
    playClayClick();
    if (!scrollContainerRef.current) return;

    const container = scrollContainerRef.current;
    const targetElement = document.getElementById(`shop-section-${category}`);
    if (targetElement) {
      const targetOffset = targetElement.offsetLeft - container.offsetLeft - 16;
      container.scrollTo({ left: Math.max(0, targetOffset), behavior: 'smooth' });
    }
  };

  const scrollByDelta = (direction: 'left' | 'right') => {
    playClayClick();
    if (!scrollContainerRef.current) return;
    const delta = direction === 'left' ? -380 : 380;
    scrollContainerRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Pack Opening Reveal Dialog State
  const [packOpeningState, setPackOpeningState] = useState<{
    packType: 'cosmetics' | 'mega_cosmetics' | 'power_up';
    packName: string;
    rewardFrame?: AvatarFrame;
    rewardFrames?: AvatarFrame[];
    rewardPowerUps?: PowerUpItem[];
    isDuplicate?: boolean;
    refundCoins?: number;
    duplicateFrames?: { [id: string]: boolean };
    duplicateRefunds?: { [id: string]: number };
  } | null>(null);

  // Coin Purchase Confirmation Overlay State
  const [purchasingBundle, setPurchasingBundle] = useState<CoinBundle | null>(null);

  const packPricing = getShopPricingConfig();

  // 1. Buy / Claim Daily Deal
  const handleClaimDailyDeal = (deal: DailyDealItem) => {
    if (soldDealIds.includes(deal.id)) return;

    if (deal.price > userCoins) {
      playClayClick();
      onShowToast(`Need ${deal.price - userCoins} more coins to purchase!`);
      return;
    }

    playPurchaseSuccess();
    const newCoins = userCoins - deal.price;

    if (deal.type === 'free_coins') {
      const freeAdded = userCoins + deal.quantity;
      onUpdateStats({ coins: freeAdded });
      onShowToast(`🎉 Claimed 60 Free Coins! Added to your purse.`);
    } else if (deal.type === 'power_up' && deal.itemId) {
      const pId = deal.itemId as PowerUpType;
      const currentCount = stats.inventory?.[pId] || 0;
      onUpdateStats({
        coins: newCoins,
        inventory: {
          ...(stats.inventory || {
            time_expander: 1,
            xp_booster: 0,
            coin_booster: 0,
            ultimate_booster: 0,
          }),
          [pId]: currentCount + deal.quantity,
        },
      });
      onShowToast(`🎉 Purchased ${deal.title}! Added to Inventory.`);
    } else if (deal.type === 'frame' && deal.itemId) {
      const newUnlocked = Array.from(new Set([...unlockedFrames, deal.itemId]));
      onUpdateStats({
        coins: newCoins,
        unlockedFrameIds: newUnlocked,
      });
      onShowToast(`🎉 Unlocked ${deal.title} avatar frame!`);
    }

    const updatedSold = [...soldDealIds, deal.id];
    setSoldDealIds(updatedSold);
    try {
      localStorage.setItem(dealsStorageKey, JSON.stringify(updatedSold));
    } catch {
      // Ignored
    }
  };

  // 2. Open Mystery Pack (TCG-Style)
  const handleOpenPack = (packType: 'cosmetics' | 'mega_cosmetics' | 'power_up') => {
    const currentPricing = getShopPricingConfig();
    const cost = currentPricing[packType];

    if (userCoins < cost) {
      playClayClick();
      onShowToast(`Need ${cost - userCoins} more coins to rip this pack!`);
      return;
    }

    playPackOpen();
    const newCoins = userCoins - cost;

    if (packType === 'mega_cosmetics') {
      // 3 REWARDS SIMULTANEOUSLY for Mega Cosmetics Booster Pack!
      const rolledFrames = rollMegaCosmeticsPackMulti(3);
      let totalRefund = 0;
      let currentUnlocked = [...unlockedFrames];
      const dupMap: { [id: string]: boolean } = {};
      const refMap: { [id: string]: number } = {};

      rolledFrames.forEach((frame) => {
        if (currentUnlocked.includes(frame.id)) {
          dupMap[frame.id] = true;
          const ref = Math.round((cost / 3) * 0.5);
          refMap[frame.id] = ref;
          totalRefund += ref;
        } else {
          currentUnlocked.push(frame.id);
        }
      });

      const finalCoins = newCoins + totalRefund;
      onUpdateStats({
        coins: finalCoins,
        unlockedFrameIds: Array.from(new Set(currentUnlocked)),
      });

      setPackOpeningState({
        packType: 'mega_cosmetics',
        packName: 'Mega Mythic Booster Pack',
        rewardFrames: rolledFrames,
        refundCoins: totalRefund,
        duplicateFrames: dupMap,
        duplicateRefunds: refMap,
      });
    } else if (packType === 'cosmetics') {
      const rolled = rollCosmeticsPack();
      const isDuplicate = unlockedFrames.includes(rolled.id);
      const refundCoins = isDuplicate ? Math.round(cost * 0.5) : 0;

      const finalCoins = newCoins + refundCoins;
      const updatedFrames = isDuplicate
        ? unlockedFrames
        : [...unlockedFrames, rolled.id];

      onUpdateStats({
        coins: finalCoins,
        unlockedFrameIds: updatedFrames,
      });

      setPackOpeningState({
        packType: 'cosmetics',
        packName: 'Cosmetics Booster Pack',
        rewardFrame: rolled,
        isDuplicate,
        refundCoins,
      });
    } else {
      // 3 REWARDS SIMULTANEOUSLY for Power-Up Pack!
      const rolledItems = rollPowerUpPackMulti(3);

      const updatedInventory = {
        ...(stats.inventory || {
          time_expander: 1,
          xp_booster: 0,
          coin_booster: 0,
          ultimate_booster: 0,
        }),
      };

      rolledItems.forEach((item) => {
        updatedInventory[item.id] = (updatedInventory[item.id] || 0) + 1;
      });

      onUpdateStats({
        coins: newCoins,
        inventory: updatedInventory,
      });

      setPackOpeningState({
        packType: 'power_up',
        packName: 'Tactical Power-Up Booster',
        rewardPowerUps: rolledItems,
      });
    }
  };

  // 3. Purchase Real-Money Coin Bundle
  const handleBuyCoinBundle = (bundle: CoinBundle) => {
    playCoinClink();
    const newBalance = userCoins + bundle.coins;
    onUpdateStats({ coins: newBalance });
    setPurchasingBundle(null);
    onShowToast(`🪙 Added ${bundle.coins.toLocaleString()} Coins to your purse!`);
  };

  const rarityColorMap: Record<FrameRarity, { text: string; bg: string; border: string }> = {
    common: { text: 'text-amber-800', bg: 'bg-amber-100', border: 'border-amber-300' },
    rare: { text: 'text-blue-800', bg: 'bg-blue-100', border: 'border-blue-300' },
    epic: { text: 'text-purple-800', bg: 'bg-purple-100', border: 'border-purple-300' },
    legendary: { text: 'text-rose-800', bg: 'bg-rose-100', border: 'border-rose-300' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in overflow-hidden select-none overscroll-none touch-none">
      <div className="relative w-full max-w-6xl h-[88vh] max-h-[690px] min-h-[500px] bg-[#F8F5EE] rounded-[32px] sm:rounded-[36px] border-2 border-[#E07A5F]/40 shadow-2xl p-3 sm:p-4 flex flex-col justify-between clay-card overflow-hidden overscroll-none">
        {/* ======================================================== */}
        {/* TOP HEADER & HORIZONTAL NAVIGATION BAR */}
        {/* ======================================================== */}
        <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#EFE8DC] pb-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md">
              <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-lg sm:text-2xl text-[#2B2D42] tracking-tight">
                  Grand Bazaar & Game Store
                </h2>
                <span className="bg-[#E07A5F]/15 text-[#D46247] font-bold text-xs px-2.5 py-0.5 rounded-full border border-[#E07A5F]/20 uppercase tracking-wider hidden md:inline">
                  საქართველოს ბაზრობა
                </span>
              </div>
              <p className="text-[11px] text-[#6C757D] font-medium hidden xs:block">
                Exclusive daily deals, booster packs, & squad coin treasury
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* User Coin Balance Badge */}
            <div
              onClick={() => scrollToCategory('coins')}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-100 to-amber-200 border-2 border-amber-300 px-3 py-1 rounded-2xl shadow-xs cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              title="Click to Jump to Coin Bundles"
            >
              <span className="text-base sm:text-lg">🪙</span>
              <div className="text-left leading-none">
                <span className="text-[8px] font-black uppercase text-amber-800 tracking-wider block">
                  Purse
                </span>
                <span className="font-display font-black text-sm sm:text-base text-amber-950">
                  {userCoins.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="clay-btn-secondary p-2 rounded-2xl text-[#3D405B] hover:text-[#E07A5F] cursor-pointer"
              title="Close Store"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills & Left/Right Scroller Bar */}
        <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#EFE8DC]/80 shrink-0 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] rounded-2xl clay-badge text-xs font-bold text-[#3D405B]">
            <button
              onClick={() => scrollToCategory('daily')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'daily'
                  ? 'bg-white text-[#E07A5F] shadow-xs font-black'
                  : 'text-[#6C757D] hover:text-[#2B2D42]'
              }`}
            >
              <span>🔥</span>
              <span>Daily Deals</span>
            </button>

            <button
              onClick={() => scrollToCategory('packs')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'packs'
                  ? 'bg-white text-purple-700 shadow-xs font-black'
                  : 'text-[#6C757D] hover:text-[#2B2D42]'
              }`}
            >
              <span>🎴</span>
              <span>Booster Packs</span>
            </button>

            <button
              onClick={() => scrollToCategory('coins')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'coins'
                  ? 'bg-white text-amber-800 shadow-xs font-black'
                  : 'text-[#6C757D] hover:text-[#2B2D42]'
              }`}
            >
              <span>🪙</span>
              <span>Coin Treasury</span>
            </button>

            <button
              onClick={() => scrollToCategory('plans')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'plans'
                  ? 'bg-white text-[#D46247] shadow-xs font-black'
                  : 'text-[#6C757D] hover:text-[#2B2D42]'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>Explorer Plans</span>
            </button>
          </div>

          {/* Manual Smooth Scroll Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => scrollByDelta('left')}
              className="p-1.5 rounded-xl bg-white border border-[#EFE8DC] text-[#3D405B] hover:text-[#E07A5F] shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              title="Scroll Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollByDelta('right')}
              className="p-1.5 rounded-xl bg-white border border-[#EFE8DC] text-[#3D405B] hover:text-[#E07A5F] shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              title="Scroll Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* HORIZONTAL SCROLL MAIN STORE TRACK (Zero Vertical Scroll) */}
        {/* ======================================================== */}
        <div
          ref={scrollContainerRef}
          className="flex-1 w-full flex flex-row overflow-x-auto overflow-y-hidden gap-4 sm:gap-6 py-1 shop-horizontal-scroll snap-x snap-mandatory scroll-smooth items-stretch min-h-0 select-none"
        >
          {/* ======================================================== */}
          {/* MODULE 1: DAILY DEALS */}
          {/* ======================================================== */}
          <section
            id="shop-section-daily"
            className="w-[86vw] max-w-[540px] sm:max-w-[580px] shrink-0 snap-start flex flex-col justify-between space-y-1.5 h-full min-h-0 overflow-hidden"
          >
            {/* Daily Countdown Bar Header */}
            <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FFF5EE] to-[#FFFDF9] p-2 rounded-2xl border border-[#E07A5F]/30 clay-badge flex items-center justify-between gap-2 shadow-xs shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#E07A5F] animate-ping" />
                <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42]">
                  Daily Special Offers
                </span>
              </div>

              {/* 24h Countdown Widget */}
              <div className="flex items-center gap-1.5 bg-white/95 px-2 py-0.5 rounded-xl border border-[#E07A5F]/25 shadow-2xs">
                <Clock className="w-3 h-3 text-[#E07A5F] animate-spin-slow shrink-0" />
                <span className="text-[9px] font-bold text-[#8C92AC] uppercase tracking-wider hidden xs:inline">
                  Refreshes In:
                </span>
                <span className="font-mono font-black text-xs text-[#2B2D42] animate-timer-pulse">
                  {timeUntilReset}
                </span>
              </div>
            </div>

            {/* Daily Deals with Custom Item Illustrations */}
            <div className="grid grid-cols-3 grid-rows-2 gap-2 flex-1 min-h-0">
              {dailyDeals.map((deal) => {
                const isSoldOut = soldDealIds.includes(deal.id);
                const canAfford = userCoins >= deal.price;
                const rStyle = rarityColorMap[deal.rarity];

                return (
                  <div
                    key={deal.id}
                    className={`clay-card p-1.5 sm:p-2 rounded-2xl border transition-all flex flex-col justify-between space-y-0.5 relative group h-full min-h-0 overflow-hidden ${
                      isSoldOut
                        ? 'opacity-60 bg-gray-50 border-gray-200'
                        : 'bg-white border-[#F0EAE1] hover:border-amber-300 hover:shadow-md'
                    }`}
                  >
                    {/* Top Tag & Badge */}
                    <div className="flex items-center justify-between gap-1 shrink-0">
                      <span
                        className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow-2xs ${deal.badgeColor}`}
                      >
                        {deal.badge}
                      </span>
                      <span
                        className={`text-[8px] font-bold uppercase px-1 py-0.2 rounded border ${rStyle.text} ${rStyle.bg} ${rStyle.border}`}
                      >
                        {deal.rarity}
                      </span>
                    </div>

                    {/* Custom Item Illustration Box */}
                    <div className="flex-1 min-h-0 flex items-center justify-center py-0.5">
                      {deal.type === 'frame' && deal.frameData ? (
                        <div className="scale-75 sm:scale-85 group-hover:scale-90 transition-transform">
                          <AvatarWithFrame
                            avatarId={stats.avatarId}
                            customAvatarUrl={stats.customAvatarUrl}
                            frameId={deal.frameData.id}
                            size="md"
                          />
                        </div>
                      ) : (
                        <div className="scale-85 sm:scale-90">
                          <DailyDealIllustration
                            type={deal.type}
                            itemId={deal.itemId}
                            rarity={deal.rarity}
                          />
                        </div>
                      )}
                    </div>

                    {/* Titles */}
                    <div className="text-center space-y-0.2 min-w-0 shrink-0">
                      <h4 className="font-display font-black text-[10px] sm:text-xs text-[#2B2D42] truncate">
                        {deal.title}
                      </h4>
                      <p className="text-[8.5px] sm:text-[9px] text-[#6C757D] line-clamp-1 leading-tight">
                        {deal.description}
                      </p>
                    </div>

                    {/* Price & Action Button */}
                    <div className="pt-0.5 border-t border-gray-100 space-y-0.5 shrink-0">
                      <div className="flex items-center justify-center gap-1 text-[10px] sm:text-[11px]">
                        {deal.price === 0 ? (
                          <span className="font-display font-black text-emerald-600 text-[10px] sm:text-[11px]">
                            FREE
                          </span>
                        ) : (
                          <>
                            <span className="text-[10px]">🪙</span>
                            <span className="font-display font-black text-amber-950 text-[10px] sm:text-[11px]">
                              {deal.price}
                            </span>
                            {deal.originalPrice > deal.price && (
                              <span className="text-[8px] line-through text-gray-400 font-semibold">
                                {deal.originalPrice}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {isSoldOut ? (
                        <div className="w-full bg-gray-100 text-gray-400 text-[8.5px] sm:text-[9px] font-bold py-0.5 sm:py-1 rounded-xl text-center border border-gray-200 cursor-not-allowed">
                          SOLD OUT
                        </div>
                      ) : (
                        <button
                          onClick={() => handleClaimDailyDeal(deal)}
                          disabled={!canAfford && deal.price > 0}
                          className={`w-full py-0.5 sm:py-1 rounded-xl text-[9px] sm:text-[10px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            deal.price === 0
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xs hover:scale-102 active:scale-98'
                              : canAfford
                              ? 'clay-btn-warm text-amber-950 shadow-2xs hover:scale-102 active:scale-98'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-75'
                          }`}
                        >
                          {deal.price === 0 ? (
                            <>
                              <Gift className="w-3 h-3" />
                              <span>Claim</span>
                            </>
                          ) : (
                            <span>Buy</span>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ======================================================== */}
          {/* MODULE 2: TCG-STYLE VERTICAL BOOSTER PACKS */}
          {/* ======================================================== */}
          <section
            id="shop-section-packs"
            className="w-[88vw] max-w-[690px] sm:max-w-[720px] shrink-0 snap-start flex flex-col justify-between space-y-1.5 h-full min-h-0 overflow-hidden"
          >
            {/* TCG Section Banner */}
            <div className="bg-gradient-to-r from-purple-100 via-indigo-50 to-amber-100 p-2 rounded-2xl border border-purple-200 clay-badge flex items-center justify-between shadow-xs shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-spin-slow" />
                <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42]">
                  Rip open packs!
                </span>
              </div>
              <span className="text-[9px] font-black uppercase text-purple-800 bg-purple-200/70 px-2 py-0.5 rounded-full border border-purple-300">
                Foil Rip Vault
              </span>
            </div>

            {/* 3 Prominent Tall Vertical TCG Foil Booster Packs Side-by-Side */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 flex-1 min-h-0 overflow-hidden items-stretch">
              {/* ---------------------------------------------------- */}
              {/* TCG PACK 1: COSMETICS BOOSTER PACK */}
              {/* ---------------------------------------------------- */}
              <div
                onClick={() => handleOpenPack('cosmetics')}
                className="group relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-cyan-400/60 bg-gradient-to-b from-sky-950 via-cyan-900 to-indigo-950 shadow-xl flex flex-col justify-between cursor-pointer hover:-translate-y-0.5 hover:shadow-cyan-500/30 transition-all duration-300 select-none h-full min-h-0"
              >
                {/* Holographic Sheen Filter */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-foil-sheen pointer-events-none" />

                {/* Top Serrated Crimped Foil Seal with Retail Hole */}
                <div className="relative w-full h-5 sm:h-6 bg-cyan-700/80 foil-crimp-seal serrated-top flex items-center justify-center shrink-0">
                  <div className="w-5 h-1.5 rounded-full bg-black/60 border border-cyan-300/50 shadow-inner" />
                </div>

                {/* Pack Branding Header */}
                <div className="text-center px-1.5 pt-0.5 space-y-0.2 shrink-0">
                  <span className="text-[7.5px] font-black uppercase tracking-widest text-cyan-200 bg-cyan-950/80 px-1.5 py-0.2 rounded-full border border-cyan-400/40 inline-block">
                    Series 1 • Relics
                  </span>
                  <h3 className="font-display font-black text-xs sm:text-sm text-white drop-shadow-md truncate">
                    Cosmetics Pack
                  </h3>
                </div>

                {/* Central Foil Art Window */}
                <div className="relative my-auto flex flex-col items-center justify-center p-1 min-h-0">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-cyan-500 via-sky-400 to-blue-600 p-1 shadow-lg border-2 border-cyan-200/80 group-hover:scale-105 transition-transform flex items-center justify-center">
                    <div className="w-full h-full rounded-xl bg-cyan-950/60 flex items-center justify-center">
                      <Compass className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-200 animate-spin-slow stroke-[2.2]" />
                    </div>
                    {/* Corner Rarity Star */}
                    <div className="absolute -top-1 -right-1 bg-amber-400 text-amber-950 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black shadow-xs">
                      ✦
                    </div>
                  </div>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-cyan-200 mt-0.5 text-center truncate">
                    1 Guaranteed Frame
                  </span>
                </div>

                {/* Drop Probability Strip */}
                <div className="bg-black/40 border-t border-b border-cyan-400/20 py-0.5 px-1 text-[8px] sm:text-[8.5px] text-center text-cyan-200/90 font-medium shrink-0">
                  <div>Common 70% • Rare 22%</div>
                  <div>Epic 7% • Leg. 1%</div>
                </div>

                {/* Bottom Call-to-Action Foil Rip Button */}
                <div className="p-1.5 sm:p-2 pt-0.5 shrink-0">
                  <button className="w-full py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 text-amber-950 font-black text-[10px] sm:text-[11px] shadow-md group-hover:scale-102 flex items-center justify-center gap-1 cursor-pointer">
                    <span>🪙</span>
                    <span>Rip • {packPricing.cosmetics}</span>
                  </button>
                </div>

                {/* Bottom Serrated Crimped Foil Seal */}
                <div className="w-full h-3.5 sm:h-4 bg-cyan-700/80 foil-crimp-seal serrated-bottom shrink-0" />
              </div>

              {/* ---------------------------------------------------- */}
              {/* TCG PACK 2: MEGA COSMETICS BOOSTER PACK */}
              {/* ---------------------------------------------------- */}
              <div
                onClick={() => handleOpenPack('mega_cosmetics')}
                className="group relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-amber-400 bg-gradient-to-b from-purple-950 via-purple-900 to-amber-950 shadow-xl flex flex-col justify-between cursor-pointer hover:-translate-y-0.5 hover:shadow-purple-500/40 transition-all duration-300 select-none ring-2 ring-amber-400/30 h-full min-h-0"
              >
                {/* Holographic Prismatic Sheen Filter */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent animate-foil-sheen pointer-events-none" />

                {/* Top Serrated Crimped Foil Seal with Gold Luster */}
                <div className="relative w-full h-5 sm:h-6 bg-amber-600 foil-crimp-seal serrated-top flex items-center justify-center shrink-0">
                  <div className="w-5 h-1.5 rounded-full bg-black/60 border border-amber-300 shadow-inner" />
                </div>

                {/* Pack Branding Header */}
                <div className="text-center px-1.5 pt-0.5 space-y-0.2 shrink-0">
                  <span className="text-[7.5px] font-black uppercase tracking-widest text-amber-200 bg-purple-950/80 px-1.5 py-0.2 rounded-full border border-amber-400/50 inline-block">
                    👑 Mythic Edition
                  </span>
                  <h3 className="font-display font-black text-xs sm:text-sm text-amber-200 drop-shadow-md truncate">
                    Mega Pack
                  </h3>
                </div>

                {/* Central Foil Art Window */}
                <div className="relative my-auto flex flex-col items-center justify-center p-1 min-h-0">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-1 shadow-lg border-2 border-amber-300 group-hover:scale-105 transition-transform flex items-center justify-center">
                    <div className="w-full h-full rounded-xl bg-purple-950/60 flex items-center justify-center text-2xl sm:text-3xl">
                      👑
                    </div>
                    {/* Golden Rarity Crest */}
                    <div className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-amber-300 to-yellow-400 text-amber-950 px-1 py-0.2 rounded-full font-black text-[7.5px] sm:text-[8px] shadow-md border border-white">
                      MAX
                    </div>
                  </div>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-amber-200 mt-0.5 text-center truncate">
                    Boosted Rare & Mythic
                  </span>
                </div>

                {/* Drop Probability Strip */}
                <div className="bg-black/50 border-t border-b border-amber-400/30 py-0.5 px-1 text-[8px] sm:text-[8.5px] text-center text-amber-200 font-medium shrink-0">
                  <div>Common 40% • Rare 38%</div>
                  <div>Epic 18% • Leg. 4%</div>
                </div>

                {/* Bottom Call-to-Action Foil Rip Button */}
                <div className="p-1.5 sm:p-2 pt-0.5 shrink-0">
                  <button className="w-full py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 font-black text-[10px] sm:text-[11px] shadow-md group-hover:scale-102 flex items-center justify-center gap-1 border border-amber-200 cursor-pointer">
                    <span>🪙</span>
                    <span>Rip • {packPricing.mega_cosmetics}</span>
                  </button>
                </div>

                {/* Bottom Serrated Crimped Foil Seal */}
                <div className="w-full h-3.5 sm:h-4 bg-amber-600 foil-crimp-seal serrated-bottom shrink-0" />
              </div>

              {/* ---------------------------------------------------- */}
              {/* TCG PACK 3: POWER-UP UTILITY BOOSTER PACK */}
              {/* ---------------------------------------------------- */}
              <div
                onClick={() => handleOpenPack('power_up')}
                className="group relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-emerald-400/60 bg-gradient-to-b from-emerald-950 via-teal-900 to-stone-950 shadow-xl flex flex-col justify-between cursor-pointer hover:-translate-y-0.5 hover:shadow-emerald-500/30 transition-all duration-300 select-none h-full min-h-0"
              >
                {/* Holographic Sheen Filter */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-200/20 to-transparent animate-foil-sheen pointer-events-none" />

                {/* Top Serrated Crimped Foil Seal */}
                <div className="relative w-full h-5 sm:h-6 bg-emerald-700/80 foil-crimp-seal serrated-top flex items-center justify-center shrink-0">
                  <div className="w-5 h-1.5 rounded-full bg-black/60 border border-emerald-300/50 shadow-inner" />
                </div>

                {/* Pack Branding Header */}
                <div className="text-center px-1.5 pt-0.5 space-y-0.2 shrink-0">
                  <span className="text-[7.5px] font-black uppercase tracking-widest text-emerald-200 bg-emerald-950/80 px-1.5 py-0.2 rounded-full border border-emerald-400/40 inline-block">
                    Alchemist Cache
                  </span>
                  <h3 className="font-display font-black text-xs sm:text-sm text-white drop-shadow-md truncate">
                    Power-Up Pack
                  </h3>
                </div>

                {/* Central Foil Art Window */}
                <div className="relative my-auto flex flex-col items-center justify-center p-1 min-h-0">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-amber-400 p-1 shadow-lg border-2 border-emerald-200/80 group-hover:scale-105 transition-transform flex items-center justify-center">
                    <div className="w-full h-full rounded-xl bg-emerald-950/60 flex items-center justify-center text-2xl sm:text-3xl">
                      ⚡
                    </div>
                  </div>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-emerald-200 mt-0.5 text-center truncate">
                    Mission Buff Reserves
                  </span>
                </div>

                {/* Drop Probability Strip */}
                <div className="bg-black/40 border-t border-b border-emerald-400/20 py-0.5 px-1 text-[8px] sm:text-[8.5px] text-center text-emerald-200/90 font-medium shrink-0">
                  <div>Time 45% • 2x XP 30%</div>
                  <div>2x Coin 20% • Ult 5%</div>
                </div>

                {/* Bottom Call-to-Action Foil Rip Button */}
                <div className="p-1.5 sm:p-2 pt-0.5 shrink-0">
                  <button className="w-full py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 text-emerald-950 font-black text-[10px] sm:text-[11px] shadow-md group-hover:scale-102 flex items-center justify-center gap-1 cursor-pointer">
                    <span>🪙</span>
                    <span>Rip • {packPricing.power_up}</span>
                  </button>
                </div>

                {/* Bottom Serrated Crimped Foil Seal */}
                <div className="w-full h-3.5 sm:h-4 bg-emerald-700/80 foil-crimp-seal serrated-bottom shrink-0" />
              </div>
            </div>
          </section>

          {/* ======================================================== */}
          {/* MODULE 3: COIN TREASURY */}
          {/* ======================================================== */}
          <section
            id="shop-section-coins"
            className="w-[86vw] max-w-[540px] sm:max-w-[580px] shrink-0 snap-start flex flex-col justify-between space-y-1.5 h-full min-h-0 overflow-hidden"
          >
            {/* Coin Header */}
            <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 p-2 rounded-2xl border border-amber-200 clay-badge flex items-center justify-between shadow-xs shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg">🪙</span>
                <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42]">
                  Coin Treasury
                </span>
              </div>
              <div className="flex items-center gap-1 text-[9px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3 h-3" />
                <span>Instant Squad Credit</span>
              </div>
            </div>

            {/* Coin Bundles with Custom Illustrations */}
            <div className="grid grid-cols-3 grid-rows-2 gap-2 flex-1 min-h-0">
              {COIN_BUNDLES.map((bundle, idx) => {
                return (
                  <div
                    key={bundle.id}
                    className={`clay-card p-1.5 sm:p-2 rounded-2xl border transition-all flex flex-col justify-between space-y-0.5 relative group hover:scale-[1.02] shadow-xs h-full min-h-0 overflow-hidden ${
                      bundle.isPopular
                        ? 'border-2 border-amber-400 bg-gradient-to-b from-[#FFFDF2] to-[#FEF9E7]'
                        : bundle.isBestValue
                        ? 'border-2 border-emerald-400 bg-gradient-to-b from-[#F5FBF7] to-[#EEF7F2]'
                        : 'border-[#F0EAE1] bg-white'
                    }`}
                  >
                    {/* Badge */}
                    {bundle.badge && (
                      <div className="absolute -top-1.5 right-1.5 z-10">
                        <span
                          className={`text-[7.5px] font-black uppercase px-1.5 py-0.2 rounded-full shadow-xs ${
                            bundle.isPopular
                              ? 'bg-amber-500 text-white'
                              : bundle.isBestValue
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-800 text-white'
                          }`}
                        >
                          {bundle.badge}
                        </span>
                      </div>
                    )}

                    {/* Custom Vector Coin Vessel Art */}
                    <div className="flex-1 min-h-0 flex items-center justify-center py-0.5 scale-85 sm:scale-90">
                      <CoinBundleIllustration tierIndex={idx} coins={bundle.coins} />
                    </div>

                    <div className="text-center space-y-0.2 min-w-0 shrink-0">
                      <h4 className="font-display font-black text-[10px] sm:text-xs text-[#2B2D42] truncate">
                        {bundle.title}
                      </h4>
                      <div className="flex items-center justify-center gap-1 text-[#E07A5F]">
                        <span className="font-display font-black text-[11px] sm:text-xs text-amber-950">
                          {bundle.coins.toLocaleString()}
                        </span>
                        <span className="text-[8.5px] sm:text-[9px] font-bold text-amber-800">Coins</span>
                      </div>
                      {bundle.bonusPercent > 0 && (
                        <span className="text-[7.5px] sm:text-[8px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded inline-block">
                          +{bundle.bonusPercent}% Extra
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => setPurchasingBundle(bundle)}
                      className="w-full clay-btn-warm py-0.5 sm:py-1 rounded-xl text-[9px] sm:text-[10px] font-black text-amber-950 flex items-center justify-center gap-1 shadow-xs hover:scale-102 active:scale-98 cursor-pointer shrink-0"
                    >
                      <CreditCard className="w-3 h-3 text-amber-900" />
                      <span>{bundle.priceUsd}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ======================================================== */}
          {/* MODULE 4: EXPLORER MEMBERSHIP SUBSCRIPTIONS              */}
          {/* ======================================================== */}
          <section
            id="shop-section-plans"
            className="w-[88vw] max-w-[660px] sm:max-w-[700px] shrink-0 snap-start flex flex-col justify-between space-y-2 h-full min-h-0 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#FFF7F2] via-[#FFFDF9] to-amber-50 p-2 rounded-2xl border border-[#E07A5F]/30 clay-badge flex items-center justify-between shadow-xs shrink-0">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-600" />
                <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42]">
                  Explorer Memberships & Quest Tiers
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#6C757D]">
                Unlock Rare Tasks & Very Niche Quests
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 min-h-0 overflow-y-auto pr-0.5">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isActive = subscriptionTier === plan.id;
                const isPro = plan.id === 'explorer_pro';
                const isPlus = plan.id === 'explorer_plus';

                return (
                  <div
                    key={plan.id}
                    className={`clay-card p-3 rounded-2xl border-2 flex flex-col justify-between gap-2.5 h-full min-h-0 ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50/70'
                        : isPro
                        ? 'border-amber-400 bg-gradient-to-b from-[#FFFDF2] to-[#FFF4D6]'
                        : isPlus
                        ? 'border-[#E07A5F] bg-gradient-to-b from-[#FFFDF9] to-[#FFF2EB]'
                        : 'border-[#EFE8DC] bg-white'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <span className="text-[9px] font-black uppercase tracking-wider text-[#D46247]">
                            {plan.badgeLabel}
                          </span>
                          <h4 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                            {plan.name}
                          </h4>
                        </div>
                        <div className="text-right">
                          <div className="font-display font-black text-base sm:text-lg text-[#2B2D42] tabular-nums">
                            {plan.priceDisplay}
                          </div>
                          <div className="text-[9px] text-[#6C757D] font-bold">
                            {plan.billingCycle}
                          </div>
                        </div>
                      </div>

                      <p className="text-[10px] text-[#555B6E] font-medium leading-snug">
                        {plan.tagline}
                      </p>

                      <div className="space-y-1 pt-1 border-t border-[#EFE8DC]">
                        <div className="text-[10px] font-bold text-[#2B2D42] flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{QUEST_TIER_META.standard.label}</span>
                        </div>
                        <div className="text-[10px] font-bold flex items-center gap-1">
                          {plan.unlockedQuestTiers.includes('rare') ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="text-[#2B2D42]">{QUEST_TIER_META.rare.label}</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-gray-400 shrink-0" />
                              <span className="text-gray-400">{QUEST_TIER_META.rare.label}</span>
                            </>
                          )}
                        </div>
                        <div className="text-[10px] font-bold flex items-center gap-1">
                          {plan.unlockedQuestTiers.includes('very_niche') ? (
                            <>
                              <Check className="w-3 h-3 text-amber-600 shrink-0" />
                              <span className="text-[#2B2D42]">{QUEST_TIER_META.very_niche.label}</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-gray-400 shrink-0" />
                              <span className="text-gray-400">{QUEST_TIER_META.very_niche.label}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {isActive ? (
                      <div className="w-full py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black text-center">
                        Active Plan
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playPurchaseSuccess();
                          onSelectSubscription?.(plan.id);
                          onShowToast(`👑 Switched to ${plan.name} (${plan.priceDisplay})!`);
                        }}
                        className={`w-full py-1.5 rounded-xl text-[10px] font-black cursor-pointer transition-transform hover:scale-[1.02] active:scale-95 ${
                          isPro
                            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-sm'
                            : isPlus
                            ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-sm'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {plan.id === 'free' ? 'Switch to Free' : `Upgrade · ${plan.priceDisplay}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* ======================================================== */}
        {/* MODAL 1: TCG PACK UNBOXING & INTERACTIVE CARD-FLIP MODAL */}
        {/* ======================================================== */}
        {packOpeningState && (
          <TCGPackOpeningModal
            packType={packOpeningState.packType}
            packName={packOpeningState.packName}
            stats={stats}
            rewardFrame={packOpeningState.rewardFrame}
            rewardFrames={packOpeningState.rewardFrames}
            isDuplicate={packOpeningState.isDuplicate}
            refundCoins={packOpeningState.refundCoins}
            duplicateFrames={packOpeningState.duplicateFrames}
            duplicateRefunds={packOpeningState.duplicateRefunds}
            rewardPowerUps={packOpeningState.rewardPowerUps}
            onClose={() => setPackOpeningState(null)}
          />
        )}

        {/* ======================================================== */}
        {/* MODAL 2: SIMULATED SECURE MICROTRANSACTION CONFIRMATION */}
        {/* ======================================================== */}
        {purchasingBundle && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-md bg-[#FFFDF9] rounded-3xl p-6 space-y-4 border-2 border-amber-300 shadow-2xl relative clay-card">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-700" />
                  <h3 className="font-display font-black text-base text-[#2B2D42]">
                    Confirm Microtransaction
                  </h3>
                </div>
                <button
                  onClick={() => setPurchasingBundle(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#EFE8DC] flex items-center gap-3">
                <CoinBundleIllustration tierIndex={COIN_BUNDLES.indexOf(purchasingBundle)} coins={purchasingBundle.coins} />
                <div>
                  <h4 className="font-display font-black text-sm text-[#2B2D42]">
                    {purchasingBundle.title}
                  </h4>
                  <div className="text-amber-800 font-bold text-xs">
                    +{purchasingBundle.coins.toLocaleString()} Quest Coins
                  </div>
                  <div className="text-[11px] text-gray-500">
                    One-time instant microtransaction for {purchasingBundle.priceUsd}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 leading-tight">
                Simulated in-game checkout for prototype demo. Tapping confirm will immediately credit the coins directly to your squad purse.
              </p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setPurchasingBundle(null)}
                  className="flex-1 py-2.5 rounded-2xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleBuyCoinBundle(purchasingBundle)}
                  className="flex-1 clay-btn-warm py-2.5 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Pay {purchasingBundle.priceUsd}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
