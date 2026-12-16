import * as THREE from 'three';

export const COIN_MATERIAL_PRESETS = {
  gold: {
    id: 'gold',
    label: 'Gold',
    swatch: '#D8B15B',
    edgeColor: '#DFBA66',
    metalness: 0.95,
    roughness: 0.21,
  },
  'antique-gold': {
    id: 'antique-gold',
    label: 'Antique Gold',
    swatch: '#C89E46',
    edgeColor: '#CE9F45',
    metalness: 0.91,
    roughness: 0.3,
  },
  silver: {
    id: 'silver',
    label: 'Silver',
    swatch: '#C9CFD6',
    edgeColor: '#CFD5DC',
    metalness: 0.95,
    roughness: 0.22,
  },
  'antique-silver': {
    id: 'antique-silver',
    label: 'Antique Silver',
    swatch: '#AEB6C0',
    edgeColor: '#B4BCC6',
    metalness: 0.9,
    roughness: 0.31,
  },
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    swatch: '#B5794A',
    edgeColor: '#B87B4C',
    metalness: 0.9,
    roughness: 0.32,
  },
};

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function getFaceTexSize() {
  if (typeof window !== 'undefined') {
    const narrow = window.innerWidth < 768;
    const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4;
    if (narrow || lowCores) return 512;
  }
  return 1024;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

let cachedSidewallMaps = null;

/**
 * Generates subtle brushed/machined metallic sidewall textures (normal + roughness)
 * with repeat wrapping so they tile cleanly around arbitrary custom coin outlines.
 */
function getSharedSidewallMaps() {
  if (cachedSidewallMaps) return cachedSidewallMaps;

  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d');
  const nImg = nCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const brushed = Math.sin((y / size) * Math.PI * 2 * 18) * 0.14;
    for (let x = 0; x < size; x++) {
      const p = (y * size + x) * 4;
      const grain = (((x * 43 + y * 19) % 23) / 23 - 0.5) * 0.08;
      const rough = clamp(Math.round((0.3 + grain + Math.abs(brushed) * 0.15) * 255), 45, 135);
      rImg.data[p] = rough;
      rImg.data[p + 1] = rough;
      rImg.data[p + 2] = rough;
      rImg.data[p + 3] = 255;

      const nx = clamp(grain * 0.6, -0.35, 0.35);
      const ny = clamp(-brushed * 0.45, -0.45, 0.45);
      const nz = Math.sqrt(Math.max(0.15, 1 - nx * nx - ny * ny));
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
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);

  cachedSidewallMaps = { roughnessMap, normalMap };
  return cachedSidewallMaps;
}

/**
 * Builds a counter-clockwise THREE.Shape from arbitrary 2D normalized contour points
 * and optional inner cutout holes, never assuming circular geometry.
 */
export function buildCustomCoinShape(outline, scale = 1.55) {
  const rawPoints = Array.isArray(outline) ? outline : outline?.points;
  if (!rawPoints || rawPoints.length < 3) {
    throw new Error('RealisticCoinViewer requires a valid 2D outline point array.');
  }

  const vectors = rawPoints.map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
  if (THREE.ShapeUtils.isClockWise(vectors)) {
    vectors.reverse();
  }

  const shape = new THREE.Shape();
  shape.moveTo(vectors[0].x, vectors[0].y);
  for (let i = 1; i < vectors.length; i++) {
    shape.lineTo(vectors[i].x, vectors[i].y);
  }
  shape.closePath();

  const rawHoles = !Array.isArray(outline) && Array.isArray(outline?.holes) ? outline.holes : [];
  for (const holePts of rawHoles) {
    if (!holePts || holePts.length < 3) continue;
    const hVecs = holePts.map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
    // Holes in THREE.Shape must be clockwise
    if (!THREE.ShapeUtils.isClockWise(hVecs)) {
      hVecs.reverse();
    }
    const path = new THREE.Path();
    path.moveTo(hVecs[0].x, hVecs[0].y);
    for (let i = 1; i < hVecs.length; i++) {
      path.lineTo(hVecs[i].x, hVecs[i].y);
    }
    path.closePath();
    shape.holes.push(path);
  }

  return shape;
}

/**
 * Bakes exact-artwork albedo + physically based normal/roughness/metalness maps
 * directly from the original front or back image without altering original colors or text.
 */
function bakeOriginalArtworkPbrMaps(img, crop, materialPreset, forcedTexSize = null) {
  const texSize = forcedTexSize || getFaceTexSize();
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

  for (let i = 0; i < texSize * texSize; i++) {
    const p = i * 4;
    const r = src[p];
    const g = src[p + 1];
    const b = src[p + 2];

    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

    // Distinguish colored enamel fills, recessed antique metal, and raised metal reliefs
    const isEnamel = sat > 0.36 && lum < 0.72;
    const isRecess = lum < 0.23 && !isEnamel;

    let height;
    let rough;
    let metal;

    if (isEnamel) {
      height = 0.14 + lum * 0.12;
      rough = 0.16;
      metal = 0.08;
    } else if (isRecess) {
      height = 0.2 + lum * 0.32;
      rough = 0.54;
      metal = 0.38;
    } else {
      height = 0.3 + Math.pow(lum, 0.85) * 0.66;
      rough = clamp(materialPreset.roughness + 0.18 - lum * 0.26, 0.16, 0.48);
      metal = clamp(0.56 + lum * 0.34, 0.44, 0.9);
    }

    rawHeight[i] = height;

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

  // Smooth heightfield slightly before computing Sobel normals to suppress JPEG noise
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

  const strength = 2.0;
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

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + nz * nz);

      const p = (y * texSize + x) * 4;
      normalImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 3] = 255;
    }
  }

  rCtx.putImageData(roughImg, 0, 0);
  mCtx.putImageData(metalImg, 0, 0);
  nCtx.putImageData(normalImg, 0, 0);

  // Preserve original unedited RGB artwork on albedoMap
  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const metalnessMap = new THREE.CanvasTexture(metalCanvas);

  return { albedoMap, normalMap, roughnessMap, metalnessMap };
}

/**
 * Creates a planar ShapeGeometry aligned to the exact custom silhouette.
 * For the back side, keeps identical world (x, y) coordinates (guaranteeing exact alignment
 * even for asymmetric outlines) while reversing triangle winding and mirroring U horizontally
 * so text and symbols read forward without mirroring when viewed from -Z.
 */
function createAlignedFaceGeometry(shape, scale, isBack) {
  const geo = new THREE.ShapeGeometry(shape, 48);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = isBack ? 0.5 - x / (scale * 2) : 0.5 + x / (scale * 2);
    const v = 0.5 + y / (scale * 2);
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;

  if (isBack && geo.index) {
    const idx = geo.index;
    const arr = idx.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    idx.needsUpdate = true;
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates controlled studio softbox PMREM reflections for physically plausible metal shading.
 */
export function createRealisticStudioEnvironment(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#171B22');

  const panelGeo = new THREE.PlaneGeometry(1, 1);
  const panels = [
    { pos: [0, 6.5, 2.5], rot: [Math.PI / 2.3, 0, 0], scale: [10, 6, 1], color: '#FFFDF8', intensity: 3.1 },
    { pos: [-6.5, 2.2, 4.0], rot: [0, Math.PI / 3.2, 0], scale: [6, 5, 1], color: '#FFF1D8', intensity: 2.3 },
    { pos: [6.5, 1.5, 3.2], rot: [0, -Math.PI / 2.8, 0], scale: [5, 5, 1], color: '#DDE8F8', intensity: 2.0 },
    { pos: [0, -5.5, 3.5], rot: [-Math.PI / 2.4, 0, 0], scale: [8, 4, 1], color: '#D6CFC2', intensity: 1.05 },
    { pos: [0, 3.0, -7.0], rot: [0, 0, 0], scale: [9, 5, 1], color: '#EAF0FA', intensity: 1.85 },
  ];

  const mats = [];
  for (const cfg of panels) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(cfg.color).multiplyScalar(cfg.intensity),
      side: THREE.DoubleSide,
    });
    mats.push(mat);
    const m = new THREE.Mesh(panelGeo, mat);
    m.position.set(...cfg.pos);
    m.rotation.set(...cfg.rot);
    m.scale.set(...cfg.scale);
    studio.add(m);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(studio, 0.035);

  panelGeo.dispose();
  mats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envTarget;
}

/**
 * Builds the complete custom-outline extruded 3D coin prototype with exact
 * front/back artwork, beveled metallic rim, and realistic metallic sidewalls.
 */
export async function buildExtrudedCoinAssembly({
  frontImage,
  backImage,
  outline,
  thickness = 0.19,
  material = {},
  scale = 1.55,
  faceTexSize = null,
  skipBack = false,
}) {
  const presetKey = material.preset || 'antique-gold';
  const basePreset = COIN_MATERIAL_PRESETS[presetKey] || COIN_MATERIAL_PRESETS['antique-gold'];
  const effectivePreset = {
    ...basePreset,
    edgeColor: material.color || basePreset.edgeColor,
    metalness: material.metalness ?? basePreset.metalness,
    roughness: material.roughness ?? basePreset.roughness,
  };

  const bevelThickness = material.bevelThickness ?? 0.025;
  const bevelSize = material.bevelSize ?? 0.023;
  const bodyDepth = Math.max(0.05, thickness - bevelThickness * 2);
  const faceZ = bodyDepth / 2 + bevelThickness + 0.0012;

  const frontCrop = !Array.isArray(outline) ? outline?.frontMapping || null : null;
  const backCrop = !Array.isArray(outline) ? outline?.backMapping || null : null;

  const [frontImg, backImg] = await Promise.all([
    loadImage(frontImage),
    !skipBack && backImage ? loadImage(backImage) : Promise.resolve(null),
  ]);

  const shape = buildCustomCoinShape(outline, scale);
  const root = new THREE.Group();
  const disposables = [];

  // 1. Extruded custom silhouette body with beveled metallic edges & machined sidewalls
  const sidewallMaps = getSharedSidewallMaps();
  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: bodyDepth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 64,
  });
  bodyGeo.translate(0, 0, -bodyDepth / 2);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(effectivePreset.edgeColor),
    metalness: effectivePreset.metalness,
    roughness: effectivePreset.roughness,
    roughnessMap: sidewallMaps.roughnessMap,
    normalMap: sidewallMaps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.45,
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);
  disposables.push(bodyGeo, bodyMat);

  // 2. Exact Front Artwork Face aligned to custom outline
  const frontMaps = bakeOriginalArtworkPbrMaps(frontImg, frontCrop, effectivePreset, faceTexSize);
  disposables.push(
    frontMaps.albedoMap,
    frontMaps.normalMap,
    frontMaps.roughnessMap,
    frontMaps.metalnessMap
  );

  const frontGeo = createAlignedFaceGeometry(shape, scale, false);
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontMaps.albedoMap,
    normalMap: frontMaps.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: frontMaps.roughnessMap,
    metalnessMap: frontMaps.metalnessMap,
    metalness: 1.0,
    roughness: 1.0,
    envMapIntensity: 1.35,
  });
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.position.z = faceZ;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  root.add(frontMesh);
  disposables.push(frontGeo, frontMat);

  // 3. Exact Back Artwork Face aligned 1:1 to custom outline
  if (backImg) {
    const backMaps = bakeOriginalArtworkPbrMaps(backImg, backCrop, effectivePreset, faceTexSize);
    disposables.push(
      backMaps.albedoMap,
      backMaps.normalMap,
      backMaps.roughnessMap,
      backMaps.metalnessMap
    );

    const backGeo = createAlignedFaceGeometry(shape, scale, true);
    const backMat = new THREE.MeshStandardMaterial({
      map: backMaps.albedoMap,
      normalMap: backMaps.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: backMaps.roughnessMap,
      metalnessMap: backMaps.metalnessMap,
      metalness: 1.0,
      roughness: 1.0,
      envMapIntensity: 1.35,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -faceZ;
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    root.add(backMesh);
    disposables.push(backGeo, backMat);
  }

  return {
    root,
    dispose: () => {
      disposables.forEach((item) => item.dispose?.());
    },
  };
}
