import React from 'react';
import { PowerUpItem } from '../types';
import { Sparkles, Clock, Zap, X, Check, Flame, Info } from 'lucide-react';
import { playClayClick, playPurchaseSuccess } from '../utils/audio';

interface PowerUpActivationModalProps {
  powerUp: PowerUpItem;
  ownedCount: number;
  isAlreadyActive: boolean;
  onUse: () => void;
  onClose: () => void;
}

export const PowerUpActivationModal: React.FC<PowerUpActivationModalProps> = ({
  powerUp,
  ownedCount,
  isAlreadyActive,
  onUse,
  onClose,
}) => {
  const handleUseClick = () => {
    playPurchaseSuccess();
    onUse();
  };

  const handleCloseClick = () => {
    playClayClick();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md clay-card-warm p-6 sm:p-7 space-y-5 relative border-2 border-amber-300/60 shadow-2xl">
        {/* Close Cross Button */}
        <button
          onClick={handleCloseClick}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-white clay-badge text-[#2B2D42] hover:scale-105 transition-transform"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Power-Up Visual Emblem & Header */}
        <div className="text-center space-y-2 pt-2">
          <div
            className={`w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr ${powerUp.colorGradient} flex items-center justify-center text-4xl shadow-xl clay-badge border-2 border-white/60 mb-2 animate-bounce`}
          >
            {powerUp.iconEmoji}
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider">
            {powerUp.durationHours}-Hour Active Booster
          </div>

          <h3 className="font-display font-black text-2xl text-[#2B2D42]">
            {powerUp.name}
          </h3>
          <span className="text-xs text-[#8C92AC] font-bold block">
            {powerUp.nameGe}
          </span>
          <p className="text-xs sm:text-sm text-[#555B6E] font-medium leading-snug">
            {powerUp.tagline}
          </p>
        </div>

        {/* Effect Description Card */}
        <div className="bg-white p-4 rounded-2xl border border-[#F0EAE1] clay-badge space-y-3">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-[#2B2D42] font-medium leading-relaxed">
              {powerUp.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center pt-1 border-t border-gray-100 text-xs">
            <div className="bg-[#FAF6F0] p-2 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-[#8C92AC] block">
                Duration
              </span>
              <span className="font-display font-black text-sm text-[#2B2D42]">
                {powerUp.durationHours} Hours
              </span>
            </div>
            <div className="bg-[#FAF6F0] p-2 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-[#8C92AC] block">
                In Inventory
              </span>
              <span className="font-display font-black text-sm text-amber-900">
                {ownedCount} Available
              </span>
            </div>
          </div>

          {/* Cultural Lore Snippet */}
          <div className="text-[11px] text-[#8C92AC] italic bg-[#FFFDF9] p-2.5 rounded-xl border border-dashed border-amber-200/80">
            🇬🇪 {powerUp.culturalLore}
          </div>

          {isAlreadyActive && (
            <div className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200 font-semibold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Already active! Using this now will extend your remaining time.</span>
            </div>
          )}
        </div>

        {/* TWO CLEAR OPTIONS: [ Use ] or [ Close ] */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={handleCloseClick}
            className="clay-btn-secondary py-3 rounded-2xl text-xs sm:text-sm font-bold text-[#555B6E] hover:text-[#2B2D42] flex items-center justify-center gap-1.5"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>

          <button
            onClick={handleUseClick}
            disabled={ownedCount <= 0}
            className="clay-btn-warm py-3 rounded-2xl text-white font-display font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg hover:scale-102 active:scale-98 transition-all"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Use</span>
          </button>
        </div>
      </div>
    </div>
  );
};
