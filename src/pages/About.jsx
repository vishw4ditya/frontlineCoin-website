import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { BRAND_INFO } from '../data/siteData';

export default function About() {
  return (
    <main className="bg-white">
      <PageHero
        eyebrow="ABOUT FRONTLINE COINS USA"
        title="Built on Trust. Struck with Precision."
        description="Law enforcement owned, veteran rooted, and a Verified and Approved Vendor for the U.S. Federal Government—crafting lasting symbols of honor and service."
        image="/images/mission-soldier.jpg"
        imageAlt="U.S. soldier saluting at sunrise"
        primaryCta={{ label: 'Get a Free Quote', to: '/get-a-quote' }}
        secondaryCta={{ label: 'Explore Portfolio', to: '/portfolio' }}
      />

      {/* Section 1: Our Story (Image Left / Text Right) */}
      <section className="py-20 sm:py-28 border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/tactical-gear.png"
                alt="Frontline tactical heritage workspace"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Our Story
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              Every Design Should Mean Something.
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Challenge coins carry a proud tradition dating back to World War I, when they stood for unity, shared sacrifice, and belonging. At Frontline Coins USA, we built our company around one belief: custom coins and agency badges should never feel like disposable merchandise.
            </p>
            <p className="text-base text-[#5A626E] leading-relaxed">
              From small rural volunteer fire companies and municipal police squads to federal agencies and military commands, we treat every commission with personal accountability from sketch to final strike.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Section 2: Veteran & Law Enforcement Owned Identity (Text Left / Image Right) */}
      <section className="py-20 sm:py-28 bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6 lg:order-2">
            <div className="aspect-[4/3] overflow-hidden bg-white border border-[#252A31]/10 p-10 flex items-center justify-center">
              <img
                src={BRAND_INFO.officialShieldLogo}
                alt="Frontline Coins USA Official Crest"
                className="max-h-full w-auto object-contain"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 lg:order-1 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
              <ShieldCheck className="w-4 h-4" />
              <span>{BRAND_INFO.federalBadge}</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              Law Enforcement Owned &amp; Veteran Focused.
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Headquartered in Glyndon, Maryland, our leadership brings firsthand frontline service experience to every emblem, rank insignia, and memorial tribute we manufacture.
            </p>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Because we understand how meaningful a retirement coin, K9 unit badge, or nonprofit fundraiser is, we offer 24/7 customer support, free unlimited design changes, and zero mold fees.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Section 3: Manufacturing Quality & Craftsmanship (Image Left / Text Right) */}
      <section className="py-20 sm:py-28 border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/col-custom.jpg"
                alt="Die-struck brass challenge coin CNC milling"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Manufacturing Quality
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              Precision Die-Struck Craftsmanship.
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Every custom piece is engineered with crisp CNC-cut steel dies, heavy metal alloys, hand-filled Pantone enamels, and specialty edge cuts including rope, diamond, bevel, and sequential numbering.
            </p>
            <ul className="space-y-3 pt-2">
              {BRAND_INFO.corePerks.map((perk) => (
                <li key={perk.title} className="flex items-start gap-3 text-sm text-[#252A31]">
                  <Check className="w-4 h-4 text-[#C49A4A] shrink-0 mt-1" />
                  <span>
                    <strong>{perk.title}:</strong> {perk.description}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Section 4: Craftsmanship Gallery Split */}
      <section className="py-20 sm:py-28 bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-7 lg:order-2">
            <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/portfolio/portfolio-hero.webp"
                alt="Completed Frontline Coins USA military and agency coins"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:order-1 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Our Mission in Action
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B] leading-[1.12]">
              Fundraising &amp; Agency Recognition Made Simple.
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Whether raising funds for a charitable foundation or honoring decades of distinguished public service, custom challenge coins and trail badges give supporters and recipients a keepsake they display with pride.
            </p>
            <div className="pt-2">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A]"
              >
                <span>See Completed Commissions</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCtaBanner
        title="Partner With Frontline Coins USA"
        subtitle="Send us your logo, sketch, or idea and receive a free two-sided digital proof—with zero mold fees."
      />
    </main>
  );
}
