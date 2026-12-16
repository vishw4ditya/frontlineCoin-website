import { Sparkles, X } from 'lucide-react';

export default function AiSettingsModal({ open, apiKey, onSaveKey, onClose }) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#101C2B]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F8F8F7] w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C49A4A]" />
            <h3 className="font-serif-display text-lg font-bold text-[#101C2B]">
              AI Engine Settings
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="w-9 h-9 rounded-lg border border-[#252A31]/15 bg-white flex items-center justify-center text-[#101C2B] hover:border-[#C49A4A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#5A626E] leading-relaxed mb-4">
          Uses the built-in instant 3D Sculpting Engine by default, with optional Gemini Flash cloud sculpting when you provide a Gemini API key below.
        </p>

        <input
          type="password"
          value={apiKey}
          onChange={(e) => onSaveKey(e.target.value)}
          placeholder="Optional Gemini API key..."
          className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-lg text-sm mb-4 focus:outline-none focus:border-[#C49A4A]"
        />

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          Save &amp; Done
        </button>
      </div>
    </div>
  );
}
