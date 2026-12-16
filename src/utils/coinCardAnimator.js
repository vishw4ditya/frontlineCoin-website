import * as THREE from 'three';
import {
  buildExtrudedCoinAssembly,
  createRealisticStudioEnvironment,
} from './extrudedCoinBuilder.js';

export const ROLL_DURATION = 1.35;
export const SETTLE_DURATION = 0.42;
export const SPIN_PERIOD_SECONDS = 13.0;
const SPIN_OMEGA = (Math.PI * 2) / SPIN_PERIOD_SECONDS;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Pure delta-time physics state evaluator for the 4-stage product card animation:
 * 1) Initial off-left angled stance
 * 2) Physical roll from left to center (1:1 synchronized translation + clockwise Z wheel roll + Y turn)
 * 3) Gradual deceleration and subtle settle at center
 * 4) Continuous 360-degree vertical-axis rotation showing front, edge, and back
 */
export function computeCoinAnimationState(
  elapsedSec,
  { isMobile = false, reducedMotion = false } = {}
) {
  const xStart = isMobile ? -2.65 : -3.4;
  const initialRotZ = isMobile ? 1.72 : 2.25;
  const initialRotY = -0.62;
  const settleRotY = 0.22;
  const initialRotX = 0.14;
  const settleRotX = 0.08;

  if (reducedMotion) {
    return {
      phase: 'reduced',
      posX: 0,
      rotX: settleRotX,
      rotY: settleRotY,
      rotZ: 0,
      opacity: 1,
    };
  }

  if (elapsedSec <= 0) {
    return {
      phase: 'waiting',
      posX: xStart,
      rotX: initialRotX,
      rotY: initialRotY,
      rotZ: initialRotZ,
      opacity: 0,
    };
  }

  if (elapsedSec < ROLL_DURATION) {
    const u = elapsedSec / ROLL_DURATION;
    const p = Math.pow(u, 0.76);
    const s = p * p * (3 - 2 * p);
    return {
      phase: 'rolling',
      posX: xStart * (1 - s),
      rotX: lerp(initialRotX, settleRotX, s),
      rotY: lerp(initialRotY, settleRotY, s),
      rotZ: initialRotZ * (1 - s),
      opacity: Math.min(1, u / 0.14),
    };
  }

  if (elapsedSec < ROLL_DURATION + SETTLE_DURATION) {
    const v = (elapsedSec - ROLL_DURATION) / SETTLE_DURATION;
    const damp = Math.exp(-5.5 * v);
    const settleSwingY = damp * Math.sin(v * Math.PI * 1.5) * 0.032;
    const settleSwingZ = damp * Math.sin(v * Math.PI * 1.5) * 0.014;
    return {
      phase: 'settling',
      posX: 0,
      rotX: settleRotX,
      rotY: settleRotY + settleSwingY,
      rotZ: settleSwingZ,
      opacity: 1,
    };
  }

  const tSpin = elapsedSec - (ROLL_DURATION + SETTLE_DURATION);
  const rampDur = 0.48;
  const rampIntegral =
    tSpin < rampDur ? 0.5 * tSpin * (tSpin / rampDur) : tSpin - rampDur * 0.5;

  return {
    phase: 'spinning',
    posX: 0,
    rotX: settleRotX,
    rotY: settleRotY + SPIN_OMEGA * rampIntegral,
    rotZ: 0,
    opacity: 1,
  };
}

let sharedEngine = null;
const assemblyCache = new Map();
const assemblyPromises = new Map();
const activeSlots = new Map();
let rafId = 0;
let lastFrameMs = 0;

function getRenderResolution() {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return { canvasSize: 280, faceTexSize: 384, minIntervalMs: 28 };
  }
  return { canvasSize: 380, faceTexSize: 512, minIntervalMs: 16 };
}

function getSharedEngine() {
  if (sharedEngine) return sharedEngine;

  const { canvasSize } = getRenderResolution();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(canvasSize, canvasSize, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const envTarget = createRealisticStudioEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 50);
  camera.position.set(0, 0.08, 6.75);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight('#FFFFFF', 0.24));

  const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.85);
  keyLight.position.set(3.5, 4.5, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 2.5;
  keyLight.shadow.camera.bottom = -2.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#E2ECFC', 1.25);
  rimLight.position.set(-4.2, 2.4, -4.4);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight('#FFEBD2', 0.72);
  fillLight.position.set(1.6, -3.4, 3.2);
  scene.add(fillLight);

  const shadowGeo = new THREE.PlaneGeometry(9.2, 4.0);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.13 });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.78;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  sharedEngine = { renderer, scene, camera, currentSize: canvasSize };
  return sharedEngine;
}

function loadOrReuseAssembly(modelConfig) {
  const key = modelConfig.productId;
  const cached = assemblyCache.get(key);
  if (cached) return Promise.resolve(cached);

  const inFlight = assemblyPromises.get(key);
  if (inFlight) return inFlight;

  const { faceTexSize } = getRenderResolution();
  const promise = buildExtrudedCoinAssembly({
    frontImage: modelConfig.frontImage,
    backImage: modelConfig.backImage,
    outline: modelConfig.outline,
    thickness: modelConfig.thickness,
    material: modelConfig.material,
    scale: modelConfig.scale,
    faceTexSize,
    skipBack: false,
  })
    .then((built) => {
      assemblyCache.set(key, built);
      return built;
    })
    .finally(() => {
      assemblyPromises.delete(key);
    });

  assemblyPromises.set(key, promise);
  return promise;
}

function tickLoop(nowMs) {
  const { canvasSize, minIntervalMs } = getRenderResolution();
  if (lastFrameMs && nowMs - lastFrameMs < minIntervalMs) {
    rafId = requestAnimationFrame(tickLoop);
    return;
  }

  const dt = lastFrameMs ? Math.min((nowMs - lastFrameMs) / 1000, 0.05) : 0.016;
  lastFrameMs = nowMs;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let anyAnimating = false;
  let engine = null;

  for (const slot of activeSlots.values()) {
    if (!slot.isVisible || !slot.assembly || !slot.canvas) continue;
    if (reducedMotion && slot.renderedStatic) continue;

    anyAnimating = true;
    slot.elapsedSec += dt;

    const animState = slot.staticOnly
      ? {
          phase: 'static',
          posX: 0,
          rotX: 0.08,
          rotY: 0.22,
          rotZ: 0,
          opacity: 1,
        }
      : computeCoinAnimationState(slot.elapsedSec, {
          isMobile,
          reducedMotion,
        });

    if (animState.opacity <= 0.001) continue;

    if (!engine) {
      engine = getSharedEngine();
      if (engine.currentSize !== canvasSize) {
        engine.renderer.setSize(canvasSize, canvasSize, false);
        engine.currentSize = canvasSize;
      }
    }

    const root = slot.assembly.root;
    root.position.set(animState.posX, 0, 0);
    root.rotation.set(animState.rotX, animState.rotY, animState.rotZ);

    engine.scene.add(root);
    engine.renderer.render(engine.scene, engine.camera);
    engine.scene.remove(root);

    const target = slot.canvas;
    if (target.width !== canvasSize || target.height !== canvasSize) {
      target.width = canvasSize;
      target.height = canvasSize;
    }
    const ctx = target.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasSize, canvasSize);
      ctx.globalAlpha = animState.opacity;
      ctx.drawImage(engine.renderer.domElement, 0, 0, canvasSize, canvasSize);
      ctx.globalAlpha = 1;
    }

    if (reducedMotion || slot.staticOnly) {
      slot.renderedStatic = true;
    }
  }

  if (anyAnimating) {
    rafId = requestAnimationFrame(tickLoop);
  } else {
    rafId = 0;
    lastFrameMs = 0;
  }
}

function ensureLoopRunning() {
  if (rafId) return;
  for (const slot of activeSlots.values()) {
    if (slot.isVisible && slot.assembly && !slot.renderedStatic) {
      lastFrameMs = performance.now();
      rafId = requestAnimationFrame(tickLoop);
      break;
    }
  }
}

/**
 * Registers a product card canvas with the single shared Three.js animation loop.
 */
export function registerAnimatedCoinCard({
  slotId,
  modelConfig,
  canvas,
  staggerDelaySec = 0,
  staticOnly = false,
  onModelReady,
  onLoadError,
}) {
  let destroyed = false;
  const slot = {
    slotId,
    modelConfig,
    canvas,
    assembly: null,
    isVisible: false,
    elapsedSec: -Math.max(0, staggerDelaySec),
    renderedStatic: false,
    staticOnly,
  };
  activeSlots.set(slotId, slot);

  const ensureModel = () => {
    if (slot.assembly || destroyed) return;
    loadOrReuseAssembly(modelConfig)
      .then((built) => {
        if (destroyed) return;
        slot.assembly = built;
        onModelReady?.();
        ensureLoopRunning();
      })
      .catch(() => {
        if (!destroyed) onLoadError?.();
      });
  };

  return {
    setVisible(visible) {
      if (destroyed) return;
      slot.isVisible = Boolean(visible);
      if (slot.isVisible) {
        ensureModel();
        ensureLoopRunning();
      }
    },
    destroy() {
      destroyed = true;
      activeSlots.delete(slotId);
    },
  };
}
