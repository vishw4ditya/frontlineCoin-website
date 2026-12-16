import { useMemo } from 'react';
import { ChevronRight, Sparkles, Wand2 } from 'lucide-react';
import { METAL_FINISHES, PRODUCT_TYPES } from '../../data/coinStudioConfig';
import { parseCoinPrompt } from '../../services/coinAiService';

export default function StepPromptWish({
  productType,
  prompt,
  onPromptChange,
  onBack,
  onGenerate,
  hasCloudKey,
}) {
  const typeMeta = PRODUCT_TYPES.find((t) => t.id === productType) ?? PRODUCT_TYPES[0];
  const blueprint = useMemo(
    () => (prompt.trim() ? parseCoinPrompt(productType, prompt) : null),
    [productType, prompt]
  );

  return (
    <div className="site-container py-10 sm:py-14 max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101C2B]/8 border border-[#101C2B]/20 text-xs font-bold text-[#101C2B] mb-6 cursor-pointer hover:border-[#C49A4A]"
      >
        <span>{typeMeta.name}</span>
        <span className="text-[#C49A4A]">&bull; Change</span>
      </button>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
          Step 02 of 03
        </p>
        <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B] mb-2">
          PROMPT YOUR WISH
        </h2>
        <p className="text-sm sm:text-base text-[#5A626E]">
          No complicated forms. Describe the emblem, text, metal finish, edge style, enamel colors, or glowing accents you want.
        </p>
      </div>

      {/* Prompt Card */}
      <div className="bg-white border-2 border-[#252A31]/15 focus-within:border-[#C49A4A] rounded-xl p-5 shadow-sm transition-colors mb-6">
        <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-wider text-[#5A626E] mb-3">
          <span>AI 3D Design Prompt</span>
          <span className="inline-flex items-center gap-1.5 text-[#101C2B]">
            <Sparkles className="w-3.5 h-3.5 text-[#C49A4A]" />
            <span>{hasCloudKey ? 'Gemini + Instant 3D Forge' : 'Instant AI 3D Engine'}</span>
          </span>
        </div>

        <textarea
          rows={4}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder={`Example: Antique brass 3D sculpted eagle ${typeMeta.name.toLowerCase().replace(/s$/, '')} with Thin Blue Line black enamel, rope edge, epoxy dome, and text "PROTECT & SERVE" 2026`}
          className="w-full resize-none bg-transparent outline-none text-base text-[#101C2B] placeholder:text-[#5A626E]/50 leading-relaxed"
        />

        <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#EEEEEE]">
          <span className="text-xs text-[#5A626E]">
            Tip: Wrap coin lettering in &ldquo;quotes&rdquo;
          </span>
          {prompt && (
            <button
              type="button"
              onClick={() => onPromptChange('')}
              className="text-xs font-semibold text-[#5A626E] hover:text-[#101C2B] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Live AI Detected 3D Blueprint Pills */}
      {blueprint && (
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5A626E] mb-3">
            AI Detected 3D Blueprint
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#252A31]/15 text-xs font-semibold text-[#101C2B]">
              <span
                className="w-3 h-3 rounded-full border border-black/20"
                style={{ background: METAL_FINISHES[blueprint.finish].swatchGradient }}
              />
              {METAL_FINISHES[blueprint.finish].label}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-[#252A31]/15 text-xs font-semibold text-[#101C2B] capitalize">
              {blueprint.shape} Shape
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-[#252A31]/15 text-xs font-semibold text-[#101C2B] capitalize">
              3D {blueprint.frontEmblem.replace('-', ' ')}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-[#252A31]/15 text-xs font-semibold text-[#101C2B] capitalize">
              {blueprint.edgeStyle} Edge
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#252A31]/15 text-xs font-semibold text-[#101C2B]">
              <span
                className="w-3 h-3 rounded-full border border-black/20"
                style={{ background: blueprint.enamel.primary }}
              />
              {blueprint.enamel.names[0]}
            </span>
            {blueprint.epoxyDome && (
              <span className="px-3 py-1.5 rounded-full bg-[#101C2B] text-[#D0AC69] text-xs font-semibold">
                Epoxy Dome
              </span>
            )}
            {blueprint.glowInDark && (
              <span className="px-3 py-1.5 rounded-full bg-[#101C2B] text-[#00E5FF] text-xs font-semibold">
                Glow Accents
              </span>
            )}
          </div>
        </div>
      )}

      {/* Inspiration Presets */}
      <div className="mb-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5A626E] mb-3">
          Tap to Try an Inspiration
        </p>
        <div className="space-y-2.5">
          {typeMeta.samplePrompts.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onPromptChange(sample.prompt)}
              className="w-full text-left p-4 rounded-xl bg-white border border-[#252A31]/12 hover:border-[#C49A4A] flex items-center justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#101C2B]">{sample.label}</div>
                <div className="text-xs text-[#5A626E] truncate mt-0.5">{sample.prompt}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5A626E] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-[#252A31]/10">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-bold text-[#101C2B] underline underline-offset-4 cursor-pointer"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onGenerate}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider cursor-pointer transition-colors"
        >
          <Wand2 className="w-4 h-4" />
          <span>Forge 3D Model</span>
        </button>
      </div>
    </div>
  );
}
