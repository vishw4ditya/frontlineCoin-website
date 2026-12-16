import * as THREE from 'three';
import {
  buildExtrudedCoinAssembly,
  createRealisticStudioEnvironment,
} from './extrudedCoinBuilder';

const PREVIEW_PIXEL_SIZE = 440;
const previewCache = new Map();
const pendingPromises = new Map();

let sharedContext = null;
let renderQueue = Promise.resolve();

function getSharedPreviewContext() {
  if (sharedContext) return sharedContext;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(PREVIEW_PIXEL_SIZE, PREVIEW_PIXEL_SIZE, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const envTarget = createRealisticStudioEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  // Match Hero / RealisticCoinViewer studio 3-point lighting
  scene.add(new THREE.AmbientLight('#FFFFFF', 0.24));

  const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.85);
  keyLight.position.set(3.5, 4.5, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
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

  const shadowGeo = new THREE.CircleGeometry(3.2, 36);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.12 });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.92;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  sharedContext = { renderer, scene, camera };
  return sharedContext;
}

/**
 * Renders a real extruded, beveled 3D coin preview using a single shared WebGL context
 * and caches the rendered offscreen canvas per product ID for instant reuse across cards.
 */
export function renderCoinPreviewCanvas(modelConfig) {
  if (!modelConfig?.productId) return Promise.reject(new Error('Invalid modelConfig'));

  const cacheKey = modelConfig.productId;
  const cached = previewCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const inFlight = pendingPromises.get(cacheKey);
  if (inFlight) return inFlight;

  const job = renderQueue
    .catch(() => {})
    .then(async () => {
      const recheck = previewCache.get(cacheKey);
      if (recheck) return recheck;

      const { renderer, scene, camera } = getSharedPreviewContext();

      // Yield briefly to keep scroll/UI responsive when batch-rendering cards
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const assembly = await buildExtrudedCoinAssembly({
        frontImage: modelConfig.frontImage,
        backImage: modelConfig.backImage,
        outline: modelConfig.outline,
        thickness: modelConfig.thickness,
        material: modelConfig.material,
        scale: modelConfig.scale,
        faceTexSize: 512,
        skipBack: true,
      });

      const dir = new THREE.Vector3(
        ...(modelConfig.camera?.initialDirection || [0.24, 0.12, 0.96])
      ).normalize();
      const distance = modelConfig.scale > 1.58 ? 6.2 : 5.95;
      camera.fov = modelConfig.camera?.fov ?? 32;
      camera.updateProjectionMatrix();
      camera.position.copy(dir).multiplyScalar(distance);
      camera.lookAt(0, 0, 0);

      scene.add(assembly.root);
      renderer.render(scene, camera);
      scene.remove(assembly.root);
      assembly.dispose();

      const snapshot = document.createElement('canvas');
      snapshot.width = PREVIEW_PIXEL_SIZE;
      snapshot.height = PREVIEW_PIXEL_SIZE;
      const ctx = snapshot.getContext('2d');
      ctx.drawImage(renderer.domElement, 0, 0, PREVIEW_PIXEL_SIZE, PREVIEW_PIXEL_SIZE);

      previewCache.set(cacheKey, snapshot);
      return snapshot;
    })
    .finally(() => {
      pendingPromises.delete(cacheKey);
    });

  renderQueue = job;
  pendingPromises.set(cacheKey, job);
  return job;
}
