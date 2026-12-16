import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { CUSTOM_PRODUCT_CATEGORIES } from '../data/siteData';

export default function Services() {
  return (
    <main className="bg-white">
      <PageHero
        eyebrow="CUSTOM SERVICES"
        title="Custom Coins, Badges & Fundraising Solutions."
        description="We partner with organizations, nonprofits, first responders, military units, and businesses nationwide—turning concepts into lasting symbols with zero mold fees."
        image="/images/col-custom.jpg"
        imageAlt="Custom metal manufacturing services"
        primaryCta={{ label: 'Get a Free Quote', to: '/get-a-quote' }}
        secondaryCta={{ label: 'Browse Portfolio', to: '/portfolio' }}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container space-y-24">
          {CUSTOM_PRODUCT_CATEGORIES.map((service, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <Reveal
                key={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pb-16 border-b border-[#252A31]/10 last:border-0 last:pb-0"
              >
                <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/3] overflow-hidden bg-[#F8F8F7]">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className={`lg:col-span-6 space-y-5 ${reverse ? 'lg:order-1' : ''}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
                    Custom Manufacturing
                  </p>
                  <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
                    {service.title}
                  </h2>
                  <p className="text-base text-[#5A626E] leading-relaxed">
                    {service.summary}
                  </p>
                  <Link
                    to="/get-a-quote"
                    className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A]"
                  >
                    <span>Start {service.title} Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
