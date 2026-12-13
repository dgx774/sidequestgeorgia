import React from 'react';
import { RegionFilter, SquadMood, GeorgiaCity, QuestTier, SubscriptionTier } from '../types';
import { CITIES_DATA } from '../data/citiesData';
import { canAccessQuestTier, QUEST_TIER_META } from '../services/subscription';
import { playClayClick } from '../utils/audio';
import { MapPin, Sparkles, Coffee, Flame, Moon, Compass, Lock, Crown, Gem } from 'lucide-react';

interface FiltersBarProps {
  currentCity: GeorgiaCity;
  currentRegion: RegionFilter;
  currentMood: SquadMood;
  currentQuestTier?: QuestTier;
  subscriptionTier?: SubscriptionTier;
  onSelectRegion: (region: RegionFilter) => void;
  onSelectMood: (mood: SquadMood) => void;
  onSelectQuestTier?: (tier: QuestTier) => void;
  onRequestUpgrade?: (lockedTier: QuestTier) => void;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  currentCity,
  currentRegion,
  currentMood,
  currentQuestTier = 'standard',
  subscriptionTier = 'free',
  onSelectRegion,
  onSelectMood,
  onSelectQuestTier,
  onRequestUpgrade,
}) => {
  const cityData = CITIES_DATA[currentCity] || CITIES_DATA.tbilisi;

  const districts: { id: RegionFilter; label: string; sub: string }[] = [
    { id: `${currentCity}-all`, label: `All ${cityData.name}`, sub: cityData.nameGe },
    ...cityData.districts.map((d) => ({
      id: d.id,
      label: d.name,
      sub: d.nameGe,
    })),
  ];

  const moods: { id: SquadMood; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Any Vibe', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'chill', label: 'Chill Walk', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'foodie', label: 'Foodie Feasts', icon: <Coffee className="w-3.5 h-3.5" /> },
    { id: 'chaos', label: 'Chaos & Oddities', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'Night Owls', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-4">
      <div className="clay-card p-3 sm:p-4 bg-white/80 dark:bg-[#161E32]/90 space-y-3">
        {/* District selector pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <div className="flex items-center gap-1 text-[#81B29A] font-bold shrink-0 mr-1">
            <MapPin className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">District:</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {districts.map((reg) => {
              const active = currentRegion === reg.id || (!districts.some(d => d.id === currentRegion) && reg.id === `${currentCity}-all`);
              return (
                <button
                  key={reg.id}
                  onClick={() => {
                    playClayClick();
                    onSelectRegion(reg.id);
                  }}
                  className={`px-3 py-1.5 rounded-full font-bold transition-all text-xs cursor-pointer ${
                    active
                      ? 'clay-pill-active scale-[1.02]'
                      : 'bg-[#F5EFE6] dark:bg-[#1E2942] text-[#555B6E] dark:text-slate-200 hover:bg-[#EAE2D5] dark:hover:bg-[#263352] clay-badge'
                  }`}
                >
                  <span>{reg.label}</span>
                  {reg.sub && (
                    <span className="ml-1 text-[10px] opacity-75 font-normal">
                      ({reg.sub})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood selector pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs border-t border-[#F0EAE1] dark:border-white/10 pt-2">
          <span className="text-[#A0A4B8] dark:text-slate-400 font-bold shrink-0 mr-1 text-[11px] uppercase tracking-wider">
            Squad Mood:
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            {moods.map((m) => {
              const active = currentMood === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    playClayClick();
                    onSelectMood(m.id);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-xs transition-all cursor-pointer ${
                    active
                      ? 'bg-[#81B29A] text-white shadow-sm shadow-[#81B29A]/30 scale-[1.02]'
                      : 'bg-[#F8F5EE] dark:bg-[#1A233A] text-[#6C757D] dark:text-slate-300 hover:bg-[#EDE7DC] dark:hover:bg-[#24304E]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quest Tier Selector: Standard (Free), Rare Tasks (Explorer +), Very Niche Quests (Explorer PRO) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#F0EAE1] dark:border-white/10 pt-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-[#555B6E] dark:text-slate-300 font-bold shrink-0">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[11px] uppercase tracking-wider text-[#8C92AC] dark:text-slate-400">
              Quest Tier:
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            {(['standard', 'rare', 'very_niche'] as QuestTier[]).map((tierId) => {
              const meta = QUEST_TIER_META[tierId];
              const unlocked = canAccessQuestTier(subscriptionTier, tierId);
              const isSelected = currentQuestTier === tierId && unlocked;
              const isProTier = tierId === 'very_niche';
              const isRareTier = tierId === 'rare';

              return (
                <button
                  key={tierId}
                  type="button"
                  onClick={() => {
                    playClayClick();
                    if (unlocked) {
                      onSelectQuestTier?.(tierId);
                    } else {
                      onRequestUpgrade?.(tierId);
                    }
                  }}
                  className={`relative flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer ${
                    !unlocked
                      ? 'bg-[#EDE8DF]/75 dark:bg-[#131A2D]/75 border-[#DDD5C7] dark:border-white/10 text-[#6C757D] dark:text-slate-400 hover:border-[#E07A5F]/60 dark:hover:border-amber-400/50 hover:scale-[1.01] backdrop-blur-xs'
                      : isSelected
                      ? isProTier
                        ? 'bg-gradient-to-r from-amber-400/20 via-orange-400/15 to-amber-500/20 border-amber-400 text-[#2B2D42] dark:text-white shadow-sm'
                        : isRareTier
                        ? 'bg-gradient-to-r from-[#F4A261]/25 to-[#E07A5F]/20 border-[#E07A5F] text-[#2B2D42] dark:text-white shadow-sm'
                        : 'bg-[#81B29A]/20 border-[#81B29A] text-[#2B2D42] dark:text-white shadow-sm'
                      : 'bg-[#F8F5EE] dark:bg-[#1A233A] border-[#EFE8DC] dark:border-white/10 text-[#3D405B] dark:text-slate-200 hover:border-[#E07A5F]/40'
                  }`}
                  title={
                    unlocked
                      ? `${meta.label} — ${meta.description}`
                      : `Locked · Requires ${meta.requiredPlanName} (${meta.requiredPrice}). Click to upgrade.`
                  }
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {unlocked ? (
                      isProTier ? (
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      ) : isRareTier ? (
                        <Gem className="w-3.5 h-3.5 text-[#E07A5F] shrink-0" />
                      ) : (
                        <Compass className="w-3.5 h-3.5 text-[#81B29A] shrink-0" />
                      )
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#8C92AC] dark:text-slate-400 shrink-0" />
                    )}
                    <span className="font-bold text-xs truncate">{meta.label}</span>
                  </div>

                  {!unlocked ? (
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-xl border shrink-0 backdrop-blur-xs ${
                        isProTier
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-400/35'
                          : 'bg-[#E07A5F]/15 text-[#D46247] dark:text-[#F4A261] border-[#E07A5F]/30'
                      }`}
                    >
                      {meta.requiredPlanName}
                    </span>
                  ) : isSelected ? (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0">
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-[#8C92AC] dark:text-slate-400 shrink-0">
                      Unlocked
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
