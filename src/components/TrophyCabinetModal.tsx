import React, { useState } from 'react';
import { PlayerStats, Trophy, Quest } from '../types';
import { getTrophiesWithStatus } from '../data/trophiesData';
import {
  Trophy as TrophyIcon,
  X,
  Sparkles,
  Lock,
  Unlock,
  CheckCircle2,
  Flame,
  Award,
  Crown,
  Cat,
  Zap,
  Shield,
  Layers,
  Info
} from 'lucide-react';
import { playClayClick } from '../utils/audio';

interface TrophyCabinetModalProps {
  stats: PlayerStats;
  questHistory: Quest[];
  onClose: () => void;
}

export const TrophyCabinetModal: React.FC<TrophyCabinetModalProps> = ({
  stats,
  questHistory,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | 'level' | 'rare'>('all');
  const [selectedTrophy, setSelectedTrophy] = useState<Trophy | null>(null);

  const trophies = getTrophiesWithStatus(stats, questHistory);
  const unlockedCount = trophies.filter(t => t.unlocked).length;

  const filteredTrophies = trophies.filter(t => {
    if (filter === 'level') return t.category === 'level';
    if (filter === 'rare') return t.isSpecialAchievement;
    return true;
  });

  // Calculate XP to next Level
  const currentLevelFloorXp = (stats.level - 1) * 250;
  const nextLevelCeilingXp = stats.level * 250;
  const xpInCurrentLevel = stats.xp - currentLevelFloorXp;
  const levelProgressPct = Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / 250) * 100)));

  // Render 3D tactile clay trophy icon based on shape
  const renderTrophyClayVisual = (trophy: Trophy) => {
    const isUnlocked = trophy.unlocked;

    return (
      <div
        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center relative transition-all duration-300 ${
          isUnlocked
            ? `bg-gradient-to-br ${trophy.colorGradient} shadow-lg shadow-black/15 scale-100 hover:scale-105`
            : 'bg-[#E5DED4] text-[#A89E90] shadow-inner opacity-75'
        }`}
        style={{
          boxShadow: isUnlocked
            ? '0 12px 24px -4px rgba(60, 40, 30, 0.25), inset 3px 3px 6px rgba(255, 255, 255, 0.6), inset -3px -4px 6px rgba(0, 0, 0, 0.3)'
            : 'inset 2px 3px 6px rgba(0,0,0,0.12), inset -2px -2px 4px rgba(255,255,255,0.8)'
        }}
      >
        {isUnlocked ? (
          <div className="text-white drop-shadow-md flex flex-col items-center">
            {trophy.clayShape === 'crown' && <Crown className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'horn' && <Award className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'cat' && <Cat className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'shield' && <Shield className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'khinkali' && <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'chalice' && <TrophyIcon className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'kvevri' && <Layers className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'dagger' && <Zap className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
            {trophy.clayShape === 'scroll' && <Award className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Lock className="w-8 h-8 text-[#A89E90]" />
          </div>
        )}

        {/* Tier indicator pip */}
        <div
          className={`absolute -top-1.5 -right-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
            trophy.tier === 'celestial' ? 'bg-[#9B5DE5] text-white shadow' :
            trophy.tier === 'obsidian' ? 'bg-[#2B2D42] text-white shadow' :
            trophy.tier === 'gold' ? 'bg-[#F4A261] text-white shadow' :
            trophy.tier === 'silver' ? 'bg-[#A0A4B8] text-white shadow' :
            'bg-[#D48C70] text-white shadow'
          }`}
        >
          {trophy.tier}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl clay-card-warm p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-6 relative border-2 border-[#F4A261]/40 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-white clay-badge text-[#2B2D42] hover:scale-105 transition-transform"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-[#F4A261] to-[#E07A5F] text-white flex items-center justify-center clay-badge shadow-md shadow-[#E07A5F]/30">
            <TrophyIcon className="w-8 h-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#2B2D42]">
                Grand Trophy Cabinet
              </h2>
              <span className="bg-[#81B29A] text-white text-xs font-black px-2.5 py-0.5 rounded-full">
                {unlockedCount} / {trophies.length} Unlocked
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6C757D] font-medium">
              Earthen vessels, mountain relics, and legendary Georgian deeds unlocked through exploration.
            </p>
          </div>
        </div>

        {/* Milestone Progression Strip */}
        <div className="bg-white/90 p-4 rounded-3xl clay-badge space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#F4A261]" />
              <span className="text-[#2B2D42]">
                Rank: <strong className="text-[#E07A5F]">{stats.title}</strong> (Level {stats.level})
              </span>
            </div>
            <span className="text-[#81B29A] font-black">
              {xpInCurrentLevel} / 250 XP to Level {stats.level + 1} Trophy
            </span>
          </div>

          <div className="w-full bg-[#EFE8DC] h-3.5 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F4A261] to-[#E07A5F] transition-all duration-500"
              style={{ width: `${levelProgressPct}%` }}
            />
          </div>

          <p className="text-[11px] text-[#8C92AC] font-semibold">
            Higher levels unlock more ornate 3D clay relics: Bronze Earthenware → Silver Relics → Gilded Khinkali → Obsidian Decanters → Celestial Crowns!
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 border-b border-[#EFE8DC] pb-2 text-xs font-bold">
          <button
            onClick={() => {
              playClayClick();
              setFilter('all');
            }}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
              filter === 'all'
                ? 'clay-pill-active'
                : 'bg-white text-[#6C757D] hover:bg-[#F0EAE1]'
            }`}
          >
            All Trophies ({trophies.length})
          </button>

          <button
            onClick={() => {
              playClayClick();
              setFilter('level');
            }}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
              filter === 'level'
                ? 'clay-pill-active'
                : 'bg-white text-[#6C757D] hover:bg-[#F0EAE1]'
            }`}
          >
            Level Milestones ({trophies.filter(t => t.category === 'level').length})
          </button>

          <button
            onClick={() => {
              playClayClick();
              setFilter('rare');
            }}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
              filter === 'rare'
                ? 'clay-pill-active'
                : 'bg-white text-[#6C757D] hover:bg-[#F0EAE1]'
            }`}
          >
            Special Achievements ({trophies.filter(t => t.isSpecialAchievement).length})
          </button>
        </div>

        {/* Trophies Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredTrophies.map((trophy) => (
            <div
              key={trophy.id}
              onClick={() => {
                playClayClick();
                setSelectedTrophy(trophy);
              }}
              className={`p-4 rounded-3xl border transition-all cursor-pointer flex items-center gap-4 ${
                trophy.unlocked
                  ? 'bg-white/95 border-white shadow-md hover:scale-[1.02] clay-badge'
                  : 'bg-white/50 border-[#EFE8DC] opacity-70 hover:opacity-90'
              }`}
            >
              {renderTrophyClayVisual(trophy)}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span className="font-display font-bold text-sm sm:text-base text-[#2B2D42] truncate">
                    {trophy.title}
                  </span>
                </div>

                <div className="text-[11px] text-[#A0A4B8] font-semibold italic mb-1.5">
                  {trophy.titleGe}
                </div>

                <p className="text-xs text-[#555B6E] font-medium line-clamp-2 mb-2">
                  {trophy.description}
                </p>

                <div className="flex items-center gap-2">
                  {trophy.unlocked ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#81B29A] bg-[#81B29A]/15 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Unlocked & Displayed</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#A89E90] bg-[#EFE8DC] px-2 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" />
                      <span>{trophy.unlockRequirement}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Trophy Inspector Modal Backdrop */}
        {selectedTrophy && (
          <div className="p-5 rounded-3xl bg-[#FFFDF9] border-2 border-[#E07A5F]/30 space-y-3 clay-badge">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {renderTrophyClayVisual(selectedTrophy)}
                <div>
                  <div className="text-[10px] uppercase font-bold text-[#8C92AC] tracking-wider">
                    {selectedTrophy.tier} Tier Artifact
                  </div>
                  <h3 className="font-display font-black text-xl text-[#2B2D42]">
                    {selectedTrophy.title}
                  </h3>
                  <div className="text-xs text-[#E07A5F] font-bold">
                    {selectedTrophy.titleGe}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedTrophy(null)}
                className="text-xs font-bold text-[#8C92AC] hover:text-[#2B2D42] p-1"
              >
                Close Inspect
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-[#555B6E]">
              <p><strong>Artifact Description:</strong> {selectedTrophy.description}</p>
              <p className="p-2.5 rounded-2xl bg-[#FAF6EE] text-[#4F5565] italic border border-[#EFE8DC]">
                📜 <strong>Historical Lore:</strong> {selectedTrophy.lore}
              </p>
              <p>
                <strong>Unlock Condition:</strong> {selectedTrophy.unlockRequirement}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
