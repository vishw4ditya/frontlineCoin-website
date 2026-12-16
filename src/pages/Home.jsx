import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from 'lucide-react';
import Reveal from '../components/Reveal';
import ProductCard from '../components/ProductCard';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { FEATURED_COLLECTIONS } from '../data/collections';
import { PRODUCTS } from '../data/products';
import { PORTFOLIO_ITEMS } from '../data/portfolio';
import { BRAND_INFO, PROCESS_STEPS, TESTIMONIALS } from '../data/siteData';

export default function Home() {
  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 8);
  const portfolioHighlights = PORTFOLIO_ITEMS.slice(0, 4);

  return (
    <main className="bg-white">
      {/* A. CINEMATIC HERO SECTION (75–90vh) */}
      <section className="relative bg-[#101C2B] text-white min-h-[82vh] lg:min-h-[86vh] flex flex-col justify-between overflow-hidden">
        {/* Full-bleed background photography */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-flag-bg.jpg"
            alt="Waving American flag dark navy backdrop"
            className="w-full h-full object-cover object-right opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #101C2B 0%, #101C2B 36%, rgba(16,28,43,0.88) 56%, rgba(16,28,43,0.38) 82%, rgba(16,28,43,0.22) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,28,43,0.35) 0%, transparent 30%, rgba(16,28,43,0.75) 100%)',
            }}
          />
        </div>

        {/* Main Hero Content */}
        <div className="relative z-10 site-container flex-1 flex flex-col lg:flex-row items-center justify-between gap-12 py-16 sm:py-20 lg:py-24">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:w-[52%]"
          >
            <p className="text-xs font-semibold tracking-[0.26em] text-[#D0AC69] uppercase mb-5">
              HONOR &nbsp;&bull;&nbsp; SERVICE &nbsp;&bull;&nbsp; SACRIFICE
            </p>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] font-bold text-white leading-[1.06] tracking-tight mb-6">
              Premium Challenge Coins for America&rsquo;s Heroes
            </h1>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl mb-9">
              Custom and collectible coins for the Military, Law Enforcement, Firefighters, First Responders, and Proud Americans.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/design-your-coin"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-[4px] bg-white/10 hover:bg-white/18 text-white border border-white/30 text-sm font-semibold transition-colors"
              >
                <Wrench className="w-4 h-4 text-[#D0AC69]" />
                <span>Create Custom Coin</span>
              </Link>
            </div>
          </motion.div>

          {/* Right: Large Signature Challenge Coin Trio */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="w-full lg:w-[48%] flex items-center justify-center lg:justify-end"
          >
            <div className="relative flex items-center justify-center">
              <Link
                to="/product/all-gave-some-challenge-coin"
                aria-label="Honor Service Sacrifice Coin"
                className="relative z-10 -mr-10 sm:-mr-14 translate-y-4 w-[155px] h-[155px] sm:w-[215px] sm:h-[215px] xl:w-[245px] xl:h-[245px] rounded-full overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.75)] ring-1 ring-white/15 hover:scale-105 transition-transform duration-500"
              >
                <img
                  src="/images/coin-honor-service.jpg"
                  alt="Honor Service Sacrifice Challenge Coin"
                  className="w-full h-full object-cover scale-[1.09]"
                />
              </Link>

              <Link
                to="/product/us-armed-forces-coin"
                aria-label="U.S. Armed Forces Eagle & Shield Coin"
                className="relative z-20 w-[215px] h-[215px] sm:w-[295px] sm:h-[295px] xl:w-[340px] xl:h-[340px] rounded-full overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.85)] ring-1 ring-[#D0AC69]/35 hover:scale-[1.03] transition-transform duration-500"
              >
                <img
                  src="/images/coin-armed-forces.jpg"
                  alt="United States Armed Forces Challenge Coin"
                  className="w-full h-full object-cover scale-[1.09]"
                />
              </Link>

              <Link
                to="/product/thin-blue-line-challenge-coin"
                aria-label="Thin Blue Line Flag Relief Coin"
                className="relative z-10 -ml-10 sm:-ml-14 translate-y-5 w-[145px] h-[145px] sm:w-[200px] sm:h-[200px] xl:w-[225px] xl:h-[225px] rounded-full overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.75)] ring-1 ring-white/15 hover:scale-105 transition-transform duration-500"
              >
                <img
                  src="/images/coin-thin-blue-line.jpg"
                  alt="Thin Blue Line Challenge Coin"
                  className="w-full h-full object-cover scale-[1.09]"
                />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Hero Pillars */}
        <div className="relative z-10 border-t border-white/10 bg-[#101C2B]/75 backdrop-blur-sm">
          <div className="site-container py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: ShieldCheck, label: 'Premium Quality', sub: 'Heavy Die-Struck Brass' },
              { icon: Award, label: 'Made in the USA', sub: 'American Heritage Craft' },
              { icon: Truck, label: 'Fast & Secure Shipping', sub: 'Free Shipping on $75+' },
              { icon: Star, label: 'Veteran Owned & Operated', sub: 'Trusted by Agencies Nationwide' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-[#D0AC69] shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-white/65">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. BRAND TRUST SECTION */}
      <section className="bg-[#F8F8F7] border-b border-[#252A31]/10 py-6">
        <div className="site-container flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#252A31]">
          <div className="flex items-center gap-2.5 font-semibold text-[#101C2B]">
            <ShieldCheck className="w-4 h-4 text-[#C49A4A]" />
            <span>{BRAND_INFO.federalBadge}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[#5A626E] font-medium">
            <span>Free Unlimited Design Changes</span>
            <span>No Mold Fees — Ever</span>
            <span>24/7 Support: {BRAND_INFO.phoneDisplay}</span>
          </div>
        </div>
      </section>

      {/* C. ABOUT FRONTLINE (50/50 SPLIT IMAGE & TEXT) */}
      <section className="py-20 sm:py-28 lg:py-32 border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/col-custom.jpg"
                alt="CNC milling of custom brass challenge coin die"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Our Mission
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              More Than Coins — A Tribute to Service.
            </h2>
            <p className="text-base sm:text-lg text-[#5A626E] leading-relaxed max-w-xl">
              Frontline Coins USA is dedicated to creating heavy die-struck challenge coins, badges, and awards that honor the service, sacrifice, and brotherhood of America&rsquo;s military, law enforcement, firefighters, and first responders.
            </p>
            <p className="text-sm sm:text-base text-[#5A626E] leading-relaxed max-w-xl">
              Built on law enforcement and veteran precision, we handle every step from rough concept to finished metalwork with zero mold fees and free unlimited proof revisions.
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[4px] bg-[#101C2B] hover:bg-[#19283A] text-white text-sm font-semibold transition-colors"
              >
                <span>Learn More About Us</span>
                <ArrowRight className="w-4 h-4 text-[#D0AC69]" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* D. SHOP BY COLLECTION (LARGE IMAGE-LED EDITORIAL PANELS) */}
      <section className="py-20 sm:py-28 lg:py-32 bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
                Shop by Collection
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
                Crafted for Those Who Serve.
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A] transition-colors shrink-0"
            >
              <span>View All 13 Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_COLLECTIONS.map((col, idx) => (
              <Reveal key={col.id} delay={idx * 0.05}>
                <Link
                  to={`/collections/${col.slug}`}
                  className="group relative block h-[340px] sm:h-[400px] overflow-hidden bg-[#101C2B]"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(16,28,43,0.12) 0%, rgba(16,28,43,0.45) 55%, rgba(16,28,43,0.92) 100%)',
                    }}
                  />
                  <div className="relative z-10 h-full p-7 sm:p-8 flex flex-col justify-end">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D0AC69] mb-2">
                      {col.eyebrow}
                    </p>
                    <div className="flex items-end justify-between gap-4">
                      <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {col.title}
                      </h3>
                      <span className="w-10 h-10 rounded-full bg-[#C49A4A] group-hover:bg-[#D0AC69] text-[#101C2B] flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* E. FEATURED PRODUCTS (OVERSIZED 1:1 PHOTOGRAPHY GRID) */}
      <section className="py-20 sm:py-28 lg:py-32 border-b border-[#252A31]/10">
        <div className="site-container">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
                Ready to Ship
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
                Featured Challenge Coins.
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A] transition-colors shrink-0"
            >
              <span>Explore Full Shop</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-12">
            {featuredProducts.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.04}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* F. CUSTOM MANUFACTURING PROCESS (ALTERNATING LARGE IMAGE & TEXT) */}
      <section className="py-20 sm:py-28 lg:py-32 bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container">
          <Reveal className="max-w-3xl mb-16 sm:mb-20">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
              Custom Manufacturing Process
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
              From Concept to Die-Struck Reality in Four Simple Steps.
            </h2>
          </Reveal>

          <div className="space-y-20 sm:space-y-24">
            {PROCESS_STEPS.map((item, index) => {
              const imageRight = index % 2 === 1;
              return (
                <Reveal
                  key={item.step}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
                >
                  <div
                    className={`lg:col-span-7 ${
                      imageRight ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#101C2B]">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-5 space-y-4 ${
                      imageRight ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
                      Step {item.step} &mdash; {item.title}
                    </span>
                    <h3 className="font-serif-display text-2xl sm:text-4xl font-bold text-[#101C2B] leading-[1.15]">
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
        </div>
      </section>

      {/* G. PORTFOLIO SHOWCASE (LARGE EDITORIAL COMPOSITIONS) */}
      <section className="py-20 sm:py-28 lg:py-32 border-b border-[#252A31]/10">
        <div className="site-container">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
                Our Craftsmanship
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.08]">
                Custom Commissions Built to Last Generations.
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A] transition-colors shrink-0"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Large Primary Highlight */}
            <Reveal className="lg:col-span-7">
              <Link
                to="/portfolio"
                className="group relative block h-[380px] sm:h-[520px] overflow-hidden bg-[#101C2B]"
              >
                <img
                  src={portfolioHighlights[0].image}
                  alt={portfolioHighlights[0].title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 45%, rgba(16,28,43,0.92) 100%)',
                  }}
                />
                <div className="absolute bottom-0 inset-x-0 p-7 sm:p-9">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D0AC69] mb-2">
                    {portfolioHighlights[0].category}
                  </p>
                  <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
                    {portfolioHighlights[0].title}
                  </h3>
                </div>
              </Link>
            </Reveal>

            {/* Stacked Right Highlights */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-6">
              {portfolioHighlights.slice(1, 3).map((item) => (
                <Reveal key={item.id}>
                  <Link
                    to="/portfolio"
                    className="group relative block h-[248px] overflow-hidden bg-[#101C2B]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 40%, rgba(16,28,43,0.92) 100%)',
                      }}
                    />
                    <div className="absolute bottom-0 inset-x-0 p-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D0AC69] mb-1">
                        {item.category}
                      </p>
                      <h3 className="font-serif-display text-xl font-bold text-white">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* H. WHY CHOOSE FRONTLINE (EDITORIAL SPLIT) */}
      <section className="py-20 sm:py-28 lg:py-32 bg-[#101C2B] text-white border-b border-white/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal className="lg:col-span-5 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D0AC69]">
              Why Frontline Coins USA
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-white leading-[1.08]">
              Built on Trust. Struck with Precision.
            </h2>
            <p className="text-base text-white/75 leading-relaxed">
              Unlike anonymous online brokers, Frontline Coins USA is law enforcement owned, veteran rooted, and an approved vendor for the U.S. Federal Government.
            </p>
            <div className="aspect-[4/3] overflow-hidden pt-2">
              <img
                src="/images/mission-soldier.jpg"
                alt="Service member saluting"
                loading="lazy"
                className="w-full h-full object-cover object-[50%_20%]"
              />
            </div>
          </Reveal>

          <div className="lg:col-span-7 divide-y divide-white/15">
            {BRAND_INFO.corePerks.map((perk, idx) => (
              <Reveal key={perk.title} delay={idx * 0.06} className="py-7 first:pt-0 last:pb-0">
                <div className="flex items-start gap-5">
                  <span className="w-8 h-8 rounded-full bg-[#C49A4A]/20 border border-[#C49A4A] text-[#D0AC69] flex items-center justify-center shrink-0 mt-1">
                    <Check className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-white mb-2">
                      {perk.title}
                    </h3>
                    <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                      {perk.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* I. TESTIMONIALS (SPACIOUS EDITORIAL QUOTES) */}
      <section className="py-20 sm:py-28 lg:py-32 bg-white border-b border-[#252A31]/10">
        <div className="site-container">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-3">
                Verified Client Feedback
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B]">
                Trusted by Heroes Nationwide.
              </h2>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A]"
            >
              <span>Read Client Reviews</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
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
                    Verified 5 / 5
                  </span>
                </div>
                <blockquote className="font-serif-display text-xl sm:text-2xl text-[#101C2B] leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div>
                  <p className="text-sm font-bold text-[#101C2B]">{t.author}</p>
                  <p className="text-xs text-[#5A626E]">{t.role}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* J. FINAL CTA BANNER */}
      <FinalCtaBanner />
    </main>
  );
}
