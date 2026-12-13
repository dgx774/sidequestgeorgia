import React, { useState } from 'react';
import { GeorgiaCity, DuelMode, DuelConfig } from '../types';
import { CITIES_DATA } from '../data/citiesData';
import {
  Swords,
  X,
  Copy,
  Share2,
  Users,
  User,
  Sparkles,
  CheckCircle2,
  MapPin,
  Trophy,
  Flame,
  ArrowRight
} from 'lucide-react';
import { playClayClick, playQuestAccepted } from '../utils/audio';

interface DuelModalProps {
  currentCity: GeorgiaCity;
  onClose: () => void;
  onStartDuel: (config: DuelConfig, city: GeorgiaCity) => void;
  onShowToast: (msg: string) => void;
}

export const DuelModal: React.FC<DuelModalProps> = ({
  currentCity,
  onClose,
  onStartDuel,
  onShowToast,
}) => {
  const [duelMode, setDuelMode] = useState<DuelMode>('1v1');
  const [city, setCity] = useState<GeorgiaCity>(currentCity);
  const [teamName, setTeamName] = useState('Team Borjomi');
  const [rivalName, setRivalName] = useState('Team Nabeglavi');
  const [roomId] = useState(() => Math.random().toString(36).substring(2, 8).toUpperCase());
  const [seed] = useState(() => Math.floor(Math.random() * 899999) + 100000);
  const [copied, setCopied] = useState(false);

  // Generate shareable URL
  const baseUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const shareableUrl = `${baseUrl}?duel=1&room=${roomId}&mode=${duelMode}&city=${city}&seed=${seed}&team=${encodeURIComponent(
    teamName
  )}`;

  const handleCopyLink = () => {
    playClayClick();
    navigator.clipboard.writeText(shareableUrl).then(() => {
      setCopied(true);
      onShowToast('Duel invite link copied to clipboard! Send to your rival squad!');
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleNativeShare = async () => {
    playClayClick();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `SideQuest Georgia: ${duelMode} Duel Challenge!`,
          text: `⚔️ My squad "${teamName}" has challenged you to a ${duelMode} SideQuest Duel in ${CITIES_DATA[city].name}! Accept the challenge and race us:`,
          url: shareableUrl,
        });
        onShowToast('Duel invite shared successfully!');
        return;
      } catch {
        // User cancelled
      }
    }
    handleCopyLink();
  };

  const handleLaunchDuel = () => {
    playQuestAccepted();
    const config: DuelConfig = {
      isDuel: true,
      duelRoomId: roomId,
      duelMode,
      teamName: teamName.trim() || 'Team Alpha',
      rivalTeamName: rivalName.trim() || 'Rival Team',
      seed,
      rivalStartedAt: Date.now(),
      rivalProgressStep: 0,
    };

    onStartDuel(config, city);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg clay-card-warm p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 relative border-2 border-[#E07A5F]/40 shadow-2xl">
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
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E07A5F] to-[#D46247] text-white flex items-center justify-center clay-badge shadow-md shadow-[#E07A5F]/30">
            <Swords className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase text-[#E07A5F] tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multiplayer PvP Mode</span>
            </div>
            <h2 className="font-display font-black text-2xl text-[#2B2D42]">
              Start a SideQuest Duel
            </h2>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#6C757D] font-medium leading-relaxed">
          Challenge friends to an urban sprint! Both sides receive the <strong>exact same randomized quest</strong>. The team that finishes faster with higher efficiency wins the duel!
        </p>

        {/* 1. Mode Selection: 1v1 vs 2v2 */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase text-[#2B2D42] tracking-wider">
            Party Match Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                playClayClick();
                setDuelMode('1v1');
              }}
              className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                duelMode === '1v1'
                  ? 'clay-pill-active scale-[1.02] shadow-md'
                  : 'bg-white text-[#555B6E] border border-[#EFE8DC]'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="font-display font-extrabold text-sm">1v1 Solo Duel</span>
              <span className="text-[10px] opacity-80">Head-to-head explorer race</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClayClick();
                setDuelMode('2v2');
              }}
              className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                duelMode === '2v2'
                  ? 'clay-pill-active scale-[1.02] shadow-md'
                  : 'bg-white text-[#555B6E] border border-[#EFE8DC]'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="font-display font-extrabold text-sm">2v2 Squad Clash</span>
              <span className="text-[10px] opacity-80">Party of 2 vs Party of 2</span>
            </button>
          </div>
        </div>

        {/* 2. City Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase text-[#2B2D42] tracking-wider flex items-center justify-between">
            <span>Battleground Arena</span>
            <span className="text-[11px] font-normal text-[#8C92AC]">City</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['tbilisi', 'batumi', 'kutaisi', 'rustavi', 'zugdidi', 'telavi'] as GeorgiaCity[]).map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    playClayClick();
                    setCity(c);
                  }}
                  className={`p-2 rounded-xl text-xs font-bold text-center transition-all cursor-pointer truncate ${
                    city === c
                      ? 'bg-[#E07A5F] text-white shadow'
                      : 'bg-white text-[#555B6E] border border-[#EFE8DC] hover:bg-[#F5EFE6]'
                  }`}
                >
                  {CITIES_DATA[c].name}
                </button>
              )
            )}
          </div>
        </div>

        {/* 3. Team Names */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black text-[#2B2D42] mb-1">
              Your Squad Name
            </label>
            <input
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E0D7C9] text-xs font-bold text-[#2B2D42] focus:outline-none focus:ring-2 focus:ring-[#E07A5F]"
              placeholder="e.g. Team Borjomi"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-[#2B2D42] mb-1">
              Rival Squad Name
            </label>
            <input
              type="text"
              value={rivalName}
              onChange={(e) => setRivalName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E0D7C9] text-xs font-bold text-[#2B2D42] focus:outline-none focus:ring-2 focus:ring-[#E07A5F]"
              placeholder="e.g. Team Nabeglavi"
            />
          </div>
        </div>

        {/* 4. Shareable Invite Link Card */}
        <div className="bg-[#FFFDF9] border border-[#EFE8DC] p-3.5 rounded-2xl space-y-2 clay-badge">
          <div className="flex items-center justify-between text-xs font-black text-[#2B2D42]">
            <span>Shareable Duel Link (Room #{roomId})</span>
            <span className="text-[#81B29A] font-bold">Synchronized Seed #{seed}</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareableUrl}
              className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E0D7C9] text-[11px] font-medium text-[#6C757D] truncate select-all"
            />

            <button
              type="button"
              onClick={handleCopyLink}
              className="clay-btn-secondary px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 text-[#3D405B]"
              title="Copy duel link"
            >
              <Copy className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="clay-btn-sage p-2 rounded-xl text-white"
              title="Share via app"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 5. Launch Button */}
        <button
          onClick={handleLaunchDuel}
          className="w-full clay-btn-massive py-4 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wide flex items-center justify-center gap-2 pulse-glow"
        >
          <Swords className="w-5 h-5" />
          <span>Launch Duel & Start Stopwatch!</span>
        </button>
      </div>
    </div>
  );
};
