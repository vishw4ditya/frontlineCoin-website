import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import PageHero from '../components/PageHero';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { ALL_COLLECTION_CATEGORIES } from '../data/collections';
import { PRODUCTS } from '../data/products';

const PAGE_SIZE = 8;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCollection, setSelectedCollection] = useState(
    searchParams.get('collection') || 'all'
  );
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];

    if (selectedCollection !== 'all') {
      list = list.filter((p) => p.collection === selectedCollection);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }, [query, selectedCollection, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleCollectionChange = (slug) => {
    setSelectedCollection(slug);
    setPage(1);
    if (slug === 'all') {
      searchParams.delete('collection');
    } else {
      searchParams.set('collection', slug);
    }
    setSearchParams(searchParams);
  };

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="FRONTLINE SHOP"
        title="Shop Challenge Coins"
        description="Ready-to-ship law enforcement protection coins, awareness commemoratives, military heritage coins, and limited collector editions. Free shipping on orders $75+."
        image="/images/hero-flag-bg.jpg"
        imageAlt="American flag backdrop for challenge coin shop"
        compact
      />

      <section className="py-16 sm:py-24">
        <div className="site-container">
          {/* Search + Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 mb-10 border-b border-[#252A31]/10">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5A626E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search challenge coins..."
                className="w-full h-11 pl-10 pr-9 text-sm bg-[#F8F8F7] border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A626E] hover:text-[#101C2B]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedCollection}
                onChange={(e) => handleCollectionChange(e.target.value)}
                aria-label="Filter by collection"
                className="h-11 px-4 bg-[#F8F8F7] border border-[#252A31]/15 rounded-[4px] text-sm text-[#101C2B] focus:outline-none focus:border-[#C49A4A]"
              >
                <option value="all">All Collections</option>
                {ALL_COLLECTION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="h-11 px-4 bg-[#F8F8F7] border border-[#252A31]/15 rounded-[4px] text-sm text-[#101C2B] focus:outline-none focus:border-[#C49A4A]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>

              <span className="text-xs font-medium text-[#5A626E] ml-2">
                {filtered.length} product{filtered.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {/* Product Grid */}
          {paginated.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-12">
              {paginated.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 0.03}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-[#F8F8F7]">
              <h2 className="font-serif-display text-2xl font-bold text-[#101C2B] mb-3">
                No matching coins found
              </h2>
              <p className="text-sm text-[#5A626E] mb-6">
                Looking for a custom unit, agency, or event coin? We design custom coins from scratch with zero mold fees.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    handleCollectionChange('all');
                  }}
                  className="px-6 py-3 bg-[#101C2B] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
                >
                  Reset Filters
                </button>
                <Link
                  to="/design-your-coin"
                  className="px-6 py-3 bg-[#C49A4A] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
                >
                  Design Your Own Coin in 3D
                </Link>
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-16 pt-8 border-t border-[#252A31]/10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2.5 border border-[#252A31]/15 rounded-[4px] disabled:opacity-40 hover:border-[#C49A4A]"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 text-sm font-semibold rounded-[4px] ${
                    safePage === i + 1
                      ? 'bg-[#101C2B] text-white'
                      : 'border border-[#252A31]/15 text-[#252A31] hover:border-[#C49A4A]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2.5 border border-[#252A31]/15 rounded-[4px] disabled:opacity-40 hover:border-[#C49A4A]"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}
