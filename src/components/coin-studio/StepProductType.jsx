import { ArrowRight, Award, BadgeCheck, Box, Car, Flame, Shield } from 'lucide-react';
import { PRODUCT_TYPES } from '../../data/coinStudioConfig';

function TypeIcon({ id }) {
  switch (id) {
    case 'challenge-coin':
      return <Shield className="w-5 h-5" />;
    case 'lapel-pin':
      return <Award className="w-5 h-5" />;
    case 'duty-badge':
      return <BadgeCheck className="w-5 h-5" />;
    case 'medal-ribbon':
      return <Award className="w-5 h-5" />;
    case 'bottle-opener':
      return <Flame className="w-5 h-5" />;
    case 'vehicle-badge':
      return <Car className="w-5 h-5" />;
    default:
      return <Box className="w-5 h-5" />;
  }
}

export default function StepProductType({ selectedType, onSelect, onContinue }) {
  return (
    <div className="site-container py-10 sm:py-14 max-w-4xl">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
          Step 01 of 03
        </p>
        <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B] mb-2">
          CHOOSE PRODUCT
        </h2>
        <p className="text-sm sm:text-base text-[#5A626E]">
          Pick what you want to mint — then describe your idea in plain words and let AI sculpt the full 3D model.
        </p>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10"
        role="radiogroup"
        aria-label="Product Type"
      >
        {PRODUCT_TYPES.map((item) => {
          const selected = item.id === selectedType;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(item.id)}
              className={`relative text-left p-5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                selected
                  ? 'bg-[#101C2B] text-white border-[#C49A4A] shadow-lg'
                  : 'bg-white text-[#252A31] border-[#252A31]/12 hover:border-[#C49A4A]/70'
              }`}
            >
              {item.popular && (
                <span className="absolute top-3.5 right-3.5 px-2.5 py-0.5 rounded bg-[#D0AC69] text-[#101C2B] text-[10px] font-extrabold tracking-wider uppercase">
                  MOST POPULAR
                </span>
              )}

              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  selected
                    ? 'bg-[#C49A4A] text-[#101C2B]'
                    : 'bg-[#F8F8F7] text-[#101C2B]'
                }`}
              >
                <TypeIcon id={item.id} />
              </div>

              <div>
                <div className="text-sm font-extrabold tracking-wide mb-1">{item.name}</div>
                <div
                  className={`text-xs leading-relaxed ${
                    selected ? 'text-white/75' : 'text-[#5A626E]'
                  }`}
                >
                  {item.tagline}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end pt-4 border-t border-[#252A31]/10">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider cursor-pointer transition-colors"
        >
          <span>Continue to Wish Prompt</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
