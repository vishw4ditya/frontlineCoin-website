import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CartFlightContext } from '../context/useCartFlight';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

const CartCoinFlightStage = lazy(() => import('./CartCoinFlightStage'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function CartCoinFlightController({ children }) {
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const [stageMounted, setStageMounted] = useState(false);
  const queueRef = useRef([]);
  const drainFnRef = useRef(null);
  const flushFnRef = useRef(null);
  const seqRef = useRef(0);

  const registerDrain = useCallback((fn) => {
    drainFnRef.current = fn;
  }, []);

  const registerFlush = useCallback((fn) => {
    flushFnRef.current = fn;
  }, []);

  const preloadFlightStage = useCallback(() => {
    if (typeof window === 'undefined') return;
    setStageMounted(true);
  }, []);

  // Flush any in-flight additions immediately if user navigates straight to cart or checkout
  useEffect(() => {
    if (location.pathname === '/cart' || location.pathname === '/checkout') {
      while (queueRef.current.length > 0) {
        const queued = queueRef.current.shift();
        queued?.commitArrival?.();
      }
      flushFnRef.current?.();
    }
  }, [location.pathname]);

  // Safety net: ensure no queued item is dropped on unmount
  useEffect(() => {
    const pendingQueue = queueRef.current;
    return () => {
      while (pendingQueue.length > 0) {
        const queued = pendingQueue.shift();
        queued?.commitArrival?.();
      }
    };
  }, []);

  const launchCoinToCart = useCallback(
    ({ product, modelConfig, originElement, quantity = 1, onArrivalComplete }) => {
      if (!product || !product.inStock) {
        return { launched: false, ok: false };
      }

      if (!isAuthenticated) {
        const ok = addItem(product, quantity);
        return { launched: false, ok };
      }

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const originRect = originElement?.getBoundingClientRect?.() || null;

      if (
        reducedMotion ||
        !modelConfig ||
        !hasWebGL() ||
        !originRect ||
        originRect.width <= 0 ||
        originRect.height <= 0
      ) {
        const ok = addItem(product, quantity);
        onArrivalComplete?.();
        return { launched: false, ok };
      }

      const id = ++seqRef.current;
      const job = {
        id,
        product,
        modelConfig,
        originRect: {
          left: originRect.left,
          top: originRect.top,
          width: originRect.width,
          height: originRect.height,
        },
        quantity,
        elapsed: 0,
        assembly: null,
        committed: false,
        commitArrival: () => {
          if (job.committed) return;
          job.committed = true;
          addItem(product, quantity);
          onArrivalComplete?.();
        },
      };

      queueRef.current.push(job);
      setStageMounted(true);
      drainFnRef.current?.();

      return { launched: true, ok: true };
    },
    [addItem, isAuthenticated]
  );

  return (
    <CartFlightContext.Provider value={{ launchCoinToCart, preloadFlightStage }}>
      {children}
      {stageMounted && (
        <Suspense fallback={null}>
          <CartCoinFlightStage
            queueRef={queueRef}
            registerDrain={registerDrain}
            registerFlush={registerFlush}
          />
        </Suspense>
      )}
    </CartFlightContext.Provider>
  );
}
