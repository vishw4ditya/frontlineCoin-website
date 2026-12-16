import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';

const SWAG_ITEMS = [
  {
    title: 'Custom Poker Chips & Event Tokens',
    image: '/images/portfolio/poker-1.jpg',
    description: 'Full-color custom casino-grade chips for fundraisers, unit events, and association tournaments.',
  },
  {
    title: 'Custom Challenge Coin Bottle Openers',
    image: '/images/portfolio/opener-1.png',
    description: 'Heavy-duty functional keepsakes blending challenge coin detailing with everyday utility.',
  },
  {
    title: 'Custom Metallic Keychains',
    image: '/images/portfolio/keychain-1.jpg',
    description: 'Precision-cast custom keychains carrying your organization crest or station insignia.',
  },
  {
    title: 'Custom Branded Swag & Apparel',
    image: '/images/portfolio/swag-1.webp',
    description: 'Coordinated branded promotional merchandise built for agency events, nonprofits, and conferences.',
  },
];

export default function Swag() {
  return (
    <main className="bg-white">
      <PageHero
        eyebrow="CUSTOM SWAG & MERCHANDISE"
        title="Branded Keepsakes Beyond the Coin."
        description="From die-cast bottle openers and keychains to custom poker chips, trail badges, and event merchandise—crafted with zero mold fees."
        image="/images/portfolio/swag-2.png"
        imageAlt="Custom Frontline Swag merchandise"
        primaryCta={{ label: 'Request Swag Quote', to: '/get-a-quote' }}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container grid grid-cols-1 md:grid-cols-2 gap-12">
          {SWAG_ITEMS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 0.05} className="space-y-4">
              <div className="aspect-[4/3] overflow-hidden bg-[#F8F8F7]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#101C2B]">
                {item.title}
              </h2>
              <p className="text-base text-[#5A626E] leading-relaxed">{item.description}</p>
              <Link
                to="/get-a-quote"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C49A4A] hover:text-[#101C2B]"
              >
                <span>Quote This Item</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
