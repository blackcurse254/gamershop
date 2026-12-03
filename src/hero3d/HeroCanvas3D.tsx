import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  buildAtmosphericEnvironment,
  buildCyberGamepad,
  buildHollowDataCube,
  buildHoloGiftCard,
  buildQuantumVaultCore,
  createProceduralTextures,
} from './proceduralAssets';
import {
  computeParallaxOffset,
  dampValue,
  HERO_CAMERA_POSES,
  HeroFocusMode,
  ParallaxOffset,
} from './sceneConfig';

export interface HeroCanvas3DProps {
  focusMode: HeroFocusMode;
  onWebGLUnavailable?: () => void;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

// Module-scoped scratch objects to avoid per-frame GC allocations
const _dummy = new THREE.Object3D();
const _lookAtTarget = new THREE.Vector3();

export function HeroCanvas3D({ focusMode, onWebGLUnavailable }: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const focusModeRef = useRef<HeroFocusMode>(focusMode);
  const onUnavailableRef = useRef(onWebGLUnavailable);

  useEffect(() => {
    focusModeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    onUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      onUnavailableRef.current?.();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onUnavailableRef.current?.();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.setAttribute('aria-hidden', 'true');
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060916);
    scene.fog = new THREE.FogExp2(0x060916, 0.024);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    const initialPose = HERO_CAMERA_POSES[focusModeRef.current];
    camera.position.set(initialPose.x, initialPose.y, initialPose.z);
    _lookAtTarget.set(initialPose.lookAtX, initialPose.lookAtY, initialPose.lookAtZ);
    camera.lookAt(_lookAtTarget);

    // Studio IBL environment map for authentic metallic & crystal reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.35;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced lighting rig with warm/cool contrast + cyberpunk cyan/violet/magenta rim lighting
    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e1b4b, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(-5.5, 7.5, 6.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x22d3ee, 45, 28, 1.3);
    cyanRimLight.position.set(4.6, 2.8, -1.8);
    scene.add(cyanRimLight);

    const violetFillLight = new THREE.PointLight(0x8b5cf6, 40, 26, 1.3);
    violetFillLight.position.set(-1.0, -0.5, 4.0);
    scene.add(violetFillLight);

    const magentaEdgeLight = new THREE.PointLight(0xec4899, 28, 22, 1.4);
    magentaEdgeLight.position.set(4.8, -1.4, 2.5);
    scene.add(magentaEdgeLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight(0x38bdf8, 2.6, 7, 2.2);
      overheadSoftbox.position.set(2.0, 5.2, 1.2);
      overheadSoftbox.lookAt(2.0, 0.3, 0);
      scene.add(overheadSoftbox);
    }

    // Procedural textures & composite 3D gaming objects
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);

    const env = buildAtmosphericEnvironment(textures);
    scene.add(env.floorGroup);
    scene.add(env.monoliths);
    scene.add(env.shards);
    scene.add(env.particles);

    // Focal 3D hero cluster positioned cleanly in the right/center-right field
    // so the left-side hero typography remains crisp and completely unobstructed.
    const heroCluster = new THREE.Group();
    scene.add(heroCluster);

    const vault = buildQuantumVaultCore(isSoftwareGl);
    vault.group.position.set(2.2, 0.38, -0.55);
    vault.group.scale.setScalar(0.94);
    heroCluster.add(vault.group);

    const gamepad = buildCyberGamepad();
    gamepad.position.set(0.58, 2.02, 1.55);
    gamepad.rotation.set(0.32, -0.42, 0.14);
    gamepad.scale.setScalar(0.68);
    heroCluster.add(gamepad);

    const giftCard = buildHoloGiftCard(textures.giftCardTexture);
    giftCard.position.set(2.92, -1.06, 1.85);
    giftCard.rotation.set(-0.16, -0.36, 0.08);
    giftCard.scale.setScalar(0.72);
    heroCluster.add(giftCard);

    const cubeCyan = buildHollowDataCube(0x22d3ee);
    cubeCyan.position.set(-0.12, -1.25, 0.75);
    cubeCyan.scale.setScalar(0.74);
    heroCluster.add(cubeCyan);

    const cubeViolet = buildHollowDataCube(0xa78bfa);
    cubeViolet.position.set(4.15, 1.88, -1.35);
    cubeViolet.scale.setScalar(0.82);
    heroCluster.add(cubeViolet);

    const cubeMagenta = buildHollowDataCube(0xf472b6);
    cubeMagenta.position.set(0.48, -0.05, -2.55);
    cubeMagenta.scale.setScalar(0.66);
    heroCluster.add(cubeMagenta);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Parallax & damping state
    const pointerTarget: ParallaxOffset = { x: 0, y: 0 };
    const pointerCurrent: ParallaxOffset = { x: 0, y: 0 };
    const camPosCurrent = { x: initialPose.x, y: initialPose.y, z: initialPose.z };
    const lookCurrent = {
      x: initialPose.lookAtX,
      y: initialPose.lookAtY,
      z: initialPose.lookAtZ,
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const offset = computeParallaxOffset(
        e.clientX,
        e.clientY,
        window.innerWidth,
        window.innerHeight,
        1.0,
      );
      pointerTarget.x = offset.x;
      pointerTarget.y = offset.y;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onUnavailableRef.current?.();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        polls += 1;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 10) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 120);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
      lastTimeMs = nowMs;
      const elapsed = (nowMs - startTimeMs) / 1000;

      // Exponentially damped pointer parallax
      pointerCurrent.x = dampValue(pointerCurrent.x, pointerTarget.x, 4.5, delta);
      pointerCurrent.y = dampValue(pointerCurrent.y, pointerTarget.y, 4.5, delta);

      // Exponentially damped camera pose transitions on focusMode changes
      const pose = HERO_CAMERA_POSES[focusModeRef.current];
      camPosCurrent.x = dampValue(
        camPosCurrent.x,
        pose.x + pointerCurrent.x * 0.65,
        4.2,
        delta,
      );
      camPosCurrent.y = dampValue(
        camPosCurrent.y,
        pose.y + pointerCurrent.y * 0.42,
        4.2,
        delta,
      );
      camPosCurrent.z = dampValue(camPosCurrent.z, pose.z, 4.2, delta);

      lookCurrent.x = dampValue(lookCurrent.x, pose.lookAtX, 4.5, delta);
      lookCurrent.y = dampValue(lookCurrent.y, pose.lookAtY, 4.5, delta);
      lookCurrent.z = dampValue(lookCurrent.z, pose.lookAtZ, 4.5, delta);

      camera.position.set(camPosCurrent.x, camPosCurrent.y, camPosCurrent.z);
      _lookAtTarget.set(lookCurrent.x, lookCurrent.y, lookCurrent.z);
      camera.lookAt(_lookAtTarget);

      // Subtle hero cluster parallax sway
      heroCluster.rotation.y = pointerCurrent.x * 0.08;
      heroCluster.rotation.x = -pointerCurrent.y * 0.04;

      // Animate Quantum Core
      vault.group.position.y = 0.38 + Math.sin(elapsed * 0.9) * 0.14;
      vault.innerCrystal.rotation.y = elapsed * 0.55;
      vault.innerCrystal.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
      vault.outerRing.rotation.z = elapsed * 0.18;
      vault.innerRing.rotation.y = elapsed * 0.42;
      vault.innerRing.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.35) * 0.2;
      vault.orbitRing.rotation.z = -elapsed * 0.28;

      // Animate Cyber Gamepad
      gamepad.position.y = 2.02 + Math.sin(elapsed * 1.15 + 1.2) * 0.14;
      gamepad.rotation.y = -0.42 + Math.sin(elapsed * 0.55) * 0.15;
      gamepad.rotation.z = 0.14 + Math.cos(elapsed * 0.65) * 0.05;

      // Animate Holo Gift Card
      giftCard.position.y = -1.06 + Math.sin(elapsed * 1.05 + 2.5) * 0.12;
      giftCard.rotation.y = -0.36 + Math.sin(elapsed * 0.48 + 0.7) * 0.16;
      giftCard.rotation.x = -0.16 + Math.cos(elapsed * 0.52) * 0.05;

      // Animate Hollow Data Cubes
      cubeCyan.rotation.x = elapsed * 0.45;
      cubeCyan.rotation.y = elapsed * 0.35;
      cubeCyan.position.y = -1.25 + Math.sin(elapsed * 1.25) * 0.12;

      cubeViolet.rotation.x = -elapsed * 0.32;
      cubeViolet.rotation.y = elapsed * 0.48;
      cubeViolet.position.y = 1.88 + Math.cos(elapsed * 1.1) * 0.14;

      cubeMagenta.rotation.z = elapsed * 0.38;
      cubeMagenta.rotation.y = -elapsed * 0.28;
      cubeMagenta.position.y = -0.05 + Math.sin(elapsed * 0.95 + 1.8) * 0.15;

      // Animate instanced geometric shards
      for (let i = 0; i < env.shardCount; i++) {
        const s = env.shardBaseData[i];
        _dummy.position.set(
          s.x,
          s.y + Math.sin(elapsed * s.speed + s.phase) * 0.22,
          s.z,
        );
        _dummy.rotation.set(
          elapsed * s.speed * 0.7 + s.phase,
          elapsed * s.speed * 0.9,
          0,
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        env.shards.setMatrixAt(i, _dummy.matrix);
      }
      env.shards.instanceMatrix.needsUpdate = true;

      // Subtle atmospheric drift on energy particles
      env.particles.rotation.y = elapsed * 0.03;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if (
          (obj as THREE.Mesh).isMesh ||
          (obj as THREE.LineSegments).isLineSegments ||
          (obj as THREE.Points).isPoints
        ) {
          const renderable = obj as THREE.Mesh;
          renderable.geometry?.dispose();
          if (Array.isArray(renderable.material)) {
            renderable.material.forEach((m) => m.dispose());
          } else {
            renderable.material?.dispose();
          }
        }
      });

      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
