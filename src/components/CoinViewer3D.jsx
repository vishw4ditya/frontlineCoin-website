import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  buildPhotorealCoin,
  COIN_METAL_PRESETS,
  createCoinStudioEnvironment,
} from '../utils/coinSurfacePBR';

const CAMERA_DIRS = {
  default: new THREE.Vector3(0.32, 0.16, 0.93).normalize(),
  front: new THREE.Vector3(0, 0.02, 1).normalize(),
  back: new THREE.Vector3(0, 0.02, -1).normalize(),
};

const DEFAULT_DISTANCE = 5.4;
const MIN_DISTANCE = 3.1;
const MAX_DISTANCE = 8.4;

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function CoinViewer3D({
  frontImage,
  backImage = null,
  frontCrop = null,
  backCrop = null,
  fallbackImage,
  alt = 'Challenge Coin 3D View',
  defaultMetal = 'silver',
  diameterInches = 2.25,
  allowMaterialSwitch = true,
  className = '',
}) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const transitionRef = useRef(null);
  const dirtyFramesRef = useRef(4);

  const [webglSupported] = useState(checkWebGLSupport);
  const [readyKey, setReadyKey] = useState(null);
  const [failedKey, setFailedKey] = useState(null);
  const [activeSide, setActiveSide] = useState('default');
  const [selectedMetal, setSelectedMetal] = useState(null);

  const resolvedDefaultMetal = COIN_METAL_PRESETS[defaultMetal] ? defaultMetal : 'silver';
  const metal =
    selectedMetal && COIN_METAL_PRESETS[selectedMetal]
      ? selectedMetal
      : resolvedDefaultMetal;
  const activeKey = `${frontImage || ''}|${backImage || ''}|${
    frontCrop ? `${frontCrop.x},${frontCrop.y},${frontCrop.size}` : ''
  }|${
    backCrop ? `${backCrop.x},${backCrop.y},${backCrop.size}` : ''
  }|${metal}|${diameterInches}`;
  const modelReady = readyKey === activeKey;
  const loadFailed = failedKey === activeKey;

  const markDirty = useCallback((frames = 6) => {
    dirtyFramesRef.current = Math.max(dirtyFramesRef.current, frames);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported || !frontImage) return;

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
    const envTarget = createCoinStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.copy(CAMERA_DIRS.default).multiplyScalar(DEFAULT_DISTANCE);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = MIN_DISTANCE;
    controls.maxDistance = MAX_DISTANCE;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 0.85;
    controls.target.set(0, 0, 0);
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      transitionRef.current = null;
      setActiveSide('custom');
      markDirty(20);
    };
    const onControlChange = () => {
      markDirty(12);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Studio three-point lighting + contact shadow
    const ambient = new THREE.AmbientLight('#FFFFFF', 0.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.85);
    keyLight.position.set(3.6, 4.6, 5.2);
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

    const rimLight = new THREE.DirectionalLight('#D4E3FA', 1.15);
    rimLight.position.set(-4.2, 2.4, -4.4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#FFEBD2', 0.65);
    fillLight.position.set(1.6, -3.4, 3.2);
    scene.add(fillLight);

    const shadowPlaneGeo = new THREE.CircleGeometry(3.2, 48);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.92;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    let coinAssembly = null;

    buildPhotorealCoin({
      frontImage,
      backImage,
      frontCrop,
      backCrop,
      metal,
      diameterInches,
    })
      .then((built) => {
        if (cancelled) {
          built.dispose();
          return;
        }
        coinAssembly = built;
        scene.add(built.root);
        setReadyKey(activeKey);
        markDirty(6);
      })
      .catch(() => {
        if (!cancelled) setFailedKey(activeKey);
      });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      markDirty(4);
    });
    resizeObserver.observe(container);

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
        offsetVec.copy(camera.position).sub(controls.target);
        sphCur.setFromVector3(offsetVec);
        sphTarget.setFromVector3(tr.dir.clone().multiplyScalar(tr.distance));

        const dTheta = Math.atan2(
          Math.sin(sphTarget.theta - sphCur.theta),
          Math.cos(sphTarget.theta - sphCur.theta)
        );
        const alpha = Math.min(1, dt * 8.5);
        sphCur.theta += dTheta * alpha;
        sphCur.phi = THREE.MathUtils.lerp(sphCur.phi, sphTarget.phi, alpha);
        sphCur.radius = THREE.MathUtils.lerp(sphCur.radius, sphTarget.radius, alpha);

        camera.position.copy(controls.target).add(offsetVec.setFromSpherical(sphCur));
        markDirty(2);

        if (
          Math.abs(dTheta) < 0.004 &&
          Math.abs(sphCur.phi - sphTarget.phi) < 0.004 &&
          Math.abs(sphCur.radius - sphTarget.radius) < 0.02
        ) {
          camera.position
            .copy(controls.target)
            .addScaledVector(tr.dir, tr.distance);
          transitionRef.current = null;
        }
      }

      const controlsMoved = controls.update();
      if (controlsMoved) {
        dirtyFramesRef.current = Math.max(dirtyFramesRef.current, 2);
      }

      if (dirtyFramesRef.current > 0) {
        dirtyFramesRef.current -= 1;
        renderer.render(scene, camera);
      }
    };

    tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
      if (coinAssembly) coinAssembly.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [frontImage, backImage, frontCrop, backCrop, metal, diameterInches, activeKey, webglSupported, markDirty]);

  const animateCameraTo = useCallback(
    (side, distance = null) => {
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!camera || !controls) return;

      const currentDist = camera.position.distanceTo(controls.target);
      const targetDist = distance ?? THREE.MathUtils.clamp(currentDist, MIN_DISTANCE, MAX_DISTANCE);
      transitionRef.current = {
        dir: CAMERA_DIRS[side] || CAMERA_DIRS.default,
        distance: targetDist,
      };
      setActiveSide(side);
      markDirty(12);
    },
    [markDirty]
  );

  const handleZoom = useCallback(
    (factor) => {
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!camera || !controls) return;
      transitionRef.current = null;
      const offset = camera.position.clone().sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, MIN_DISTANCE, MAX_DISTANCE);
      offset.setLength(nextLen);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      markDirty(6);
    },
    [markDirty]
  );

  const metalOptions = useMemo(() => Object.values(COIN_METAL_PRESETS), []);
  const showFallback = !webglSupported || loadFailed || !modelReady;

  return (
    <div
      className={`relative w-full aspect-square overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#FFFFFF_0%,#F4F3EF_64%,#E6E2D8_100%)] border border-[#252A31]/10 ${className}`}
    >
      {/* Original Product Image as Loading & WebGL Fallback */}
      {showFallback && fallbackImage && (
        <img
          src={fallbackImage}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Interactive WebGL Viewport */}
      {webglSupported && !loadFailed && (
        <div
          ref={mountRef}
          role="img"
          aria-label={`${alt} interactive 3D view`}
          className={`w-full h-full touch-none select-none cursor-grab active:cursor-grabbing transition-opacity duration-300 ${
            modelReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Top-Left Studio Badge */}
      {webglSupported && !loadFailed && (
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#101C2B]/85 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-[0.14em]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D0AC69]" />
          <span>{modelReady ? 'Interactive 3D' : 'Loading 3D...'}</span>
        </div>
      )}

      {/* Top-Right Material Finish Selector */}
      {webglSupported && !loadFailed && modelReady && allowMaterialSwitch && (
        <div
          className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 p-1 rounded-[4px] bg-white/90 backdrop-blur-sm border border-[#252A31]/12 shadow-sm"
          role="group"
          aria-label="Metallic finish"
        >
          {metalOptions.map((preset) => {
            const active = metal === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedMetal(preset.id)}
                aria-pressed={active}
                title={`${preset.label} finish`}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-[3px] text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#101C2B] text-white'
                    : 'text-[#252A31] hover:bg-[#F3F2EE]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span className="hidden sm:inline">{preset.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Interactive Controls Bar */}
      {webglSupported && !loadFailed && modelReady && (
        <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div
            className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[4px] bg-white/92 backdrop-blur-sm border border-[#252A31]/12 shadow-sm"
            role="group"
            aria-label="Coin viewing angle"
          >
            <button
              type="button"
              onClick={() => animateCameraTo('front')}
              aria-pressed={activeSide === 'front'}
              className={`px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeSide === 'front'
                  ? 'bg-[#101C2B] text-white'
                  : 'text-[#101C2B] hover:bg-[#F3F2EE]'
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => animateCameraTo('back')}
              aria-pressed={activeSide === 'back'}
              title={backImage ? 'View back artwork' : 'View metallic reverse'}
              className={`px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeSide === 'back'
                  ? 'bg-[#101C2B] text-white'
                  : 'text-[#101C2B] hover:bg-[#F3F2EE]'
              }`}
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => animateCameraTo('default', DEFAULT_DISTANCE)}
              title="Reset viewing angle"
              aria-label="Reset viewing angle"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold uppercase tracking-wider text-[#5A626E] hover:text-[#101C2B] hover:bg-[#F3F2EE] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[4px] bg-white/92 backdrop-blur-sm border border-[#252A31]/12 shadow-sm">
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-1.5 rounded-[3px] text-[#101C2B] hover:bg-[#F3F2EE] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-1.5 rounded-[3px] text-[#101C2B] hover:bg-[#F3F2EE] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
