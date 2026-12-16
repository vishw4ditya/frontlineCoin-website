import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, Check, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/useCart';
import { useCartFlight } from '../context/useCartFlight';
import { useProductViewer } from '../context/useProductViewer';
import { COIN_3D_MODELS } from '../data/coinModels';
import Coin3DPreview from './Coin3DPreview';

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart();
  const cartFlight = useCartFlight();
  const { activeProductId, openViewer } = useProductViewer();
  const location = useLocation();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const previewRef = useRef(null);
  const [justAdded, setJustAdded] = useState(false);

  const modelConfig = COIN_3D_MODELS[product.id] || null;
  const isViewerOpen = activeProductId === product.id;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    const result = cartFlight
      ? cartFlight.launchCoinToCart({
          product,
          modelConfig,
          originElement: previewRef.current || cardRef.current,
          quantity: 1,
        })
      : { ok: addItem(product, 1) };

    if (!result.ok) {
      navigate('/account', {
        state: {
          from: `${location.pathname}${location.search}`,
          reason: 'cart',
        },
      });
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleView3D = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!modelConfig) return;
    openViewer(product, cardRef.current);
  };

  return (
    <article
      ref={cardRef}
      className={`group flex flex-col justify-between transition-all rounded-[6px] ${isViewerOpen ? 'ring-2 ring-[#C49A4A]/70' : ''
        }`}
    >
      <div>
        {/* 1:1 Studio-Lit 3D Coin Preview */}
        <Link
          ref={previewRef}
          to={`/product/${product.slug}`}
          className="relative block aspect-square bg-[#F8F8F7] overflow-hidden mb-4 rounded-[4px]"
        >
          <Coin3DPreview
            product={product}
            modelConfig={modelConfig}
            index={index}
            animate
          />

          {!product.inStock && (
            <span className="absolute top-3 left-3 z-10 bg-[#101C2B]/90 text-white text-[11px] font-semibold uppercase tracking-wider px-3 py-1">
              Sold Out
            </span>
          )}
          {modelConfig && (
            <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 bg-[#101C2B]/85 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-[3px]">
              <Box className="w-3 h-3 text-[#D0AC69]" />
              <span>3D</span>
            </span>
          )}
        </Link>

        {/* Category + Verified Rating */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C49A4A] mb-1.5">
          <span>{product.categoryLabel}</span>
          {product.verifiedRating && product.rating && (
            <span className="inline-flex items-center gap-1 text-[#252A31]">
              <Star className="w-3 h-3 text-[#C49A4A] fill-[#C49A4A]" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          )}
        </div>

        {/* Product Name */}
        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="font-serif-display text-lg font-bold text-[#101C2B] group-hover:text-[#C49A4A] leading-snug mb-2 transition-colors">
            {product.name}
          </h3>
        </Link>
      </div>

      {/* Price + View 3D + Add to Cart */}
      <div className="pt-2.5 border-t border-[#252A31]/10 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-[#252A31]">
            ${product.price.toFixed(2)}
          </span>
          <span className="text-[11px] font-medium text-[#5A626E]">{product.size}</span>
        </div>

        <div className="flex items-center gap-2">
          {modelConfig && (
            <button
              type="button"
              onClick={handleView3D}
              aria-expanded={isViewerOpen}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider rounded-[4px] border transition-colors cursor-pointer shrink-0 ${isViewerOpen
                ? 'bg-[#C49A4A] border-[#C49A4A] text-[#101C2B]'
                : 'bg-white border-[#252A31]/20 hover:border-[#C49A4A] text-[#101C2B]'
                }`}
            >
              <Box className={`w-3.5 h-3.5 ${isViewerOpen ? 'text-[#101C2B]' : 'text-[#C49A4A]'}`} />
              <span>{isViewerOpen ? 'Close 3D' : 'View 3D'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleAdd}
            onMouseEnter={() => cartFlight?.preloadFlightStage?.()}
            disabled={!product.inStock}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors rounded-[4px] ${!product.inStock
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
      </div>
    </article>
  );
}
