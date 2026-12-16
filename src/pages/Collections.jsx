import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { ALL_COLLECTION_CATEGORIES } from '../data/collections';
import { PRODUCTS } from '../data/products';

export default function Collections() {
  const { slug } = useParams();
  const activeCollection = slug
    ? ALL_COLLECTION_CATEGORIES.find((c) => c.slug === slug)
    : null;

  const matchingProducts = activeCollection
    ? PRODUCTS.filter((p) => p.collection === activeCollection.slug)
    : PRODUCTS;

  return (
    <main className="bg-white">
      <PageHero
        eyebrow={activeCollection ? activeCollection.categoryGroup : 'ALL 13 COLLECTIONS'}
        title={activeCollection ? activeCollection.title : 'Explore Every Collection'}
        description={
          activeCollection
            ? activeCollection.description
            : 'From die-struck military and law enforcement challenge coins to custom patches, lapel pins, medals, poker chips, keychains, bottle openers, and trail badges.'
        }
        image={activeCollection ? activeCollection.image : '/images/portfolio/portfolio-hero.webp'}
        imageAlt={activeCollection ? activeCollection.title : 'Frontline Coins USA collections'}
        primaryCta={{ label: 'Get a Free Custom Quote', to: '/get-a-quote' }}
        secondaryCta={activeCollection ? { label: 'All Collections', to: '/collections' } : null}
      />

      {/* All 13 Large Collection Cards */}
      <section className="py-20 sm:py-24 border-b border-[#252A31]/10 bg-[#F8F8F7]">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
                Categories
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
                13 Custom &amp; Collectible Categories
              </h2>
            </div>
            {activeCollection && (
              <Link
                to="/collections"
                className="text-sm font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A]"
              >
                Show All Categories →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ALL_COLLECTION_CATEGORIES.map((col, idx) => {
              const isSelected = activeCollection?.slug === col.slug;
              return (
                <Reveal key={col.id} delay={idx * 0.03}>
                  <Link
                    to={`/collections/${col.slug}`}
                    className={`group relative block h-[300px] sm:h-[330px] overflow-hidden bg-[#101C2B] ${isSelected ? 'ring-4 ring-[#C49A4A]' : ''
                      }`}
                  >
                    <img
                      src={col.image}
                      alt={col.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(16,28,43,0.12) 0%, rgba(16,28,43,0.48) 55%, rgba(16,28,43,0.94) 100%)',
                      }}
                    />
                    <div className="relative z-10 h-full p-7 flex flex-col justify-end">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D0AC69] mb-1.5">
                        {col.categoryGroup}
                      </p>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3 className="font-serif-display text-2xl font-bold text-white">
                            {col.title}
                          </h3>
                          <p className="text-xs text-white/75 mt-1 line-clamp-2">
                            {col.description}
                          </p>
                        </div>
                        <span className="w-9 h-9 rounded-full bg-[#C49A4A] text-[#101C2B] flex items-center justify-center shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Matching Stock Products or Custom CTA */}
      <section className="py-20 sm:py-24">
        <div className="site-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
                {activeCollection ? activeCollection.title : 'Ready-to-Ship Catalog'}
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
                {matchingProducts.length > 0
                  ? `Available Pieces (${matchingProducts.length})`
                  : `${activeCollection?.title} — Custom Made to Order`}
              </h2>
            </div>
            <Link
              to="/get-a-quote"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#C49A4A] hover:text-[#101C2B]"
            >
              <span>Request Custom Commission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {matchingProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-12">
              {matchingProducts.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 0.04}>
                  <ProductCard product={product} index={idx} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#F8F8F7] p-8 sm:p-12">
              <div className="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#101C2B]">
                <img
                  src={activeCollection?.image}
                  alt={activeCollection?.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-6 space-y-5">
                <h3 className="font-serif-display text-3xl font-bold text-[#101C2B]">
                  100% Custom {activeCollection?.title}
                </h3>
                <p className="text-base text-[#5A626E] leading-relaxed">
                  Every order in our {activeCollection?.title} line is manufactured custom to your agency crest, unit insignia, or organization logo—with free unlimited design changes and zero mold fees.
                </p>
                <Link
                  to="/get-a-quote"
                  className="inline-flex items-center gap-2 px-7 py-4 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-sm font-bold uppercase tracking-wider rounded-[4px]"
                >
                  <span>Start Free Custom Proof</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
