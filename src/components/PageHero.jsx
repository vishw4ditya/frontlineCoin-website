import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt = '',
  primaryCta = null,
  secondaryCta = null,
  compact = false,
}) {
  return (
    <section
      className={`relative bg-[#101C2B] text-white overflow-hidden flex items-end ${
        compact ? 'min-h-[42vh] py-16 sm:py-20' : 'min-h-[58vh] sm:min-h-[64vh] py-20 sm:py-24 lg:py-28'
      }`}
    >
      {image && (
        <div className="absolute inset-0">
          <img
            src={image}
            alt={imageAlt}
            className="w-full h-full object-cover object-center opacity-75"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,28,43,0.95) 0%, rgba(16,28,43,0.82) 48%, rgba(16,28,43,0.42) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,28,43,0.45) 0%, transparent 45%, rgba(16,28,43,0.88) 100%)',
            }}
          />
        </div>
      )}

      <div className="relative z-10 site-container w-full">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          {eyebrow && (
            <p className="text-xs font-semibold tracking-[0.24em] text-[#D0AC69] uppercase mb-4">
              {eyebrow}
            </p>
          )}
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] tracking-tight mb-5">
            {title}
          </h1>
          {description && (
            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl mb-8">
              {description}
            </p>
          )}

          {(primaryCta || secondaryCta) && (
            <div className="flex flex-wrap items-center gap-4">
              {primaryCta && (
                <Link
                  to={primaryCta.to}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] font-bold text-sm tracking-wide transition-colors rounded-[4px]"
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {secondaryCta && (
                <Link
                  to={secondaryCta.to}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/30 font-semibold text-sm transition-colors rounded-[4px]"
                >
                  <span>{secondaryCta.label}</span>
                </Link>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
