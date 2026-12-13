import React from 'react';
import { PlayerStats, Quest } from '../types';
import { playClayClick } from '../utils/audio';
import { X, Trophy, MapPin, Camera, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';

interface ScrapbookModalProps {
  stats: PlayerStats;
  questHistory: Quest[];
  onClose: () => void;
  onClearHistory: () => void;
}

export const ScrapbookModal: React.FC<ScrapbookModalProps> = ({
  stats,
  questHistory,
  onClose,
  onClearHistory,
}) => {
  // Collect all photos from history
  const allPhotos: { url: string; title: string; district: string }[] = [];
  questHistory.forEach((q) => {
    q.steps.forEach((s) => {
      if (s.photoUrl) {
        allPhotos.push({
          url: s.photoUrl,
          title: s.title,
          district: q.district,
        });
      }
    });
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl clay-card-warm p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 relative shadow-2xl">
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
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] text-white flex items-center justify-center clay-badge">
            <Trophy className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl text-[#2B2D42]">
              Adventurer Passport & Log
            </h2>
            <p className="text-xs text-[#6C757D]">
              Record of your squad's spontaneous exploits across Georgia
            </p>
          </div>
        </div>

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-white p-3.5 rounded-2xl clay-badge">
            <div className="text-[10px] uppercase font-bold text-[#8C92AC]">
              Current Rank
            </div>
            <div className="font-display font-bold text-xs sm:text-sm text-[#E07A5F] truncate mt-0.5">
              {stats.title}
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-2xl clay-badge">
            <div className="text-[10px] uppercase font-bold text-[#8C92AC]">
              Total XP
            </div>
            <div className="font-display font-bold text-base text-[#2B2D42] mt-0.5">
              {stats.xp} XP
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-2xl clay-badge">
            <div className="text-[10px] uppercase font-bold text-[#8C92AC]">
              Quests Sealed
            </div>
            <div className="font-display font-bold text-base text-[#81B29A] mt-0.5">
              {stats.questsCompleted}
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-2xl clay-badge">
            <div className="text-[10px] uppercase font-bold text-[#8C92AC]">
              Objectives Done
            </div>
            <div className="font-display font-bold text-base text-[#F4A261] mt-0.5">
              {stats.stepsFinished}
            </div>
          </div>
        </div>

        {/* Photo Gallery Scrapbook */}
        {allPhotos.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-base text-[#2B2D42]">
              <Camera className="w-4 h-4 text-[#E07A5F]" />
              <span>Squad Photo Scrapbook ({allPhotos.length})</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {allPhotos.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white p-2 rounded-2xl shadow-sm border border-[#EFE8DC] space-y-1.5"
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-28 object-cover rounded-xl"
                  />
                  <div className="px-1">
                    <p className="text-[11px] font-bold text-[#2B2D42] truncate">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-[#8C92AC] font-medium flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" />
                      <span>{item.district}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Quests Archive */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[#2B2D42] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#81B29A]" />
              <span>Campaign History ({questHistory.length})</span>
            </h3>

            {questHistory.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Clear all quest history and start fresh?')) {
                    playClayClick();
                    onClearHistory();
                  }
                }}
                className="text-[11px] font-bold text-[#E07A5F] hover:underline"
              >
                Reset Log
              </button>
            )}
          </div>

          {questHistory.length === 0 ? (
            <div className="text-center py-8 bg-white/60 rounded-3xl p-6 border border-dashed border-[#DFD7CB]">
              <p className="font-display font-bold text-sm text-[#555B6E]">
                No completed side quests yet!
              </p>
              <p className="text-xs text-[#8C92AC] mt-1">
                Hit "GIVE ME A SIDE QUEST" and explore the city with your friends to start your campaign record.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {questHistory.map((q) => {
                const finishedCount = q.steps.filter((s) => s.completed).length;
                return (
                  <div
                    key={q.id}
                    className="bg-white p-4 rounded-2xl border border-[#EFE8DC] space-y-2 clay-badge"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs bg-[#E07A5F]/15 text-[#D46247] px-2 py-0.5 rounded-full">
                          {q.district}
                        </span>
                        <span className="font-display font-bold text-sm text-[#2B2D42]">
                          {q.title}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#81B29A] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{finishedCount} / {q.steps.length} done</span>
                      </span>
                    </div>

                    <p className="text-xs text-[#6C757D] font-medium">
                      Role unlocked: <strong className="text-[#3D405B]">{q.rpgArchetype}</strong> • +{q.totalXp} XP
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
