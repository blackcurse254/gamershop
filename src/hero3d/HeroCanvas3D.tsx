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
  buildHoloGiftCard,
  buildHollowDataCube,
  buildQuantumVaultCore,
  createProceduralTextures,
} from './proceduralAssets';
import {
  BRAND_PLAQUE_SPECS,
  BrandId,
  BrandPlaqueSpec,
  clamp,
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

function createPassCardTexture(
  title: string,
  subtitle: string,
  code: string,
  accentColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 768, 480);
  bgGrad.addColorStop(0, '#191c25');
  bgGrad.addColorStop(0.55, '#101218');
  bgGrad.addColorStop(1, '#08090d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 768, 480);

  // Diagonal champagne shimmer band
  const sheen = ctx.createLinearGradient(80, 0, 560, 480);
  sheen.addColorStop(0, 'rgba(226, 185, 111, 0)');
  sheen.addColorStop(0.45, 'rgba(226, 185, 111, 0.11)');
  sheen.addColorStop(0.6, 'rgba(216, 220, 227, 0.08)');
  sheen.addColorStop(1, 'rgba(226, 185, 111, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 768, 480);

  // Subtle concentric rings
  ctx.strokeStyle = 'rgba(226, 185, 111, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(620, 110, 180, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(620, 110, 120, 0, Math.PI * 2);
  ctx.stroke();

  // Inner metallic border
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 724, 436);
  ctx.globalAlpha = 1;

  // Brand header
  ctx.fillStyle = accentColor;
  ctx.font = '700 24px Outfit, sans-serif';
  ctx.fillText('AXION VAULT PASS', 48, 72);

  ctx.fillStyle = '#9aa1ad';
  ctx.font = '500 18px Outfit, sans-serif';
  ctx.fillText('OFFICIAL ACCESS', 575, 72);

  // Main pass title
  ctx.fillStyle = '#f4f3ef';
  ctx.font = '700 42px Outfit, sans-serif';
  ctx.fillText(title, 48, 300);

  ctx.fillStyle = '#c5cad4';
  ctx.font = '500 22px Outfit, sans-serif';
  ctx.fillText(subtitle, 48, 344);

  // Bottom code strip
  ctx.fillStyle = accentColor;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(code, 48, 422);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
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
    renderer.toneMappingExposure = 0.94;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.setAttribute('aria-hidden', 'true');
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0b0e);
    scene.fog = new THREE.FogExp2(0x0a0b0e, 0.015);

    const getTargetFraming = (mode: HeroFocusMode, tier: DeviceTier) => {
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

    // Studio IBL environment map for metallic, glass, and brushed gold reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Refined Obsidian & Champagne Gold studio lighting rig (comfortable on eyes, zero harsh glare)
    const hemiLight = new THREE.HemisphereLight(0x9aa8bf, 0x0a0b0e, 0.46);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.06);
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

    const goldRimLight = new THREE.PointLight(0xe2b96f, 16, 18, 1.5);
    goldRimLight.position.set(-4.8, 3.1, 2.5);
    scene.add(goldRimLight);

    const platinumFillLight = new THREE.PointLight(0x9aa8bf, 12, 18, 1.5);
    platinumFillLight.position.set(0.6, 0.4, 4.3);
    scene.add(platinumFillLight);

    const backRimLight = new THREE.PointLight(0xd8dce3, 10, 17, 1.5);
    backRimLight.position.set(-2.5, 3.8, -3.0);
    scene.add(backRimLight);

    const copperEdgeLight = new THREE.PointLight(0xc98a78, 7, 14, 1.6);
    copperEdgeLight.position.set(-4.8, 0.0, 2.2);
    scene.add(copperEdgeLight);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let outputPass: OutputPass | null = null;

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight(0xf5e8cf, 1.0, 7.4, 2.4);
      overheadSoftbox.position.set(-2.4, 5.4, 1.5);
      overheadSoftbox.lookAt(-2.4, 0.3, 0);
      scene.add(overheadSoftbox);

      composer = new EffectComposer(renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        0.06,
        0.26,
        0.95,
      );
      composer.addPass(bloomPass);

      outputPass = new OutputPass();
      composer.addPass(outputPass);
    }

    // Atmospheric environment
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const maxParticles = getParticleCountForTier('desktop');
    const env = buildAtmosphericEnvironment(textures, maxParticles);
    scene.add(env.floorGroup);
    scene.add(env.monoliths);
    scene.add(env.shards);
    scene.add(env.particles);

    // Central vault core, floating 3D pass cards & geometric nodes
    const heroCluster = new THREE.Group();
    scene.add(heroCluster);

    const vault = buildQuantumVaultCore(isSoftwareGl);
    vault.group.position.set(-2.55, 0.28, -1.05);
    vault.group.scale.setScalar(0.8);
    heroCluster.add(vault.group);

    // Floating 3D Metallic Pass Cards (Subscriptions & Legal Accounts showcase)
    const accountPassTex = createPassCardTexture(
      'PS PLUS & ACCOUNT',
      'LIFETIME WARRANTY · CAP 2 & 3',
      'AX-9402-LEGAL',
      '#e2b96f',
      maxAniso,
    );
    const accountPassCard = buildHoloGiftCard(accountPassTex);
    accountPassCard.position.set(-3.05, 0.02, 0.72);
    accountPassCard.rotation.set(0.14, 0.38, -0.06);
    accountPassCard.scale.setScalar(0.56);
    heroCluster.add(accountPassCard);

    const servicePassTex = createPassCardTexture(
      'GAME PASS & REGION',
      'INSTANT ACTIVATION · PC / XBOX',
      'AX-7740-PASS',
      '#d8dce3',
      maxAniso,
    );
    const servicePassCard = buildHoloGiftCard(servicePassTex);
    servicePassCard.position.set(-1.35, -0.18, 0.25);
    servicePassCard.rotation.set(-0.08, -0.26, 0.08);
    servicePassCard.scale.setScalar(0.5);
    heroCluster.add(servicePassCard);

    const cubeGold = buildHollowDataCube(0xe2b96f);
    cubeGold.position.set(-0.1, -1.6, -1.25);
    cubeGold.scale.setScalar(0.7);
    heroCluster.add(cubeGold);

    const cubePlatinum = buildHollowDataCube(0xd8dce3);
    cubePlatinum.position.set(-4.85, 0.85, -1.95);
    cubePlatinum.scale.setScalar(0.7);
    heroCluster.add(cubePlatinum);

    const cubeCopper = buildHollowDataCube(0xc98a78);
    cubeCopper.position.set(-1.15, 2.55, -2.95);
    cubeCopper.scale.setScalar(0.56);
    heroCluster.add(cubeCopper);

    // Floating 3D Brand Ecosystem Plaques across 3 depth layers
    const plaques: BrandPlaqueInstance[] = BRAND_PLAQUE_SPECS.map((spec) => {
      const plaque = buildBrandPlaque(spec, maxAniso, isSoftwareGl);
      heroCluster.add(plaque.group);
      return plaque;
    });

    const plaqueByBrand = new Map<BrandId, BrandPlaqueInstance>(
      plaques.map((p) => [p.spec.id, p]),
    );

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

      cubePlatinum.visible = tier !== 'mobile';
      cubeCopper.visible = tier === 'desktop';
      servicePassCard.visible = tier !== 'mobile';
    };
    syncTierResources(deviceTierRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Parallax, interactive drag rotation, camera damping & raycasting state
    const pointerTarget: ParallaxOffset = { x: 0, y: 0 };
    const pointerCurrent: ParallaxOffset = { x: 0, y: 0 };
    const dragOffset = { x: 0, y: 0 };
    const dragCurrent = { x: 0, y: 0 };
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragDistance = 0;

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
      if (!isDragging) {
        canvasEl.style.cursor = nextId ? 'pointer' : 'grab';
      }
      onHoverBrandRef.current(nextId);
    };

    canvasEl.style.cursor = 'grab';

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || deviceTierRef.current === 'mobile') return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragDistance = 0;
      canvasEl.style.cursor = 'grabbing';
    };

    const handlePointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      canvasEl.style.cursor = raycastHoveredId ? 'pointer' : 'grab';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || deviceTierRef.current === 'mobile') return;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragDistance += Math.abs(dx) + Math.abs(dy);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragOffset.x = clamp(dragOffset.x + dx * 0.0028, -0.35, 0.35);
        dragOffset.y = clamp(dragOffset.y + dy * 0.002, -0.18, 0.18);
      }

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
      isDragging = false;
      setRaycastHover(null);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (deviceTierRef.current === 'mobile' || dragDistance > 8) return;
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

    canvasEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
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

      const targetPx = isMobile ? 0 : pointerTarget.x;
      const targetPy = isMobile ? 0 : pointerTarget.y;
      pointerCurrent.x = dampValue(pointerCurrent.x, targetPx, 4.5, delta);
      pointerCurrent.y = dampValue(pointerCurrent.y, targetPy, 4.5, delta);

      if (!isDragging) {
        dragOffset.x = dampValue(dragOffset.x, 0, 1.4, delta);
        dragOffset.y = dampValue(dragOffset.y, 0, 1.4, delta);
      }
      dragCurrent.x = dampValue(dragCurrent.x, dragOffset.x, 6.0, delta);
      dragCurrent.y = dampValue(dragCurrent.y, dragOffset.y, 6.0, delta);

      const framing = getTargetFraming(focusModeRef.current, tier);

      camPosCurrent.x = dampValue(
        camPosCurrent.x,
        framing.camX + pointerCurrent.x * 0.56,
        4.2,
        delta,
      );
      camPosCurrent.y = dampValue(
        camPosCurrent.y,
        framing.camY + pointerCurrent.y * 0.36,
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

      // Interactive cluster sway + drag inspection
      heroCluster.rotation.y = pointerCurrent.x * 0.055 + dragCurrent.x;
      heroCluster.rotation.x = -pointerCurrent.y * 0.032 + dragCurrent.y;

      // Animate Vault Core
      vault.group.position.y = 0.28 + Math.sin(elapsed * 0.85) * 0.12;
      vault.innerCrystal.rotation.y = elapsed * 0.45;
      vault.innerCrystal.rotation.x = Math.sin(elapsed * 0.36) * 0.22;
      vault.outerRing.rotation.z = elapsed * 0.15;
      vault.innerRing.rotation.y = elapsed * 0.34;
      vault.innerRing.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.3) * 0.16;
      vault.orbitRing.rotation.z = -elapsed * 0.22;

      // Animate floating 3D metallic pass cards
      accountPassCard.position.y = 0.02 + Math.sin(elapsed * 0.95 + 0.6) * 0.12;
      accountPassCard.rotation.y = 0.38 + Math.sin(elapsed * 0.45) * 0.14;
      accountPassCard.rotation.x = 0.14 + Math.cos(elapsed * 0.38) * 0.06;

      if (servicePassCard.visible) {
        servicePassCard.position.y = -0.18 + Math.cos(elapsed * 0.9 + 1.1) * 0.11;
        servicePassCard.rotation.y = -0.26 + Math.cos(elapsed * 0.42) * 0.14;
        servicePassCard.rotation.x = -0.08 + Math.sin(elapsed * 0.35) * 0.05;
      }

      // Animate Floating Geometric Data Cubes
      cubeGold.rotation.x = elapsed * 0.38;
      cubeGold.rotation.y = elapsed * 0.3;
      cubeGold.position.y = -1.6 + Math.sin(elapsed * 1.1) * 0.11;

      if (cubePlatinum.visible) {
        cubePlatinum.rotation.x = -elapsed * 0.28;
        cubePlatinum.rotation.y = elapsed * 0.4;
        cubePlatinum.position.y = 0.85 + Math.cos(elapsed * 0.95) * 0.12;
      }

      if (cubeCopper.visible) {
        cubeCopper.rotation.z = elapsed * 0.32;
        cubeCopper.rotation.y = -elapsed * 0.24;
        cubeCopper.position.y = 2.55 + Math.sin(elapsed * 0.85 + 1.8) * 0.12;
      }

      // Floating Brand Plaques
      const extHovered = hoveredBrandRef.current;
      const activeBrand = activeBrandRef.current;

      for (const plaque of plaques) {
        if (!plaque.group.visible) continue;
        const spec = plaque.spec;

        const floatY = Math.sin(elapsed * spec.floatSpeed + spec.floatPhase) * 0.14;
        const orbitX =
          Math.cos(elapsed * (spec.floatSpeed * 0.55) + spec.floatPhase) * spec.orbitRadius;
        const orbitZ =
          Math.sin(elapsed * (spec.floatSpeed * 0.45) + spec.floatPhase) *
          (spec.orbitRadius * 0.75);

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

        const isHighlighted =
          (!isMobile && (raycastHoveredId === spec.id || extHovered === spec.id)) ||
          activeBrand === spec.id;

        const targetScale = spec.scale * (isHighlighted ? 1.15 : 1.0);
        plaque.currentScale = dampValue(plaque.currentScale, targetScale, 8.5, delta);
        plaque.group.scale.setScalar(plaque.currentScale);

        const targetRim = isHighlighted ? 1.9 : plaque.baseRimEmissive;
        plaque.rimMaterial.emissiveIntensity = dampValue(
          plaque.rimMaterial.emissiveIntensity,
          targetRim,
          8.5,
          delta,
        );

        const baseFaceEmissive =
          spec.depthLayer === 'background'
            ? 0.36
            : spec.depthLayer === 'midground'
              ? 0.46
              : 0.56;
        const targetFace = isHighlighted ? 0.78 : baseFaceEmissive;
        plaque.faceMaterial.emissiveIntensity = dampValue(
          plaque.faceMaterial.emissiveIntensity,
          targetFace,
          8.5,
          delta,
        );
      }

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
      canvasEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvasEl.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);

      accountPassTex.dispose();
      servicePassTex.dispose();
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
