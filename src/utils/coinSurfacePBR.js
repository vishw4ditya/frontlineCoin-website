import * as THREE from 'three';

export const COIN_METAL_PRESETS = {
  gold: {
    id: 'gold',
    label: 'Gold',
    swatch: '#D8B15B',
    edgeColor: '#DFBA66',
    metalness: 0.94,
    roughness: 0.24,
    reliefTint: [1.04, 1.01, 0.93],
  },
  silver: {
    id: 'silver',
    label: 'Silver',
    swatch: '#C9CFD6',
    edgeColor: '#CFD5DC',
    metalness: 0.94,
    roughness: 0.26,
    reliefTint: [1.0, 1.01, 1.03],
  },
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    swatch: '#B5794A',
    edgeColor: '#B87B4C',
    metalness: 0.91,
    roughness: 0.3,
    reliefTint: [1.04, 0.96, 0.88],
  },
};

function getTargetTexSize() {
  if (typeof window !== 'undefined') {
    const narrow = window.innerWidth < 768;
    const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4;
    if (narrow || lowCores) return 512;
  }
  return 768;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function loadLocalImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load coin asset: ${src}`));
    img.src = src;
  });
}

let sharedEdgeMaps = null;
const sharedBodyGeometries = new Map();

/**
 * Generates and caches subtle machined/brushed metallic edge textures (normal + roughness)
 * so the coin's cylindrical rim catches realistic studio highlights across all instances.
 */
function getSharedEdgeMaps() {
  if (sharedEdgeMaps) return sharedEdgeMaps;

  const w = 512;
  const h = 64;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(w, h);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const nCtx = normalCanvas.getContext('2d');
  const nImg = nCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const vNorm = y / (h - 1);
    const groove = Math.sin(vNorm * Math.PI * 10) * 0.22;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const reeding = Math.sin((x / w) * Math.PI * 2 * 180) * 0.35;
      const micro = (((x * 37 + y * 17) % 19) / 19 - 0.5) * 0.08;
      const rough = clamp(Math.round((0.28 + micro + Math.abs(reeding) * 0.1) * 255), 40, 140);
      rImg.data[p] = rough;
      rImg.data[p + 1] = rough;
      rImg.data[p + 2] = rough;
      rImg.data[p + 3] = 255;

      const nx = clamp(-reeding * 0.35, -0.6, 0.6);
      const ny = clamp(-groove * 0.25, -0.5, 0.5);
      const nz = Math.sqrt(Math.max(0.1, 1 - nx * nx - ny * ny));
      nImg.data[p] = Math.round((nx * 0.5 + 0.5) * 255);
      nImg.data[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nImg.data[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nImg.data[p + 3] = 255;
    }
  }

  rCtx.putImageData(rImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;

  sharedEdgeMaps = { roughnessMap, normalMap };
  return sharedEdgeMaps;
}

/**
 * Computes physically plausible PBR surface maps (albedo, normal, roughness, metalness)
 * and a subtle relief heightfield directly from the local coin artwork image.
 */
function bakeFaceSurfaceMaps(img, metalPreset, crop = null) {
  const texSize = getTargetTexSize();
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = texSize;
  albedoCanvas.height = texSize;
  const aCtx = albedoCanvas.getContext('2d');
  aCtx.clearRect(0, 0, texSize, texSize);

  if (crop && crop.size > 0) {
    aCtx.drawImage(img, crop.x, crop.y, crop.size, crop.size, 0, 0, texSize, texSize);
  } else {
    aCtx.drawImage(img, 0, 0, texSize, texSize);
  }

  const srcImg = aCtx.getImageData(0, 0, texSize, texSize);
  const src = srcImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = texSize;
  roughCanvas.height = texSize;
  const rCtx = roughCanvas.getContext('2d');
  const roughImg = rCtx.createImageData(texSize, texSize);

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = texSize;
  metalCanvas.height = texSize;
  const mCtx = metalCanvas.getContext('2d');
  const metalImg = mCtx.createImageData(texSize, texSize);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = texSize;
  normalCanvas.height = texSize;
  const nCtx = normalCanvas.getContext('2d');
  const normalImg = nCtx.createImageData(texSize, texSize);

  const rawHeight = new Float32Array(texSize * texSize);
  const smoothHeight = new Float32Array(texSize * texSize);
  const half = texSize / 2;
  const [tintR, tintG, tintB] = metalPreset.reliefTint;

  for (let y = 0; y < texSize; y++) {
    const ny = (y - half) / half;
    for (let x = 0; x < texSize; x++) {
      const nx = (x - half) / half;
      const nr = Math.hypot(nx, ny);
      const idx = y * texSize + x;
      const p = idx * 4;

      const r = src[p];
      const g = src[p + 1];
      const b = src[p + 2];
      const a = src[p + 3];

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

      // Classify glossy colored enamel vs metallic relief vs recessed antique patina
      const isColoredEnamel = sat > 0.34 && lum < 0.72 && nr < 0.92;
      const isDarkRecess = lum < 0.24 && !isColoredEnamel;

      let height;
      let rough;
      let metal;

      if (a < 32 || nr > 0.992) {
        height = 0.5;
        rough = metalPreset.roughness;
        metal = metalPreset.metalness * 0.9;
      } else if (nr > 0.9) {
        height = 0.58 + lum * 0.34;
        rough = clamp(metalPreset.roughness + 0.14 - lum * 0.18, 0.16, 0.45);
        metal = clamp(0.68 + lum * 0.22, 0.55, 0.92);
      } else if (isColoredEnamel) {
        height = 0.14 + lum * 0.12;
        rough = 0.17;
        metal = 0.08;
      } else if (isDarkRecess) {
        height = 0.18 + lum * 0.35;
        rough = 0.52;
        metal = 0.36;
      } else {
        height = 0.28 + Math.pow(lum, 0.85) * 0.68;
        rough = clamp(metalPreset.roughness + 0.22 - lum * 0.28, 0.18, 0.5);
        metal = clamp(0.55 + lum * 0.34, 0.42, 0.88);
      }

      rawHeight[idx] = height;

      if (!isColoredEnamel && a >= 32 && sat < 0.25) {
        src[p] = clamp(Math.round(r * tintR), 0, 255);
        src[p + 1] = clamp(Math.round(g * tintG), 0, 255);
        src[p + 2] = clamp(Math.round(b * tintB), 0, 255);
      }

      const rv = Math.round(rough * 255);
      roughImg.data[p] = rv;
      roughImg.data[p + 1] = rv;
      roughImg.data[p + 2] = rv;
      roughImg.data[p + 3] = 255;

      const mv = Math.round(metal * 255);
      metalImg.data[p] = mv;
      metalImg.data[p + 1] = mv;
      metalImg.data[p + 2] = mv;
      metalImg.data[p + 3] = 255;
    }
  }

  for (let y = 0; y < texSize; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < texSize - 1 ? y + 1 : texSize - 1;
    for (let x = 0; x < texSize; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < texSize - 1 ? x + 1 : texSize - 1;
      const idx = y * texSize + x;
      smoothHeight[idx] =
        (rawHeight[ym1 * texSize + xm1] +
          2 * rawHeight[ym1 * texSize + x] +
          rawHeight[ym1 * texSize + xp1] +
          2 * rawHeight[y * texSize + xm1] +
          4 * rawHeight[idx] +
          2 * rawHeight[y * texSize + xp1] +
          rawHeight[yp1 * texSize + xm1] +
          2 * rawHeight[yp1 * texSize + x] +
          rawHeight[yp1 * texSize + xp1]) /
        16;
    }
  }

  const normalStrength = 2.1;
  for (let y = 0; y < texSize; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < texSize - 1 ? y + 1 : texSize - 1;
    for (let x = 0; x < texSize; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < texSize - 1 ? x + 1 : texSize - 1;

      const tl = smoothHeight[ym1 * texSize + xm1];
      const tc = smoothHeight[ym1 * texSize + x];
      const tr = smoothHeight[ym1 * texSize + xp1];
      const ml = smoothHeight[y * texSize + xm1];
      const mr = smoothHeight[y * texSize + xp1];
      const bl = smoothHeight[yp1 * texSize + xm1];
      const bc = smoothHeight[yp1 * texSize + x];
      const br = smoothHeight[yp1 * texSize + xp1];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * normalStrength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * normalStrength;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + nz * nz);

      const p = (y * texSize + x) * 4;
      normalImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 3] = 255;
    }
  }

  aCtx.putImageData(srcImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);
  mCtx.putImageData(metalImg, 0, 0);
  nCtx.putImageData(normalImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const metalnessMap = new THREE.CanvasTexture(metalCanvas);

  return {
    albedoMap,
    normalMap,
    roughnessMap,
    metalnessMap,
    heightData: smoothHeight,
    texSize,
  };
}

/**
 * Creates a circular polar relief disc whose outer boundary seamlessly
 * meets the beveled metallic coin rim with zero gap or Z-fighting.
 */
function createPolarFaceGeometry(
  discRadius,
  radialSegs,
  angularSegs,
  heightData,
  texSize,
  baseZ,
  rimZ,
  maxRelief
) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const sampleHeight = (u, v) => {
    if (!heightData || !texSize) return 0.35;
    const px = clamp(Math.floor(u * (texSize - 1)), 0, texSize - 1);
    const py = clamp(Math.floor((1 - v) * (texSize - 1)), 0, texSize - 1);
    return heightData[py * texSize + px];
  };

  const centerH = sampleHeight(0.5, 0.5);
  positions.push(0, 0, baseZ + centerH * maxRelief);
  uvs.push(0.5, 0.5);

  for (let ir = 1; ir <= radialSegs; ir++) {
    const frac = ir / radialSegs;
    const rad = frac * discRadius;
    const blendToRim = frac > 0.96 ? (frac - 0.96) / 0.04 : 0;

    for (let ia = 0; ia <= angularSegs; ia++) {
      const theta = (ia / angularSegs) * Math.PI * 2;
      const x = Math.cos(theta) * rad;
      const y = Math.sin(theta) * rad;
      const u = 0.5 + x / (discRadius * 2);
      const v = 0.5 + y / (discRadius * 2);
      const reliefZ = baseZ + sampleHeight(u, v) * maxRelief;
      const z = THREE.MathUtils.lerp(reliefZ, rimZ, blendToRim);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = angularSegs + 1;
  for (let ia = 0; ia < angularSegs; ia++) {
    indices.push(0, 1 + ia, 1 + ia + 1);
  }

  for (let ir = 1; ir < radialSegs; ir++) {
    const row0 = 1 + (ir - 1) * stride;
    const row1 = 1 + ir * stride;
    for (let ia = 0; ia < angularSegs; ia++) {
      const a = row0 + ia;
      const b = row1 + ia;
      const c = row1 + ia + 1;
      const d = row0 + ia + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds and caches a watertight beveled coin body using LatheGeometry so both faces
 * are framed by a machined metallic bevel and realistic cylindrical thickness.
 */
function getSharedBodyGeometry(radius, halfThick, discRadius) {
  const key = `${radius.toFixed(4)}|${halfThick.toFixed(4)}`;
  const cached = sharedBodyGeometries.get(key);
  if (cached) return cached;

  const rimJoinZ = halfThick * 0.98;
  const backWallZ = halfThick * 0.91;

  const profile = [
    new THREE.Vector2(0, -backWallZ),
    new THREE.Vector2(discRadius * 0.996, -backWallZ),
    new THREE.Vector2(discRadius, -rimJoinZ),
    new THREE.Vector2(radius * 0.992, -halfThick * 0.9),
    new THREE.Vector2(radius * 0.997, -halfThick * 0.8),
    new THREE.Vector2(radius, -halfThick * 0.68),
    new THREE.Vector2(radius, halfThick * 0.68),
    new THREE.Vector2(radius * 0.997, halfThick * 0.8),
    new THREE.Vector2(radius * 0.992, halfThick * 0.9),
    new THREE.Vector2(discRadius, rimJoinZ),
    new THREE.Vector2(discRadius * 0.996, backWallZ),
    new THREE.Vector2(0, backWallZ),
  ];

  const geo = new THREE.LatheGeometry(profile, 128);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  sharedBodyGeometries.set(key, geo);
  return geo;
}

/**
 * Builds a studio softbox PMREM environment texture for physically plausible
 * metallic reflections without harsh artifacts.
 */
export function createCoinStudioEnvironment(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#161B22');

  const panelGeo = new THREE.PlaneGeometry(1, 1);
  const softPanels = [
    { pos: [0, 6.5, 2.5], rot: [Math.PI / 2.3, 0, 0], scale: [10, 6, 1], color: '#FFFDF7', intensity: 3.2 },
    { pos: [-6.5, 2.2, 4.0], rot: [0, Math.PI / 3.2, 0], scale: [6, 5, 1], color: '#FFF1D6', intensity: 2.4 },
    { pos: [6.5, 1.5, 3.2], rot: [0, -Math.PI / 2.8, 0], scale: [5, 5, 1], color: '#DCE8F8', intensity: 2.0 },
    { pos: [0, -5.5, 3.5], rot: [-Math.PI / 2.4, 0, 0], scale: [8, 4, 1], color: '#D6CFC2', intensity: 1.1 },
    { pos: [0, 3.0, -7.0], rot: [0, 0, 0], scale: [9, 5, 1], color: '#EAF0FA', intensity: 1.9 },
  ];

  const createdMats = [];
  for (const cfg of softPanels) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(cfg.color).multiplyScalar(cfg.intensity),
      side: THREE.DoubleSide,
    });
    createdMats.push(mat);
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...cfg.pos);
    mesh.rotation.set(...cfg.rot);
    mesh.scale.set(...cfg.scale);
    studio.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(studio, 0.035);

  panelGeo.dispose();
  createdMats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envTarget;
}

/**
 * Builds the complete photorealistic 3D challenge coin assembly from local image paths.
 */
export async function buildPhotorealCoin({
  frontImage,
  backImage = null,
  frontCrop = null,
  backCrop = null,
  metal = 'silver',
  diameterInches = 2.25,
}) {
  const metalPreset = COIN_METAL_PRESETS[metal] || COIN_METAL_PRESETS.silver;
  const scaleFactor = clamp(diameterInches / 2.25, 0.85, 1.15);
  const radius = 1.6 * scaleFactor;
  const halfThick = 0.115;
  const discRadius = radius * 0.985;
  const baseZ = halfThick * 0.962;
  const rimZ = halfThick * 0.98;
  const maxRelief = 0.022;

  const [frontImg, backImg] = await Promise.all([
    loadLocalImage(frontImage),
    backImage ? loadLocalImage(backImage).catch(() => null) : Promise.resolve(null),
  ]);

  const root = new THREE.Group();
  const disposables = [];

  // 1. Beveled metallic coin body + cached machined edge maps
  const edgeMaps = getSharedEdgeMaps();
  const bodyGeo = getSharedBodyGeometry(radius, halfThick, discRadius);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(metalPreset.edgeColor),
    metalness: metalPreset.metalness,
    roughness: metalPreset.roughness,
    roughnessMap: edgeMaps.roughnessMap,
    normalMap: edgeMaps.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    envMapIntensity: 1.45,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);
  disposables.push(bodyMat);

  // 2. Front artwork polar relief mesh
  const frontMaps = bakeFaceSurfaceMaps(frontImg, metalPreset, frontCrop);
  disposables.push(
    frontMaps.albedoMap,
    frontMaps.normalMap,
    frontMaps.roughnessMap,
    frontMaps.metalnessMap
  );

  const frontGeo = createPolarFaceGeometry(
    discRadius,
    56,
    112,
    frontMaps.heightData,
    frontMaps.texSize,
    baseZ,
    rimZ,
    maxRelief
  );
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontMaps.albedoMap,
    normalMap: frontMaps.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: frontMaps.roughnessMap,
    metalnessMap: frontMaps.metalnessMap,
    metalness: 1.0,
    roughness: 1.0,
    envMapIntensity: 1.35,
  });
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  root.add(frontMesh);
  disposables.push(frontGeo, frontMat);

  // 3. Back artwork polar relief mesh (or clean metallic reverse if no back photo exists)
  if (backImg) {
    const backMaps = bakeFaceSurfaceMaps(backImg, metalPreset, backCrop);
    disposables.push(
      backMaps.albedoMap,
      backMaps.normalMap,
      backMaps.roughnessMap,
      backMaps.metalnessMap
    );

    const backGeo = createPolarFaceGeometry(
      discRadius,
      56,
      112,
      backMaps.heightData,
      backMaps.texSize,
      baseZ,
      rimZ,
      maxRelief
    );
    const backMat = new THREE.MeshStandardMaterial({
      map: backMaps.albedoMap,
      normalMap: backMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: backMaps.roughnessMap,
      metalnessMap: backMaps.metalnessMap,
      metalness: 1.0,
      roughness: 1.0,
      envMapIntensity: 1.35,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    root.add(backMesh);
    disposables.push(backGeo, backMat);
  } else {
    const plainBackGeo = createPolarFaceGeometry(
      discRadius,
      16,
      112,
      null,
      0,
      baseZ,
      rimZ,
      0
    );
    const plainBackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(metalPreset.edgeColor),
      metalness: metalPreset.metalness,
      roughness: Math.min(0.42, metalPreset.roughness + 0.08),
      envMapIntensity: 1.35,
    });
    const plainBackMesh = new THREE.Mesh(plainBackGeo, plainBackMat);
    plainBackMesh.rotation.y = Math.PI;
    plainBackMesh.castShadow = true;
    plainBackMesh.receiveShadow = true;
    root.add(plainBackMesh);
    disposables.push(plainBackGeo, plainBackMat);
  }

  return {
    root,
    hasBackArtwork: Boolean(backImg),
    dispose: () => {
      disposables.forEach((item) => item.dispose?.());
    },
  };
}
