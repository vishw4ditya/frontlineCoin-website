import * as THREE from 'three';
import { METAL_FINISHES } from '../data/coinStudioConfig';
import { createShapeContour } from './coinGeometry';
import { bakeCoinFaceTextures } from './coinTextures';

const TEX_SIZE = 1024;
const PHOTO_CROP_X = 54;
const PHOTO_CROP_Y = 54;
const PHOTO_CROP_SIZE = 916; // tight 458px radius from (512,512) to exclude dark outer backdrop

let cachedPhotoPromise = null;

function loadArmedForcesPhoto() {
  if (!cachedPhotoPromise) {
    cachedPhotoPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        cachedPhotoPromise = null;
        reject(err);
      };
      img.src = '/images/coin-armed-forces.jpg';
    });
  }
  return cachedPhotoPromise;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function isGoldPixel(r, g, b) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return r - b > 18 && lum > 0.28;
}

function isNavyEnamel(r, g, b) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return b >= r && lum < 0.42;
}

function isShieldEnamel(r, g, b, nx, ny) {
  // Shield chest sits roughly centered horizontally and just below center vertically
  if (Math.abs(nx) > 0.14 || ny < -0.02 || ny > 0.25) return false;
  const isRed = r > 130 && r - g > 45 && r - b > 45;
  const isWhite = r > 175 && g > 170 && b > 165 && Math.abs(r - b) < 25;
  const isBlue = b > 95 && b - r > 30;
  return isRed || isWhite || isBlue;
}

function tintMetalPixel(r, g, b, finishId) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (finishId === 'antique-silver') {
    const v = clamp(Math.round(lum * 255 * 1.12 + 12), 0, 255);
    return [v, Math.min(255, v + 2), Math.min(255, v + 5)];
  }
  if (finishId === 'tactical-black') {
    const v = clamp(Math.round(lum * 135 + 14), 0, 255);
    return [v, v + 2, v + 5];
  }
  if (finishId === 'dual-plated') {
    // Keep gold highlights warm, lighten midtones slightly toward champagne silver-gold
    return [
      clamp(Math.round(r * 1.08 + 8), 0, 255),
      clamp(Math.round(g * 1.07 + 8), 0, 255),
      clamp(Math.round(b * 1.1 + 10), 0, 255),
    ];
  }
  // Antique Gold (default) — brighten slightly so PBR metal reflection preserves authentic richness
  return [
    clamp(Math.round(r * 1.1 + 6), 0, 255),
    clamp(Math.round(g * 1.08 + 5), 0, 255),
    clamp(Math.round(b * 1.04 + 2), 0, 255),
  ];
}

function createPolarCoinFaceGeometry(radius, radialSegs, angularSegs, heightData, maxRelief) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const getHeightAt = (u, v) => {
    const px = clamp(Math.floor(u * (TEX_SIZE - 1)), 0, TEX_SIZE - 1);
    const py = clamp(Math.floor((1 - v) * (TEX_SIZE - 1)), 0, TEX_SIZE - 1);
    return heightData[py * TEX_SIZE + px];
  };

  // Center vertex
  positions.push(0, 0, getHeightAt(0.5, 0.5) * maxRelief);
  uvs.push(0.5, 0.5);

  for (let ir = 1; ir <= radialSegs; ir++) {
    const frac = ir / radialSegs;
    const rad = frac * radius;
    const edgeFade = frac > 0.985 ? Math.max(0.25, 1 - (frac - 0.985) / 0.015) : 1;

    for (let ia = 0; ia <= angularSegs; ia++) {
      const theta = (ia / angularSegs) * Math.PI * 2;
      const x = Math.cos(theta) * rad;
      const y = Math.sin(theta) * rad;
      const u = 0.5 + x / (radius * 2);
      const v = 0.5 + y / (radius * 2);
      const h = getHeightAt(u, v) * maxRelief * edgeFade;
      positions.push(x, y, h);
      uvs.push(u, v);
    }
  }

  const ringStride = angularSegs + 1;

  // Inner fan
  for (let ia = 0; ia < angularSegs; ia++) {
    indices.push(0, 1 + ia, 1 + ia + 1);
  }

  // Concentric quads
  for (let ir = 1; ir < radialSegs; ir++) {
    const row0 = 1 + (ir - 1) * ringStride;
    const row1 = 1 + ir * ringStride;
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

function bakeArmedForcesPbrMaps(img, finishId) {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = TEX_SIZE;
  albedoCanvas.height = TEX_SIZE;
  const aCtx = albedoCanvas.getContext('2d');
  aCtx.drawImage(
    img,
    PHOTO_CROP_X,
    PHOTO_CROP_Y,
    PHOTO_CROP_SIZE,
    PHOTO_CROP_SIZE,
    0,
    0,
    TEX_SIZE,
    TEX_SIZE
  );

  const srcImg = aCtx.getImageData(0, 0, TEX_SIZE, TEX_SIZE);
  const src = srcImg.data;

  const heightData = new Float32Array(TEX_SIZE * TEX_SIZE);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = TEX_SIZE;
  roughCanvas.height = TEX_SIZE;
  const rCtx = roughCanvas.getContext('2d');
  const roughImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = TEX_SIZE;
  metalCanvas.height = TEX_SIZE;
  const mCtx = metalCanvas.getContext('2d');
  const metalImg = mCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = TEX_SIZE;
  normalCanvas.height = TEX_SIZE;
  const nCtx = normalCanvas.getContext('2d');
  const normalImg = nCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const half = TEX_SIZE / 2;

  for (let y = 0; y < TEX_SIZE; y++) {
    const ny = (y - half) / half;
    for (let x = 0; x < TEX_SIZE; x++) {
      const nx = (x - half) / half;
      const nr = Math.sqrt(nx * nx + ny * ny);
      const idx = y * TEX_SIZE + x;
      const p = idx * 4;

      const r = src[p];
      const g = src[p + 1];
      const b = src[p + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      let h = 0.35;
      let rough = 0.42;
      let metal = 0.72;
      let isEnamelPixel = false;

      if (nr >= 0.875) {
        // Outer twisted rope rim
        h = 0.45 + Math.pow(lum, 0.85) * 0.55;
        rough = clamp(0.46 - lum * 0.24, 0.2, 0.55);
        metal = clamp(0.65 + lum * 0.25, 0.5, 0.9);
      } else if (nr >= 0.848) {
        // Outer bezel dividing rim
        h = 0.88;
        rough = 0.26;
        metal = 0.82;
      } else if (nr >= 0.625) {
        // Deep navy enamel channel + raised gold text ("UNITED STATES" / "ARMED FORCES") & 5-pt stars
        if (isGoldPixel(r, g, b)) {
          h = 0.76 + clamp((lum - 0.28) * 0.35, 0, 0.22);
          rough = clamp(0.38 - lum * 0.16, 0.2, 0.42);
          metal = 0.82;
        } else if (isNavyEnamel(r, g, b) || lum < 0.36) {
          isEnamelPixel = true;
          h = 0.08;
          rough = 0.14;
          metal = 0.08;
        } else {
          // Anti-aliased gold-to-enamel bevel edge
          h = 0.42 + lum * 0.35;
          rough = 0.28;
          metal = 0.52;
        }
      } else if (nr >= 0.592) {
        // Inner circular bezel rim
        h = 0.86;
        rough = 0.26;
        metal = 0.82;
      } else {
        // Central Eagle medallion + red/white/blue chest shield
        if (isShieldEnamel(r, g, b, nx, ny)) {
          isEnamelPixel = true;
          h = 0.54;
          rough = 0.14;
          metal = 0.1;
        } else {
          // Sculpted antique gold eagle, feathers, olive branch, arrows & matte background
          const reliefBoost = clamp((lum - 0.26) / 0.56, 0, 1);
          h = 0.22 + Math.pow(reliefBoost, 0.9) * 0.76;
          rough = clamp(0.62 - reliefBoost * 0.36, 0.22, 0.68);
          metal = clamp(0.5 + reliefBoost * 0.36, 0.42, 0.86);
        }
      }

      heightData[idx] = h;

      if (!isEnamelPixel) {
        const [tr, tg, tb] = tintMetalPixel(r, g, b, finishId);
        src[p] = tr;
        src[p + 1] = tg;
        src[p + 2] = tb;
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

  aCtx.putImageData(srcImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);
  mCtx.putImageData(metalImg, 0, 0);

  // Compute crisp 3x3 Sobel normal map from heightData
  const strength = 3.4;
  for (let y = 0; y < TEX_SIZE; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < TEX_SIZE - 1 ? y + 1 : TEX_SIZE - 1;
    for (let x = 0; x < TEX_SIZE; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < TEX_SIZE - 1 ? x + 1 : TEX_SIZE - 1;

      const tl = heightData[ym1 * TEX_SIZE + xm1];
      const tc = heightData[ym1 * TEX_SIZE + x];
      const tr = heightData[ym1 * TEX_SIZE + xp1];
      const ml = heightData[y * TEX_SIZE + xm1];
      const mr = heightData[y * TEX_SIZE + xp1];
      const bl = heightData[yp1 * TEX_SIZE + xm1];
      const bc = heightData[yp1 * TEX_SIZE + x];
      const br = heightData[yp1 * TEX_SIZE + xp1];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + nz * nz);

      const p = (y * TEX_SIZE + x) * 4;
      normalImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      normalImg.data[p + 3] = 255;
    }
  }
  nCtx.putImageData(normalImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const metalnessMap = new THREE.CanvasTexture(metalCanvas);

  return { albedoMap, normalMap, roughnessMap, metalnessMap, heightData };
}

export async function buildArmedForcesHeroCoin(finishId = 'antique-brass') {
  const img = await loadArmedForcesPhoto();
  const root = new THREE.Group();
  const depth = 0.25;
  const radius = 1.65;

  const finish = METAL_FINISHES[finishId] || METAL_FINISHES['antique-brass'];
  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.baseHex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    envMapIntensity: 1.5,
  });

  // 1. Solid die-struck brass coin body with beveled rim
  const contour = createShapeContour('round');
  const bodyGeo = new THREE.ExtrudeGeometry(contour, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.03,
    bevelSegments: 5,
    curveSegments: 80,
  });
  bodyGeo.translate(0, 0, -depth / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, metalMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // 2. 3D Instanced Twisted Rope Collar matching the outer coin edge
  const edgePts = contour.getSpacedPoints(92);
  const ropeCount = edgePts.length - 1;
  const ropeInst = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.048, 0.092, 7, 12),
    metalMat,
    ropeCount
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ropeCount; i++) {
    const p1 = edgePts[i];
    const p2 = edgePts[(i + 1) % ropeCount];
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    dummy.position.set(p1.x, p1.y, 0);
    dummy.rotation.set(0, 0, ang);
    dummy.rotateX(0.66);
    dummy.scale.set(1, 1, depth / 0.24);
    dummy.updateMatrix();
    ropeInst.setMatrixAt(i, dummy.matrix);
  }
  ropeInst.castShadow = true;
  root.add(ropeInst);

  // 3. Sculpted 3D Relief Front Face from exact United States Armed Forces artwork
  const frontMaps = bakeArmedForcesPbrMaps(img, finishId);
  const frontGeo = createPolarCoinFaceGeometry(radius, 76, 144, frontMaps.heightData, 0.095);
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontMaps.albedoMap,
    normalMap: frontMaps.normalMap,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: frontMaps.roughnessMap,
    metalnessMap: frontMaps.metalnessMap,
    envMapIntensity: 1.55,
  });
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.position.z = depth / 2 + 0.018;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  root.add(frontMesh);

  // 4. Die-Struck Frontline Coins USA Reverse Side (visible when spun 360°)
  const backBaked = bakeCoinFaceTextures(
    {
      shape: 'round',
      finish: finishId,
      relief: '3d-sculpted',
      edgeStyle: 'rope',
      backEmblem: 'shield-crest',
      backTopText: 'FRONTLINE COINS USA',
      backBottomText: 'HONOR • SERVICE • SACRIFICE',
      enamel: {
        primary: '#0F2240',
        secondary: '#C49A4A',
        accent: '#FFFFFF',
        names: ['Navy Enamel', 'Gold'],
      },
      customPathsFront: [],
      customPathsBack: [],
      glowInDark: false,
    },
    false
  );
  const backGeo = new THREE.ShapeGeometry(contour, 72);
  const backPos = backGeo.attributes.position;
  const backUv = backGeo.attributes.uv;
  for (let i = 0; i < backPos.count; i++) {
    backUv.setXY(i, 0.5 + backPos.getX(i) / 3.45, 0.5 + backPos.getY(i) / 3.45);
  }
  backUv.needsUpdate = true;
  const backMat = new THREE.MeshStandardMaterial({
    map: backBaked.albedoMap,
    normalMap: backBaked.normalMap,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: backBaked.roughnessMap,
    metalnessMap: backBaked.metalnessMap,
    bumpMap: backBaked.bumpMap,
    bumpScale: 0.028,
    envMapIntensity: 1.4,
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.z = -(depth / 2 + 0.037);
  backMesh.rotation.y = Math.PI;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  root.add(backMesh);

  return {
    root,
    dispose: () => {
      frontMaps.albedoMap.dispose();
      frontMaps.normalMap.dispose();
      frontMaps.roughnessMap.dispose();
      frontMaps.metalnessMap.dispose();
      backBaked.albedoMap.dispose();
      backBaked.normalMap.dispose();
      backBaked.roughnessMap.dispose();
      backBaked.metalnessMap.dispose();
      backBaked.emissiveMap.dispose();
      backBaked.bumpMap.dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };
}
