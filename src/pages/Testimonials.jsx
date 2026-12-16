import { Star } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { BRAND_INFO, TESTIMONIALS } from '../data/siteData';

export default function Testimonials() {
  return (
    <main className="bg-white">
      <PageHero
        eyebrow="TESTIMONIALS"
        title="Trusted by Organizations Nationwide."
        description="See why military commands, police departments, first responders, and nonprofits trust Frontline Coins USA with their most meaningful commissions."
        image="/images/col-veteran.jpg"
        imageAlt="American veteran saluting"
        primaryCta={{ label: 'Start Your Order', to: '/get-a-quote' }}
        compact
      />

      <section className="py-20 sm:py-28">
        <div className="site-container space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
            {TESTIMONIALS.map((t, idx) => (
              <Reveal
                key={t.id}
                delay={idx * 0.08}
                className="bg-[#F8F8F7] p-8 sm:p-12 border-l-4 border-[#C49A4A]"
              >
                <div className="flex items-center gap-1 text-[#C49A4A] mb-5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#C49A4A]" />
                  ))}
                  <span className="ml-2 text-xs font-semibold uppercase tracking-wider text-[#5A626E]">
                    Rated 5 out of 5
                  </span>
                </div>
                <blockquote className="font-serif-display text-2xl text-[#101C2B] leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <p className="text-sm font-bold text-[#101C2B]">{t.author}</p>
                <p className="text-xs text-[#5A626E]">{t.role}</p>
              </Reveal>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-8 border-t border-[#252A31]/10">
            {BRAND_INFO.corePerks.map((p) => (
              <div key={p.title} className="space-y-2">
                <h3 className="font-serif-display text-xl font-bold text-[#101C2B]">
                  {p.title}
                </h3>
                <p className="text-sm text-[#5A626E] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
