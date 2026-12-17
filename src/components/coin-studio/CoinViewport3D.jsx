import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { applyExplodeOffset, buildCoinAssembly, highlightCoinPart } from '../../utils/coinGeometry';
import { downloadDataUrl, exportCoinObj } from '../../services/coinExportService';

const CAMERA_PRESETS = {
  hero: new THREE.Vector3(0.48, 0.28, 0.85).normalize(),
  front: new THREE.Vector3(0, 0.01, 1).normalize(),
  back: new THREE.Vector3(0, 0.01, -1).normalize(),
  edge: new THREE.Vector3(0.96, 0.03, 0.18).normalize(),
};

const CoinViewport3D = forwardRef(function CoinViewport3D(
  { spec, autoSpin, explodeParts, nightMode, activePart, onSelectPart },
  ref
) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const assemblyRef = useRef(null);
  const boundsRef = useRef(null);
  const fitCameraRef = useRef(null);
  const lightsRef = useRef(null);
  const [webglError] = useState(() => {
    try {
      const c = document.createElement('canvas');
      return !(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      return true;
    }
  });

  const stateRef = useRef({
    autoSpin,
    explodeTarget: explodeParts ? 1 : 0,
    explodeCurrent: 0,
    baseZ: spec.productType === 'bottle-opener' ? 0.17 : 0.13,
    cameraPreset: null,
    onSelectPart,
    activePart,
  });

  useEffect(() => {
    stateRef.current.baseZ = spec.productType === 'bottle-opener' ? 0.17 : 0.13;
  }, [spec.productType]);

  useEffect(() => {
    stateRef.current.onSelectPart = onSelectPart;
  }, [onSelectPart]);

  useEffect(() => {
    stateRef.current.activePart = activePart;
    highlightCoinPart(assemblyRef.current, activePart, spec, nightMode);
  }, [activePart, spec, nightMode]);

  useEffect(() => {
    stateRef.current.autoSpin = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    stateRef.current.explodeTarget = explodeParts ? 1 : 0;
    fitCameraRef.current?.();
  }, [explodeParts]);

  useImperativeHandle(ref, () => ({
    setCameraPreset(preset) {
      stateRef.current.cameraPreset = preset;
    },
    getSnapshotDataUrl() {
      const r = rendererRef.current;
      const s = sceneRef.current;
      const c = cameraRef.current;
      if (!r || !s || !c) return null;
      r.render(s, c);
      return r.domElement.toDataURL('image/png');
    },
    captureSnapshot() {
      const r = rendererRef.current;
      const s = sceneRef.current;
      const c = cameraRef.current;
      if (!r || !s || !c) return;
      r.render(s, c);
      const url = r.domElement.toDataURL('image/png');
      downloadDataUrl(url, `${spec.title.toLowerCase().replace(/\s+/g, '-')}-3d.png`);
    },
    exportObj() {
      if (assemblyRef.current) {
        exportCoinObj(
          assemblyRef.current.root,
          `${spec.title.toLowerCase().replace(/\s+/g, '-')}.obj`
        );
      }
    },
  }));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = el.clientWidth || 400;
    const h = el.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.copy(CAMERA_PRESETS.hero);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.rotateSpeed = 0.85;
    controls.addEventListener('start', () => {
      stateRef.current.cameraPreset = null;
    });

    const ambient = new THREE.AmbientLight('#ffffff', 0.45);
    scene.add(ambient);

    const key = new THREE.DirectionalLight('#fff6e5', 2.4);
    key.position.set(1.8, 6.2, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#c4dbff', 1.5);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const fill = new THREE.PointLight('#ffe5a3', 1.2, 16);
    fill.position.set(-3, -2, 4);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 48),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.05;
    floor.receiveShadow = true;
    scene.add(floor);

    lightsRef.current = { ambient, key, rim, fill, floor };

    const fitCamera = () => {
      const b = boundsRef.current;
      if (!b) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;

      const { explodeTarget, explodeCurrent } = stateRef.current;
      const sphere = explodeTarget || explodeCurrent > 0.005 ? b.exploded : b.assembled;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const minDim = Math.min(cw - 32, ch - 136);
      const effFov = Math.atan((tanHalf * Math.max(1, minDim)) / ch);
      const dist = sphere.radius / Math.sin(effFov);

      const offset = camera.position.clone().sub(controls.target);
      const ratio = controls.minDistance ? offset.length() / controls.minDistance : 1;
      controls.minDistance = dist;
      controls.maxDistance = dist * 2.5;
      camera.far = controls.maxDistance + sphere.radius + 10;
      const yCenterOffset = Math.round(Math.min(6, ch * 0.008));
      camera.setViewOffset(cw, ch, 0, yCenterOffset, cw, ch);
      controls.target.copy(sphere.center);
      camera.position.copy(controls.target).add(offset.setLength(dist * ratio));
      controls.update();
    };
    fitCameraRef.current = fitCamera;

    const ro = new ResizeObserver(() => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw && ch) {
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch, false);
        fitCamera();
      }
    });
    ro.observe(el);

    const raycaster = new THREE.Raycaster();
    const downState = { x: 0, y: 0, time: 0 };

    const onPointerDown = (e) => {
      downState.x = e.clientX;
      downState.y = e.clientY;
      downState.time = performance.now();
    };

    const onPointerUp = (e) => {
      const dx = e.clientX - downState.x;
      const dy = e.clientY - downState.y;
      const dt = performance.now() - downState.time;
      if (Math.hypot(dx, dy) > 7 || dt > 380 || !assemblyRef.current || !cameraRef.current) {
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, cameraRef.current);
      const hit = raycaster
        .intersectObject(assemblyRef.current.root, true)
        .find((i) => !(i.object.userData.isTransparentDome && stateRef.current.explodeTarget < 0.3) && !!i.object.userData.partId);

      if (!hit) {
        stateRef.current.onSelectPart('all');
        return;
      }

      let partId = hit.object.userData.partId;
      if (hit.object.userData.faceSide) {
        const local = hit.object.worldToLocal(hit.point.clone());
        const rad = Math.hypot(local.x, local.y);
        if (rad < 0.9) {
          partId = hit.object.userData.faceSide === 'front' ? 'emblem' : 'back-emblem';
        } else if (rad < 1.38) {
          partId = 'ring-text';
        } else {
          partId = 'metal';
        }
      } else if (partId === 'metal' && hit.face && Math.abs(hit.face.normal.z) < 0.45) {
        partId = 'edge';
      }
      stateRef.current.onSelectPart(partId);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    const clock = new THREE.Clock();
    const sphCur = new THREE.Spherical();
    const sphTarget = new THREE.Spherical();
    const tempVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      if (assemblyRef.current) {
        if (st.autoSpin) assemblyRef.current.root.rotation.y += dt * 0.55;
        const wasExploded = st.explodeCurrent > 0.005;
        st.explodeCurrent += (st.explodeTarget - st.explodeCurrent) * Math.min(1, dt * 8);
        applyExplodeOffset(assemblyRef.current, st.baseZ, st.explodeCurrent);
        if (!st.explodeTarget && wasExploded && st.explodeCurrent <= 0.005) {
          fitCamera();
        }
      }

      if (st.cameraPreset) {
        tempVec.copy(camera.position).sub(controls.target);
        sphCur.setFromVector3(tempVec);
        sphTarget.setFromVector3(CAMERA_PRESETS[st.cameraPreset]);
        const dTheta = Math.atan2(
          Math.sin(sphTarget.theta - sphCur.theta),
          Math.cos(sphTarget.theta - sphCur.theta)
        );
        const alpha = Math.min(1, dt * 7);
        sphCur.theta += dTheta * alpha;
        sphCur.phi = THREE.MathUtils.lerp(sphCur.phi, sphTarget.phi, alpha);
        sphCur.radius = THREE.MathUtils.lerp(sphCur.radius, controls.minDistance, alpha);
        camera.position.copy(controls.target).add(tempVec.setFromSpherical(sphCur));
        if (
          Math.abs(dTheta) < 0.005 &&
          Math.abs(sphCur.phi - sphTarget.phi) < 0.005 &&
          Math.abs(sphCur.radius - controls.minDistance) < 0.03
        ) {
          camera.position
            .copy(controls.target)
            .addScaledVector(CAMERA_PRESETS[st.cameraPreset], controls.minDistance);
          st.cameraPreset = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      fitCameraRef.current = null;
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const prevRotY = assemblyRef.current?.root.rotation.y ?? 0;
    if (assemblyRef.current) {
      scene.remove(assemblyRef.current.root);
      assemblyRef.current.dispose();
      assemblyRef.current = null;
    }

    const assembly = buildCoinAssembly(spec, nightMode);
    const { baseZ, explodeCurrent } = stateRef.current;
    const box = new THREE.Box3();
    const calcSphere = (exp) => {
      applyExplodeOffset(assembly, baseZ, exp);
      box.setFromObject(assembly.root);
      const sp = box.getBoundingSphere(new THREE.Sphere());
      sp.radius += Math.hypot(sp.center.x, sp.center.z);
      sp.center.set(0, sp.center.y, 0);
      return sp;
    };

    boundsRef.current = { assembled: calcSphere(0), exploded: calcSphere(1) };
    applyExplodeOffset(assembly, baseZ, explodeCurrent);
    assembly.root.rotation.y = prevRotY;
    scene.add(assembly.root);
    assemblyRef.current = assembly;
    fitCameraRef.current?.();
    highlightCoinPart(assembly, stateRef.current.activePart, spec, nightMode);

    if (lightsRef.current && rendererRef.current) {
      const { ambient, key, rim, fill, floor } = lightsRef.current;
      if (nightMode) {
        ambient.intensity = 0.14;
        key.intensity = 0.55;
        rim.intensity = 0.9;
        fill.intensity = 0.35;
        floor.material.opacity = 0.05;
        rendererRef.current.toneMappingExposure = 0.85;
      } else {
        ambient.intensity = 0.45;
        key.intensity = 2.4;
        rim.intensity = 1.5;
        fill.intensity = 1.2;
        floor.material.opacity = 0.18;
        rendererRef.current.toneMappingExposure = 1.15;
      }
    }
  }, [spec, nightMode]);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#101C2B] text-white">
        <p className="font-serif-display text-xl font-bold mb-2">3D WebGL Preview Unavailable</p>
        <p className="text-xs text-white/75 max-w-sm">
          Your browser context does not support WebGL. Switch to the 2D Proof tab above to inspect and export your coin artwork.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Coin Viewport"
      className={`w-full h-full touch-none select-none cursor-grab active:cursor-grabbing ${
        nightMode
          ? 'bg-[radial-gradient(circle_at_50%_48%,#19283A_0%,#090E16_82%)]'
          : 'bg-[radial-gradient(circle_at_50%_48%,#FFFFFF_0%,#F3F2EE_62%,#E5E2D9_100%)]'
      }`}
    />
  );
});

export default CoinViewport3D;
