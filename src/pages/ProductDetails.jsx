import { Suspense, lazy, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Check,
  ExternalLink,
  Image as ImageIcon,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { COIN_3D_MODELS } from '../data/coinModels';
import { useCart } from '../context/useCart';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';

const RealisticCoinViewer = lazy(() => import('../components/RealisticCoinViewer'));
const AdditionalInfoCoin3D = lazy(() => import('../components/AdditionalInfoCoin3D'));

function computeStudioCamera(modelConfig) {
  if (!modelConfig) return undefined;
  const pts = modelConfig.outline?.points ?? (Array.isArray(modelConfig.outline) ? modelConfig.outline : []);
  let maxExtent = 1.0;
  for (const [x, y] of pts) {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    if (ax > maxExtent) maxExtent = ax;
    if (ay > maxExtent) maxExtent = ay;
  }
  const fov = modelConfig.camera?.fov ?? 33;
  const scale = modelConfig.scale ?? 1.55;
  // Frame coin at ~67% of the 1:1 studio viewer so top/bottom controls and contact shadow stay clear
  const distance = Number(
    ((maxExtent * scale) / (0.67 * Math.tan((fov * Math.PI) / 360))).toFixed(2)
  );
  return {
    ...(modelConfig.camera || {}),
    fov,
    distance,
    minDistance: 3.6,
    maxDistance: Math.max(11.0, Number((distance * 1.35).toFixed(2))),
    initialDirection: [0.28, 0.09, 0.95],
  };
}

export default function ProductDetails() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  return <ProductDetailsContent key={product.id} product={product} />;
}

function ProductDetailsContent({ product }) {
  const { addItem } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const variants = product.variants?.length ? product.variants : [product.finish];
  const modelConfig = COIN_3D_MODELS[product.id] || null;
  const studioCamera = useMemo(() => computeStudioCamera(modelConfig), [modelConfig]);
  const has3DView = Boolean(modelConfig);

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [viewMode, setViewMode] = useState(has3DView ? '3d' : 'photo');
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [customNote, setCustomNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    if (!product.inStock) return;
    const ok = addItem(
      {
        ...product,
        size: `${product.size} • ${selectedVariant}${customNote ? ` (${customNote})` : ''}`,
      },
      quantity
    );
    if (!ok) {
      navigate('/account', {
        state: {
          from: `${location.pathname}${location.search}`,
          reason: 'cart',
        },
      });
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <main className="bg-white">
      {/* Breadcrumb */}
      <div className="bg-[#F8F8F7] border-b border-[#252A31]/10">
        <div className="site-container py-4 flex flex-wrap items-center gap-2 text-xs text-[#5A626E]">
          <Link to="/" className="hover:text-[#C49A4A]">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#C49A4A]">
            Shop Coins
          </Link>
          <span>/</span>
          <span className="text-[#101C2B] font-semibold truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Split Section */}
      <section className="py-12 sm:py-20 border-b border-[#252A31]/10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Interactive 3D Coin Prototype / Viewer + 1:1 Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            {has3DView && (
              <div className="inline-flex items-center gap-1 p-1 rounded-[4px] bg-[#F8F8F7] border border-[#252A31]/12">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  aria-pressed={viewMode === '3d'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[3px] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${viewMode === '3d'
                    ? 'bg-[#101C2B] text-white'
                    : 'text-[#5A626E] hover:text-[#101C2B]'
                    }`}
                >
                  <Box className="w-3.5 h-3.5 text-[#C49A4A]" />
                  <span>3D View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  aria-pressed={viewMode === 'photo'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[3px] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${viewMode === 'photo'
                    ? 'bg-[#101C2B] text-white'
                    : 'text-[#5A626E] hover:text-[#101C2B]'
                    }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#C49A4A]" />
                  <span>Photos</span>
                </button>
              </div>
            )}

            {has3DView && viewMode === '3d' ? (
              <Suspense
                fallback={
                  <div className="aspect-square bg-[#F8F8F7] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                }
              >
                <RealisticCoinViewer
                  key={product.id}
                  frontImage={modelConfig.frontImage}
                  backImage={modelConfig.backImage}
                  outline={modelConfig.outline}
                  thickness={modelConfig.thickness}
                  material={modelConfig.material}
                  camera={studioCamera}
                  scale={modelConfig.scale}
                  fallbackImage={product.image}
                  alt={product.name}
                />
              </Suspense>
            ) : (
              <div className="aspect-square bg-[#F8F8F7] overflow-hidden">
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => {
                      setSelectedImage(imgUrl);
                      if (has3DView) setViewMode('photo');
                    }}
                    className={`aspect-square overflow-hidden bg-[#F8F8F7] border-2 transition-colors cursor-pointer ${viewMode === 'photo' && selectedImage === imgUrl
                      ? 'border-[#C49A4A]'
                      : 'border-transparent hover:border-[#252A31]/30'
                      }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} angle ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details, Variants, Customization & Add to Cart */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
                {product.categoryLabel}
              </p>
              <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#101C2B] leading-[1.1] mb-4">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-2xl sm:text-3xl font-bold text-[#101C2B]">
                  ${product.price.toFixed(2)}
                </span>

                {product.verifiedRating && product.rating && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#252A31]">
                    <Star className="w-4 h-4 text-[#C49A4A] fill-[#C49A4A]" />
                    <strong>{product.rating.toFixed(1)}</strong>
                    <span className="text-[#5A626E]">({product.reviewCount} verified)</span>
                  </span>
                )}

                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-[4px] ${product.inStock
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-red-50 text-red-700'
                    }`}
                >
                  {product.inStock ? 'In Stock' : 'Sold Out'}
                </span>
              </div>
            </div>

            <p className="text-base text-[#5A626E] leading-relaxed">
              {product.description}
            </p>

            {/* Variants */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-2.5">
                Finish / Edition
              </label>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-4 py-2.5 text-xs font-semibold border rounded-[4px] cursor-pointer transition-colors ${selectedVariant === v
                      ? 'border-[#101C2B] bg-[#101C2B] text-white'
                      : 'border-[#252A31]/20 text-[#252A31] hover:border-[#C49A4A]'
                      }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Customization / Engraving Note */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-2">
                Optional Gift Note or Agency Reference
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Optional unit, badge number, or packaging note..."
                className="w-full h-11 px-4 text-sm bg-[#F8F8F7] border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
              />
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="inline-flex items-center border border-[#252A31]/20 rounded-[4px] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 h-full text-lg font-semibold hover:bg-[#F8F8F7]"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-5 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-4 h-full text-lg font-semibold hover:bg-[#F8F8F7]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-8 h-12 rounded-[4px] text-sm font-bold uppercase tracking-wider transition-colors ${!product.inStock
                  ? 'bg-[#EEEEEE] text-[#5A626E] cursor-not-allowed'
                  : added
                    ? 'bg-[#101C2B] text-white'
                    : 'bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] cursor-pointer'
                  }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>{product.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                  </>
                )}
              </button>

              {product.liveUrl && (
                <a
                  href={product.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 h-12 border border-[#252A31]/20 hover:border-[#C49A4A] rounded-[4px] text-xs font-semibold text-[#101C2B]"
                >
                  <span>Official Store Page</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C49A4A]" />
                </a>
              )}
            </div>

            {/* Specifications Table */}
            <div className="pt-6 border-t border-[#252A31]/10 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#EEEEEE]">
                <span className="text-[#5A626E]">Dimensions</span>
                <span className="font-semibold text-[#101C2B]">{product.size}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EEEEEE]">
                <span className="text-[#5A626E]">Metal Finish</span>
                <span className="font-semibold text-[#101C2B]">{product.finish}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#5A626E]">Shipping</span>
                <span className="font-semibold text-[#101C2B]">Free on orders $75+</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8F8F7] p-4 text-xs text-[#5A626E]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C49A4A] shrink-0" />
                <span>Fast dispatch from Maryland, USA</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C49A4A] shrink-0" />
                <span>Approved U.S. Federal Vendor</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Specifications & Animated 3D Showcase */}
      <section className="relative py-16 sm:py-24 bg-[#F8F8F7] border-b border-[#252A31]/10 overflow-x-clip">
        <div className="site-container relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div data-additional-info-copy className="relative z-10 lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
              Additional Information
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
              Want This Coin Customized With Your Agency Crest?
            </h2>
            <p className="text-base text-[#5A626E] leading-relaxed">
              Frontline Coins USA produces custom agency runs starting at low minimums with complimentary artwork revisions, no mold fees, and dedicated U.S. support.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/design-your-coin"
                className="inline-flex items-center px-6 py-3.5 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Design Your Own Coin in 3D →
              </Link>
              <Link
                to="/get-a-quote"
                className="inline-flex items-center px-6 py-3.5 bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Request Custom Run Quote
              </Link>
            </div>
          </div>
          <div className="relative z-0 lg:col-span-6">
            <Suspense
              fallback={
                <div className="aspect-[4/3] rounded-[4px] bg-[radial-gradient(circle_at_50%_48%,#1B2D44_0%,#101C2B_72%,#0A131E_100%)]" />
              }
            >
              <AdditionalInfoCoin3D
                key={product.id}
                modelId={modelConfig ? product.id : '2254'}
                fallbackImage={gallery[1] || gallery[0]}
                alt={`${product.name} 3D view`}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="py-16 sm:py-24">
        <div className="site-container">
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-serif-display text-3xl font-bold text-[#101C2B]">
              More Challenge Coins
            </h2>
            <Link to="/shop" className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {related.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 0.04}>
                <ProductCard product={p} index={idx} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
