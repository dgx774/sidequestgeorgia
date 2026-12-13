import React from 'react';
import { Sparkles, Compass, Zap, Flame, Shield, Award, Clock } from 'lucide-react';
import { FrameRarity } from '../types';

/**
 * Custom tactile artwork for Daily Deal cards.
 */
export const DailyDealIllustration: React.FC<{
  type: 'frame' | 'power_up' | 'free_coins';
  itemId?: string;
  rarity?: FrameRarity;
}> = ({ type, itemId, rarity = 'common' }) => {
  if (type === 'free_coins') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Soft radial glow */}
        <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-md" />
        {/* 3D Clay Gift Parcel */}
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-emerald-400 shadow-md flex items-center justify-center border-2 border-emerald-200">
          {/* Golden Ribbon Cross */}
          <div className="absolute inset-x-0 h-2 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 shadow-xs" />
          <div className="absolute inset-y-0 w-2 bg-gradient-to-b from-amber-300 via-yellow-200 to-amber-300 shadow-xs" />
          {/* Top Bow */}
          <div className="absolute -top-1.5 w-5 h-3 bg-amber-300 rounded-full shadow-xs border border-amber-400 flex items-center justify-center">
            <span className="text-[8px] font-black text-amber-900">✦</span>
          </div>
          {/* Central Coin Medallion */}
          <div className="relative z-10 w-5 h-5 rounded-full bg-amber-400 border border-amber-200 text-[10px] font-black text-amber-950 flex items-center justify-center shadow-xs">
            🪙
          </div>
        </div>
      </div>
    );
  }

  if (itemId === 'time_expander') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 bg-orange-400/20 rounded-full blur-md" />
        {/* Caucasus Glass Hourglass */}
        <div className="relative w-11 h-13 rounded-2xl bg-gradient-to-b from-amber-900 via-orange-950 to-amber-900 p-1 shadow-md border-2 border-amber-400/60 flex flex-col items-center justify-between">
          <div className="w-8 h-2 rounded-sm bg-gradient-to-r from-amber-300 to-yellow-400 shadow-xs" />
          {/* Glass Chamber with Golden Sands */}
          <div className="relative w-7 h-8 flex flex-col items-center justify-center overflow-hidden rounded-xl bg-orange-900/50 border border-amber-300/40">
            <div className="w-5 h-3 bg-amber-300/80 rounded-b-full shadow-inner animate-pulse" />
            <div className="w-0.5 h-3 bg-amber-200" />
            <div className="w-5 h-3 bg-amber-400 rounded-t-full shadow-inner" />
          </div>
          <div className="w-8 h-2 rounded-sm bg-gradient-to-r from-amber-300 to-yellow-400 shadow-xs" />
        </div>
      </div>
    );
  }

  if (itemId === 'xp_booster') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-md" />
        {/* Sapphire Elixir Phial */}
        <div className="relative w-10 h-13 flex flex-col items-center">
          {/* Stopper */}
          <div className="w-4 h-2 bg-amber-700 rounded-t-md border border-amber-500 shadow-xs" />
          {/* Flask Body */}
          <div className="relative w-9 h-11 rounded-b-2xl rounded-t-lg bg-gradient-to-tr from-indigo-700 via-blue-500 to-cyan-400 p-1 shadow-md border-2 border-cyan-200/80 overflow-hidden flex flex-col items-center justify-end">
            {/* Liquid Shimmer */}
            <div className="w-full h-7 bg-gradient-to-t from-indigo-900 to-cyan-300/80 rounded-b-xl flex items-center justify-center relative">
              <span className="text-white text-xs font-black drop-shadow-md">2x</span>
              <div className="absolute top-1 left-2 w-1.5 h-1.5 rounded-full bg-white/70 animate-ping" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (itemId === 'coin_booster') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 bg-amber-400/25 rounded-full blur-md" />
        {/* Golden Georgian Horn (Kantsi) */}
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-200 border-2 border-amber-300 shadow-md flex items-center justify-center rotate-6">
            <span className="text-2xl drop-shadow-md">🪙</span>
          </div>
          <div className="absolute -top-1 -right-1 bg-amber-400 text-amber-950 font-black text-[9px] px-1.5 py-0.2 rounded-full border border-amber-200 shadow-xs">
            2x
          </div>
        </div>
      </div>
    );
  }

  if (itemId === 'ultimate_booster') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 bg-purple-500/30 rounded-full blur-lg animate-pulse" />
        {/* Mythic Aureole Relic */}
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-800 via-rose-600 to-amber-400 p-0.5 shadow-lg border-2 border-amber-300 flex items-center justify-center animate-spin-slow">
          <div className="w-10 h-10 rounded-xl bg-purple-950 flex items-center justify-center text-amber-300">
            <Sparkles className="w-5 h-5 fill-amber-300" />
          </div>
        </div>
      </div>
    );
  }

  // Fallback / Frame Pedestal
  return (
    <div className="relative w-16 h-16 flex items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-400 to-[#E07A5F] flex items-center justify-center text-white shadow-md border-2 border-white/50">
        <Compass className="w-6 h-6 stroke-[2.2]" />
      </div>
    </div>
  );
};

/**
 * Custom tactile artwork for Coin Purchase Bundles.
 */
export const CoinBundleIllustration: React.FC<{
  tierIndex: number;
  coins: number;
}> = ({ tierIndex }) => {
  switch (tierIndex) {
    case 0:
      // Tier 1: Handful of Tetri
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-md" />
          <div className="relative flex flex-col items-center">
            <div className="w-9 h-3 rounded-full bg-amber-400 border border-amber-200 shadow-xs -mb-1.5" />
            <div className="w-9 h-3 rounded-full bg-amber-300 border border-amber-100 shadow-xs -mb-1.5" />
            <div className="w-9 h-5 rounded-full bg-gradient-to-b from-yellow-200 to-amber-400 border border-yellow-100 shadow-md flex items-center justify-center font-black text-amber-950 text-[10px]">
              ₾
            </div>
          </div>
        </div>
      );
    case 1:
      // Tier 2: Traveler's Leather Pouch
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-md" />
          <div className="relative w-11 h-12 rounded-b-2xl rounded-t-lg bg-gradient-to-b from-amber-700 via-amber-800 to-amber-900 border-2 border-amber-600 shadow-md flex flex-col items-center justify-between p-1">
            <div className="w-6 h-2 bg-amber-950 rounded-full border border-amber-500 -mt-1" />
            <div className="w-6 h-6 rounded-full bg-amber-400/90 border border-amber-200 flex items-center justify-center text-xs font-black text-amber-950 shadow-inner">
              🪙
            </div>
            <div className="w-full h-1 bg-amber-600 rounded-full" />
          </div>
        </div>
      );
    case 2:
      // Tier 3: Merchant's Strongbox
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-orange-500/25 rounded-full blur-md" />
          <div className="relative w-12 h-11 rounded-xl bg-gradient-to-b from-amber-800 via-amber-900 to-stone-900 border-2 border-amber-500 shadow-md p-1 flex flex-col justify-between">
            {/* Iron corner braces */}
            <div className="flex justify-between w-full">
              <div className="w-2 h-2 bg-amber-400 rounded-xs" />
              <div className="w-2 h-2 bg-amber-400 rounded-xs" />
            </div>
            <div className="self-center w-4 h-4 rounded-full bg-amber-300 border border-amber-500 flex items-center justify-center text-[9px] font-black text-amber-950 shadow-xs">
              🔒
            </div>
            <div className="w-full h-1.5 bg-amber-500/60 rounded-sm" />
          </div>
        </div>
      );
    case 3:
      // Tier 4: Tamada's Golden Vault
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-amber-400/30 rounded-full blur-lg animate-pulse" />
          {/* Golden Subterranean Kvevri Jar */}
          <div className="relative w-11 h-13 rounded-t-full rounded-b-2xl bg-gradient-to-b from-yellow-300 via-amber-500 to-orange-600 border-2 border-yellow-200 shadow-lg p-1 flex flex-col items-center justify-center">
            <div className="w-6 h-1.5 bg-amber-900 rounded-full border border-amber-400" />
            <div className="my-auto text-amber-950 font-black text-sm drop-shadow-xs">
              🏺
            </div>
            <div className="w-7 h-1.5 bg-yellow-200 rounded-full" />
          </div>
        </div>
      );
    case 4:
      // Tier 5: Royal Kvevri Treasury
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-purple-500/30 rounded-full blur-lg" />
          <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-900 via-pink-700 to-amber-400 border-2 border-amber-300 shadow-lg p-1.5 flex flex-col items-center justify-center">
            <div className="text-xl">👑</div>
            <div className="text-[9px] font-black text-amber-200 uppercase tracking-tighter">
              Treasury
            </div>
          </div>
        </div>
      );
    case 5:
    default:
      // Tier 6: King Vakhtang Horde
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 bg-amber-300/40 rounded-full blur-xl animate-pulse" />
          <div className="relative w-13 h-13 rounded-2xl bg-gradient-to-tr from-rose-600 via-amber-500 to-yellow-300 border-3 border-white shadow-xl flex flex-col items-center justify-center">
            <div className="text-2xl drop-shadow-md">🏰</div>
            <div className="text-[8px] font-black text-white bg-black/40 px-1 rounded uppercase tracking-wider">
              King Vault
            </div>
          </div>
        </div>
      );
  }
};
