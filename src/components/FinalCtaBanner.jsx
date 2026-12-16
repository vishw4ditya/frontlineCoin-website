import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from './Reveal';

export default function FinalCtaBanner({
  title = 'Ready to Create Something Meaningful?',
  subtitle = 'Get started with complimentary custom coin artwork, unlimited design revisions, and zero mold fees—backed by 24/7 U.S. customer support.',
  buttonLabel = 'Get a Free Quote',
  buttonTo = '/get-a-quote',
  image = '/images/tactical-gear.png',
}) {
  return (
    <section className="relative bg-[#101C2B] text-white overflow-hidden min-h-[420px] sm:min-h-[480px] flex items-center">
      <div className="absolute inset-0">
        <img
          src={image}
          alt="Frontline Coins USA custom manufacturing"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,28,43,0.94) 0%, rgba(16,28,43,0.82) 55%, rgba(16,28,43,0.65) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 site-container py-20 sm:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#D0AC69] uppercase mb-4">
            FREE DESIGN &bull; NO MOLD FEES &bull; FAST PRODUCTION
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-white leading-[1.1] mb-5">
            {title}
          </h2>
          <p className="text-base sm:text-lg text-white/80 leading-relaxed mb-8">
            {subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to={buttonTo}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider transition-colors"
            >
              <span>{buttonLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-[4px] border border-white/30 hover:border-[#D0AC69] text-white text-sm font-semibold transition-colors"
            >
              <span>Browse Ready-to-Ship Coins</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
