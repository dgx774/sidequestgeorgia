import React from 'react';
import confetti from 'canvas-confetti';
import { PowerUpItem } from '../types';
import { Trophy, Sparkles, Check, ArrowRight } from 'lucide-react';
import { playVictoryFanfare, playClayClick } from '../utils/audio';

interface MilestoneRewardModalProps {
  level: number;
  rewardPowerUp: PowerUpItem;
  milestoneType: 'support' | 'ultimate';
  onClaim: () => void;
}

export const MilestoneRewardModal: React.FC<MilestoneRewardModalProps> = ({
  level,
  rewardPowerUp,
  milestoneType,
  onClaim,
}) => {
  React.useEffect(() => {
    playVictoryFanfare();

    // Festive confetti
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F4A261', '#E07A5F', '#81B29A', '#FFD166', '#9B5DE5']
    });
  }, []);

  const handleClaimClick = () => {
    playClayClick();
    onClaim();
  };

  const isUltimate = milestoneType === 'ultimate';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md clay-card-warm p-6 sm:p-8 space-y-6 relative border-2 border-amber-400 shadow-2xl text-center">
        {/* Milestone Trophy Emblem */}
        <div className="space-y-2 pt-2">
          <div className="inline-flex w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-600 text-white items-center justify-center clay-badge shadow-xl shadow-amber-500/30 mb-1 animate-bounce">
            <Trophy className="w-10 h-10 stroke-[2.2]" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider">
            {isUltimate ? '🌟 Decennial Milestone Achieved!' : '🎉 5-Level Milestone Achieved!'}
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#2B2D42]">
            Level {level} Milestone!
          </h2>
          <p className="text-xs sm:text-sm text-[#6C757D] font-medium">
            {isUltimate
              ? 'Incredible dedication! A guaranteed imperial relic has been bestowed upon you.'
              : 'Outstanding adventuring! The guild council has awarded your squad a special support booster.'}
          </p>
        </div>

        {/* Gifted Power-Up Spotlight Card */}
        <div className="bg-white p-5 rounded-3xl border-2 border-amber-300 clay-badge space-y-3 shadow-md">
          <div className="text-[10px] uppercase font-black tracking-widest text-amber-800">
            Gifted Booster Reward
          </div>

          <div className="flex items-center justify-center gap-3">
            <div
              className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${rewardPowerUp.colorGradient} flex items-center justify-center text-3xl shadow-md`}
            >
              {rewardPowerUp.iconEmoji}
            </div>
            <div className="text-left">
              <h4 className="font-display font-black text-lg text-[#2B2D42] leading-tight">
                {rewardPowerUp.name}
              </h4>
              <span className="text-xs text-[#8C92AC] font-bold block">
                {rewardPowerUp.nameGe}
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-block mt-1">
                {rewardPowerUp.durationHours} Hours Active Duration
              </span>
            </div>
          </div>

          <p className="text-xs text-[#555B6E] font-medium pt-1">
            {rewardPowerUp.description}
          </p>
        </div>

        {/* Claim Button */}
        <button
          onClick={handleClaimClick}
          className="w-full clay-btn-warm py-4 rounded-2xl text-white font-display font-black text-base flex items-center justify-center gap-2 shadow-xl hover:scale-102 active:scale-98 transition-all"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          <span>Claim & Add to Inventory</span>
        </button>
      </div>
    </div>
  );
};
