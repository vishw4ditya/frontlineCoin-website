import { useEffect, useState } from 'react';
import { Archive, Check, SlidersHorizontal, Sparkles } from 'lucide-react';
import StepProductType from '../components/coin-studio/StepProductType';
import StepPromptWish from '../components/coin-studio/StepPromptWish';
import CoinStudioWorkspace from '../components/coin-studio/CoinStudioWorkspace';
import VaultModal from '../components/coin-studio/VaultModal';
import AiSettingsModal from '../components/coin-studio/AiSettingsModal';
import { forgeCoinWithAI, refinePartWithAI } from '../services/coinAiService';
import {
  loadGeminiApiKey,
  loadVaultDesigns,
  saveGeminiApiKey,
  saveVaultDesigns,
} from '../services/coinExportService';

export default function DesignYourCoin() {
  const [step, setStep] = useState(1);
  const [productType, setProductType] = useState('challenge-coin');
  const [prompt, setPrompt] = useState(
    'Antique brass 3D sculpted eagle challenge coin with Thin Blue Line tactical black enamel, rope edge, and text "PROTECT & SERVE" "HONOR FIRST"'
  );
  const [spec, setSpec] = useState(null);
  const [usedCloudAI, setUsedCloudAI] = useState(false);
  const [isForging, setIsForging] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [vaultItems, setVaultItems] = useState(() => loadVaultDesigns());
  const [apiKey, setApiKey] = useState(() => loadGeminiApiKey());

  useEffect(() => {
    saveVaultDesigns(vaultItems);
  }, [vaultItems]);

  useEffect(() => {
    saveGeminiApiKey(apiKey);
  }, [apiKey]);

  const handleForge = async (overridePrompt, preserveExisting = false) => {
    const activePrompt = overridePrompt ?? prompt;
    setIsForging(true);
    const minDelay = new Promise((res) => setTimeout(res, 650));
    const [{ spec: forgedSpec, usedCloudAI: cloud }] = await Promise.all([
      forgeCoinWithAI(productType, activePrompt, apiKey, preserveExisting ? spec : null),
      minDelay,
    ]);
    setSpec(forgedSpec);
    setUsedCloudAI(cloud);
    setVaultItems((prev) => [forgedSpec, ...prev.filter((i) => i.id !== forgedSpec.id)].slice(0, 12));
    setIsForging(false);
    setStep(3);
  };

  const handleRefinePart = async (partId, instruction) => {
    if (!spec) return;
    setIsForging(true);
    const minDelay = new Promise((res) => setTimeout(res, 450));
    const [{ spec: refinedSpec, usedCloudAI: cloud }] = await Promise.all([
      refinePartWithAI(spec, partId, instruction, apiKey),
      minDelay,
    ]);
    setSpec(refinedSpec);
    setUsedCloudAI(cloud);
    setVaultItems((prev) => [refinedSpec, ...prev.filter((i) => i.id !== refinedSpec.id)].slice(0, 12));
    setIsForging(false);
  };

  return (
    <main className="bg-[#F8F8F7] min-h-[82vh] relative">
      {/* Studio Top Bar integrated under Frontline Navbar */}
      <div className="bg-white border-b border-[#252A31]/12">
        <div className="site-container py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
              FRONTLINE 3D COIN STUDIO
            </p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#101C2B]">
              Design Your Own Coin
            </h1>
          </div>

          {/* 3-Step Bar */}
          <nav className="flex items-center gap-2 bg-[#F8F8F7] p-1 rounded-xl border border-[#252A31]/10" aria-label="Creation steps">
            {[
              { id: 1, label: 'Type' },
              { id: 2, label: 'Wish Prompt' },
              { id: 3, label: '3D Model' },
            ].map((s) => {
              const isActive = step === s.id;
              const isDone = step > s.id;
              const isDisabled = s.id === 3 && !spec;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => !isDisabled && setStep(s.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isActive
                      ? 'bg-[#101C2B] text-white shadow-sm'
                      : isDone
                        ? 'text-[#C49A4A]'
                        : 'text-[#5A626E]'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : <span>{s.id}</span>}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Vault & AI Settings Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              aria-label="Open saved coin vault"
              title="Minted Vault"
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#252A31]/15 bg-white hover:border-[#C49A4A] text-xs font-bold text-[#101C2B] cursor-pointer"
            >
              <Archive className="w-4 h-4 text-[#C49A4A]" />
              <span className="hidden sm:inline">Vault</span>
              {vaultItems.length > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#101C2B] text-white text-[10px] font-bold flex items-center justify-center">
                  {vaultItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="AI Engine Settings"
              title="AI Engine Settings"
              className="w-9 h-9 rounded-lg border border-[#252A31]/15 bg-white hover:border-[#C49A4A] flex items-center justify-center text-[#101C2B] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Step Content */}
      {step === 1 && (
        <StepProductType
          selectedType={productType}
          onSelect={setProductType}
          onContinue={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <StepPromptWish
          productType={productType}
          prompt={prompt}
          onPromptChange={setPrompt}
          onBack={() => setStep(1)}
          onGenerate={() => handleForge()}
          hasCloudKey={!!apiKey.trim()}
        />
      )}

      {step === 3 && spec && (
        <CoinStudioWorkspace
          spec={spec}
          onUpdateSpec={(updated) => {
            setSpec(updated);
            setVaultItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
          }}
          onRefinePart={handleRefinePart}
          onBackToPrompt={() => setStep(2)}
          usedCloudAI={usedCloudAI}
        />
      )}

      {/* Forging Spinner Overlay */}
      {isForging && (
        <div
          className="fixed inset-0 z-50 bg-[#F8F8F7]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
          role="status"
          aria-live="polite"
        >
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#101C2B] to-[#C49A4A] text-white flex items-center justify-center animate-spin mb-4 shadow-lg">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#101C2B] mb-1">
            FORGING YOUR 3D MODEL...
          </h2>
          <p className="text-sm text-[#5A626E] max-w-xs">
            Sculpting high-relief dies, casting metallic plating, and baking enamel normals.
          </p>
        </div>
      )}

      <VaultModal
        open={vaultOpen}
        items={vaultItems}
        onClose={() => setVaultOpen(false)}
        onSelect={(saved) => {
          setProductType(saved.productType);
          setPrompt(saved.prompt);
          setSpec(saved);
          setStep(3);
        }}
        onDelete={(id) => setVaultItems((prev) => prev.filter((i) => i.id !== id))}
      />

      <AiSettingsModal
        open={settingsOpen}
        apiKey={apiKey}
        onSaveKey={setApiKey}
        onClose={() => setSettingsOpen(false)}
      />
    </main>
  );
}
