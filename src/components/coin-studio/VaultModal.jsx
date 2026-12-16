import { Trash2, X } from 'lucide-react';
import { METAL_FINISHES } from '../../data/coinStudioConfig';

export default function VaultModal({ open, items, onClose, onSelect, onDelete }) {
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
        className="bg-[#F8F8F7] w-full sm:max-w-lg max-h-[82vh] rounded-t-2xl sm:rounded-2xl p-6 overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif-display text-xl font-bold text-[#101C2B]">
            Minted Vault ({items.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault"
            className="w-9 h-9 rounded-lg border border-[#252A31]/15 bg-white flex items-center justify-center text-[#101C2B] hover:border-[#C49A4A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-[#5A626E] py-4">
            Your forged 3D coins will automatically appear here so you can reopen, rotate, and export them anytime.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#252A31]/12 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="flex-1 flex items-center gap-3 text-left cursor-pointer min-w-0"
                >
                  <span
                    className="w-8 h-8 rounded-full border border-black/20 shrink-0"
                    style={{ background: METAL_FINISHES[item.finish]?.swatchGradient }}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#101C2B] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#5A626E] truncate">
                      {METAL_FINISHES[item.finish]?.label} &bull; {item.shape} &bull; {item.frontEmblem}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="w-8 h-8 rounded-lg border border-[#252A31]/12 flex items-center justify-center text-[#5A626E] hover:text-red-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
