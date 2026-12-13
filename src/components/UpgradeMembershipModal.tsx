import React from 'react';
import { QuestTier, SubscriptionTier } from '../types';
import { QUEST_TIER_META, SUBSCRIPTION_PLANS } from '../services/subscription';
import { playClayClick, playPurchaseSuccess } from '../utils/audio';
import { Check, Crown, Lock, Sparkles, X, Compass } from 'lucide-react';

interface UpgradeMembershipModalProps {
  currentPlan: SubscriptionTier;
  requestedQuestTier: QuestTier | null;
  onUpgrade: (targetPlan: SubscriptionTier, autoSelectTier?: QuestTier) => void;
  onClose: () => void;
}

export const UpgradeMembershipModal: React.FC<UpgradeMembershipModalProps> = ({
  currentPlan,
  requestedQuestTier,
  onUpgrade,
  onClose,
}) => {
  const lockedMeta = requestedQuestTier ? QUEST_TIER_META[requestedQuestTier] : null;
  const plusPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'explorer_plus')!;
  const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'explorer_pro')!;

  const handleSelectUpgrade = (planId: SubscriptionTier) => {
    playPurchaseSuccess();
    const autoTier: QuestTier | undefined =
      planId === 'explorer_pro'
        ? requestedQuestTier === 'rare'
          ? 'rare'
          : 'very_niche'
        : planId === 'explorer_plus'
        ? 'rare'
        : 'standard';
    onUpgrade(planId, autoTier);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Want to upgrade?"
    >
      <div className="relative w-full max-w-2xl rounded-[32px] bg-[#FFFDF9] dark:bg-[#111829] text-[#2B2D42] dark:text-slate-100 border-2 border-[#E07A5F]/40 dark:border-amber-400/35 shadow-2xl p-5 sm:p-7 space-y-5 clay-card">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] text-white flex items-center justify-center shadow-lg clay-badge shrink-0">
              <Crown className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#D46247] dark:text-[#F4A261]">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {lockedMeta
                    ? `${lockedMeta.label} requires ${lockedMeta.requiredPlanName}`
                    : 'Unlock Premium Quest Tiers'}
                </span>
              </div>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#2B2D42] dark:text-white tracking-tight">
                Want to upgrade?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="clay-btn-secondary p-2 rounded-2xl text-[#3D405B] dark:text-slate-200 hover:text-[#E07A5F] cursor-pointer"
            aria-label="Close upgrade modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Context Banner */}
        <div className="rounded-2xl bg-[#F8F5EE] dark:bg-[#18223A] border border-[#EFE8DC] dark:border-white/10 p-3.5 text-xs sm:text-sm text-[#555B6E] dark:text-slate-300 leading-relaxed">
          {requestedQuestTier === 'very_niche' ? (
            <span>
              <strong className="text-[#2B2D42] dark:text-white">Very Niche Quests</strong> unlock
              ultra-specific local folklore, hidden architectural ciphers, and secret Georgian
              courtyard trails with <strong className="text-amber-600 dark:text-amber-300">Explorer PRO ($7.99/mo)</strong>{' '}
              — which also includes <strong className="text-[#2B2D42] dark:text-white">Rare Tasks</strong>.
            </span>
          ) : (
            <span>
              <strong className="text-[#2B2D42] dark:text-white">Rare Tasks</strong> unlock
              higher-reward city expeditions with{' '}
              <strong className="text-[#D46247] dark:text-[#F4A261]">Explorer + ($4.99/mo)</strong>,
              or go all-in on <strong className="text-[#2B2D42] dark:text-white">Very Niche Quests</strong> +{' '}
              <strong className="text-[#2B2D42] dark:text-white">Rare Tasks</strong> with{' '}
              <strong className="text-amber-600 dark:text-amber-300">Explorer PRO ($7.99/mo)</strong>.
            </span>
          )}
        </div>

        {/* Side-by-Side Membership Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          {/* Explorer + ($4.99) */}
          <div
            className={`rounded-3xl p-4 sm:p-5 border-2 flex flex-col justify-between gap-4 transition-all ${
              currentPlan === 'explorer_plus'
                ? 'border-emerald-400/60 bg-emerald-50/60 dark:bg-emerald-950/25'
                : requestedQuestTier === 'rare'
                ? 'border-[#E07A5F] bg-[#FFF7F2] dark:bg-[#1B2138] shadow-lg'
                : 'border-[#EFE8DC] dark:border-white/12 bg-white dark:bg-[#161E32]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#D46247] dark:text-[#F4A261]">
                    {plusPlan.badgeLabel}
                  </div>
                  <h3 className="font-display font-black text-xl text-[#2B2D42] dark:text-white">
                    {plusPlan.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="font-display font-black text-2xl text-[#2B2D42] dark:text-white tabular-nums">
                    {plusPlan.priceDisplay}
                  </div>
                  <div className="text-[11px] text-[#6C757D] dark:text-slate-400 font-semibold">
                    {plusPlan.billingCycle}
                  </div>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#3D405B] dark:text-slate-200 font-medium">
                {plusPlan.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {currentPlan === 'explorer_plus' ? (
              <div className="w-full py-2.5 px-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-700 dark:text-emerald-300 text-xs font-black text-center">
                Current Active Plan
              </div>
            ) : currentPlan === 'explorer_pro' ? (
              <div className="w-full py-2.5 px-4 rounded-2xl bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold text-center">
                Included in Explorer PRO
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectUpgrade('explorer_plus')}
                className="w-full clay-btn-warm py-3 px-4 rounded-2xl text-xs sm:text-sm font-black text-amber-950 bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-md hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span>Upgrade to Explorer + — $4.99</span>
              </button>
            )}
          </div>

          {/* Explorer PRO ($7.99) */}
          <div
            className={`rounded-3xl p-4 sm:p-5 border-2 flex flex-col justify-between gap-4 transition-all ${
              currentPlan === 'explorer_pro'
                ? 'border-emerald-400/60 bg-emerald-50/60 dark:bg-emerald-950/25'
                : 'border-amber-400 bg-gradient-to-br from-[#FFF9EB] via-[#FFFDF9] to-[#FFF2D6] dark:from-[#241E14] dark:via-[#1B2036] dark:to-[#151B2E] shadow-xl'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{proPlan.badgeLabel}</span>
                  </div>
                  <h3 className="font-display font-black text-xl text-[#2B2D42] dark:text-white">
                    {proPlan.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="font-display font-black text-2xl text-amber-700 dark:text-amber-300 tabular-nums">
                    {proPlan.priceDisplay}
                  </div>
                  <div className="text-[11px] text-[#6C757D] dark:text-slate-400 font-semibold">
                    {proPlan.billingCycle}
                  </div>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#3D405B] dark:text-slate-200 font-medium">
                {proPlan.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {currentPlan === 'explorer_pro' ? (
              <div className="w-full py-2.5 px-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-700 dark:text-emerald-300 text-xs font-black text-center">
                Current Active Plan
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectUpgrade('explorer_pro')}
                className="w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-black text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 shadow-lg hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Crown className="w-4 h-4" />
                <span>Upgrade to Explorer PRO — $7.99</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
          <span className="text-[11px] text-[#6C757D] dark:text-slate-400 font-medium">
            Current plan:{' '}
            <strong className="text-[#2B2D42] dark:text-white">
              {currentPlan === 'explorer_pro'
                ? 'Explorer PRO ($7.99/mo)'
                : currentPlan === 'explorer_plus'
                ? 'Explorer + ($4.99/mo)'
                : 'Free / Explorer ($0)'}
            </strong>
          </span>

          <button
            type="button"
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="clay-btn-secondary px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-[#3D405B] dark:text-slate-200 cursor-pointer"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};
