import { useEffect, useId, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { coinPreviewFadeVariant } from '../utils/motionVariants';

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

export default function Coin3DPreview({
  product,
  modelConfig,
  index = 0,
  animate = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const controllerRef = useRef(null);
  const slotId = useId();

  const [webglSupported] = useState(hasWebGL);
  const [readyId, setReadyId] = useState(null);
  const [failedId, setFailedId] = useState(null);

  const isInView = useInView(containerRef, { amount: 0.12 });
  const isModelReady = Boolean(modelConfig && readyId === product.id);
  const hasFailed = Boolean(failedId === product.id);
  const showFallbackImage = !webglSupported || !modelConfig || hasFailed;

  useEffect(() => {
    if (!isInView || !webglSupported || !modelConfig || !canvasRef.current) return;
    let cancelled = false;

    if (!controllerRef.current) {
      import('../utils/coinCardAnimator')
        .then(({ registerAnimatedCoinCard }) => {
          if (cancelled || !canvasRef.current) return;
          const staggerDelaySec = (index % 4) * 0.12;
          const ctrl = registerAnimatedCoinCard({
            slotId: `${product.id}-${slotId}`,
            modelConfig,
            canvas: canvasRef.current,
            staggerDelaySec,
            staticOnly: !animate,
            onModelReady: () => {
              if (!cancelled) setReadyId(product.id);
            },
            onLoadError: () => {
              if (!cancelled) setFailedId(product.id);
            },
          });
          controllerRef.current = ctrl;
          ctrl.setVisible(true);
        })
        .catch(() => {
          if (!cancelled) setFailedId(product.id);
        });
    } else {
      controllerRef.current.setVisible(true);
    }

    return () => {
      cancelled = true;
    };
  }, [isInView, webglSupported, modelConfig, product.id, slotId, index, animate]);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setVisible(isInView);
    }
  }, [isInView]);

  useEffect(() => {
    return () => {
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, [product.id]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#F5F4F0_68%,#E9E6DD_100%)] overflow-hidden ${className}`}
    >
      {/* Fallback image shown only if WebGL is unavailable/fails or while first mounting */}
      {showFallbackImage && (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
      )}

      {/* Real 3D Three.js Animated Coin Canvas (left-to-center roll + settle + continuous Y spin) */}
      {webglSupported && modelConfig && !hasFailed && (
        <motion.canvas
          ref={canvasRef}
          variants={coinPreviewFadeVariant}
          initial="hidden"
          animate={isModelReady ? 'visible' : 'hidden'}
          custom={0}
          aria-label={`${product.name} interactive 3D coin`}
          className="absolute inset-0 w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
}
