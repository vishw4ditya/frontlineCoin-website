import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ProductViewerContext } from '../context/useProductViewer';
import { COIN_3D_MODELS } from '../data/coinModels';
import Product3DViewer from './Product3DViewer';

export function ProductViewerController({ children }) {
  const [active, setActive] = useState(null);
  const pointerDownOnBackdropRef = useRef(false);
  const location = useLocation();
  const currentRouteKey = `${location.pathname}${location.search}`;

  const closeViewer = useCallback(() => {
    setActive(null);
  }, []);

  const openViewer = useCallback(
    (product) => {
      if (!product || !COIN_3D_MODELS[product.id]) return;
      setActive((prev) => {
        if (prev && prev.product.id === product.id && prev.routeKey === currentRouteKey) {
          return null;
        }
        return { product, routeKey: currentRouteKey };
      });
    },
    [currentRouteKey]
  );

  const isViewerVisible = Boolean(active && active.routeKey === currentRouteKey);

  useEffect(() => {
    if (!isViewerVisible) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeViewer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isViewerVisible, closeViewer]);

  const activeModel = isViewerVisible && active ? COIN_3D_MODELS[active.product.id] : null;

  return (
    <ProductViewerContext.Provider
      value={{
        activeProductId: isViewerVisible && active ? active.product.id : null,
        openViewer,
        closeViewer,
      }}
    >
      {children}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isViewerVisible && active && activeModel && (
              <motion.div
                key="cinematic-3d-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                onPointerDown={(e) => {
                  pointerDownOnBackdropRef.current = e.target === e.currentTarget;
                }}
                onClick={(e) => {
                  if (pointerDownOnBackdropRef.current && e.target === e.currentTarget) {
                    closeViewer();
                  }
                  pointerDownOnBackdropRef.current = false;
                }}
                role="dialog"
                aria-modal="true"
                aria-label={`${active.product.name} 3D showcase`}
                style={{
                  backgroundColor: 'rgba(8, 14, 22, 0.45)',
                  backdropFilter: 'blur(10px) brightness(0.88)',
                  WebkitBackdropFilter: 'blur(10px) brightness(0.88)',
                }}
                className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8 overscroll-contain"
              >
                {/* Minimal, Subtle Close Icon (Top-Right Corner Only) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeViewer();
                  }}
                  aria-label="Close 3D viewer"
                  className="fixed top-5 right-5 sm:top-7 sm:right-7 z-30 w-10 h-10 rounded-full bg-[#101C2B]/65 hover:bg-[#101C2B]/90 border border-white/15 hover:border-[#D0AC69]/50 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Centered Coin Stage (Stop propagation so dragging/clicking coin does not close) */}
                <motion.div
                  key={active.product.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex items-center justify-center"
                >
                  <Product3DViewer
                    product={active.product}
                    modelConfig={activeModel}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </ProductViewerContext.Provider>
  );
}
