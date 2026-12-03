import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type CardFinish = 'obsidian' | 'gold' | 'platinum';

export interface Product3DViewerProps {
  title: string;
  subtitle: string;
  platform: string;
  category: string;
  variantLabel: string;
  serialCode: string;
  finish: CardFinish;
  onChangeFinish: (finish: CardFinish) => void;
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

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

const FINISH_CONFIG: Record<
  CardFinish,
  {
    label: string;
    bodyHex: number;
    edgeHex: number;
    bgTop: string;
    bgBottom: string;
    accentCss: string;
    textCss: string;
    subTextCss: string;
  }
> = {
  obsidian: {
    label: 'کربن تیره',
    bodyHex: 0x14161e,
    edgeHex: 0xe2b96f,
    bgTop: '#1a1d27',
    bgBottom: '#0a0b0f',
    accentCss: '#e2b96f',
    textCss: '#f4f3ef',
    subTextCss: '#a9b0bd',
  },
  gold: {
    label: 'طلایی شامپاینی',
    bodyHex: 0x3b2e19,
    edgeHex: 0xf4d69c,
    bgTop: '#4a381d',
    bgBottom: '#1c150b',
    accentCss: '#f5d99f',
    textCss: '#fffaf0',
    subTextCss: '#dfc89b',
  },
  platinum: {
    label: 'پلاتینیوم',
    bodyHex: 0x2c323e,
    edgeHex: 0xd8dce3,
    bgTop: '#343b49',
    bgBottom: '#181c24',
    accentCss: '#e5e9f0',
    textCss: '#ffffff',
    subTextCss: '#c5ccd8',
  },
};

function drawPassFaceTexture(
  params: {
    title: string;
    platform: string;
    variantLabel: string;
    serialCode: string;
    finish: CardFinish;
  },
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const cfg = FINISH_CONFIG[params.finish];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, cfg.bgTop);
  grad.addColorStop(1, cfg.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle geometric vault circles
  ctx.strokeStyle = cfg.accentCss;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(820, 150, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(820, 150, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Fine border
  ctx.strokeStyle = cfg.accentCss;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 968, 584);
  ctx.globalAlpha = 1;

  // Header brand + platform
  ctx.fillStyle = cfg.accentCss;
  ctx.font = '700 28px Outfit, sans-serif';
  ctx.fillText('AXION VAULT', 64, 92);

  ctx.fillStyle = cfg.subTextCss;
  ctx.font = '600 24px Outfit, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(params.platform.toUpperCase(), 960, 92);
  ctx.textAlign = 'left';

  // Main title
  ctx.fillStyle = cfg.textCss;
  ctx.font = '700 44px "Noto Kufi Arabic", Outfit, sans-serif';
  ctx.fillText(params.title.slice(0, 28), 64, 415);

  ctx.fillStyle = cfg.subTextCss;
  ctx.font = '500 26px "IBM Plex Sans Arabic", Outfit, sans-serif';
  ctx.fillText(params.variantLabel.slice(0, 42), 64, 466);

  // Serial footer
  ctx.fillStyle = cfg.accentCss;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(params.serialCode, 64, 560);

  ctx.fillStyle = cfg.subTextCss;
  ctx.font = '500 20px Outfit, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('VERIFIED DIGITAL ACCESS', 960, 560);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawPassBackTexture(
  serialCode: string,
  finish: CardFinish,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const cfg = FINISH_CONFIG[finish];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, cfg.bgBottom);
  grad.addColorStop(1, cfg.bgTop);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  // Magnetic security stripe
  ctx.fillStyle = '#07080b';
  ctx.fillRect(0, 90, 1024, 92);

  // Security strip accent
  ctx.fillStyle = cfg.accentCss;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(64, 240, 896, 68);
  ctx.globalAlpha = 1;

  ctx.fillStyle = cfg.textCss;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(`KEY ID · ${serialCode}`, 84, 282);

  ctx.fillStyle = cfg.subTextCss;
  ctx.font = '500 22px Outfit, sans-serif';
  ctx.fillText('OFFICIAL WARRANTY & INSTANT DELIVERY · AXION.STORE', 64, 545);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function Product3DViewer({
  title,
  platform,
  variantLabel,
  serialCode,
  finish,
  onChangeFinish,
}: Product3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const finishRef = useRef<CardFinish>(finish);
  const faceMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const backMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bodyMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const edgeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const maxAnisoRef = useRef(1);
  const texRef = useRef<{ face?: THREE.CanvasTexture; back?: THREE.CanvasTexture }>({});

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    if (!faceMatRef.current || !backMatRef.current || !bodyMatRef.current || !edgeMatRef.current) {
      return;
    }
    const cfg = FINISH_CONFIG[finish];
    bodyMatRef.current.color.setHex(cfg.bodyHex);
    edgeMatRef.current.color.setHex(cfg.edgeHex);
    edgeMatRef.current.emissive.setHex(cfg.edgeHex);

    const nextFace = drawPassFaceTexture(
      { title, platform, variantLabel, serialCode, finish },
      maxAnisoRef.current,
    );
    const nextBack = drawPassBackTexture(serialCode, finish, maxAnisoRef.current);

    texRef.current.face?.dispose();
    texRef.current.back?.dispose();
    texRef.current.face = nextFace;
    texRef.current.back = nextBack;

    faceMatRef.current.map = nextFace;
    faceMatRef.current.needsUpdate = true;
    backMatRef.current.map = nextBack;
    backMatRef.current.needsUpdate = true;
  }, [title, platform, variantLabel, serialCode, finish]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.cursor = 'grab';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.85;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0.75, 0.45, 5.25);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.72;
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 1.1;

    const hemiLight = new THREE.HemisphereLight(0xd8dce3, 0x0a0b0e, 0.6);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.35);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xe2b96f, 12, 14, 1.5);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    maxAnisoRef.current = maxAniso;

    const cfg = FINISH_CONFIG[finishRef.current];
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: cfg.bodyHex,
      roughness: 0.24,
      metalness: 0.9,
    });
    bodyMatRef.current = bodyMat;

    const edgeMat = new THREE.MeshStandardMaterial({
      color: cfg.edgeHex,
      emissive: cfg.edgeHex,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.88,
    });
    edgeMatRef.current = edgeMat;

    const slabShape = createRoundedRectShape(3.12, 1.96, 0.16);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    slabGeo.center();
    const slabMesh = new THREE.Mesh(slabGeo, bodyMat);
    cardGroup.add(slabMesh);

    const faceTex = drawPassFaceTexture(
      { title, platform, variantLabel, serialCode, finish: finishRef.current },
      maxAniso,
    );
    const backTex = drawPassBackTexture(serialCode, finishRef.current, maxAniso);
    texRef.current.face = faceTex;
    texRef.current.back = backTex;

    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: faceTex,
      roughness: 0.22,
      metalness: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    faceMatRef.current = faceMat;

    const backMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: backTex,
      roughness: 0.26,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    backMatRef.current = backMat;

    const plateGeo = new THREE.PlaneGeometry(2.96, 1.82);
    const frontPlate = new THREE.Mesh(plateGeo, faceMat);
    frontPlate.position.z = 0.072;
    cardGroup.add(frontPlate);

    const backPlate = new THREE.Mesh(plateGeo, backMat);
    backPlate.position.z = -0.072;
    backPlate.rotation.y = Math.PI;
    cardGroup.add(backPlate);

    // Metallic smart chip on front
    const chipMat = new THREE.MeshStandardMaterial({
      color: 0xe6c88a,
      roughness: 0.16,
      metalness: 0.96,
    });
    const chipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.02), chipMat);
    chipMesh.position.set(-0.98, 0.12, 0.078);
    cardGroup.add(chipMesh);

    // Orbital accent ring behind pass card
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.018, 12, 72),
      edgeMat,
    );
    orbitRing.rotation.x = Math.PI / 2.4;
    orbitRing.rotation.y = -0.28;
    scene.add(orbitRing);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const onStart = () => {
      canvasEl.style.cursor = 'grabbing';
      controls.autoRotate = false;
    };
    const onEnd = () => {
      canvasEl.style.cursor = 'grab';
    };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    let activeSync: WebGLSync | null = null;
    const startMs = performance.now();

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
          if (!disposed) cb();
        }, 320);
        return;
      }
      activeSync = sync;
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) {
          clearPendingSync();
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 180) {
          polls += 1;
          timeoutId = window.setTimeout(poll, 8);
        } else {
          clearPendingSync();
          timeoutId = window.setTimeout(() => {
            if (!disposed) cb();
          }, 140);
        }
      };
      timeoutId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const elapsed = (performance.now() - startMs) / 1000;
      if (!prefersReducedMotion) {
        cardGroup.position.y = Math.sin(elapsed * 1.4) * 0.06;
        orbitRing.rotation.z = elapsed * 0.18;
      }
      controls.update();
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
      clearPendingSync();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();

      texRef.current.face?.dispose();
      texRef.current.back?.dispose();
      faceMatRef.current = null;
      backMatRef.current = null;
      bodyMatRef.current = null;
      edgeMatRef.current = null;

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      envTarget.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div className="detail-3d-shell">
      <div className="detail-3d-stage" ref={mountRef} />
      <div className="detail-3d-bar">
        <span className="detail-3d-hint">برای چرخش سه‌بعدی کارت، با موس یا لمس بکشید</span>
        <div className="detail-3d-finishes" role="group" aria-label="انتخاب متریال کارت">
          {(['obsidian', 'gold', 'platinum'] as CardFinish[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onChangeFinish(key)}
              className={finish === key ? 'finish-btn active' : 'finish-btn'}
            >
              {FINISH_CONFIG[key].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
