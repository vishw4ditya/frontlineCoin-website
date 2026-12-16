import { useEffect, useRef, useState } from 'react';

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

export default function Coin3DPreview({ product, modelConfig, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglSupported] = useState(hasWebGL);
  const [visible, setVisible] = useState(false);
  const [readyId, setReadyId] = useState(null);

  const previewReady = Boolean(modelConfig && readyId === product.id);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !webglSupported || !modelConfig) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [webglSupported, modelConfig]);

  useEffect(() => {
    if (!visible || !webglSupported || !modelConfig) return;
    let cancelled = false;

    import('../utils/coinPreviewRenderer')
      .then(({ renderCoinPreviewCanvas }) => renderCoinPreviewCanvas(modelConfig))
      .then((renderedCanvas) => {
        if (cancelled) return;
        const target = canvasRef.current;
        if (target) {
          target.width = renderedCanvas.width;
          target.height = renderedCanvas.height;
          const ctx = target.getContext('2d');
          ctx.clearRect(0, 0, target.width, target.height);
          ctx.drawImage(renderedCanvas, 0, 0);
        }
        setReadyId(product.id);
      })
      .catch(() => {
        // Keep original product image fallback on error
      });

    return () => {
      cancelled = true;
    };
  }, [visible, webglSupported, modelConfig, product.id]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#F5F4F0_68%,#E9E6DD_100%)] overflow-hidden ${className}`}
    >
      {/* Original product photo as instant placeholder & WebGL fallback */}
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
          previewReady ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Real 3D studio-lit extruded coin preview canvas */}
      {webglSupported && modelConfig && (
        <canvas
          ref={canvasRef}
          aria-label={`${product.name} 3D preview`}
          className={`absolute inset-0 w-full h-full object-contain transition-all duration-500 ease-out group-hover:scale-[1.03] ${
            previewReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      )}
    </div>
  );
}
