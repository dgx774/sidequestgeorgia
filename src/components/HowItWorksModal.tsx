import React from 'react';
import { X, Compass, DoorOpen, Cat, Utensils, HelpCircle } from 'lucide-react';
import { playClayClick } from '../utils/audio';

interface HowItWorksModalProps {
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg clay-card-warm p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 relative shadow-2xl">
        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-white clay-badge text-[#2B2D42] hover:scale-105 transition-transform"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#E07A5F]/15 text-[#D46247] text-[11px] font-bold uppercase tracking-wider">
            Game Rules & Lore 🇬🇪
          </div>
          <h2 className="font-display font-bold text-2xl text-[#2B2D42]">
            What is SideQuest Georgia?
          </h2>
          <p className="text-xs sm:text-sm text-[#6C757D]">
            The anti-search-engine for spontaneity. We replace endless "top 10 trip blogs" with real-world RPG missions for your squad.
          </p>
        </div>

        {/* Steps overview */}
        <div className="space-y-3">
          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-[#EFE8DC] clay-badge">
            <div className="w-9 h-9 rounded-xl bg-[#F4A261]/20 text-[#E07A5F] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-[#2B2D42]">
                1. Roll the Dice
              </h4>
              <p className="text-xs text-[#555B6E] font-medium mt-0.5">
                Press "GIVE ME A SIDE QUEST". No overthinking—let the D20 engine pick a neighborhood and your multi-step adventure chain.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-[#EFE8DC] clay-badge">
            <div className="w-9 h-9 rounded-xl bg-[#81B29A]/20 text-[#406855] flex items-center justify-center shrink-0">
              <DoorOpen className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-[#2B2D42]">
                2. Conquer Objectives in Real Life
              </h4>
              <p className="text-xs text-[#555B6E] font-medium mt-0.5">
                Hunt down 19th-century carved timber doors, decode Soviet relics, meet local courtyard cats, and interrogate flea market merchants.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-[#EFE8DC] clay-badge">
            <div className="w-9 h-9 rounded-xl bg-[#A2708F]/20 text-[#8E4A74] flex items-center justify-center shrink-0">
              <Cat className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-[#2B2D42]">
                3. Snap Proof & Earn XP
              </h4>
              <p className="text-xs text-[#555B6E] font-medium mt-0.5">
                Take goofy photos with your squad, check off objectives, and level up your Georgian Adventurer rank.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-[#EFE8DC] clay-badge">
            <div className="w-9 h-9 rounded-xl bg-[#E07A5F]/20 text-[#D46247] flex items-center justify-center shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-[#2B2D42]">
                4. The Sacred Tavern Reward
              </h4>
              <p className="text-xs text-[#555B6E] font-medium mt-0.5">
                Every quest ends at a hole-in-the-wall bakery or tavern under 15 GEL per person. Steamy khinkali, hot lobiani, or tarragon soda feast!
              </p>
            </div>
          </div>
        </div>

        {/* Pro Tip */}
        <div className="p-3.5 rounded-2xl bg-[#F8F5EE] border border-[#E0D7C9] text-xs text-[#555B6E]">
          <span className="font-bold text-[#2B2D42]">💡 Golden Rule of SideQuests:</span> If you find an open courtyard or hear folk singing from a cellar, you are legally permitted to take a detour. Spontaneity always wins!
        </div>

        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="w-full clay-btn-sage py-3 rounded-2xl font-bold text-sm text-center cursor-pointer"
        >
          Got It, Let's Adventure!
        </button>
      </div>
    </div>
  );
};
