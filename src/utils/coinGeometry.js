import * as THREE from 'three';
import { METAL_FINISHES } from '../data/coinStudioConfig';
import { bakeCoinFaceTextures, bakeEdgeTextTexture } from './coinTextures';

export function createShapeContour(shapeType) {
  const shape = new THREE.Shape();
  const r = 1.65;
  switch (shapeType) {
    case 'shield':
      shape.moveTo(0, r * 1.02);
      shape.quadraticCurveTo(r * 0.48, r * 0.84, r * 0.9, r * 0.9);
      shape.quadraticCurveTo(r * 0.98, r * 0.05, 0, -r * 1.06);
      shape.quadraticCurveTo(-r * 0.98, r * 0.05, -r * 0.9, r * 0.9);
      shape.quadraticCurveTo(-r * 0.48, r * 0.84, 0, r * 1.02);
      break;
    case 'star':
      for (let i = 0; i < 14; i++) {
        const rad = i % 2 === 0 ? r * 1.06 : r * 0.64;
        const ang = Math.PI / 2 + (i * Math.PI) / 7;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      break;
    case 'dogtag': {
      const w = r * 0.72;
      const h = r * 1.08;
      shape.moveTo(-0.848, h);
      shape.lineTo(0.848, h);
      shape.quadraticCurveTo(w, h, w, 1.442);
      shape.lineTo(w, -1.442);
      shape.quadraticCurveTo(w, -1.782, 0.848, -1.782);
      shape.lineTo(-0.848, -1.782);
      shape.quadraticCurveTo(-1.188, -1.782, -1.188, -1.442);
      shape.lineTo(-1.188, 1.442);
      shape.quadraticCurveTo(-1.188, h, -0.848, h);
      const hole = new THREE.Path();
      hole.absarc(0, 1.502, 0.13, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      break;
    }
    case 'hexagon': {
      const hr = r * 1.03;
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI / 6 + (i * Math.PI * 2) / 6;
        const x = Math.cos(ang) * hr;
        const y = Math.sin(ang) * hr;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      break;
    }
    default:
      shape.absarc(0, 0, r, 0, Math.PI * 2, false);
  }
  return shape;
}

function addBottleOpenerHole(shape, shapeType) {
  const hole = new THREE.Path();
  const y = shapeType === 'dogtag' ? -0.95 : -0.82;
  const hw = 0.44;
  const hh = 0.22;
  hole.moveTo(-hw, y);
  hole.quadraticCurveTo(-hw, y + hh, 0, y + hh);
  hole.quadraticCurveTo(hw, y + hh, hw, y);
  hole.quadraticCurveTo(hw, y - hh * 0.72, 0, y - hh * 0.55);
  hole.quadraticCurveTo(-hw, y - hh * 0.72, -hw, y);
  shape.holes.push(hole);
}

function createMetalMaterial(spec, useSecondary = false) {
  const finish = METAL_FINISHES[spec.finish];
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(useSecondary ? finish.secondaryMetalHex : finish.baseHex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    envMapIntensity: 1.45,
  });
}

function createFaceMaterial(baked, spec, nightMode) {
  return new THREE.MeshStandardMaterial({
    map: baked.albedoMap,
    normalMap: baked.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: baked.roughnessMap,
    metalnessMap: baked.metalnessMap,
    bumpMap: baked.bumpMap,
    bumpScale: spec.relief === '3d-sculpted' ? 0.035 : 0.015,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: baked.emissiveMap,
    emissiveIntensity: spec.glowInDark ? (nightMode ? 2.4 : 0.65) : 0,
    envMapIntensity: 1.4,
  });
}

function createSculptedEmblemMesh(baked, spec, isFront, nightMode) {
  const half = spec.shape === 'dogtag' ? 0.92 : 1.02;
  const geo = new THREE.PlaneGeometry(half * 2, half * 2, 88, 88);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const grid = baked.emblemHeightGrid;
  const gSize = baked.emblemGridSize;
  const maxZ = spec.relief === '3d-sculpted' ? 0.115 : 0.045;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const rNorm = Math.sqrt(x * x + y * y) / half;
    const u = 0.5 + (x / (half * 2)) * 0.65;
    const v = 0.5 + (y / (half * 2)) * 0.65;
    uv.setXY(i, u, v);
    if (rNorm > 0.98) {
      pos.setZ(i, -0.02);
      continue;
    }
    const gx = Math.max(0, Math.min(gSize - 1, Math.floor(u * gSize)));
    const gy = Math.max(0, Math.min(gSize - 1, Math.floor((1 - v) * gSize)));
    const hVal = grid[gy * gSize + gx];
    const edgeFade = rNorm > 0.85 ? Math.max(0, 1 - (rNorm - 0.85) / 0.13) : 1;
    const z = hVal > 0.08 ? hVal * maxZ * edgeFade : 0;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, createFaceMaterial(baked, spec, nightMode));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (!isFront) mesh.rotation.y = Math.PI;
  return mesh;
}

function createFaceDisc(shape, baked, spec, isFront, nightMode) {
  const geo = new THREE.ShapeGeometry(shape, 72);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const span = spec.shape === 'dogtag' ? 2.55 : 3.45;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, 0.5 + pos.getX(i) / span, 0.5 + pos.getY(i) / span);
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, createFaceMaterial(baked, spec, nightMode));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (!isFront) mesh.rotation.y = Math.PI;
  return mesh;
}

function createEdgeTrim(shape, spec, depth) {
  const group = new THREE.Group();
  const mat = createMetalMaterial(spec, spec.finish === 'dual-plated');

  if (spec.edgeStyle === 'flat') {
    if (spec.shape === 'round') {
      const tex = bakeEdgeTextTexture(spec);
      const cyl = new THREE.CylinderGeometry(1.662, 1.662, depth * 0.96, 96, 1, true);
      cyl.rotateX(Math.PI / 2);
      const finish = METAL_FINISHES[spec.finish];
      const mesh = new THREE.Mesh(
        cyl,
        new THREE.MeshStandardMaterial({
          map: tex,
          metalness: finish.metalness * 0.85,
          roughness: finish.roughness + 0.08,
          envMapIntensity: 1.2,
        })
      );
      group.add(mesh);
    }
    return group;
  }

  const pts = shape.getSpacedPoints(spec.edgeStyle === 'reeded' ? 110 : 88);
  const count = pts.length - 1;
  const dummy = new THREE.Object3D();

  if (spec.edgeStyle === 'rope') {
    const inst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.048, 0.095, 6, 10), mat, count);
    for (let i = 0; i < count; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % count];
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      dummy.position.set(p1.x, p1.y, 0);
      dummy.rotation.set(0, 0, ang);
      dummy.rotateX(0.65);
      dummy.scale.set(1, 1, depth / 0.24);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.castShadow = true;
    group.add(inst);
  } else if (spec.edgeStyle === 'reeded') {
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.042, depth * 1.04), mat, count);
    for (let i = 0; i < count; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % count];
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      dummy.position.set(p1.x, p1.y, 0);
      dummy.rotation.set(0, 0, ang);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.castShadow = true;
    group.add(inst);
  } else if (spec.edgeStyle === 'diamond') {
    const inst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.056, 0), mat, count * 2);
    let idx = 0;
    for (let i = 0; i < count; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % count];
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      for (const zOff of [-depth * 0.22, depth * 0.22]) {
        dummy.position.set(p1.x, p1.y, zOff);
        dummy.rotation.set(0, 0, ang + Math.PI / 4);
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    inst.castShadow = true;
    group.add(inst);
  }
  return group;
}

function createBackHardware(spec) {
  const group = new THREE.Group();
  const mat = createMetalMaterial(spec, true);

  if (spec.productType === 'lapel-pin') {
    for (const y of [-0.42, 0.42]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.36, 16), mat);
      post.rotation.x = Math.PI / 2;
      post.position.set(0, y, -0.18);
      group.add(post);

      const clutch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.14, 24), mat);
      clutch.rotation.x = Math.PI / 2;
      clutch.position.set(0, y, -0.32);
      clutch.castShadow = true;
      group.add(clutch);

      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.09), mat);
        wing.position.set(s * 0.23, y, -0.33);
        group.add(wing);
      }
    }
  } else if (spec.productType === 'duty-badge') {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.85, 16), mat);
    pin.position.set(0, 0, -0.15);
    group.add(pin);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.16), mat);
    hinge.position.set(0, 0.9, -0.1);
    group.add(hinge);
    const catchCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 16), mat);
    catchCyl.rotation.x = Math.PI / 2;
    catchCyl.position.set(0, -0.9, -0.1);
    group.add(catchCyl);
  } else if (spec.productType === 'vehicle-badge') {
    const padGeo = new THREE.ExtrudeGeometry(createShapeContour(spec.shape), {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    padGeo.scale(0.92, 0.92, 1);
    const pad = new THREE.Mesh(
      padGeo,
      new THREE.MeshStandardMaterial({ color: '#232629', roughness: 0.88, metalness: 0.05 })
    );
    pad.position.z = -0.1;
    group.add(pad);

    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.24, 0.025),
      new THREE.MeshStandardMaterial({ color: '#C81E1E', roughness: 0.4 })
    );
    tab.position.set(0.32, -0.58, -0.12);
    tab.rotation.z = -0.25;
    group.add(tab);
  }
  return group;
}

function createTopRibbon(spec) {
  const group = new THREE.Group();
  if (spec.productType !== 'medal-ribbon') return group;

  const mat = createMetalMaterial(spec, true);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 14, 32), mat);
  loop.position.set(0, 1.72, 0);
  loop.castShadow = true;
  group.add(loop);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 14, 32), mat);
  ring.rotation.y = Math.PI / 2;
  ring.position.set(0, 1.94, 0);
  group.add(ring);

  const stripeW = 0.26;
  spec.ribbonColors.forEach((col, i) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(stripeW, 1.55, 0.045),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.82, metalness: 0.04 })
    );
    stripe.position.set((i - 1) * stripeW, 2.75, 0);
    stripe.castShadow = true;
    group.add(stripe);
  });

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.09), mat);
  bar.position.set(0, 2.04, 0);
  group.add(bar);
  return group;
}

export function buildCoinAssembly(spec, nightMode) {
  const root = new THREE.Group();
  const depth = spec.productType === 'bottle-opener' ? 0.34 : spec.productType === 'lapel-pin' ? 0.18 : 0.26;
  const contour = createShapeContour(spec.shape);
  if (spec.productType === 'bottle-opener') addBottleOpenerHole(contour, spec.shape);

  const frontBaked = bakeCoinFaceTextures(spec, true);
  const backBaked = bakeCoinFaceTextures(spec, false);

  const coreBody = new THREE.Group();
  const bodyGeo = new THREE.ExtrudeGeometry(contour, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.032,
    bevelSegments: 4,
    curveSegments: 64,
  });
  bodyGeo.translate(0, 0, -depth / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, createMetalMaterial(spec));
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.userData.partId = 'metal';
  coreBody.add(bodyMesh);

  const edgeTrim = createEdgeTrim(contour, spec, depth);
  edgeTrim.traverse((c) => {
    c.userData.partId = 'edge';
  });

  const frontFace = new THREE.Group();
  const frontDisc = createFaceDisc(contour, frontBaked, spec, true, nightMode);
  frontDisc.position.z = depth / 2 + 0.037;
  frontDisc.userData.partId = 'ring-text';
  frontDisc.userData.faceSide = 'front';
  frontFace.add(frontDisc);

  const backFace = new THREE.Group();
  const backDisc = createFaceDisc(contour, backBaked, spec, false, nightMode);
  backDisc.position.z = -(depth / 2 + 0.037);
  backDisc.userData.partId = 'back-emblem';
  backDisc.userData.faceSide = 'back';
  backFace.add(backDisc);

  const frontSculpt = new THREE.Group();
  const sculptMesh = createSculptedEmblemMesh(frontBaked, spec, true, nightMode);
  sculptMesh.position.z = depth / 2 + 0.039;
  if (spec.productType === 'bottle-opener') {
    sculptMesh.position.y = 0.25;
    sculptMesh.scale.set(0.84, 0.84, 1);
  }
  sculptMesh.userData.partId = 'emblem';
  frontSculpt.add(sculptMesh);

  const epoxyDome = new THREE.Group();
  if (spec.epoxyDome) {
    const domeContour = createShapeContour(spec.shape);
    if (spec.productType === 'bottle-opener') addBottleOpenerHole(domeContour, spec.shape);
    const domeGeo = new THREE.ExtrudeGeometry(domeContour, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 6,
      curveSegments: 48,
    });
    domeGeo.scale(0.96, 0.96, 1);
    const domeMesh = new THREE.Mesh(
      domeGeo,
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.16,
        roughness: 0.03,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        ior: 1.52,
        reflectivity: 1,
        depthWrite: false,
      })
    );
    domeMesh.position.z = depth / 2 + 0.048;
    domeMesh.userData.partId = 'enamel';
    domeMesh.userData.isTransparentDome = true;
    epoxyDome.add(domeMesh);
  }

  const backHardware = createBackHardware(spec);
  backHardware.position.z = -(depth / 2 + 0.03);
  backHardware.traverse((c) => {
    c.userData.partId = 'hardware';
  });

  const topAttachment = createTopRibbon(spec);
  topAttachment.traverse((c) => {
    c.userData.partId = 'hardware';
  });

  root.add(
    backHardware,
    backFace,
    coreBody,
    edgeTrim,
    frontFace,
    frontSculpt,
    epoxyDome,
    topAttachment
  );
  if (spec.productType === 'medal-ribbon') root.position.y = -0.65;

  return {
    root,
    layers: {
      backHardware,
      backFace,
      coreBody,
      edgeTrim,
      frontFace,
      frontSculpt,
      epoxyDome,
      topAttachment,
    },
    dispose: () => {
      [frontBaked, backBaked].forEach((b) => {
        b.albedoMap.dispose();
        b.normalMap.dispose();
        b.roughnessMap.dispose();
        b.metalnessMap.dispose();
        b.emissiveMap.dispose();
        b.bumpMap.dispose();
      });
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

export function highlightCoinPart(assembly, activePart, spec, nightMode) {
  if (!assembly) return;
  const { layers } = assembly;
  const setLayerHighlight = (layer, active) => {
    layer.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh)) return;
      const mat = obj.material;
      if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
        if (obj.userData.isTransparentDome) {
          mat.emissive.set(active ? '#C49A4A' : '#000000');
          mat.emissiveIntensity = active ? 0.35 : 0;
        } else if (mat.emissiveMap) {
          mat.emissive.set(active ? '#ffe27a' : '#ffffff');
          const baseEm = spec.glowInDark ? (nightMode ? 2.4 : 0.65) : 0;
          mat.emissiveIntensity = active ? Math.max(baseEm, 0.25) : baseEm;
        } else {
          mat.emissive.set(active ? '#b58a00' : '#000000');
          mat.emissiveIntensity = active ? 0.28 : 0;
        }
      }
    });
  };

  const isAll = activePart === 'all';
  setLayerHighlight(layers.frontSculpt, !isAll && activePart === 'emblem');
  setLayerHighlight(layers.backFace, !isAll && activePart === 'back-emblem');
  setLayerHighlight(layers.frontFace, !isAll && (activePart === 'ring-text' || activePart === 'enamel'));
  setLayerHighlight(layers.edgeTrim, !isAll && activePart === 'edge');
  setLayerHighlight(layers.coreBody, !isAll && activePart === 'metal');
  setLayerHighlight(layers.epoxyDome, !isAll && activePart === 'enamel');
  setLayerHighlight(layers.backHardware, !isAll && activePart === 'hardware');
  setLayerHighlight(layers.topAttachment, !isAll && activePart === 'hardware');
}

export function applyExplodeOffset({ layers }, baseZ, amount) {
  layers.backHardware.position.z = -(baseZ + 0.03) - amount * 0.95;
  layers.backFace.position.z = -amount * 0.52;
  layers.frontFace.position.z = amount * 0.45;
  layers.frontSculpt.position.z = amount * 0.88;
  layers.epoxyDome.position.z = amount * 1.32;
}
