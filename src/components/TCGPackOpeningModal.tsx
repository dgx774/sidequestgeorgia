import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AvatarFrame, PowerUpItem, PlayerStats, FrameRarity } from '../types';
import { AvatarWithFrame } from './AvatarWithFrame';
import {
  Compass,
  Sparkles,
  Scissors,
  CheckCircle2,
  Gift,
  ArrowDown,
  Layers,
  Zap,
  Coins,
  ShieldCheck,
  X,
  Crown
} from 'lucide-react';
import {
  playFoilTear,
  playCardFlip,
  playPackOpen,
  playVictoryFanfare,
  playClayClick,
  playCoinClink
} from '../utils/audio';

export interface TCGPackOpeningModalProps {
  packType: 'cosmetics' | 'mega_cosmetics' | 'power_up';
  packName: string;
  stats: PlayerStats;
  rewardFrame?: AvatarFrame;
  rewardFrames?: AvatarFrame[];
  isDuplicate?: boolean;
  refundCoins?: number;
  duplicateFrames?: { [id: string]: boolean };
  duplicateRefunds?: { [id: string]: number };
  rewardPowerUps?: PowerUpItem[];
  onClose: () => void;
}

type OpeningPhase = 'inspect' | 'ripping' | 'cards_interactive' | 'completed';

interface UnifiedCardItem {
  id: string;
  type: 'frame' | 'power_up';
  title: string;
  subtitle?: string;
  description: string;
  rarity?: FrameRarity;
  badgeEmoji?: string;
  isDuplicate?: boolean;
  refundCoins?: number;
  frame?: AvatarFrame;
  powerUp?: PowerUpItem;
}

interface RipParticle {
  id: number;
  tx: number;
  ty: number;
  scale: number;
  color: string;
  rotation: number;
}

export const TCGPackOpeningModal: React.FC<TCGPackOpeningModalProps> = ({
  packType,
  packName,
  stats,
  rewardFrame,
  rewardFrames,
  isDuplicate = false,
  refundCoins = 0,
  duplicateFrames = {},
  duplicateRefunds = {},
  rewardPowerUps = [],
  onClose,
}) => {
  const [phase, setPhase] = useState<OpeningPhase>('inspect');
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [showRipShockwave, setShowRipShockwave] = useState<boolean>(false);

  // Determine multi-card status:
  // - cosmetics: 1 card
  // - mega_cosmetics: 3 cards
  // - power_up: 3 cards
  const isMulti = packType === 'mega_cosmetics' || packType === 'power_up';

  // Construct unified card list
  const cards: UnifiedCardItem[] = useMemo(() => {
    if (packType === 'mega_cosmetics') {
      const frames = rewardFrames && rewardFrames.length > 0
        ? rewardFrames
        : rewardFrame
        ? [rewardFrame]
        : [];
      return frames.map((f, i) => ({
        id: `${f.id}-${i}`,
        type: 'frame' as const,
        title: f.name,
        subtitle: f.nameGe,
        description: f.description,
        rarity: f.rarity,
        badgeEmoji: f.badgeEmoji,
        isDuplicate: Boolean(duplicateFrames[f.id]),
        refundCoins: duplicateRefunds[f.id] || (duplicateFrames[f.id] ? 120 : 0),
        frame: f,
      }));
    }

    if (packType === 'power_up') {
      return rewardPowerUps.map((p, i) => ({
        id: `${p.id}-${i}`,
        type: 'power_up' as const,
        title: p.name,
        subtitle: p.nameGe,
        description: p.description,
        badgeEmoji: p.iconEmoji,
        powerUp: p,
      }));
    }

    // Single cosmetics pack
    if (rewardFrame) {
      return [{
        id: rewardFrame.id,
        type: 'frame' as const,
        title: rewardFrame.name,
        subtitle: rewardFrame.nameGe,
        description: rewardFrame.description,
        rarity: rewardFrame.rarity,
        badgeEmoji: rewardFrame.badgeEmoji,
        isDuplicate,
        refundCoins,
        frame: rewardFrame,
      }];
    }

    return [];
  }, [packType, rewardFrame, rewardFrames, rewardPowerUps, duplicateFrames, duplicateRefunds, isDuplicate, refundCoins]);

  const totalCards = cards.length || 1;

  // Track flipped state per card
  const [flippedCards, setFlippedCards] = useState<boolean[]>(() => new Array(totalCards).fill(false));
  // Track sheen active timing per card (triggers right as flip finishes ~450ms)
  const [sheenCards, setSheenCards] = useState<boolean[]>(() => new Array(totalCards).fill(false));
  // Track dismissed/collected state per card (multi-card slide out)
  const [dismissedCards, setDismissedCards] = useState<boolean[]>(() => new Array(totalCards).fill(false));

  const allFlipped = flippedCards.length > 0 && flippedCards.every((f) => f);
  const allDismissed = dismissedCards.length > 0 && dismissedCards.every((d) => d);

  // Generate 24 burst particles for realistic tear confetti
  const burstParticles: RipParticle[] = useMemo(() => {
    const colors = ['#F59E0B', '#FBBF24', '#38BDF8', '#C084FC', '#34D399', '#FFFFFF', '#F43F5E'];
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (Math.PI / 12) * i + (Math.random() * 0.4 - 0.2);
      const distance = 45 + Math.random() * 85;
      const isLeft = i % 2 === 0;
      return {
        id: i,
        tx: Math.cos(angle) * distance * (isLeft ? -1 : 1),
        ty: -Math.abs(Math.sin(angle) * distance) - 10,
        scale: 0.6 + Math.random() * 0.7,
        color: colors[i % colors.length],
        rotation: Math.floor(Math.random() * 360),
      };
    });
  }, []);

  // When all cards are dismissed, smoothly shift to completed view
  useEffect(() => {
    if (phase === 'cards_interactive' && allDismissed) {
      const timer = setTimeout(() => {
        playVictoryFanfare();
        setPhase('completed');
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [allDismissed, phase]);

  // Tactile Ripping Action
  const triggerRip = () => {
    if (phase !== 'inspect') return;
    setPhase('ripping');
    setShowRipShockwave(true);
    playFoilTear();

    // Haptic/audio burst as wrapper pops
    setTimeout(() => {
      playPackOpen();
    }, 180);

    // Transition smoothly into card presentation
    setTimeout(() => {
      setPhase('cards_interactive');
    }, 720);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setTouchStartY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (touchStartY !== null && phase === 'inspect') {
      const diffY = e.clientY - touchStartY;
      if (diffY > 30) {
        setTouchStartY(null);
        triggerRip();
      }
    }
  };

  const handlePointerUp = () => {
    setTouchStartY(null);
  };

  // Card Click Interaction:
  // - First click: flip over with weighted 3D rotation & metallic sweep
  // - Second click (when revealed): smoothly dismiss downward and center siblings
  const handleCardClick = (index: number) => {
    if (phase !== 'cards_interactive') return;

    // Flip if not flipped yet
    if (!flippedCards[index]) {
      playCardFlip();
      const nextFlipped = [...flippedCards];
      nextFlipped[index] = true;
      setFlippedCards(nextFlipped);

      // Trigger metallic foil sweep sheen right as rotation finishes (450ms)
      setTimeout(() => {
        setSheenCards((prev) => {
          const updated = [...prev];
          updated[index] = true;
          return updated;
        });

        const card = cards[index];
        if (card?.rarity === 'legendary' || card?.rarity === 'epic' || card?.powerUp?.id === 'ultimate_booster') {
          playVictoryFanfare();
        } else if (packType === 'cosmetics') {
          playVictoryFanfare();
        }
      }, 460);
      return;
    }

    // If card is already flipped:
    // For multi-card packs, clicking again smoothly slides it down and out
    if (flippedCards[index] && !dismissedCards[index]) {
      if (isMulti) {
        playClayClick();
        const nextDismissed = [...dismissedCards];
        nextDismissed[index] = true;
        setDismissedCards(nextDismissed);
      } else {
        // Single card pack completes on click
        playVictoryFanfare();
        setPhase('completed');
      }
    }
  };

  const handleClaimAll = () => {
    playClayClick();
    playVictoryFanfare();
    setDismissedCards(new Array(totalCards).fill(true));
    setPhase('completed');
  };

  const rarityColorMap: Record<FrameRarity, { text: string; bg: string; border: string; glow: string }> = {
    common: { text: 'text-amber-800', bg: 'bg-amber-100', border: 'border-amber-300', glow: 'shadow-amber-400/20' },
    rare: { text: 'text-blue-800', bg: 'bg-blue-100', border: 'border-blue-300', glow: 'shadow-blue-400/30' },
    epic: { text: 'text-purple-800', bg: 'bg-purple-100', border: 'border-purple-300', glow: 'shadow-purple-400/40' },
    legendary: { text: 'text-rose-800', bg: 'bg-rose-100', border: 'border-rose-300', glow: 'shadow-rose-400/50' },
  };

  // Theme-specific styles for the foil pack wrapper
  const packThemes = {
    cosmetics: {
      wrapperBorder: 'border-cyan-400/80',
      wrapperBg: 'bg-gradient-to-b from-sky-950 via-cyan-900 to-indigo-950',
      ambientGlowColor: 'bg-cyan-500/25',
      sealBg: 'bg-cyan-700/90',
      titleColor: 'text-white',
      badge: 'Series 1 • Relics',
      badgeBg: 'bg-cyan-950/80 text-cyan-200 border-cyan-400/40',
      iconEmoji: '🏛️',
      cardBackBg: 'bg-gradient-to-br from-[#1E202F] via-[#2B2D42] to-[#12131D]',
      cardBackBorder: 'border-cyan-400/70',
      cardBackAccent: 'text-cyan-300',
    },
    mega_cosmetics: {
      wrapperBorder: 'border-amber-400',
      wrapperBg: 'bg-gradient-to-b from-purple-950 via-purple-900 to-amber-950',
      ambientGlowColor: 'bg-amber-500/30',
      sealBg: 'bg-amber-600',
      titleColor: 'text-amber-200',
      badge: '👑 Mythic Edition • 3 Cards',
      badgeBg: 'bg-purple-950/80 text-amber-200 border-amber-400/50',
      iconEmoji: '👑',
      cardBackBg: 'bg-gradient-to-br from-[#2D124D] via-[#4A154B] to-[#1A0B2E]',
      cardBackBorder: 'border-amber-400/90',
      cardBackAccent: 'text-amber-300',
    },
    power_up: {
      wrapperBorder: 'border-emerald-400/80',
      wrapperBg: 'bg-gradient-to-b from-emerald-950 via-teal-900 to-stone-950',
      ambientGlowColor: 'bg-emerald-500/25',
      sealBg: 'bg-emerald-700/90',
      titleColor: 'text-white',
      badge: '⚡ Alchemist Cache • 3 Cards',
      badgeBg: 'bg-emerald-950/80 text-emerald-200 border-emerald-400/40',
      iconEmoji: '⚡',
      cardBackBg: 'bg-gradient-to-br from-[#062C1E] via-[#0E3D2A] to-[#041A12]',
      cardBackBorder: 'border-emerald-400/80',
      cardBackAccent: 'text-emerald-300',
    },
  };

  const theme = packThemes[packType];

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in select-none overflow-hidden touch-none">
      <div className="relative w-full max-w-4xl min-h-[560px] max-h-[94vh] flex flex-col items-center justify-center">
        {/* Subtle Close button in top-right */}
        <button
          onClick={() => {
            playClayClick();
            onClose();
          }}
          className="absolute top-1 right-3 z-70 text-white/60 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full cursor-pointer transition-colors backdrop-blur-sm shadow-md"
          title="Exit to Store"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ======================================================== */}
        {/* PHASE 1 & 2: FOIL PACK ENTRANCE & TACTILE RIPPING ACTION */}
        {/* ======================================================== */}
        {(phase === 'inspect' || phase === 'ripping') && (
          <div className="flex flex-col items-center justify-center space-y-4">
            {/* Soft Ambient Floating Glow Behind Pack */}
            <div
              className={`absolute w-72 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-700 animate-ambient-glow ${theme.ambientGlowColor}`}
            />

            {/* Instruction Cue Header */}
            <div className="text-center space-y-1 z-10 animate-fade-in">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-400/40 inline-block shadow-md">
                Tactile Pack Opening
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-white drop-shadow-md">
                {packName}
              </h3>
            </div>

            {/* Central Vertical TCG Foil Pack Container with Spring Entrance & Hover Float */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`relative w-64 sm:w-72 h-[390px] sm:h-[420px] rounded-3xl overflow-visible border-2 ${theme.wrapperBorder} ${theme.wrapperBg} shadow-2xl flex flex-col justify-between transition-transform duration-300 select-none group cursor-grab active:cursor-grabbing z-10 ${
                phase === 'inspect'
                  ? 'animate-pack-spring-entrance hover:scale-[1.02]'
                  : 'animate-pack-recoil'
              }`}
            >
              {/* Inner floating container for gentle breathing hover */}
              <div className={`absolute inset-0 rounded-3xl overflow-hidden pointer-events-none ${phase === 'inspect' ? 'animate-pack-float' : ''}`}>
                {/* Holographic Sheen Filter */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-foil-sheen pointer-events-none z-10" />
              </div>

              {/* RIPPABLE TOP SERRATED CRIMPED FOIL SEAL */}
              <div
                onClick={triggerRip}
                className={`relative w-full h-15 ${theme.sealBg} foil-crimp-seal serrated-top flex flex-col items-center justify-center shrink-0 cursor-pointer z-30 group/seal transition-all rounded-t-3xl ${
                  phase === 'ripping'
                    ? 'animate-foil-peel-tear pointer-events-none'
                    : 'hover:brightness-110 active:scale-98'
                }`}
                title="Tap or Swipe Down to Rip Foil!"
              >
                {/* Retail Punch Hole */}
                <div className="w-6 h-2 rounded-full bg-black/60 border border-white/30 shadow-inner mb-1" />

                {/* Animated Perforated Rip Guideline */}
                <div className="w-11/12 border-b-2 border-dashed border-amber-300/80 flex items-center justify-center relative">
                  <div className="absolute -top-3.5 bg-amber-400 text-amber-950 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shadow-md flex items-center gap-1 animate-bounce">
                    <Scissors className="w-2.5 h-2.5 rotate-90" />
                    <span>Swipe Down to Rip</span>
                  </div>
                </div>

                {/* Burst Particles & Shockwave Ring on Tear */}
                {phase === 'ripping' && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
                    {/* Shockwave expanding ring */}
                    <div className="absolute w-20 h-20 rounded-full border-2 border-amber-300 animate-ping opacity-75" />

                    {/* Exploding confetti sparkles */}
                    {burstParticles.map((p) => (
                      <div
                        key={p.id}
                        className="absolute w-2 h-2 rounded-full pointer-events-none"
                        style={{
                          backgroundColor: p.color,
                          boxShadow: `0 0 6px ${p.color}`,
                          transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.scale}) rotate(${p.rotation}deg)`,
                          transition: 'all 0.65s cubic-bezier(0.25, 1, 0.5, 1)',
                          opacity: 0,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Pack Branding Body */}
              <div className="text-center px-4 pt-1 space-y-1 z-20">
                <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border inline-block ${theme.badgeBg}`}>
                  {theme.badge}
                </span>
                <h4 className={`font-display font-black text-lg ${theme.titleColor} drop-shadow-md`}>
                  {packName}
                </h4>
              </div>

              {/* Central Foil Art Window */}
              <div className="relative my-auto flex flex-col items-center justify-center p-2 z-20">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-white/10 via-white/20 to-transparent p-1.5 shadow-xl border-2 border-white/40 flex items-center justify-center">
                  <div className="w-full h-full rounded-2xl bg-black/40 flex items-center justify-center text-4xl sm:text-5xl drop-shadow-lg">
                    {theme.iconEmoji}
                  </div>
                  {/* Corner star */}
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-300 to-yellow-400 text-amber-950 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow-md border border-white">
                    ✦
                  </div>
                </div>
                <span className="text-[10px] font-bold text-white/90 mt-2 text-center drop-shadow-sm">
                  {isMulti ? '3 Guaranteed Collectibles' : '1 Guaranteed Relic Frame'}
                </span>
              </div>

              {/* Interactive Swipe Indicator Bar at Bottom */}
              <div
                onClick={triggerRip}
                className="mx-3 mb-2 p-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 text-amber-950 font-black text-xs shadow-lg flex items-center justify-center gap-1.5 cursor-pointer hover:scale-102 active:scale-98 transition-transform z-20"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Tap or Pull to Rip Foil</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              </div>

              {/* Bottom Serrated Crimped Foil Seal */}
              <div className={`w-full h-6 ${theme.sealBg} foil-crimp-seal serrated-bottom shrink-0 z-20 rounded-b-3xl`} />
            </div>

            {/* Helper Caption */}
            <p className="text-xs text-white/70 font-medium text-center z-10 animate-fade-in">
              Swipe downwards across the top seal or tap the rip strip to tear the foil!
            </p>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 3 & 4: CARD PRESENTATION, 3D ROTATION & DISMISSAL */}
        {/* ======================================================== */}
        {phase === 'cards_interactive' && (
          <div className="w-full flex flex-col items-center justify-center space-y-4 animate-fade-in">
            {/* Header Status Bar */}
            <div className="text-center space-y-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 bg-purple-950/80 px-3 py-1 rounded-full border border-purple-400/40 inline-block shadow-md">
                {isMulti ? '3-Card Booster Pack Opened' : 'Foil Pack Opened'}
              </span>
              <h3 className="font-display font-black text-lg sm:text-2xl text-white">
                {isMulti
                  ? 'Click each card to flip • Click again to collect & slide out'
                  : 'Click the card to reveal your reward!'}
              </h3>
            </div>

            {/* Cards Display Grid (Smooth centering transition for remaining cards) */}
            <div className="w-full py-2 flex items-center justify-center gap-3 sm:gap-6 max-w-4xl min-h-[410px] px-2 transition-all duration-500 ease-out">
              {cards.map((card, idx) => {
                const isFlipped = flippedCards[idx];
                const isSheen = sheenCards[idx];
                const isDismissed = dismissedCards[idx];

                // Staggered fan styling for 3-card emergence
                const fanAnimationClass = !isMulti
                  ? 'animate-card-glide-single'
                  : idx === 0
                  ? 'animate-card-fan-left'
                  : idx === 1
                  ? 'animate-card-fan-center'
                  : 'animate-card-fan-right';

                const isHighRarity = card.rarity === 'legendary' || card.rarity === 'epic' || card.powerUp?.id === 'ultimate_booster';

                return (
                  <div
                    key={card.id}
                    className={`transition-all duration-500 ease-out flex justify-center ${
                      isDismissed
                        ? 'max-w-0 opacity-0 translate-y-[130%] scale-80 pointer-events-none overflow-hidden m-0 p-0'
                        : isMulti
                        ? 'w-52 sm:w-60 max-w-[240px]'
                        : 'w-64 sm:w-72 max-w-[290px]'
                    }`}
                    style={{
                      transition: 'max-width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), margin 0.5s, opacity 0.4s, transform 0.5s ease-in',
                    }}
                  >
                    <div
                      onClick={() => handleCardClick(idx)}
                      className={`perspective-1000 w-full h-[360px] sm:h-[395px] cursor-pointer group select-none transition-transform duration-300 ${fanAnimationClass} ${
                        isFlipped ? 'hover:scale-[1.02]' : 'hover:scale-[1.03]'
                      }`}
                    >
                      <div
                        className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-700 ease-out ${
                          isFlipped ? 'rotate-y-180' : ''
                        }`}
                        style={{
                          transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                      >
                        {/* ---------------- CARD BACK (FACE DOWN) ---------------- */}
                        <div
                          className={`absolute inset-0 backface-hidden w-full h-full rounded-3xl ${theme.cardBackBg} border-3 ${theme.cardBackBorder} shadow-2xl p-4 flex flex-col justify-between items-center text-center overflow-hidden`}
                        >
                          {/* Corner Ornamental Accents */}
                          <div className={`w-full flex justify-between ${theme.cardBackAccent} text-xs font-black opacity-80`}>
                            <span>✦</span>
                            {isMulti && (
                              <span className="text-[10px] uppercase font-bold tracking-wider">
                                Card {idx + 1}/3
                              </span>
                            )}
                            <span>✦</span>
                          </div>

                          {/* Central Golden Compass Crest */}
                          <div className="relative my-auto flex flex-col items-center">
                            <div className="w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-white/10 via-white/20 to-transparent border-2 border-white/40 p-2 shadow-inner flex items-center justify-center animate-subtle-pulse">
                              <Compass className={`w-12 h-12 sm:w-14 sm:h-14 ${theme.cardBackAccent} stroke-[2.2] animate-spin-slow`} />
                            </div>
                            <h4 className="font-display font-black text-sm text-white tracking-wider mt-3">
                              SideQuest Georgia
                            </h4>
                            <span className="text-[9px] text-white/70 font-bold uppercase tracking-widest">
                              საქართველოს ქვესტები
                            </span>
                          </div>

                          {/* Tap to Flip Prompt */}
                          <div className={`w-full pt-2 border-t border-white/20 flex items-center justify-center gap-1.5 ${theme.cardBackAccent} font-black text-xs animate-bounce`}>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Tap to Flip</span>
                          </div>

                          <div className={`w-full flex justify-between ${theme.cardBackAccent} text-xs font-black opacity-80`}>
                            <span>✦</span>
                            <span>✦</span>
                          </div>
                        </div>

                        {/* ---------------- CARD FRONT (REVEALED) ---------------- */}
                        <div
                          className={`absolute inset-0 backface-hidden rotate-y-180 w-full h-full rounded-3xl bg-[#FFFDF9] border-3 shadow-2xl p-3.5 sm:p-4 flex flex-col justify-between items-center text-center clay-card overflow-hidden ${
                            isHighRarity
                              ? 'border-amber-400 animate-holo-border'
                              : card.rarity
                              ? rarityColorMap[card.rarity].border
                              : 'border-emerald-400'
                          }`}
                        >
                          {/* METALLIC FOIL SWEEP SHEEN (Sweeps across front face as flip completes) */}
                          {isSheen && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none z-30 animate-holo-sweep" />
                          )}

                          {/* Top Status & Rarity Badge */}
                          <div className="w-full flex items-center justify-between z-10 shrink-0">
                            {card.type === 'frame' && card.rarity ? (
                              <span
                                className={`text-[8.5px] font-black uppercase px-2 py-0.5 rounded-full border ${rarityColorMap[card.rarity].text} ${rarityColorMap[card.rarity].bg} ${rarityColorMap[card.rarity].border}`}
                              >
                                {card.rarity}
                              </span>
                            ) : (
                              <span className="text-[8.5px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                Power-Up #{idx + 1}
                              </span>
                            )}

                            {isHighRarity ? (
                              <span className="text-[9px] font-black uppercase tracking-wider text-amber-700 bg-amber-100/90 px-2 py-0.5 rounded-full border border-amber-300 flex items-center gap-1">
                                <Crown className="w-3 h-3 text-amber-600" />
                                <span>High Rarity</span>
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-amber-600">
                                {card.badgeEmoji || '✦'}
                              </span>
                            )}
                          </div>

                          {/* Central Reward Art Preview */}
                          <div className="my-auto py-1 z-10">
                            {card.type === 'frame' && card.frame ? (
                              <div className="relative inline-block animate-clay-morph scale-90 sm:scale-100">
                                <AvatarWithFrame
                                  avatarId={stats.avatarId}
                                  customAvatarUrl={stats.customAvatarUrl}
                                  frameId={card.frame.id}
                                  size="xl"
                                  showBadge={true}
                                />
                              </div>
                            ) : card.powerUp ? (
                              <div className="text-center">
                                <div className="w-18 h-18 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-300 via-orange-400 to-[#E07A5F] flex items-center justify-center text-4xl sm:text-5xl shadow-xl animate-clay-morph">
                                  {card.powerUp.iconEmoji}
                                </div>
                                <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2 border border-emerald-200">
                                  +{card.powerUp.durationHours} Hours Active Buffer
                                </span>
                              </div>
                            ) : null}
                          </div>

                          {/* Info Titles */}
                          <div className="space-y-0.5 min-w-0 z-10 shrink-0 w-full">
                            <h4 className="font-display font-black text-sm sm:text-base text-[#2B2D42] truncate">
                              {card.title}
                            </h4>
                            <p className="text-[10px] text-[#6C757D] leading-tight line-clamp-2">
                              {card.description}
                            </p>

                            {card.isDuplicate && (
                              <div className="mt-1 text-[9px] font-black text-amber-900 bg-amber-100 p-1 rounded-xl border border-amber-300">
                                Duplicate! Converted to +{card.refundCoins} Coins refund!
                              </div>
                            )}
                          </div>

                          {/* Bottom Action Hint */}
                          <div className="w-full pt-1.5 border-t border-gray-100 mt-1 z-10 shrink-0">
                            {isMulti ? (
                              <div className="w-full py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 font-black text-[10px] flex items-center justify-center gap-1 border border-amber-200">
                                <span>Click to Slide Out</span>
                                <ArrowDown className="w-3 h-3 animate-bounce" />
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playVictoryFanfare();
                                  onClose();
                                }}
                                className="w-full clay-btn-warm py-1.5 rounded-xl text-xs font-black text-amber-950 shadow-md cursor-pointer"
                              >
                                Claim to Inventory
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Action Button for Multi-Card Packs */}
            {isMulti && allFlipped && !allDismissed && (
              <button
                onClick={handleClaimAll}
                className="clay-btn-warm py-2.5 px-7 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer animate-bounce flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Claim All to Inventory</span>
              </button>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 5: SLEEK COMPLETION STATE SUMMARY */}
        {/* ======================================================== */}
        {phase === 'completed' && (
          <div className="w-full max-w-lg bg-[#FFFDF9] rounded-3xl p-6 text-center space-y-4 border-2 border-emerald-400 shadow-2xl relative clay-card animate-scale-up">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                🎉 All Rewards Added to Inventory
              </span>
              <h3 className="font-display font-black text-xl text-[#2B2D42]">
                {packName} Opened!
              </h3>
            </div>

            {/* Summary Cards Grid */}
            <div className="py-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {cards.map((c, i) => (
                  <div
                    key={`summary-${c.id}-${i}`}
                    className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-200 flex flex-col items-center text-center space-y-1"
                  >
                    {c.type === 'frame' && c.frame ? (
                      <div className="scale-75">
                        <AvatarWithFrame
                          avatarId={stats.avatarId}
                          customAvatarUrl={stats.customAvatarUrl}
                          frameId={c.frame.id}
                          size="sm"
                        />
                      </div>
                    ) : (
                      <span className="text-2xl">{c.badgeEmoji}</span>
                    )}
                    <span className="font-display font-black text-xs text-[#2B2D42] truncate w-full">
                      {c.title}
                    </span>
                    {c.isDuplicate ? (
                      <span className="text-[8.5px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded-full border border-amber-300">
                        +{c.refundCoins} Coins
                      </span>
                    ) : c.rarity ? (
                      <span className="text-[8.5px] font-bold uppercase text-purple-700 bg-white px-1.5 py-0.2 rounded-full border border-purple-200">
                        {c.rarity}
                      </span>
                    ) : (
                      <span className="text-[8.5px] font-bold text-emerald-700 bg-white px-1.5 py-0.2 rounded-full border border-emerald-200">
                        Active Buff
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Sleek Claim to Inventory button seamlessly returning to shop */}
            <button
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="w-full clay-btn-warm py-3 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer hover:scale-102 active:scale-98 transition-transform"
            >
              Claim to Inventory
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
