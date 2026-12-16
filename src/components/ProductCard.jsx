import { Link } from 'react-router-dom';
import { Box, Check, ShoppingCart, Star } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/useCart';
import { COIN_3D_CATALOG } from '../data/coin3dCatalog';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col justify-between">
      <div>
        {/* Oversized 1:1 Product Photography */}
        <Link
          to={`/product/${product.slug}`}
          className="relative block aspect-square bg-[#F8F8F7] overflow-hidden mb-4"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          {!product.inStock && (
            <span className="absolute top-3 left-3 bg-[#101C2B]/90 text-white text-[11px] font-semibold uppercase tracking-wider px-3 py-1">
              Sold Out
            </span>
          )}
          {COIN_3D_CATALOG[product.id] && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-[#101C2B]/85 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-[3px]">
              <Box className="w-3 h-3 text-[#D0AC69]" />
              <span>3D</span>
            </span>
          )}
        </Link>

        {/* Minimal Metadata */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C49A4A] mb-1.5">
          <span>{product.categoryLabel}</span>
          {product.verifiedRating && product.rating && (
            <span className="inline-flex items-center gap-1 text-[#252A31]">
              <Star className="w-3 h-3 text-[#C49A4A] fill-[#C49A4A]" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="font-serif-display text-lg font-bold text-[#101C2B] group-hover:text-[#C49A4A] leading-snug mb-2 transition-colors">
            {product.name}
          </h3>
        </Link>
      </div>

      {/* Price + Clean Add to Cart */}
      <div className="flex items-center justify-between pt-2 border-t border-[#252A31]/10">
        <span className="text-base font-bold text-[#252A31]">
          ${product.price.toFixed(2)}
        </span>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.inStock}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors rounded-[4px] ${
            !product.inStock
              ? 'bg-[#EEEEEE] text-[#5A626E] cursor-not-allowed'
              : justAdded
                ? 'bg-[#101C2B] text-white'
                : 'bg-[#101C2B] hover:bg-[#C49A4A] hover:text-[#101C2B] text-white cursor-pointer'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{product.inStock ? 'Add to Cart' : 'Sold Out'}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
