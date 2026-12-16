export default function BrandLogo({ size = 'default', light = false }) {
  const iconHeight = size === 'sm' ? 'h-9' : 'h-11 sm:h-12';
  const titleColor = light ? 'text-white' : 'text-[#101C2B]';
  const subtitleColor = light ? 'text-white/75' : 'text-[#5A626E]';

  return (
    <div className="inline-flex items-center gap-3 select-none group">
      <img
        src="/images/live/frontline-shield-emblem.png"
        alt="Frontline Coins USA Shield Emblem"
        className={`${iconHeight} w-auto shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]`}
      />

      <div className="flex flex-col leading-[1.12]">
        <span
          className={`font-semibold uppercase tracking-[0.05em] whitespace-nowrap ${
            size === 'sm' ? 'text-[15px]' : 'text-[17px] sm:text-[19px]'
          } ${titleColor}`}
        >
          FRONTLINE COINS
        </span>
        <span
          className={`font-normal tracking-[0.015em] whitespace-nowrap ${
            size === 'sm' ? 'text-[11px]' : 'text-[12px] sm:text-[13px]'
          } ${subtitleColor}`}
        >
          Law enforcement owned
        </span>
      </div>
    </div>
  );
}
