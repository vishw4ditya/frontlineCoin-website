import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';

export default function SearchBar({ className = '', onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.shortDescription.toLowerCase().includes(trimmed) ||
          p.categoryLabel.toLowerCase().includes(trimmed)
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    onNavigate?.();
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className="w-4 h-4 text-[#5A626E] absolute left-3.5 pointer-events-none"
          strokeWidth={2}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search challenge coins, collections, agencies..."
          aria-label="Search coins and collections"
          className="w-full h-11 pl-10 pr-8 text-sm text-[#101C2B] placeholder:text-[#5A626E] bg-white border border-white/20 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 text-[#5A626E] hover:text-[#101C2B]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {open && trimmed && (
        <div className="absolute right-0 left-0 mt-1.5 bg-white border border-[#252A31]/15 rounded-[4px] shadow-2xl z-50 overflow-hidden text-[#252A31]">
          {matches.length > 0 ? (
            <>
              <div className="divide-y divide-[#EEEEEE]">
                {matches.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setQuery('');
                      navigate(`/product/${product.slug}`);
                      onNavigate?.();
                    }}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-[#F8F8F7] transition-colors"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-11 h-11 object-cover bg-[#F8F8F7] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#101C2B] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#C49A4A] font-semibold">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#101C2B] bg-[#F8F8F7] hover:bg-[#EEEEEE] border-t border-[#EEEEEE]"
              >
                View all results for &ldquo;{query}&rdquo; →
              </button>
            </>
          ) : (
            <div className="p-4 text-xs text-[#5A626E]">
              No coins matched &ldquo;{query}&rdquo;. Try Police, Saint Michael, Military, or First Responder.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
