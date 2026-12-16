import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import {
  buildExtrudedCoinAssembly,
  createRealisticStudioEnvironment,
} from '../utils/extrudedCoinBuilder';
import { computeCoinToCartState } from '../utils/coinToCartPhysics';

function measureHeaderCartCenter(vw) {
  const hosts = document.querySelectorAll('[data-cart-target-header]');
  for (const host of hosts) {
    const icon = host.querySelector('svg') || host;
    const rect = icon.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      };
    }
  }
  return { x: Math.max(vw - 88, vw * 0.86), y: 40 };
}

export default function CartCoinFlightStage({ queueRef, registerDrain, registerFlush }) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = mountRef.current;
    if (!wrapper || !container) return;

    let disposed = false;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Flush any queued flights if WebGL context cannot be initialized
      while (queueRef.current.length > 0) {
        const job = queueRef.current.shift();
        job?.commitArrival?.();
      }
      return;
    }

    const camFov = 34;
    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 800;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 768 ? 1.5 : 2));
    renderer.setSize(vw, vh, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = createRealisticStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(camFov, vw / vh, 0.1, 80);
    const syncCameraViewport = () => {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 800;
      const isMobileNow = vw < 768;
      const camZ = isMobileNow ? 7.6 : 6.8;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileNow ? 1.5 : 2));
      renderer.setSize(vw, vh, false);
      camera.aspect = vw / vh;
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    syncCameraViewport();

    // Studio three-point lighting matching Frontline navy/gold/silver aesthetic
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.28));

    const keyLight = new THREE.DirectionalLight('#FFF7E8', 2.0);
    keyLight.position.set(3.8, 5.2, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DCE8FC', 1.5);
    rimLight.position.set(-4.5, 2.6, -4.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#F2DCAC', 0.85);
    fillLight.position.set(1.5, -3.5, 4.0);
    scene.add(fillLight);

    const activeJobs = [];
    let rafId = 0;
    let lastNow = 0;

    const startLoopIfNeeded = () => {
      if (disposed || rafId) return;
      wrapper.style.display = 'block';
      lastNow = 0;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoopIfIdle = () => {
      if (activeJobs.length === 0) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        wrapper.style.display = 'none';
      }
    };

    const cleanupJob = (job) => {
      if (job.assembly) {
        scene.remove(job.assembly.root);
        job.assembly.dispose();
        job.assembly = null;
      }
      const idx = activeJobs.indexOf(job);
      if (idx !== -1) activeJobs.splice(idx, 1);
    };

    const drainQueue = () => {
      if (disposed) return;
      while (queueRef.current.length > 0) {
        const job = queueRef.current.shift();
        if (!job || job.committed) continue;

        activeJobs.push(job);
        const isMobileNow = (window.innerWidth || 1280) < 768;

        buildExtrudedCoinAssembly({
          frontImage: job.modelConfig.frontImage,
          backImage: job.modelConfig.backImage,
          outline: job.modelConfig.outline,
          thickness: job.modelConfig.thickness,
          material: job.modelConfig.material,
          scale: job.modelConfig.scale ?? 1.55,
          faceTexSize: isMobileNow ? 384 : 512,
        })
          .then((built) => {
            if (disposed || job.committed || !activeJobs.includes(job)) {
              built.dispose();
              return;
            }
            job.assembly = built;
            scene.add(built.root);
            startLoopIfNeeded();
          })
          .catch(() => {
            job.commitArrival();
            cleanupJob(job);
            stopLoopIfIdle();
          });

        startLoopIfNeeded();
      }
    };

    const tick = (now) => {
      if (disposed) return;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      const curVw = window.innerWidth || 1280;
      const curVh = window.innerHeight || 800;
      if (curVw !== vw || curVh !== vh) {
        syncCameraViewport();
      }

      const isMobileNow = curVw < 768;
      const camZ = isMobileNow ? 7.6 : 6.8;
      const destPoint = measureHeaderCartCenter(curVw);

      for (let i = activeJobs.length - 1; i >= 0; i -= 1) {
        const job = activeJobs[i];
        if (!job.assembly) continue;

        job.elapsed += dt;
        const state = computeCoinToCartState(job.elapsed, {
          originRect: job.originRect,
          destPoint,
          viewport: { width: curVw, height: curVh },
          baseScale: job.modelConfig.scale ?? 1.55,
          cameraFovDeg: camFov,
          cameraZ: camZ,
          isMobile: isMobileNow,
        });

        job.assembly.root.position.set(state.posX, state.posY, state.posZ);
        job.assembly.root.rotation.set(state.rotX, state.rotY, state.rotZ);
        job.assembly.root.scale.setScalar(state.meshScale);

        if (state.arrived) {
          job.commitArrival();
          cleanupJob(job);
        }
      }

      if (activeJobs.length > 0) {
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        wrapper.style.display = 'none';
      }
    };

    const flushAll = () => {
      while (queueRef.current.length > 0) {
        const queued = queueRef.current.shift();
        queued?.commitArrival?.();
      }
      for (const job of [...activeJobs]) {
        job.commitArrival();
        cleanupJob(job);
      }
      stopLoopIfIdle();
    };

    registerDrain(drainQueue);
    registerFlush?.(flushAll);
    drainQueue();

    const onResize = () => {
      if (!disposed) syncCameraViewport();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      disposed = true;
      registerDrain(null);
      registerFlush?.(null);
      window.removeEventListener('resize', onResize);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }

      flushAll();

      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [queueRef, registerDrain, registerFlush]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="fixed inset-0 z-[80] pointer-events-none select-none overflow-visible"
      style={{ display: 'none' }}
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>,
    document.body
  );
}
