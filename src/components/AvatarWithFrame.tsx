import React from 'react';
import { AVATAR_FRAMES, PRESET_AVATARS } from '../data/shopData';
import { Sparkles } from 'lucide-react';

interface AvatarWithFrameProps {
  avatarId?: string;
  customAvatarUrl?: string;
  frameId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showBadge?: boolean;
  onClick?: () => void;
}

export const AvatarWithFrame: React.FC<AvatarWithFrameProps> = ({
  avatarId = 'scout',
  customAvatarUrl,
  frameId = 'frame_terracotta',
  size = 'md',
  className = '',
  showBadge = false,
  onClick,
}) => {
  const preset = PRESET_AVATARS.find((p) => p.id === avatarId) || PRESET_AVATARS[0];
  const frame = AVATAR_FRAMES.find((f) => f.id === frameId) || AVATAR_FRAMES[0];

  // Size dimensions map
  const sizeMap = {
    xs: { outer: 'w-8 h-8', emoji: 'text-sm', badge: 'w-3 h-3 text-[8px]' },
    sm: { outer: 'w-10 h-10', emoji: 'text-lg', badge: 'w-4 h-4 text-[9px]' },
    md: { outer: 'w-14 h-14', emoji: 'text-2xl', badge: 'w-5 h-5 text-[10px]' },
    lg: { outer: 'w-20 h-20', emoji: 'text-3xl', badge: 'w-6 h-6 text-xs' },
    xl: { outer: 'w-28 h-28', emoji: 'text-5xl', badge: 'w-7 h-7 text-sm' },
    '2xl': { outer: 'w-36 h-36', emoji: 'text-6xl', badge: 'w-8 h-8 text-base' }
  };

  const dim = sizeMap[size] || sizeMap.md;

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center shrink-0 ${dim.outer} ${
        onClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''
      } ${className}`}
    >
      {/* Animated Glow Halo for Epic and Legendary Frames */}
      {frame.animatedRing && (
        <div
          className="absolute -inset-1 rounded-full opacity-75 blur-xs animate-spin-slow pointer-events-none"
          style={{
            background: `conic-gradient(from 0deg, ${frame.glowColor || '#E07A5F'}, transparent, ${
              frame.glowColor || '#E07A5F'
            })`
          }}
        />
      )}

      {/* Frame Container */}
      <div
        className={`w-full h-full rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 ${frame.borderStyle}`}
        style={{
          boxShadow: frame.glowColor ? `0 0 14px ${frame.glowColor}40` : undefined
        }}
      >
        {/* Avatar Visual Content: Custom Image OR Preset Georgian Archetype */}
        {customAvatarUrl ? (
          <img
            src={customAvatarUrl}
            alt={preset.name}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <div
            className={`w-full h-full rounded-full bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center shadow-inner`}
          >
            <span className={`${dim.emoji} filter drop-shadow-sm select-none`}>
              {preset.emoji}
            </span>
          </div>
        )}
      </div>

      {/* Sparkle Accent for rare/epic/legendary frames */}
      {frame.sparkleEffect && (
        <div className="absolute -top-1 -right-1 z-10 text-amber-400 animate-bounce">
          <Sparkles className="w-3.5 h-3.5 fill-amber-300 drop-shadow-sm" />
        </div>
      )}

      {/* Optional Rarity Badge overlay */}
      {showBadge && (
        <div
          className={`absolute -bottom-1 -right-1 rounded-full bg-white shadow-md flex items-center justify-center border border-gray-200 ${dim.badge}`}
          title={`${frame.name} (${frame.rarity})`}
        >
          <span>{frame.badgeEmoji}</span>
        </div>
      )}
    </div>
  );
};
