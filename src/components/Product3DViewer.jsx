import { Suspense, lazy, useMemo } from 'react';

const RealisticCoinViewer = lazy(() => import('./RealisticCoinViewer'));

export default function Product3DViewer({ product, modelConfig, className = '' }) {
  const cinematicCamera = useMemo(
    () => ({
      ...(modelConfig?.camera || {}),
      fov: 32,
      distance: modelConfig?.scale > 1.58 ? 6.2 : 5.9,
      minDistance: 3.4,
      maxDistance: 9.0,
      enableWheelZoom: true,
      initialDirection: modelConfig?.camera?.initialDirection || [0.24, 0.12, 0.96],
    }),
    [modelConfig]
  );

  const cinematicMaterial = useMemo(
    () => ({
      ...(modelConfig?.material || {}),
      allowFinishSwitch: false,
    }),
    [modelConfig]
  );

  if (!product || !modelConfig) return null;

  const isSilverTone =
    modelConfig.material?.preset === 'silver' ||
    modelConfig.material?.preset === 'antique-silver';

  return (
    <div
      className={`relative flex items-center justify-center w-[min(86vw,520px)] h-[min(86vw,520px)] sm:w-[min(76vw,580px)] sm:h-[min(76vw,580px)] ${className}`}
    >
      {/* Soft Studio Radial Light & Warm/Silver Ambient Glow Behind the Coin */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div
          className="w-[82%] h-[82%] rounded-full blur-3xl"
          style={{
            background: isSilverTone
              ? 'radial-gradient(circle, rgba(226, 234, 246, 0.24) 0%, rgba(208, 172, 105, 0.12) 45%, rgba(8, 14, 22, 0) 75%)'
              : 'radial-gradient(circle, rgba(218, 180, 106, 0.28) 0%, rgba(196, 154, 74, 0.12) 45%, rgba(8, 14, 22, 0) 75%)',
          }}
        />
      </div>

      {/* Centered, Uncluttered 3D Coin */}
      <Suspense fallback={null}>
        <RealisticCoinViewer
          key={product.id}
          variant="cinematic"
          autoRotate
          autoRotateSeconds={12}
          frontImage={modelConfig.frontImage}
          backImage={modelConfig.backImage}
          outline={modelConfig.outline}
          thickness={modelConfig.thickness}
          material={cinematicMaterial}
          camera={cinematicCamera}
          scale={modelConfig.scale}
          fallbackImage={product.image}
          alt={product.name}
        />
      </Suspense>
    </div>
  );
}
