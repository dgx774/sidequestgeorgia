import React, { useState } from 'react';
import {
  QuestStep,
  StepCategory
} from '../types';
import {
  Check,
  MapPin,
  DoorOpen,
  Layers,
  Cat,
  Home,
  Sparkles,
  Flame,
  Trees,
  HelpCircle,
  GlassWater,
  BookOpen,
  Cookie,
  Award,
  Camera,
  Volume2,
  Compass,
  ShoppingBag,
  Utensils,
  Coffee,
  Wine,
  Sun,
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { playClayClick, playStepComplete, playUncheck } from '../utils/audio';

interface QuestStepItemProps {
  step: QuestStep;
  index: number;
  onToggleComplete: (stepId: string) => void;
  onAttachPhoto: (stepId: string, photoUrl: string | undefined) => void;
}

export const QuestStepItem: React.FC<QuestStepItemProps> = ({
  step,
  index,
  onToggleComplete,
  onAttachPhoto,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  // Dynamic Lucide icon lookup
  const getIcon = (name: string) => {
    const props = { className: 'w-5 h-5 stroke-[2.2]' };
    switch (name) {
      case 'MapPin': return <MapPin {...props} />;
      case 'DoorOpen': return <DoorOpen {...props} />;
      case 'Layers': return <Layers {...props} />;
      case 'Cat': return <Cat {...props} />;
      case 'Home': return <Home {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      case 'Flame': return <Flame {...props} />;
      case 'Trees': return <Trees {...props} />;
      case 'HelpCircle': return <HelpCircle {...props} />;
      case 'GlassWater': return <GlassWater {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Cookie': return <Cookie {...props} />;
      case 'Award': return <Award {...props} />;
      case 'Camera': return <Camera {...props} />;
      case 'Volume2': return <Volume2 {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'ShoppingBag': return <ShoppingBag {...props} />;
      case 'Utensils': return <Utensils {...props} />;
      case 'Coffee': return <Coffee {...props} />;
      case 'Wine': return <Wine {...props} />;
      case 'Sun': return <Sun {...props} />;
      case 'HeartHandshake': return <HeartHandshake {...props} />;
      default: return <Sparkles {...props} />;
    }
  };

  const getCategoryTheme = (category: StepCategory) => {
    switch (category) {
      case 'location':
        return {
          bg: 'bg-[#F4A261]/15',
          text: 'text-[#E07A5F] dark:text-[#F4A261]',
          badge: 'bg-[#F4A261]/20 text-[#D46247] dark:text-[#F4A261]',
        };
      case 'hunt':
        return {
          bg: 'bg-[#81B29A]/15',
          text: 'text-[#4F7D67] dark:text-[#99C5B0]',
          badge: 'bg-[#81B29A]/20 text-[#4F7D67] dark:text-[#99C5B0]',
        };
      case 'oddity':
        return {
          bg: 'bg-[#A2708F]/15',
          text: 'text-[#8E4A74] dark:text-fuchsia-300',
          badge: 'bg-[#A2708F]/20 text-[#8E4A74] dark:text-fuchsia-300',
        };
      case 'encounter':
        return {
          bg: 'bg-[#F2CC8F]/30 dark:bg-amber-500/20',
          text: 'text-[#B47C1C] dark:text-amber-300',
          badge: 'bg-[#F2CC8F]/40 dark:bg-amber-500/20 text-[#9E650E] dark:text-amber-300',
        };
      case 'tavern':
        return {
          bg: 'bg-[#E07A5F]/15',
          text: 'text-[#D46247] dark:text-[#F4A261]',
          badge: 'bg-[#E07A5F]/25 text-[#B2462E] dark:text-[#F4A261]',
        };
      default:
        return {
          bg: 'bg-gray-100 dark:bg-slate-800',
          text: 'text-gray-700 dark:text-slate-200',
          badge: 'bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-slate-100',
        };
    }
  };

  const theme = getCategoryTheme(step.category);

  const handleCheckboxClick = () => {
    if (!step.completed) {
      playStepComplete();
    } else {
      playUncheck();
    }
    onToggleComplete(step.id);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onAttachPhoto(step.id, event.target.result as string);
          if (!step.completed) {
            playStepComplete();
            onToggleComplete(step.id);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className={`rounded-3xl p-4 sm:p-5 transition-all duration-300 relative border ${
        step.completed ? 'clay-step-completed' : 'clay-step-uncompleted border-white/80 dark:border-white/10'
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Tactile Clay Checkbox Button */}
        <button
          onClick={handleCheckboxClick}
          className={`shrink-0 mt-1 clay-checkbox ${
            step.completed
              ? 'bg-gradient-to-br from-[#81B29A] to-[#60997E] text-white shadow-md shadow-[#81B29A]/30 scale-105'
              : 'bg-[#FFFDF9] dark:bg-[#1E2942] text-transparent hover:text-gray-300 hover:scale-105'
          }`}
          title={step.completed ? 'Mark as incomplete' : 'Mark as complete!'}
        >
          <Check className={`w-5 h-5 stroke-[3] ${step.completed ? 'text-white' : 'opacity-0'}`} />
        </button>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${theme.badge}`}
              >
                Step {index + 1}: {step.tag}
              </span>
              <span className="text-xs font-bold text-[#81B29A] dark:text-[#99C5B0] bg-[#81B29A]/10 px-2 py-0.5 rounded-full">
                +{step.xp} XP
              </span>
            </div>

            {/* Quick photo proof badge if attached */}
            {step.photoUrl && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-[#2B2D42] dark:text-slate-100 bg-white dark:bg-[#222D48] px-2 py-0.5 rounded-full clay-badge">
                <ImageIcon className="w-3 h-3 text-[#E07A5F]" />
                Photo Logged
              </span>
            )}
          </div>

          {/* Title with Category Icon */}
          <div className="flex items-center gap-2 mb-1.5">
            <div className={`p-1.5 rounded-xl ${theme.bg} ${theme.text} shrink-0`}>
              {getIcon(step.iconName)}
            </div>
            <h3
              className={`font-display font-bold text-base sm:text-lg leading-snug ${
                step.completed
                  ? 'text-[#3D5A4C] dark:text-emerald-200 line-through decoration-[#81B29A]'
                  : 'text-[#2B2D42] dark:text-white'
              }`}
            >
              {step.title}
            </h3>
          </div>

          {/* Description */}
          <p
            className={`text-xs sm:text-sm font-medium leading-relaxed mb-3 ${
              step.completed ? 'text-[#5E796C] dark:text-emerald-200/80' : 'text-[#5C6170] dark:text-slate-300'
            }`}
          >
            {step.description}
          </p>

          {/* Photo Preview if attached */}
          {step.photoUrl && (
            <div className="mb-3 relative inline-block group">
              <img
                src={step.photoUrl}
                alt="Proof of Quest"
                className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-2xl border-2 border-white dark:border-white/20 shadow-md"
              />
              <button
                onClick={() => {
                  playClayClick();
                  onAttachPhoto(step.id, undefined);
                }}
                className="absolute -top-2 -right-2 bg-[#E07A5F] text-white p-1 rounded-full shadow hover:scale-110 transition-transform"
                title="Remove photo"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Action Row: Lore/Hint toggle + Photo Proof trigger */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#F0EAE1]/70 dark:border-white/10 flex-wrap">
            <button
              onClick={() => {
                playClayClick();
                setShowDetails(!showDetails);
              }}
              className="text-xs font-bold text-[#8C92AC] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white flex items-center gap-1 py-1 transition-colors"
            >
              {showDetails ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Hide Local Lore & Tip</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Peek Local Lore & Tip</span>
                </>
              )}
            </button>

            {/* Photo upload trigger */}
            <label className="clay-btn-secondary px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer text-[#3D405B] dark:text-slate-200">
              <Camera className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span>{step.photoUrl ? 'Change Photo' : 'Snap Proof'}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {/* Lore and hint accordion */}
          {showDetails && (
            <div className="mt-3 p-3 sm:p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#111829] border border-[#F0EAE1] dark:border-white/10 space-y-2 text-xs">
              {step.hint && (
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[#E07A5F] dark:text-[#F4A261] shrink-0">🧭 Squad Tip:</span>
                  <span className="text-[#555B6E] dark:text-slate-300 font-medium">{step.hint}</span>
                </div>
              )}
              {step.loreFact && (
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[#81B29A] dark:text-[#99C5B0] shrink-0">📜 Georgian Lore:</span>
                  <span className="text-[#555B6E] dark:text-slate-300 font-medium italic">{step.loreFact}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
