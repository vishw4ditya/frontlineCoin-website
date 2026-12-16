import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { PORTFOLIO_CATEGORIES, PORTFOLIO_ITEMS } from '../data/portfolio';

export default function Portfolio() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeItem, setActiveItem] = useState(null);

  const items =
    selectedCategory === 'All'
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="PORTFOLIO"
        title="Craftsmanship You Can See."
        description="Explore completed custom challenge coins, police and fire badges, trail badges, medals, bottle openers, and promotional keepsakes crafted for heroes across the United States."
        image="/images/portfolio/portfolio-hero.webp"
        imageAlt="Frontline Coins USA custom commission portfolio"
        primaryCta={{ label: 'Commission Your Own', to: '/get-a-quote' }}
      />

      <section className="py-16 sm:py-24">
        <div className="site-container">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-12 border-b border-[#252A31]/10">
            <div className="flex flex-wrap items-center gap-2">
              {PORTFOLIO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-[4px] transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#101C2B] text-white'
                      : 'bg-[#F8F8F7] text-[#252A31] hover:bg-[#EEEEEE]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-[#5A626E]">
              Showing {items.length} commission{items.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Large 4:3 Editorial Portfolio Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.03}>
                <article className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="relative block w-full aspect-[4/3] overflow-hidden bg-[#101C2B] mb-4 text-left cursor-pointer"
                    aria-label={`Inspect ${item.title}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-[#101C2B]/0 group-hover:bg-[#101C2B]/35 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 bg-white text-[#101C2B] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 rounded-[4px]">
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>View Project</span>
                      </span>
                    </div>
                  </button>

                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C49A4A] mb-1">
                    {item.category}
                  </p>
                  <h2 className="font-serif-display text-xl font-bold text-[#101C2B] mb-1.5">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#5A626E] mb-2">{item.specs}</p>
                  <p className="text-sm text-[#5A626E] leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Lightbox */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-[#101C2B]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close project lightbox"
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-[#101C2B] text-white flex items-center justify-center hover:bg-[#C49A4A] hover:text-[#101C2B] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="lg:col-span-7 bg-[#F8F8F7] aspect-[4/3] lg:aspect-auto">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
                  {activeItem.category}
                </p>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#101C2B]">
                  {activeItem.title}
                </h3>
                <div className="text-xs space-y-1.5 pt-2 border-t border-[#EEEEEE]">
                  <p>
                    <strong className="text-[#101C2B]">Client / Group:</strong>{' '}
                    <span className="text-[#5A626E]">{activeItem.client}</span>
                  </p>
                  <p>
                    <strong className="text-[#101C2B]">Specifications:</strong>{' '}
                    <span className="text-[#5A626E]">{activeItem.specs}</span>
                  </p>
                </div>
                <p className="text-sm text-[#5A626E] leading-relaxed">
                  {activeItem.description}
                </p>
              </div>

              <Link
                to="/get-a-quote"
                onClick={() => setActiveItem(null)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                <span>Design Something Similar</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <FinalCtaBanner />
    </main>
  );
}
