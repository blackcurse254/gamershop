import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BrandPlaqueInstance, buildBrandPlaque } from './brandMarks';
import {
  buildAtmosphericEnvironment,
  buildHollowDataCube,
  buildQuantumVaultCore,
  createProceduralTextures,
} from './proceduralAssets';
import {
  BRAND_PLAQUE_SPECS,
  BrandId,
  BrandPlaqueSpec,
  computeParallaxOffset,
  dampValue,
  DeviceTier,
  getParticleCountForTier,
  getVisibleBrandsForTier,
  HERO_CAMERA_POSES,
  HeroFocusMode,
  ParallaxOffset,
} from './sceneConfig';

export interface HeroCanvas3DProps {
  focusMode: HeroFocusMode;
  deviceTier: DeviceTier;
  hoveredBrandId: BrandId | null;
  activeBrandId: BrandId | null;
  onHoverBrand: (brandId: BrandId | null) => void;
  onSelectBrand: (spec: BrandPlaqueSpec) => void;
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
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export function HeroCanvas3D({
  focusMode,
  deviceTier,
  hoveredBrandId,
  activeBrandId,
  onHoverBrand,
  onSelectBrand,
  onWebGLUnavailable,
}: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const focusModeRef = useRef<HeroFocusMode>(focusMode);
  const deviceTierRef = useRef<DeviceTier>(deviceTier);
  const hoveredBrandRef = useRef<BrandId | null>(hoveredBrandId);
  const activeBrandRef = useRef<BrandId | null>(activeBrandId);
  const onHoverBrandRef = useRef(onHoverBrand);
  const onSelectBrandRef = useRef(onSelectBrand);
  const onUnavailableRef = useRef(onWebGLUnavailable);

  useEffect(() => {
    focusModeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    deviceTierRef.current = deviceTier;
  }, [deviceTier]);

  useEffect(() => {
    hoveredBrandRef.current = hoveredBrandId;
  }, [hoveredBrandId]);

  useEffect(() => {
    activeBrandRef.current = activeBrandId;
  }, [activeBrandId]);

  useEffect(() => {
    onHoverBrandRef.current = onHoverBrand;
  }, [onHoverBrand]);

  useEffect(() => {
    onSelectBrandRef.current = onSelectBrand;
  }, [onSelectBrand]);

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
    renderer.toneMappingExposure = 1.32;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.setAttribute('aria-hidden', 'true');
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030611);
    scene.fog = new THREE.FogExp2(0x030611, 0.014);

    const getTargetFraming = (
      mode: HeroFocusMode,
      tier: DeviceTier,
    ) => {
      const basePose = HERO_CAMERA_POSES[mode];
      if (tier === 'mobile') {
        return {
          camX: -2.35,
          camY: 0.15,
          camZ: 18.0,
          lookX: -2.35,
          lookY: -3.85,
          lookZ: 0,
        };
      }
      if (tier === 'tablet') {
        return {
          camX: -2.55,
          camY: 0.55,
          camZ: 13.4,
          lookX: -2.55,
          lookY: -2.15,
          lookZ: 0,
        };
      }
      return {
        camX: basePose.x,
        camY: basePose.y,
        camZ: basePose.z,
        lookX: basePose.lookAtX,
        lookY: basePose.lookAtY,
        lookZ: basePose.lookAtZ,
      };
    };

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    const initialFraming = getTargetFraming(focusModeRef.current, deviceTierRef.current);
    camera.position.set(initialFraming.camX, initialFraming.camY, initialFraming.camZ);
    _lookAtTarget.set(initialFraming.lookX, initialFraming.lookY, initialFraming.lookZ);
    camera.lookAt(_lookAtTarget);

    // Studio IBL environment map for crisp metallic, glass, and crystal reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.45;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // High-contrast cinematic lighting rig: deep obsidian lows + balanced cyan/violet illumination
    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x0b122b, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.95);
    keyLight.position.set(4.5, 8.0, 7.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.015;
    }
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x22d3ee, 82, 20, 1.38);
    cyanRimLight.position.set(-4.8, 3.1, 2.5);
    scene.add(cyanRimLight);

    const violetFillLight = new THREE.PointLight(0x8b5cf6, 74, 21, 1.38);
    violetFillLight.position.set(0.6, 0.4, 4.3);
    scene.add(violetFillLight);

    const backRimLight = new THREE.PointLight(0x38bdf8, 68, 19, 1.38);
    backRimLight.position.set(-2.5, 3.8, -3.0);
    scene.add(backRimLight);

    const magentaEdgeLight = new THREE.PointLight(0xec4899, 34, 16, 1.45);
    magentaEdgeLight.position.set(-4.8, 0.0, 2.2);
    scene.add(magentaEdgeLight);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let outputPass: OutputPass | null = null;

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight(0x67e8f9, 3.0, 7.4, 2.4);
      overheadSoftbox.position.set(-2.4, 5.4, 1.5);
      overheadSoftbox.lookAt(-2.4, 0.3, 0);
      scene.add(overheadSoftbox);

      composer = new EffectComposer(renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        0.26,
        0.34,
        0.92,
      );
      composer.addPass(bloomPass);

      outputPass = new OutputPass();
      composer.addPass(outputPass);
    }

    // Atmospheric environment (perspective grid floor, horizon monoliths, shards, particles)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const maxParticles = getParticleCountForTier('desktop');
    const env = buildAtmosphericEnvironment(textures, maxParticles);
    scene.add(env.floorGroup);
    scene.add(env.monoliths);
    scene.add(env.shards);
    scene.add(env.particles);

    // Central sci-fi core & hollow geometric structures anchored behind the floating brand plaques
    const heroCluster = new THREE.Group();
    scene.add(heroCluster);

    const vault = buildQuantumVaultCore(isSoftwareGl);
    vault.group.position.set(-2.55, 0.25, -1.15);
    vault.group.scale.setScalar(0.78);
    heroCluster.add(vault.group);

    const cubeCyan = buildHollowDataCube(0x22d3ee);
    cubeCyan.position.set(-0.1, -1.6, -1.25);
    cubeCyan.scale.setScalar(0.72);
    heroCluster.add(cubeCyan);

    const cubeViolet = buildHollowDataCube(0xa78bfa);
    cubeViolet.position.set(-4.85, 0.85, -1.95);
    cubeViolet.scale.setScalar(0.72);
    heroCluster.add(cubeViolet);

    const cubeMagenta = buildHollowDataCube(0xf472b6);
    cubeMagenta.position.set(-1.15, 2.55, -2.95);
    cubeMagenta.scale.setScalar(0.58);
    heroCluster.add(cubeMagenta);

    // Floating 3D Brand Ecosystem Plaques across 3 depth layers
    const plaques: BrandPlaqueInstance[] = BRAND_PLAQUE_SPECS.map((spec) => {
      const plaque = buildBrandPlaque(spec, maxAniso, isSoftwareGl);
      heroCluster.add(plaque.group);
      return plaque;
    });

    const plaqueByBrand = new Map<BrandId, BrandPlaqueInstance>(
      plaques.map((p) => [p.spec.id, p]),
    );

    // Apply initial device-tier visibility & particle draw range
    let appliedTier: DeviceTier | null = null;
    const syncTierResources = (tier: DeviceTier) => {
      if (appliedTier === tier) return;
      appliedTier = tier;

      const visibleIds = new Set(getVisibleBrandsForTier(tier).map((b) => b.id));
      for (const plaque of plaques) {
        plaque.group.visible = visibleIds.has(plaque.spec.id);
      }

      const particleTarget = Math.min(maxParticles, getParticleCountForTier(tier));
      env.particles.geometry.setDrawRange(0, particleTarget);
      env.shards.count = tier === 'mobile' ? 14 : tier === 'tablet' ? 24 : env.shardCount;

      cubeViolet.visible = tier !== 'mobile';
      cubeMagenta.visible = tier === 'desktop';
    };
    syncTierResources(deviceTierRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Parallax, camera damping & raycasting state
    const pointerTarget: ParallaxOffset = { x: 0, y: 0 };
    const pointerCurrent: ParallaxOffset = { x: 0, y: 0 };
    const camPosCurrent = {
      x: initialFraming.camX,
      y: initialFraming.camY,
      z: initialFraming.camZ,
    };
    const lookCurrent = {
      x: initialFraming.lookX,
      y: initialFraming.lookY,
      z: initialFraming.lookZ,
    };

    let raycastHoveredId: BrandId | null = null;
    let lastRaycastMs = 0;

    const getVisibleHitMeshes = () => {
      const meshes: THREE.Mesh[] = [];
      for (const p of plaques) {
        if (p.group.visible) meshes.push(p.hitMesh);
      }
      return meshes;
    };

    const raycastBrandAtClientPos = (clientX: number, clientY: number): BrandId | null => {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(getVisibleHitMeshes(), false);
      if (hits.length === 0) return null;
      return (hits[0].object.userData.brandId as BrandId) ?? null;
    };

    const setRaycastHover = (nextId: BrandId | null) => {
      if (raycastHoveredId === nextId) return;
      raycastHoveredId = nextId;
      canvasEl.style.cursor = nextId ? 'pointer' : '';
      onHoverBrandRef.current(nextId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || deviceTierRef.current === 'mobile') return;
      const offset = computeParallaxOffset(
        e.clientX,
        e.clientY,
        window.innerWidth,
        window.innerHeight,
        1.0,
      );
      pointerTarget.x = offset.x;
      pointerTarget.y = offset.y;

      const now = performance.now();
      if (now - lastRaycastMs >= 32) {
        lastRaycastMs = now;
        const hitBrand = raycastBrandAtClientPos(e.clientX, e.clientY);
        setRaycastHover(hitBrand);
      }
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
      setRaycastHover(null);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (deviceTierRef.current === 'mobile') return;
      const hitBrand = raycastBrandAtClientPos(e.clientX, e.clientY);
      if (!hitBrand) return;
      const matched = plaqueByBrand.get(hitBrand);
      if (matched) {
        onSelectBrandRef.current(matched.spec);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) {
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.resolution.set(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onUnavailableRef.current?.();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);
    canvasEl.addEventListener('click', handleCanvasClick);
    window.addEventListener('resize', handleResize);
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;
    let rafId = 0;
    let timeoutId = 0;
    let activeSync: WebGLSync | null = null;
    let disposed = false;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isLoopScheduled = false;

    const shouldAnimate = () => !disposed && isInViewport && isTabVisible;

    function clearPendingSync() {
      if (activeSync) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.deleteSync === 'function') {
          gl.deleteSync(activeSync);
        }
        activeSync = null;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync =
        typeof gl.fenceSync === 'function'
          ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
          : null;
      if (!sync) {
        timeoutId = window.setTimeout(() => {
          if (!shouldAnimate()) {
            isLoopScheduled = false;
            return;
          }
          cb();
        }, 320);
        return;
      }
      activeSync = sync;
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (!shouldAnimate()) {
          clearPendingSync();
          isLoopScheduled = false;
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 180) {
          polls += 1;
          timeoutId = window.setTimeout(poll, 8);
        } else {
          clearPendingSync();
          timeoutId = window.setTimeout(() => {
            if (!shouldAnimate()) {
              isLoopScheduled = false;
              return;
            }
            cb();
          }, 140);
        }
      };
      timeoutId = window.setTimeout(poll, 8);
    }

    function scheduleNextFrame() {
      if (!shouldAnimate()) {
        isLoopScheduled = false;
        return;
      }
      isLoopScheduled = true;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function tick() {
      isLoopScheduled = false;
      if (!shouldAnimate()) return;

      const tier = deviceTierRef.current;
      syncTierResources(tier);
      const isMobile = tier === 'mobile';

      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
      lastTimeMs = nowMs;
      const elapsed = (nowMs - startTimeMs) / 1000;

      // Exponentially damped mouse parallax (disabled on mobile for touch/battery clarity)
      const targetPx = isMobile ? 0 : pointerTarget.x;
      const targetPy = isMobile ? 0 : pointerTarget.y;
      pointerCurrent.x = dampValue(pointerCurrent.x, targetPx, 4.5, delta);
      pointerCurrent.y = dampValue(pointerCurrent.y, targetPy, 4.5, delta);

      // Responsive camera framing so all visible plaques stay cleanly inside viewport
      const framing = getTargetFraming(focusModeRef.current, tier);

      camPosCurrent.x = dampValue(
        camPosCurrent.x,
        framing.camX + pointerCurrent.x * 0.58,
        4.2,
        delta,
      );
      camPosCurrent.y = dampValue(
        camPosCurrent.y,
        framing.camY + pointerCurrent.y * 0.38,
        4.2,
        delta,
      );
      camPosCurrent.z = dampValue(camPosCurrent.z, framing.camZ, 4.2, delta);

      lookCurrent.x = dampValue(lookCurrent.x, framing.lookX, 4.5, delta);
      lookCurrent.y = dampValue(lookCurrent.y, framing.lookY, 4.5, delta);
      lookCurrent.z = dampValue(lookCurrent.z, framing.lookZ, 4.5, delta);

      camera.position.set(camPosCurrent.x, camPosCurrent.y, camPosCurrent.z);
      _lookAtTarget.set(lookCurrent.x, lookCurrent.y, lookCurrent.z);
      camera.lookAt(_lookAtTarget);

      // Subtle overall cluster parallax sway
      heroCluster.rotation.y = pointerCurrent.x * 0.06;
      heroCluster.rotation.x = -pointerCurrent.y * 0.035;

      // Animate Central Quantum Core & Orbital Gyroscope
      vault.group.position.y = 0.25 + Math.sin(elapsed * 0.85) * 0.12;
      vault.innerCrystal.rotation.y = elapsed * 0.5;
      vault.innerCrystal.rotation.x = Math.sin(elapsed * 0.38) * 0.22;
      vault.outerRing.rotation.z = elapsed * 0.16;
      vault.innerRing.rotation.y = elapsed * 0.38;
      vault.innerRing.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.32) * 0.18;
      vault.orbitRing.rotation.z = -elapsed * 0.24;

      // Animate Floating Geometric Data Cubes
      cubeCyan.rotation.x = elapsed * 0.42;
      cubeCyan.rotation.y = elapsed * 0.32;
      cubeCyan.position.y = -1.6 + Math.sin(elapsed * 1.15) * 0.11;

      if (cubeViolet.visible) {
        cubeViolet.rotation.x = -elapsed * 0.3;
        cubeViolet.rotation.y = elapsed * 0.44;
        cubeViolet.position.y = 0.85 + Math.cos(elapsed * 1.0) * 0.13;
      }

      if (cubeMagenta.visible) {
        cubeMagenta.rotation.z = elapsed * 0.34;
        cubeMagenta.rotation.y = -elapsed * 0.26;
        cubeMagenta.position.y = 2.55 + Math.sin(elapsed * 0.9 + 1.8) * 0.13;
      }

      // Mixed Motion & Hover Feedback on Floating Brand Ecosystem Plaques
      const extHovered = hoveredBrandRef.current;
      const activeBrand = activeBrandRef.current;

      for (const plaque of plaques) {
        if (!plaque.group.visible) continue;
        const spec = plaque.spec;

        // A. Continuous ambient motion: float + subtle orbital + slight depth drift + rotation
        const floatY = Math.sin(elapsed * spec.floatSpeed + spec.floatPhase) * 0.14;
        const orbitX =
          Math.cos(elapsed * (spec.floatSpeed * 0.55) + spec.floatPhase) * spec.orbitRadius;
        const orbitZ =
          Math.sin(elapsed * (spec.floatSpeed * 0.45) + spec.floatPhase) *
          (spec.orbitRadius * 0.75);

        // B. Depth-layered mouse parallax
        const px = isMobile ? 0 : pointerCurrent.x * 0.42 * spec.parallaxMultiplier;
        const py = isMobile ? 0 : pointerCurrent.y * 0.28 * spec.parallaxMultiplier;

        plaque.group.position.set(
          spec.position[0] + orbitX + px,
          spec.position[1] + floatY + py,
          spec.position[2] + orbitZ,
        );

        plaque.group.rotation.y =
          spec.rotation[1] +
          Math.sin(elapsed * 0.45 + spec.floatPhase) * 0.14 +
          (isMobile ? 0 : pointerCurrent.x * 0.12 * spec.parallaxMultiplier);
        plaque.group.rotation.x =
          spec.rotation[0] +
          Math.cos(elapsed * 0.38 + spec.floatPhase) * 0.06 -
          (isMobile ? 0 : pointerCurrent.y * 0.08 * spec.parallaxMultiplier);
        plaque.group.rotation.z =
          spec.rotation[2] + Math.sin(elapsed * 0.3 + spec.floatPhase) * 0.03;

        // C. Hover / focus / selection illumination & scale feedback
        const isHighlighted =
          (!isMobile && (raycastHoveredId === spec.id || extHovered === spec.id)) ||
          activeBrand === spec.id;

        const targetScale = spec.scale * (isHighlighted ? 1.15 : 1.0);
        plaque.currentScale = dampValue(plaque.currentScale, targetScale, 8.5, delta);
        plaque.group.scale.setScalar(plaque.currentScale);

        const targetRim = isHighlighted ? 2.65 : plaque.baseRimEmissive;
        plaque.rimMaterial.emissiveIntensity = dampValue(
          plaque.rimMaterial.emissiveIntensity,
          targetRim,
          8.5,
          delta,
        );

        const baseFaceEmissive =
          spec.depthLayer === 'background'
            ? 0.46
            : spec.depthLayer === 'midground'
              ? 0.58
              : 0.7;
        const targetFace = isHighlighted ? 0.95 : baseFaceEmissive;
        plaque.faceMaterial.emissiveIntensity = dampValue(
          plaque.faceMaterial.emissiveIntensity,
          targetFace,
          8.5,
          delta,
        );
      }

      // Animate instanced geometric shards
      const activeShards = env.shards.count;
      for (let i = 0; i < activeShards; i++) {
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

      if (composer && tier !== 'mobile') {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      scheduleNextFrame();
    }

    const resumeAnimationIfNeeded = () => {
      if (shouldAnimate() && !isLoopScheduled) {
        lastTimeMs = performance.now();
        tick();
      }
    };

    const pauseAnimation = () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      clearPendingSync();
      isLoopScheduled = false;
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewport = entry ? entry.isIntersecting : true;
              if (isInViewport) {
                resumeAnimationIfNeeded();
              } else {
                pauseAnimation();
              }
            },
            { threshold: 0.02 },
          )
        : null;
    intersectionObserver?.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        resumeAnimationIfNeeded();
      } else {
        pauseAnimation();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    tick();

    return () => {
      disposed = true;
      pauseAnimation();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvasEl.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);

      for (const p of plaques) {
        p.texture.dispose();
      }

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
      bloomPass?.dispose();
      outputPass?.dispose();
      composer?.dispose();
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
      data-device-tier={deviceTier}
      className="absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
