import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import {
  EDGE_STYLES,
  EDITABLE_PARTS,
  METAL_FINISHES,
  SILHOUETTE_SHAPES,
} from '../../data/coinStudioConfig';
import CoinViewport3D from './CoinViewport3D';
import CoinInspector2D from './CoinInspector2D';

export default function CoinStudioWorkspace({
  spec,
  onUpdateSpec,
  onRefinePart,
  onBackToPrompt,
  usedCloudAI,
}) {
  const navigate = useNavigate();
  const viewport3DRef = useRef(null);
  const inspector2DRef = useRef(null);
  const partInputRef = useRef(null);

  const [viewMode, setViewMode] = useState('3d');
  const [activePart, setActivePart] = useState('all');
  const [autoSpin, setAutoSpin] = useState(true);
  const [explodeParts, setExplodeParts] = useState(false);
  const [nightMode, setNightMode] = useState(spec.glowInDark);
  const [cameraPreset, setCameraPreset] = useState('hero');
  const [partPrompt, setPartPrompt] = useState('');
  const [tweaksOpen, setTweaksOpen] = useState(false);

  const activePartMeta = EDITABLE_PARTS.find((p) => p.id === activePart) ?? EDITABLE_PARTS[0];

  const handleCameraPreset = (preset) => {
    setCameraPreset(preset);
    if (preset === 'front' || preset === 'back' || preset === 'edge') {
      setAutoSpin(false);
    }
    viewport3DRef.current?.setCameraPreset(preset);
  };

  const handleSelectPart = (partId, focusCamera = false) => {
    setActivePart(partId);
    if (viewMode === '3d' && focusCamera) {
      if (partId === 'back-emblem' || partId === 'hardware') handleCameraPreset('back');
      else if (partId === 'edge') handleCameraPreset('edge');
      else if (partId === 'emblem' || partId === 'ring-text') handleCameraPreset('front');
    }
    if (partId !== 'all') {
      setTimeout(() => partInputRef.current?.focus(), 60);
    }
  };

  const handleSubmitQuote = () => {
    const previewPng =
      viewMode === '3d'
        ? viewport3DRef.current?.getSnapshotDataUrl()
        : null;
    try {
      sessionStorage.setItem(
        'frontline_submitted_3d_design',
        JSON.stringify({
          spec,
          previewPng,
          savedAt: new Date().toISOString(),
        })
      );
    } catch {
      // ignore storage issues
    }
    navigate('/get-a-quote?from=3d-studio');
  };

  return (
    <div className="site-container py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive 3D / 2D Stage */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="relative w-full h-[54vh] min-h-[360px] lg:h-[660px] rounded-xl border border-[#252A31]/15 overflow-hidden shadow-sm">
            {/* Top Overlay */}
            <div className="pointer-events-none absolute top-3.5 inset-x-3.5 z-10 flex items-start justify-between gap-2">
              <div
                className={`pointer-events-auto backdrop-blur-md rounded-xl px-3.5 py-2 border max-w-[65%] ${
                  nightMode
                    ? 'bg-[#101C2B]/85 border-white/15 text-white'
                    : 'bg-white/90 border-black/10 text-[#101C2B]'
                }`}
              >
                <div className="text-xs sm:text-sm font-extrabold truncate">{spec.title}</div>
                <div className="text-[11px] opacity-75 truncate">
                  {METAL_FINISHES[spec.finish].label} &bull; {spec.edgeStyle.toUpperCase()}
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                <div
                  className="inline-flex rounded-lg bg-white/95 border border-black/10 p-0.5 backdrop-blur-md"
                  role="group"
                  aria-label="View Mode"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`px-2.5 py-1 rounded-md text-xs font-extrabold cursor-pointer transition-colors ${
                      viewMode === '3d' ? 'bg-[#101C2B] text-white' : 'text-[#5A626E]'
                    }`}
                  >
                    3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className={`px-2.5 py-1 rounded-md text-xs font-extrabold cursor-pointer transition-colors ${
                      viewMode === '2d' ? 'bg-[#101C2B] text-white' : 'text-[#5A626E]'
                    }`}
                  >
                    2D
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    viewMode === '2d'
                      ? inspector2DRef.current?.download2DPng()
                      : viewport3DRef.current?.captureSnapshot()
                  }
                  title={viewMode === '2d' ? 'Download 2D Proof PNG' : 'Download 3D PNG Snapshot'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 border border-black/10 text-[#101C2B] text-xs font-bold hover:border-[#C49A4A] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>

                <button
                  type="button"
                  onClick={() => viewport3DRef.current?.exportObj()}
                  title="Export 3D .OBJ Model"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 border border-black/10 text-[#101C2B] text-xs font-bold hover:border-[#C49A4A] cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>.OBJ</span>
                </button>
              </div>
            </div>

            {/* 3D or 2D Canvas */}
            {viewMode === '3d' ? (
              <CoinViewport3D
                ref={viewport3DRef}
                spec={spec}
                autoSpin={autoSpin}
                explodeParts={explodeParts}
                nightMode={nightMode}
                activePart={activePart}
                onSelectPart={(p) => handleSelectPart(p, false)}
              />
            ) : (
              <CoinInspector2D
                ref={inspector2DRef}
                spec={spec}
                activePart={activePart}
                nightMode={nightMode}
                onSelectPart={(p) => handleSelectPart(p, false)}
              />
            )}

            {/* Drag Hint */}
            <div
              className={`pointer-events-none absolute ${
                viewMode === '2d' ? 'bottom-3.5 right-3.5' : 'bottom-14 left-1/2 -translate-x-1/2'
              } px-3 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md whitespace-nowrap ${
                nightMode ? 'bg-[#101C2B]/75 text-white/80' : 'bg-white/75 text-[#252A31]/75'
              }`}
            >
              {viewMode === '3d'
                ? 'Drag to rotate 360° • Tap any part to edit'
                : 'Tap any part on proof image'}
            </div>

            {/* Bottom Camera & Preview Dock */}
            <div className="absolute bottom-3 inset-x-3 z-10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {viewMode === '3d' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleCameraPreset('hero')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      cameraPreset === 'hero'
                        ? 'bg-[#101C2B] text-white border-[#101C2B]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>3/4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCameraPreset('front')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      cameraPreset === 'front'
                        ? 'bg-[#101C2B] text-white border-[#101C2B]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Front</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCameraPreset('edge')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      cameraPreset === 'edge'
                        ? 'bg-[#101C2B] text-white border-[#101C2B]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    Edge
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCameraPreset('back')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      cameraPreset === 'back'
                        ? 'bg-[#101C2B] text-white border-[#101C2B]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplodeParts((e) => !e)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      explodeParts
                        ? 'bg-[#C49A4A] text-[#101C2B] border-[#C49A4A]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>{explodeParts ? 'Assemble' : 'Explode'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoSpin((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                      autoSpin
                        ? 'bg-[#101C2B] text-white border-[#101C2B]'
                        : 'bg-white/95 text-[#101C2B] border-black/10'
                    }`}
                  >
                    {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>Spin</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setNightMode((n) => !n)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                  nightMode
                    ? 'bg-[#101C2B] text-[#D0AC69] border-[#C49A4A]'
                    : 'bg-white/95 text-[#101C2B] border-black/10'
                }`}
              >
                {nightMode ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                <span>{nightMode ? 'Studio Light' : 'Night Glow'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Part Editor, Quick Tweaks & Frontline Quote Submission */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* 8-Part Selector Strip */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Select coin part to edit"
          >
            {EDITABLE_PARTS.map((part) => {
              const active = activePart === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectPart(part.id, true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#101C2B] text-white border-[#101C2B]'
                      : 'bg-white text-[#5A626E] border-[#252A31]/15 hover:border-[#C49A4A]'
                  }`}
                >
                  {part.id !== 'all' && <Target className="w-3 h-3 text-[#C49A4A]" />}
                  <span>{part.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Focused Part Editor Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (partPrompt.trim()) {
                onRefinePart(activePart, partPrompt.trim());
                setPartPrompt('');
              }
            }}
            className={`bg-white rounded-xl p-4 border-2 space-y-3 transition-shadow ${
              activePart === 'all'
                ? 'border-[#252A31]/12'
                : 'border-[#C49A4A] shadow-md'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F8F8F7] text-[#101C2B] text-[11px] font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-[#C49A4A]" />
                <span>Editing: {activePartMeta.label}</span>
              </span>
              {activePart !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActivePart('all')}
                  className="text-xs font-semibold text-[#5A626E] hover:text-[#101C2B] cursor-pointer"
                >
                  Reset to All
                </button>
              )}
            </div>

            <textarea
              ref={partInputRef}
              rows={2}
              value={partPrompt}
              onChange={(e) => setPartPrompt(e.target.value)}
              placeholder={activePartMeta.placeholder}
              className="w-full resize-none bg-[#F8F8F7] border border-[#252A31]/12 focus:border-[#C49A4A] focus:bg-white rounded-lg p-2.5 text-sm text-[#101C2B] outline-none"
            />

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {activePartMeta.suggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => setPartPrompt(sug)}
                  className="px-2.5 py-1 rounded-md bg-[#F8F8F7] border border-[#252A31]/12 text-[11px] font-semibold text-[#252A31] hover:border-[#C49A4A] shrink-0 cursor-pointer"
                >
                  + {sug}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#5A626E]">
                {activePart === 'all'
                  ? 'Tap any part in 3D or 2D to target it'
                  : `Focused edit on ${activePartMeta.shortLabel}`}
              </span>
              <button
                type="submit"
                disabled={!partPrompt.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C49A4A] hover:bg-[#D0AC69] disabled:opacity-45 text-[#101C2B] text-xs font-extrabold cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {activePart === 'all' ? 'Apply Edit' : `Update ${activePartMeta.shortLabel}`}
                </span>
              </button>
            </div>
          </form>

          {/* AI Forge Blueprint Summary */}
          <div className="bg-white border border-[#252A31]/12 rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C49A4A] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{usedCloudAI ? 'Gemini AI Master Forge' : 'AI Forge Blueprint'}</span>
            </div>
            <p className="text-xs text-[#5A626E] leading-relaxed">{spec.aiSummary}</p>
          </div>

          {/* Quick Finish, Shape & Part Tweaks Accordion */}
          <div className="bg-white border border-[#252A31]/12 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setTweaksOpen((o) => !o)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-extrabold text-[#101C2B] cursor-pointer"
            >
              <span>Quick Finish, Shape &amp; Part Tweaks</span>
              {tweaksOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {tweaksOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-[#EEEEEE] space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#5A626E] mb-2">
                    Metal Finish
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(METAL_FINISHES).map(([key, finish]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onUpdateSpec({ ...spec, finish: key })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          spec.finish === key
                            ? 'bg-[#101C2B] text-white border-[#101C2B]'
                            : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/25"
                          style={{ background: finish.swatchGradient }}
                        />
                        <span>{finish.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase text-[#5A626E] mb-2">
                    Silhouette Shape
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SILHOUETTE_SHAPES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onUpdateSpec({ ...spec, shape: s.id })}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          spec.shape === s.id
                            ? 'bg-[#101C2B] text-white border-[#101C2B]'
                            : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase text-[#5A626E] mb-2">
                    Edge Style
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EDGE_STYLES.map((ed) => (
                      <button
                        key={ed.id}
                        type="button"
                        onClick={() => onUpdateSpec({ ...spec, edgeStyle: ed.id })}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          spec.edgeStyle === ed.id
                            ? 'bg-[#101C2B] text-white border-[#101C2B]'
                            : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                        }`}
                      >
                        {ed.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase text-[#5A626E] mb-2">
                    Coating &amp; Effects
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSpec({ ...spec, epoxyDome: !spec.epoxyDome })}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        spec.epoxyDome
                          ? 'bg-[#101C2B] text-white border-[#101C2B]'
                          : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                      }`}
                    >
                      Epoxy Dome
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextGlow = !spec.glowInDark;
                        onUpdateSpec({ ...spec, glowInDark: nextGlow });
                        if (nextGlow) setNightMode(true);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        spec.glowInDark
                          ? 'bg-[#101C2B] text-[#00E5FF] border-[#101C2B]'
                          : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                      }`}
                    >
                      Glow-in-Dark Enamel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSpec({
                          ...spec,
                          relief: spec.relief === '3d-sculpted' ? '2d-classic' : '3d-sculpted',
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        spec.relief === '3d-sculpted'
                          ? 'bg-[#101C2B] text-white border-[#101C2B]'
                          : 'bg-[#F8F8F7] text-[#252A31] border-[#252A31]/12'
                      }`}
                    >
                      {spec.relief === '3d-sculpted' ? '3D Sculpted Relief' : '2D Classic Relief'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Native Frontline Quote / Order Submission CTA */}
          <button
            type="button"
            onClick={handleSubmitQuote}
            className="w-full py-4 px-5 rounded-[6px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <span>Submit 3D Design for Free Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onBackToPrompt}
            className="text-xs font-bold text-[#101C2B] underline underline-offset-4 cursor-pointer"
          >
            ← Edit Original Wish Prompt
          </button>
        </div>
      </div>
    </div>
  );
}
