import React from 'react';
import { Quest } from '../types';
import { QuestStepItem } from './QuestStepItem';
import {
  Sparkles,
  Clock,
  Coins,
  MapPin,
  Share2,
  CheckCircle2,
  RotateCcw,
  PlusCircle,
  Trophy
} from 'lucide-react';
import { playClayClick } from '../utils/audio';

interface QuestCardProps {
  quest: Quest;
  onToggleStep: (stepId: string) => void;
  onAttachPhoto: (stepId: string, photoUrl: string | undefined) => void;
  onReroll: () => void;
  onOpenAddCustomStep: () => void;
  onCelebrate: () => void;
  onShare: () => void;
}

export const QuestCard: React.FC<QuestCardProps> = ({
  quest,
  onToggleStep,
  onAttachPhoto,
  onReroll,
  onOpenAddCustomStep,
  onCelebrate,
  onShare,
}) => {
  const completedSteps = quest.steps.filter((s) => s.completed).length;
  const totalSteps = quest.steps.length;
  const progressPercent = Math.round((completedSteps / totalSteps) * 100);
  const isFullyCompleted = completedSteps === totalSteps && totalSteps > 0;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-12">
      <div className="clay-card-warm p-5 sm:p-8 space-y-6">
        {/* Quest Top Header */}
        <div className="space-y-3 border-b border-[#EFE8DC] pb-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* District & Georgian Script */}
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 bg-[#E07A5F]/15 text-[#D46247] px-3 py-1 rounded-full font-bold text-xs sm:text-sm">
                <MapPin className="w-4 h-4" />
                <span>{quest.district}</span>
                <span className="opacity-80 font-normal">({quest.districtGe})</span>
              </span>

              <span className="bg-[#81B29A]/20 text-[#406855] px-2.5 py-1 rounded-full font-bold text-xs">
                {quest.difficulty}
              </span>
            </div>

            {/* Quick Share / Copy Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playClayClick();
                  onShare();
                }}
                className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#3D405B]"
                title="Share or copy quest text to squad chat"
              >
                <Share2 className="w-3.5 h-3.5 text-[#F4A261]" />
                <span className="hidden sm:inline">Share Quest</span>
              </button>
            </div>
          </div>

          {/* Title & RPG Subtitle */}
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#2B2D42] tracking-tight leading-tight">
              {quest.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#71788E] font-medium mt-1">
              {quest.subtitle}
            </p>
          </div>

          {/* Meta Tags: Archetype, Time, Budget */}
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-xs font-bold text-[#555B6E] pt-1">
            <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-xl clay-badge">
              <Sparkles className="w-3.5 h-3.5 text-[#F4A261]" />
              <span>Role: {quest.rpgArchetype}</span>
            </span>

            <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-xl clay-badge">
              <Clock className="w-3.5 h-3.5 text-[#81B29A]" />
              <span>{quest.estimatedTime}</span>
            </span>

            <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-xl clay-badge">
              <Coins className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span>{quest.estimatedBudget}</span>
            </span>
          </div>
        </div>

        {/* Progress Tracker Bar */}
        <div className="bg-white/80 p-4 rounded-2xl clay-badge space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`w-4 h-4 ${
                  isFullyCompleted ? 'text-[#81B29A]' : 'text-[#F4A261]'
                }`}
              />
              <span className="text-[#2B2D42]">
                Campaign Progress: {completedSteps} / {totalSteps} Objectives
              </span>
            </div>
            <span
              className={`font-black ${
                isFullyCompleted ? 'text-[#4F7D67]' : 'text-[#E07A5F]'
              }`}
            >
              {progressPercent}%
            </span>
          </div>

          <div className="w-full bg-[#EFE8DC] h-3.5 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFullyCompleted
                  ? 'bg-gradient-to-r from-[#81B29A] to-[#588B73]'
                  : 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Checklist of Steps */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-[#2B2D42] flex items-center gap-2">
              <span>Quest Objectives</span>
              <span className="text-xs font-semibold text-[#8C92AC]">
                (tap circle to check off)
              </span>
            </h3>
          </div>

          <div className="space-y-3">
            {quest.steps.map((step, idx) => (
              <QuestStepItem
                key={step.id}
                step={step}
                index={idx}
                onToggleComplete={onToggleStep}
                onAttachPhoto={onAttachPhoto}
              />
            ))}
          </div>
        </div>

        {/* Bottom Actions Bar */}
        <div className="pt-4 border-t border-[#EFE8DC] flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Reroll Button */}
            <button
              onClick={() => {
                playClayClick();
                onReroll();
              }}
              className="clay-btn-secondary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 text-[#3D405B]"
            >
              <RotateCcw className="w-4 h-4 text-[#E07A5F]" />
              <span>Change Quest</span>
            </button>

            {/* Add Custom Dare */}
            <button
              onClick={() => {
                playClayClick();
                onOpenAddCustomStep();
              }}
              className="clay-btn-secondary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 text-[#3D405B]"
            >
              <PlusCircle className="w-4 h-4 text-[#81B29A]" />
              <span>Add Custom Dare</span>
            </button>
          </div>

          {/* Victory / Claim Certificate Button */}
          {isFullyCompleted ? (
            <button
              onClick={() => {
                playClayClick();
                onCelebrate();
              }}
              className="clay-btn-sage px-6 py-3 rounded-2xl text-sm font-extrabold flex items-center gap-2 animate-bounce cursor-pointer"
            >
              <Trophy className="w-5 h-5" />
              <span>Claim Victory & Passport!</span>
            </button>
          ) : (
            <button
              onClick={() => {
                playClayClick();
                onCelebrate();
              }}
              className="text-xs font-bold text-[#8C92AC] hover:text-[#2B2D42] underline decoration-dotted p-2"
              title="Preview completion card"
            >
              Seal Quest Early
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
