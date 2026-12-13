import React, { useState } from 'react';
import { QuestStep } from '../types';
import { playClayClick, playStepComplete } from '../utils/audio';
import { X, Plus, Sparkles, Lightbulb } from 'lucide-react';

interface CustomStepModalProps {
  onClose: () => void;
  onAddStep: (step: QuestStep) => void;
}

export const CustomStepModal: React.FC<CustomStepModalProps> = ({
  onClose,
  onAddStep,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hint, setHint] = useState('');

  const quickIdeas = [
    'Ask a local barista what their favorite secret Georgian wine is',
    'Find a street mural of a cat and photograph someone high-fiving it',
    'Order a single shot of chacha and toast to the mountain spirits',
    'Find the steepest staircase in the neighborhood and race up it',
    'Buy one warm shoti bread and give half to a friendly street pup'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newStep: QuestStep = {
      id: 'custom_' + Date.now().toString(36),
      category: 'bonus',
      title: title.trim(),
      description: description.trim() || 'A spontaneous challenge dreamed up by the party!',
      tag: 'Party Custom Dare',
      iconName: 'Sparkles',
      completed: false,
      hint: hint.trim() || undefined,
      loreFact: 'Invented spontaneously on the streets of Georgia!',
      xp: 50,
    };

    playStepComplete();
    onAddStep(newStep);
    onClose();
  };

  const handleSelectIdea = (idea: string) => {
    playClayClick();
    setTitle(idea);
    setDescription('Group challenge selected from spontaneous ideas.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md clay-card-warm p-6 space-y-5 relative shadow-2xl">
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
          <div className="flex items-center gap-2 text-[#E07A5F] font-bold text-xs">
            <Sparkles className="w-4 h-4" />
            <span>Spontaneous Objective</span>
          </div>
          <h2 className="font-display font-bold text-2xl text-[#2B2D42]">
            Add a Squad Dare
          </h2>
          <p className="text-xs text-[#6C757D]">
            Have a crazy idea or inside joke? Add it as an official objective in your current quest.
          </p>
        </div>

        {/* Quick idea chips */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[#8C92AC] flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-[#F4A261]" />
            <span>Quick Sparks:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {quickIdeas.slice(0, 3).map((idea, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectIdea(idea)}
                className="text-[11px] bg-white text-[#555B6E] hover:text-[#2B2D42] p-1.5 px-2 rounded-xl text-left font-medium border border-[#EFE8DC] transition-all"
              >
                + {idea}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#2B2D42] mb-1">
              Objective Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Secret Bakery Recon"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E0D7C9] text-sm focus:outline-none focus:ring-2 focus:ring-[#E07A5F] text-[#2B2D42]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2B2D42] mb-1">
              Instructions / Rules (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specific rules for the squad..."
              className="w-full px-3.5 py-2 rounded-2xl bg-white border border-[#E0D7C9] text-sm focus:outline-none focus:ring-2 focus:ring-[#E07A5F] text-[#2B2D42]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="clay-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold text-[#6C757D]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="clay-btn-sage px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Quest (+50 XP)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
