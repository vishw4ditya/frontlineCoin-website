import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  buildExtrudedCoinAssembly,
  COIN_MATERIAL_PRESETS,
  createRealisticStudioEnvironment,
} from '../utils/extrudedCoinBuilder';

const DEFAULT_CAMERA = {
  fov: 33,
  distance: 7.9,
  minDistance: 3.6,
  maxDistance: 10.8,
  initialDirection: [0.28, 0.09, 0.95],
};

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

export default function RealisticCoinViewer({
  frontImage,
  backImage,
  outline,
  thickness = 0.19,
  material = {},
  camera = {},
  scale = 1.55,
  variant = 'studio',
  autoRotate = false,
  autoRotateSeconds = 15,
  fallbackImage,
  alt = 'Realistic 3D Challenge Coin Prototype',
  className = '',
}) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const transitionRef = useRef(null);
  const dirtyFramesRef = useRef(4);

  const [webglSupported] = useState(hasWebGL);
  const [readyKey, setReadyKey] = useState(null);
  const [failedKey, setFailedKey] = useState(null);
  const [activeSide, setActiveSide] = useState('default');
  const [selectedPreset, setSelectedPreset] = useState(null);

  const camCfg = useMemo(
    () => ({
      fov: camera.fov ?? DEFAULT_CAMERA.fov,
      distance: camera.distance ?? DEFAULT_CAMERA.distance,
      minDistance: camera.minDistance ?? DEFAULT_CAMERA.minDistance,
      maxDistance: camera.maxDistance ?? DEFAULT_CAMERA.maxDistance,
      enableWheelZoom: camera.enableWheelZoom ?? true,
      initialDirection: camera.initialDirection ?? DEFAULT_CAMERA.initialDirection,
    }),
    [
      camera.fov,
      camera.distance,
      camera.minDistance,
      camera.maxDistance,
      camera.enableWheelZoom,
      camera.initialDirection,
    ]
  );

  const cameraDirs = useMemo(
    () => ({
      default: new THREE.Vector3(...camCfg.initialDirection).normalize(),
      front: new THREE.Vector3(0, 0.015, 1).normalize(),
      back: new THREE.Vector3(0, 0.015, -1).normalize(),
    }),
    [camCfg.initialDirection]
  );

  const basePreset = material.preset && COIN_MATERIAL_PRESETS[material.preset]
    ? material.preset
    : 'antique-gold';
  const activePreset =
    selectedPreset && COIN_MATERIAL_PRESETS[selectedPreset] ? selectedPreset : basePreset;

  const activeMaterial = useMemo(
    () => ({
      ...material,
      preset: activePreset,
    }),
    [material, activePreset]
  );

  const activeKey = `${frontImage || ''}|${backImage || ''}|${thickness}|${scale}|${activePreset}|${outline?.points?.length ?? (Array.isArray(outline) ? outline.length : 0)
    }`;
  const modelReady = readyKey === activeKey;
  const loadFailed = failedKey === activeKey;

  const markDirty = useCallback((frames = 6) => {
    dirtyFramesRef.current = Math.max(dirtyFramesRef.current, frames);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported || !frontImage || !outline) return;

    let cancelled = false;
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setFailedKey(activeKey);
      });
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = createRealisticStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const threeCam = new THREE.PerspectiveCamera(camCfg.fov, width / height, 0.1, 50);
    threeCam.position.copy(cameraDirs.default).multiplyScalar(camCfg.distance);
    cameraRef.current = threeCam;

    const controls = new OrbitControls(threeCam, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = camCfg.enableWheelZoom;
    controls.minDistance = camCfg.minDistance;
    controls.maxDistance = camCfg.maxDistance;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 0.85;
    controls.target.set(0, 0, 0);
    controls.update();
    controlsRef.current = controls;

    let isUserDragging = false;
    let resumeDelay = 0;
    let spinBlend = 0;
    let isInViewport = true;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onStart = () => {
      transitionRef.current = null;
      isUserDragging = true;
      spinBlend = 0;
      if (variant === 'studio') setActiveSide('custom');
      markDirty(18);
    };
    const onEnd = () => {
      isUserDragging = false;
      resumeDelay = 0.65;
    };
    const onChange = () => markDirty(10);
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);
    controls.addEventListener('change', onChange);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((e) => e.isIntersecting);
        if (isInViewport) markDirty(2);
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    // Controlled studio three-point lighting + subtle contact shadow
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.24));

    const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.85);
    keyLight.position.set(3.5, 4.5, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimColor =
      activePreset === 'silver' || activePreset === 'antique-silver' ? '#DCE8FA' : '#F4DFB6';
    const rimLight = new THREE.DirectionalLight(
      rimColor,
      variant === 'cinematic' ? 1.45 : 1.15
    );
    rimLight.position.set(-4.2, 2.4, -4.4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#FFEBD2', variant === 'cinematic' ? 0.78 : 0.65);
    fillLight.position.set(1.6, -3.4, 3.2);
    scene.add(fillLight);

    const isTransparentStage = variant === 'hero' || variant === 'cinematic';
    const shadowGeo = new THREE.CircleGeometry(3.2, 48);
    const shadowMat = new THREE.ShadowMaterial({ opacity: isTransparentStage ? 0 : 0.14 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.92;
    shadowPlane.receiveShadow = !isTransparentStage;
    scene.add(shadowPlane);

    let assembly = null;
    buildExtrudedCoinAssembly({
      frontImage,
      backImage,
      outline,
      thickness,
      material: activeMaterial,
      scale,
    })
      .then((built) => {
        if (cancelled) {
          built.dispose();
          return;
        }
        assembly = built;
        scene.add(built.root);
        setReadyKey(activeKey);
        markDirty(6);
      })
      .catch(() => {
        if (!cancelled) setFailedKey(activeKey);
      });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      threeCam.aspect = w / h;
      threeCam.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      markDirty(4);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    const sphCur = new THREE.Spherical();
    const sphTarget = new THREE.Spherical();
    const offsetVec = new THREE.Vector3();
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);

      const tr = transitionRef.current;
      if (tr) {
        offsetVec.copy(threeCam.position).sub(controls.target);
        sphCur.setFromVector3(offsetVec);
        sphTarget.setFromVector3(tr.dir.clone().multiplyScalar(tr.distance));

        const dTheta = Math.atan2(
          Math.sin(sphTarget.theta - sphCur.theta),
          Math.cos(sphTarget.theta - sphCur.theta)
        );
        const alpha = Math.min(1, dt * 8.5);
        sphCur.theta += dTheta * alpha;
        sphCur.phi = THREE.MathUtils.lerp(sphCur.phi, sphTarget.phi, alpha);
        sphCur.radius = THREE.MathUtils.lerp(sphCur.radius, tr.distance, alpha);

        threeCam.position.copy(controls.target).add(offsetVec.setFromSpherical(sphCur));
        markDirty(2);

        if (
          Math.abs(dTheta) < 0.004 &&
          Math.abs(sphCur.phi - sphTarget.phi) < 0.004 &&
          Math.abs(sphCur.radius - tr.distance) < 0.02
        ) {
          threeCam.position.copy(controls.target).addScaledVector(tr.dir, tr.distance);
          transitionRef.current = null;
        }
      }

      if (
        autoRotate &&
        !reducedMotion &&
        isInViewport &&
        assembly &&
        !isUserDragging &&
        !transitionRef.current
      ) {
        if (resumeDelay > 0) {
          resumeDelay = Math.max(0, resumeDelay - dt);
        } else {
          spinBlend = Math.min(1, spinBlend + dt * 2.4);
          const omega = (Math.PI * 2) / Math.max(4, autoRotateSeconds);
          assembly.root.rotation.y += omega * spinBlend * dt;
          markDirty(2);
        }
      }

      if (controls.update()) {
        dirtyFramesRef.current = Math.max(dirtyFramesRef.current, 2);
      }

      if (dirtyFramesRef.current > 0 && isInViewport) {
        dirtyFramesRef.current -= 1;
        renderer.render(scene, threeCam);
      }
    };

    tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      visibilityObserver.disconnect();
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      controls.removeEventListener('change', onChange);
      controls.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
      if (assembly) assembly.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    frontImage,
    backImage,
    outline,
    thickness,
    scale,
    activeMaterial,
    activePreset,
    activeKey,
    variant,
    autoRotate,
    autoRotateSeconds,
    camCfg,
    cameraDirs,
    webglSupported,
    markDirty,
  ]);

  const animateTo = useCallback(
    (side, distance = null) => {
      const threeCam = cameraRef.current;
      const controls = controlsRef.current;
      if (!threeCam || !controls) return;
      const curDist = threeCam.position.distanceTo(controls.target);
      transitionRef.current = {
        dir: cameraDirs[side] || cameraDirs.default,
        distance:
          distance ??
          THREE.MathUtils.clamp(curDist, camCfg.minDistance, camCfg.maxDistance),
      };
      setActiveSide(side);
      markDirty(12);
    },
    [cameraDirs, camCfg.minDistance, camCfg.maxDistance, markDirty]
  );

  const handleZoom = useCallback(
    (factor) => {
      const threeCam = cameraRef.current;
      const controls = controlsRef.current;
      if (!threeCam || !controls) return;
      transitionRef.current = null;
      const offset = threeCam.position.clone().sub(controls.target);
      offset.setLength(
        THREE.MathUtils.clamp(
          offset.length() * factor,
          camCfg.minDistance,
          camCfg.maxDistance
        )
      );
      threeCam.position.copy(controls.target).add(offset);
      controls.update();
      markDirty(6);
    },
    [camCfg.minDistance, camCfg.maxDistance, markDirty]
  );

  const presetList = useMemo(() => Object.values(COIN_MATERIAL_PRESETS), []);
  const allowSwitch = material.allowFinishSwitch !== false;
  const isHero = variant === 'hero';
  const isCinematic = variant === 'cinematic';
  const isTransparentStage = isHero || isCinematic;
  const showControls = variant === 'studio';
  const showFallback = isCinematic
    ? !webglSupported || loadFailed
    : !webglSupported || loadFailed || !modelReady;

  return (
    <div
      className={`relative w-full aspect-square ${isTransparentStage
        ? 'z-20 overflow-visible bg-transparent'
        : 'overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#FFFFFF_0%,#F4F3EF_64%,#E6E2D8_100%)] border border-[#252A31]/10'
        } ${className}`}
    >
      {showFallback && fallbackImage && (
        <div
          className={
            isTransparentStage
              ? 'absolute inset-0 flex items-center justify-center p-5'
              : 'absolute inset-0'
          }
        >
          <img
            src={fallbackImage}
            alt={alt}
            className={
              isTransparentStage
                ? 'w-full h-full rounded-full object-cover scale-[1.05] shadow-[0_30px_70px_rgba(0,0,0,0.75)]'
                : 'w-full h-full object-cover object-center'
            }
          />
        </div>
      )}

      {webglSupported && !loadFailed && (
        <div
          ref={mountRef}
          role="img"
          aria-label={`${alt} interactive 3D view`}
          className={`w-full h-full touch-none select-none cursor-grab active:cursor-grabbing transition-all duration-300 ease-out ${modelReady ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
        />
      )}

      {webglSupported && !loadFailed && modelReady && showControls && allowSwitch && (
        <div
          className={`absolute top-3.5 right-3.5 z-10 inline-flex flex-wrap items-center justify-end gap-1 p-1 rounded-[4px] backdrop-blur-sm shadow-sm max-w-[68%] ${isHero
            ? 'bg-[#101C2B]/85 border border-[#C49A4A]/25'
            : 'bg-white/90 border border-[#252A31]/12'
            }`}
          role="group"
          aria-label="Metallic finish"
        >
          {presetList.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPreset(preset.id)}
                aria-pressed={active}
                title={preset.label}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[3px] text-[10px] font-semibold transition-colors cursor-pointer ${active
                  ? isHero
                    ? 'bg-[#C49A4A] text-[#101C2B]'
                    : 'bg-[#101C2B] text-white'
                  : isHero
                    ? 'text-white/85 hover:bg-white/10'
                    : 'text-[#252A31] hover:bg-[#F3F2EE]'
                  }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span className="hidden md:inline">{preset.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {webglSupported && !loadFailed && modelReady && showControls && (
        <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div
            className={`pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[4px] backdrop-blur-sm shadow-sm ${isHero
              ? 'bg-[#101C2B]/85 border border-[#C49A4A]/25'
              : 'bg-white/92 border border-[#252A31]/12'
              }`}
            role="group"
            aria-label="Coin viewing angle"
          >
            <button
              type="button"
              onClick={() => animateTo('front')}
              aria-pressed={activeSide === 'front'}
              className={`px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${activeSide === 'front'
                ? isHero
                  ? 'bg-[#C49A4A] text-[#101C2B]'
                  : 'bg-[#101C2B] text-white'
                : isHero
                  ? 'text-white/85 hover:bg-white/10'
                  : 'text-[#101C2B] hover:bg-[#F3F2EE]'
                }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => animateTo('back')}
              aria-pressed={activeSide === 'back'}
              className={`px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${activeSide === 'back'
                ? isHero
                  ? 'bg-[#C49A4A] text-[#101C2B]'
                  : 'bg-[#101C2B] text-white'
                : isHero
                  ? 'text-white/85 hover:bg-white/10'
                  : 'text-[#101C2B] hover:bg-[#F3F2EE]'
                }`}
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => animateTo('default', camCfg.distance)}
              title="Reset camera angle"
              aria-label="Reset camera angle"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${isHero
                ? 'text-white/75 hover:text-white hover:bg-white/10'
                : 'text-[#5A626E] hover:text-[#101C2B] hover:bg-[#F3F2EE]'
                }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div
            className={`pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[4px] backdrop-blur-sm shadow-sm ${isHero
              ? 'bg-[#101C2B]/85 border border-[#C49A4A]/25'
              : 'bg-white/92 border border-[#252A31]/12'
              }`}
          >
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              aria-label="Zoom in"
              title="Zoom in"
              className={`p-1.5 rounded-[3px] transition-colors cursor-pointer ${isHero
                ? 'text-white/85 hover:bg-white/10'
                : 'text-[#101C2B] hover:bg-[#F3F2EE]'
                }`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              aria-label="Zoom out"
              title="Zoom out"
              className={`p-1.5 rounded-[3px] transition-colors cursor-pointer ${isHero
                ? 'text-white/85 hover:bg-white/10'
                : 'text-[#101C2B] hover:bg-[#F3F2EE]'
                }`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
