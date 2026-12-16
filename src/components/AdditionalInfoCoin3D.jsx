import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { motion, useInView } from 'framer-motion';
import { COIN_3D_MODELS } from '../data/coinModels';
import {
  buildExtrudedCoinAssembly,
  createRealisticStudioEnvironment,
} from '../utils/extrudedCoinBuilder';
import { computeLogoToCoinState } from '../utils/logoCoinFlightPhysics';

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

function measureBrandLogoOrigin(vw) {
  const el =
    document.querySelector('[data-brand-logo-header] img') ||
    document.querySelector('[data-brand-logo-header]') ||
    document.querySelector('header img[alt*="Frontline"]');

  if (!el) {
    return { x: Math.min(vw * 0.14, 140), y: 40 };
  }

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: Math.min(vw * 0.14, 140), y: 40 };
  }

  return {
    x: rect.left + rect.width * 0.5,
    y: Math.max(24, rect.top + rect.height * 0.5),
  };
}

export default function AdditionalInfoCoin3D({
  modelId = '2254',
  fallbackImage = '/images/live/product-2254-1.jpg',
  alt = 'Saint Michael Police Protection Challenge Coin 3D View',
  copySelector = '[data-additional-info-copy]',
}) {
  const stageRef = useRef(null);
  const cardMountRef = useRef(null);
  const portalWrapperRef = useRef(null);
  const portalMountRef = useRef(null);

  const [webglSupported] = useState(hasWebGL);
  const [modelReady, setModelReady] = useState(false);
  const [landed, setLanded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const isInView = useInView(stageRef, { amount: 0.25 });
  const isInViewRef = useRef(isInView);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    isInViewRef.current = isInView;
    if (isInView) {
      hasTriggeredRef.current = true;
    }
  }, [isInView]);

  const modelConfig = COIN_3D_MODELS[modelId] || COIN_3D_MODELS['2254'];

  useEffect(() => {
    const stageEl = stageRef.current;
    const cardMount = cardMountRef.current;
    const portalWrapper = portalWrapperRef.current;
    const portalMount = portalMountRef.current;

    if (!stageEl || !cardMount || !webglSupported || !modelConfig) return;

    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initialIsMobile = window.innerWidth < 768;
    const camFov = 34;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setLoadFailed(true);
      });
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, initialIsMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const envTarget = createRealisticStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(camFov, 4 / 3, 0.1, 80);

    // Controlled studio lighting matching Frontline's dark navy, silver and gold palette
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.26));

    const keyLight = new THREE.DirectionalLight('#FFF8EC', 1.9);
    keyLight.position.set(3.6, 5.2, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.0;
    keyLight.shadow.camera.right = 3.0;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.0;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimSilver = new THREE.DirectionalLight('#DCE8FC', 1.45);
    rimSilver.position.set(-4.2, 2.8, -4.2);
    scene.add(rimSilver);

    const fillGold = new THREE.DirectionalLight('#F2DCAC', 0.72);
    fillGold.position.set(1.8, -3.2, 3.4);
    scene.add(fillGold);

    // Subtle soft contact shadow in the studio box beneath the resting coin
    const shadowGeo = new THREE.CircleGeometry(1.72, 48);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0 });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.62;
    shadowDisc.receiveShadow = true;
    scene.add(shadowDisc);

    // Track which host currently owns the single WebGL canvas: 'portal' during flight, 'card' when settled
    let attachedTo = reducedMotion || !portalMount || !portalWrapper ? 'card' : 'portal';
    let lastRenderW = 0;
    let lastRenderH = 0;

    const attachToPortalAndSyncCamera = (stageRect) => {
      if (!portalWrapper || !portalMount) return;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const isMobileNow = vw < 768;
      const camZ = isMobileNow ? 7.2 : 6.75;

      if (renderer.domElement.parentNode !== portalMount) {
        portalMount.innerHTML = '';
        portalMount.appendChild(renderer.domElement);
      }
      portalWrapper.style.display = 'block';

      if (lastRenderW !== vw || lastRenderH !== vh) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileNow ? 1.5 : 2));
        renderer.setSize(vw, vh, false);
        lastRenderW = vw;
        lastRenderH = vh;
      }

      const cardW = Math.max(stageRect.width, 1);
      const cardH = Math.max(stageRect.height, 1);
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(cardW, cardH, -stageRect.left, -stageRect.top, vw, vh);
      attachedTo = 'portal';
    };

    const attachToCardAndSyncCamera = (stageRect) => {
      const cardW = Math.max(Math.round(stageRect.width), 320);
      const cardH = Math.max(Math.round(stageRect.height), 240);
      const isMobileNow = window.innerWidth < 768;
      const camZ = isMobileNow ? 7.2 : 6.75;

      if (portalWrapper) {
        portalWrapper.style.display = 'none';
      }
      if (renderer.domElement.parentNode !== cardMount) {
        cardMount.innerHTML = '';
        cardMount.appendChild(renderer.domElement);
      }

      if (lastRenderW !== cardW || lastRenderH !== cardH) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileNow ? 1.5 : 2));
        renderer.setSize(cardW, cardH, false);
        lastRenderW = cardW;
        lastRenderH = cardH;
      }

      camera.clearViewOffset();
      camera.aspect = cardW / cardH;
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      attachedTo = 'card';
    };

    const initialRect = stageEl.getBoundingClientRect();
    if (attachedTo === 'card') {
      attachToCardAndSyncCamera(initialRect);
    } else {
      portalWrapper.style.display = 'none';
      portalMount.appendChild(renderer.domElement);
    }

    let assembly = null;
    buildExtrudedCoinAssembly({
      frontImage: modelConfig.frontImage,
      backImage: modelConfig.backImage,
      outline: modelConfig.outline,
      thickness: modelConfig.thickness,
      material: modelConfig.material,
      scale: initialIsMobile ? modelConfig.scale * 0.92 : modelConfig.scale,
      faceTexSize: initialIsMobile ? 512 : 768,
    })
      .then((built) => {
        if (cancelled) {
          built.dispose();
          return;
        }
        assembly = built;
        scene.add(built.root);
        setModelReady(true);
        if (reducedMotion) {
          setLanded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    const ro = new ResizeObserver(() => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (attachedTo === 'card') {
        attachToCardAndSyncCamera(rect);
        if (assembly && reducedMotion) {
          renderer.render(scene, camera);
        }
      } else if (hasTriggeredRef.current) {
        attachToPortalAndSyncCamera(rect);
      }
    });
    ro.observe(stageEl);

    let elapsedSec = 0;
    let lastNow = 0;
    let renderedReduced = false;
    let notifiedLanded = reducedMotion;
    let rafId = 0;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      if (!assembly || !hasTriggeredRef.current) return;
      if (!isInViewRef.current && notifiedLanded) return;
      if (reducedMotion && renderedReduced) return;

      elapsedSec += dt;

      const vw = window.innerWidth || 1280;
      const isMobileNow = vw < 768;
      const camZ = isMobileNow ? 7.2 : 6.75;
      const stageRect = stageEl.getBoundingClientRect();
      const originScreen = measureBrandLogoOrigin(vw);
      const copyEl = document.querySelector(copySelector);
      const textRect = copyEl ? copyEl.getBoundingClientRect() : null;

      const state = computeLogoToCoinState(elapsedSec, {
        originScreen,
        targetRect: stageRect,
        textRect,
        cameraFovDeg: camFov,
        cameraZ: camZ,
        isMobile: isMobileNow,
        reducedMotion,
      });

      if (state.isFlightActive) {
        attachToPortalAndSyncCamera(stageRect);
        if (portalMount) {
          portalMount.style.opacity = String(state.opacity);
        }
      } else {
        if (attachedTo !== 'card') {
          attachToCardAndSyncCamera(stageRect);
        }
        if (!notifiedLanded) {
          notifiedLanded = true;
          setLanded(true);
        }
      }

      assembly.root.position.set(state.posX, state.posY, state.posZ);
      assembly.root.rotation.set(state.rotX, state.rotY, state.rotZ);
      assembly.root.scale.setScalar(state.meshScale);

      shadowDisc.scale.set(state.shadowScale, state.shadowScale, 1);
      shadowMat.opacity = state.shadowOpacity;

      renderer.render(scene, camera);

      if (reducedMotion) {
        renderedReduced = true;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (assembly) assembly.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [copySelector, modelConfig, webglSupported]);

  const showFallback = !webglSupported || loadFailed;

  const flightPortal =
    !showFallback && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={portalWrapperRef}
            aria-hidden="true"
            className="fixed inset-0 z-[60] pointer-events-none select-none overflow-visible"
            style={{ display: 'none' }}
          >
            <div ref={portalMountRef} className="w-full h-full" style={{ opacity: 0 }} />
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {flightPortal}
      <div
        ref={stageRef}
        className="relative w-full aspect-[4/3] overflow-visible pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Dark Navy Studio Frame Replacing Static Coin Image */}
        <div className="absolute inset-0 rounded-[4px] bg-[radial-gradient(circle_at_50%_48%,#1B2D44_0%,#101C2B_72%,#0A131E_100%)] overflow-hidden">
          {/* Subtle Silver & Gold Studio Ambient Glow */}
          <motion.div
            initial={{ opacity: 0.35, scale: 0.92 }}
            animate={{
              opacity: landed ? 1 : isInView ? 0.65 : 0.35,
              scale: landed ? 1 : 0.94,
            }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div
              className="w-[78%] h-[78%] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(214, 226, 244, 0.22) 0%, rgba(208, 172, 105, 0.09) 46%, rgba(16, 28, 43, 0) 75%)',
              }}
            />
          </motion.div>

          {/* Fallback image only if WebGL is unavailable or texture load fails */}
          {showFallback && (
            <img
              src={fallbackImage}
              alt={alt}
              className="w-full h-full object-cover opacity-90"
            />
          )}
        </div>

        {/* Settled Resting Coin Canvas Host */}
        {!showFallback && (
          <motion.div
            ref={cardMountRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: modelReady ? 1 : 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-0 z-10"
          />
        )}
      </div>
    </>
  );
}
