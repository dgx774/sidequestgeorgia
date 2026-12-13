import React from 'react';
import { GeorgiaCity } from '../types';
import { CITIES_DATA } from '../data/citiesData';
import { playClayClick } from '../utils/audio';
import { MapPin, Sparkles } from 'lucide-react';

interface CitySelectorProps {
  currentCity: GeorgiaCity;
  onSelectCity: (city: GeorgiaCity) => void;
  disabled?: boolean;
}

export const CitySelector: React.FC<CitySelectorProps> = ({
  currentCity,
  onSelectCity,
  disabled = false,
}) => {
  const cities: { id: GeorgiaCity; name: string; nameGe: string; emoji: string; region: string }[] = [
    { id: 'tbilisi', name: 'Tbilisi', nameGe: 'თბილისი', emoji: '🏛️', region: 'Capital' },
    { id: 'batumi', name: 'Batumi', nameGe: 'ბათუმი', emoji: '🌊', region: 'Black Sea' },
    { id: 'kutaisi', name: 'Kutaisi', nameGe: 'ქუთაისი', emoji: '👑', region: 'Imereti' },
    { id: 'rustavi', name: 'Rustavi', nameGe: 'რუსთავი', emoji: '⚙️', region: 'Kvemo Kartli' },
    { id: 'zugdidi', name: 'Zugdidi', nameGe: 'ზუგდიდი', emoji: '🏰', region: 'Samegrelo' },
    { id: 'telavi', name: 'Telavi', nameGe: 'თელავი', emoji: '🍇', region: 'Kakheti' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-3">
      <div className="clay-card p-3 sm:p-4 bg-white/90 dark:bg-[#161E32]/90">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#2B2D42] dark:text-slate-100">
            <MapPin className="w-4 h-4 text-[#E07A5F]" />
            <span>SELECT GEORGIAN CITY:</span>
          </div>
          <span className="text-[11px] font-bold text-[#8C92AC] dark:text-slate-400 hidden sm:inline">
            Each city has authentic local hunts, street landmarks & tavern treats
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {cities.map((c) => {
            const active = currentCity === c.id;
            return (
              <button
                key={c.id}
                disabled={disabled}
                onClick={() => {
                  playClayClick();
                  onSelectCity(c.id);
                }}
                className={`px-3.5 py-2 rounded-2xl flex items-center gap-2 font-bold text-xs shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'clay-pill-active scale-[1.03] shadow-md'
                    : 'bg-[#F5EFE6] dark:bg-[#1E2942] text-[#555B6E] dark:text-slate-200 hover:bg-[#EAE2D5] dark:hover:bg-[#263352] clay-badge'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <span className="text-base">{c.emoji}</span>
                <div className="text-left">
                  <div className="leading-tight font-extrabold">{c.name}</div>
                  <div className="text-[10px] opacity-80 font-medium">{c.nameGe}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
