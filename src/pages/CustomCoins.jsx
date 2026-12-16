import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { BRAND_INFO, CUSTOM_PRODUCT_CATEGORIES, PROCESS_STEPS } from '../data/siteData';

export default function CustomCoins() {
  return (
    <main className="bg-white">
      <PageHero
        eyebrow="CUSTOM CHALLENGE COINS"
        title="Custom Coins Made for Impact."
        description="Free unlimited design changes, zero mold fees, and fast production. Send us a sketch, patch, or idea—we craft precision-struck coins built to honor service."
        image="/images/portfolio/portfolio-hero.webp"
        imageAlt="Custom challenge coins crafted by Frontline Coins USA"
        primaryCta={{ label: 'Launch 3D Coin Studio', to: '/design-your-coin' }}
        secondaryCta={{ label: 'Request Free Quote', to: '/get-a-quote' }}
      />

      {/* Core Advantages Strip */}
      <section className="bg-[#F8F8F7] border-b border-[#252A31]/10 py-14">
        <div className="site-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {BRAND_INFO.corePerks.map((perk) => (
            <div key={perk.title} className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C49A4A]">
                Included Standard
              </p>
              <h2 className="font-serif-display text-xl font-bold text-[#101C2B]">
                {perk.title}
              </h2>
              <p className="text-sm text-[#5A626E] leading-relaxed">{perk.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Materials, Finishes & Edge Cuts Split */}
      <section className="py-20 sm:py-28 border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/col-custom.jpg"
                alt="CNC metal engraving of custom challenge coin die"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Materials &amp; Finishes
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              Customize Every Detail From Edge to Enamel.
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Choose diameters from 1.5&rdquo; to 3.0&rdquo;, custom die-cut shapes, dual-tone plating, and tactile 3D relief tailored to your unit, agency, or milestone.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#252A31]">
              {[
                'Antique Gold, Brass & Silver',
                'Polished Gold, Nickel & Black Nickel',
                'Rope, Diamond, Wave & Bevel Edges',
                '3D Multi-Level Sculpted Relief',
                'Soft & Hard Pantone Enamels',
                'Sequential Edge Numbering',
              ].map((spec) => (
                <div key={spec} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#C49A4A] shrink-0" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/get-a-quote"
                className="inline-flex items-center gap-2 px-7 py-4 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider rounded-[4px]"
              >
                <span>Request a Custom Quote</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4-Step Ordering Process */}
      <section className="py-20 sm:py-28 bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container space-y-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
              Ordering Process
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B]">
              Simple, Transparent Custom Production.
            </h2>
          </div>

          {PROCESS_STEPS.map((item, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <Reveal
                key={item.step}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className={`lg:col-span-6 space-y-4 ${reverse ? 'lg:order-1' : ''}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
                    Step {item.step} &bull; {item.title}
                  </p>
                  <h3 className="font-serif-display text-2xl sm:text-4xl font-bold text-[#101C2B]">
                    {item.headline}
                  </h3>
                  <p className="text-base text-[#5A626E] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Custom Product Lineup (Large Image Cards) */}
      <section className="py-20 sm:py-28">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
                Full Custom Lineup
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
                Beyond Challenge Coins
              </h2>
            </div>
            <Link to="/portfolio" className="text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A]">
              View Portfolio Examples →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {CUSTOM_PRODUCT_CATEGORIES.map((cat) => (
              <Reveal key={cat.id} className="space-y-4">
                <div className="aspect-square bg-[#F8F8F7] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-serif-display text-xl font-bold text-[#101C2B]">
                  {cat.title}
                </h3>
                <p className="text-sm text-[#5A626E] leading-relaxed">{cat.summary}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
