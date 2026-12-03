import * as THREE from 'three';

export interface ProceduralTextureBundle {
  gridTexture: THREE.CanvasTexture;
  particleTexture: THREE.CanvasTexture;
  shadowTexture: THREE.CanvasTexture;
  floorFadeTexture: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureBundle {
  // 1. Cybernetic perspective grid floor texture (deep obsidian fill + crisp neon grid)
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gCtx = gridCanvas.getContext('2d')!;
  gCtx.fillStyle = '#000000';
  gCtx.fillRect(0, 0, 512, 512);

  // Subtle sub-grid lines in muted champagne gold & cool slate
  gCtx.strokeStyle = 'rgba(226, 185, 111, 0.20)';
  gCtx.lineWidth = 1.15;
  for (let i = 0; i <= 512; i += 64) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 512);
    gCtx.stroke();
    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(512, i);
    gCtx.stroke();
  }

  // Primary grid border
  gCtx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
  gCtx.lineWidth = 1.75;
  gCtx.strokeRect(1, 1, 510, 510);

  // Crisp intersection nodes
  gCtx.fillStyle = 'rgba(226, 185, 111, 0.52)';
  for (let x = 0; x <= 512; x += 256) {
    for (let y = 0; y <= 512; y += 256) {
      gCtx.beginPath();
      gCtx.arc(x, y, 3.4, 0, Math.PI * 2);
      gCtx.fill();
    }
  }

  const gridTexture = new THREE.CanvasTexture(gridCanvas);
  gridTexture.colorSpace = THREE.SRGBColorSpace;
  gridTexture.wrapS = THREE.RepeatWrapping;
  gridTexture.wrapT = THREE.RepeatWrapping;
  gridTexture.repeat.set(11, 11);
  gridTexture.anisotropy = maxAnisotropy;

  // 2. Soft radial glow sprite for warm gold & platinum particles
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 64;
  pCanvas.height = 64;
  const pCtx = pCanvas.getContext('2d')!;
  const pGrad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  pGrad.addColorStop(0, 'rgba(255, 250, 240, 1)');
  pGrad.addColorStop(0.32, 'rgba(226, 185, 111, 0.72)');
  pGrad.addColorStop(0.7, 'rgba(180, 145, 95, 0.2)');
  pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 64, 64);

  const particleTexture = new THREE.CanvasTexture(pCanvas);
  particleTexture.colorSpace = THREE.SRGBColorSpace;

  // 3. Soft contact shadow disc texture
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 128;
  sCanvas.height = 128;
  const sCtx = sCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(1, 2, 8, 0.88)');
  sGrad.addColorStop(0.55, 'rgba(3, 6, 16, 0.44)');
  sGrad.addColorStop(1, 'rgba(3, 6, 16, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);

  const shadowTexture = new THREE.CanvasTexture(sCanvas);
  shadowTexture.colorSpace = THREE.SRGBColorSpace;

  // 4. Radial vignette alpha map so floor fades seamlessly into deep obsidian void at horizon
  const fCanvas = document.createElement('canvas');
  fCanvas.width = 128;
  fCanvas.height = 128;
  const fCtx = fCanvas.getContext('2d')!;
  fCtx.fillStyle = '#000000';
  fCtx.fillRect(0, 0, 128, 128);
  const fGrad = fCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  fGrad.addColorStop(0, '#ffffff');
  fGrad.addColorStop(0.45, '#b8b8b8');
  fGrad.addColorStop(0.75, '#3a3a3a');
  fGrad.addColorStop(1, '#000000');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 128, 128);

  const floorFadeTexture = new THREE.CanvasTexture(fCanvas);
  floorFadeTexture.colorSpace = THREE.NoColorSpace;

  return {
    gridTexture,
    particleTexture,
    shadowTexture,
    floorFadeTexture,
    dispose: () => {
      gridTexture.dispose();
      particleTexture.dispose();
      shadowTexture.dispose();
      floorFadeTexture.dispose();
    },
  };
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

export interface QuantumVaultParts {
  group: THREE.Group;
  innerCrystal: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  orbitRing: THREE.Mesh;
}

/**
 * Composite 9-part Quantum Core Monolith & Orbital Gyroscope
 */
export function buildQuantumVaultCore(isSoftwareGl: boolean): QuantumVaultParts {
  const group = new THREE.Group();

  // Shared materials with brushed obsidian, anisotropic champagne gold, and platinum contrast
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x15171e,
    roughness: 0.24,
    metalness: 0.9,
    envMapIntensity: 1.5,
  });
  const titaniumMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xd4dce6,
        roughness: 0.18,
        metalness: 0.94,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xdce3ec,
        roughness: 0.14,
        metalness: 0.96,
        anisotropy: 0.82,
        clearcoat: 0.9,
      });
  const violetMetalMat = new THREE.MeshStandardMaterial({
    color: 0xc2934b,
    roughness: 0.18,
    metalness: 0.88,
    emissive: 0x73501c,
    emissiveIntensity: 0.48,
  });
  const cyanEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xf4d48c,
    emissive: 0xd4a34f,
    emissiveIntensity: 0.92,
    roughness: 0.15,
    metalness: 0.35,
  });
  const crystalMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xb68638,
        emissive: 0x5c3e12,
        emissiveIntensity: 0.55,
        roughness: 0.08,
        metalness: 0.45,
        transparent: true,
        opacity: 0.82,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xd4a34f,
        emissive: 0x5c3e12,
        emissiveIntensity: 0.5,
        roughness: 0.05,
        metalness: 0.12,
        transmission: 0.78,
        transparent: true,
        opacity: 0.94,
        ior: 1.9,
        thickness: 1.5,
        clearcoat: 1.0,
      });

  // 1. Central levitating octahedral vault crystal with crisp champagne-gold edges
  const crystalGeo = new THREE.OctahedronGeometry(0.92, 0);
  const innerCrystal = new THREE.Mesh(crystalGeo, crystalMat);
  innerCrystal.castShadow = true;
  group.add(innerCrystal);

  const crystalEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(crystalGeo),
    new THREE.LineBasicMaterial({
      color: 0xf7e1ad,
      transparent: true,
      opacity: 0.92,
    }),
  );
  innerCrystal.add(crystalEdges);

  // Vivid inner plasma core inside crystal
  const filamentGeo = new THREE.OctahedronGeometry(0.46, 0);
  const filament = new THREE.Mesh(filamentGeo, cyanEmissiveMat);
  innerCrystal.add(filament);

  // 2. Outer machined octagonal housing ring (ExtrudeGeometry with hollow hole)
  const hexShape = new THREE.Shape();
  const outerR = 1.95;
  const innerR = 1.52;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) hexShape.moveTo(x, y);
    else hexShape.lineTo(x, y);
  }
  hexShape.closePath();

  const holePath = new THREE.Path();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    if (i === 0) holePath.moveTo(x, y);
    else holePath.lineTo(x, y);
  }
  holePath.closePath();
  hexShape.holes.push(holePath);

  const housingGeo = new THREE.ExtrudeGeometry(hexShape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.055,
    bevelSegments: 2,
  });
  housingGeo.center();
  const outerRing = new THREE.Mesh(housingGeo, obsidianMat);
  outerRing.castShadow = true;
  outerRing.receiveShadow = true;
  group.add(outerRing);

  // Recessed glowing inner energy collar inside octagonal frame
  const collarGeo = new THREE.TorusGeometry(1.52, 0.024, 10, 48);
  const collarRing = new THREE.Mesh(collarGeo, cyanEmissiveMat);
  outerRing.add(collarRing);

  // 3. Gimbal titanium ring
  const gimbalGeo = new THREE.TorusGeometry(1.42, 0.055, 16, 64);
  const innerRing = new THREE.Mesh(gimbalGeo, titaniumMat);
  innerRing.rotation.x = Math.PI / 3;
  group.add(innerRing);

  // 4. Anodized violet orbital ring
  const orbitGeo = new THREE.TorusGeometry(2.16, 0.038, 12, 72);
  const orbitRing = new THREE.Mesh(orbitGeo, violetMetalMat);
  orbitRing.rotation.x = -Math.PI / 2.6;
  orbitRing.rotation.y = Math.PI / 6;
  group.add(orbitRing);

  // 5-8. Four precision chamfered corner stabilizer pylons around the octagonal frame
  const finShape = createRoundedRectShape(0.22, 0.58, 0.045);
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  finGeo.center();

  const tipGeo = new THREE.BoxGeometry(0.06, 0.26, 0.19);

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pylonGroup = new THREE.Group();
    const finMesh = new THREE.Mesh(finGeo, obsidianMat);
    const tipMesh = new THREE.Mesh(tipGeo, cyanEmissiveMat);
    tipMesh.position.set(0, 0.13, 0);
    pylonGroup.add(finMesh, tipMesh);

    const dist = 2.0;
    pylonGroup.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 0);
    pylonGroup.rotation.z = angle - Math.PI / 2;
    outerRing.add(pylonGroup);
  }

  return { group, innerCrystal, outerRing, innerRing, orbitRing };
}

/**
 * Composite 10-part Futuristic Cyber Gamepad
 */
export function buildCyberGamepad(): THREE.Group {
  const group = new THREE.Group();

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x232f50,
    roughness: 0.56,
    metalness: 0.35,
  });
  const faceplateMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e1529,
    roughness: 0.14,
    metalness: 0.85,
    clearcoat: 0.85,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.22,
    metalness: 0.9,
  });
  const cyanButtonMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.78,
    roughness: 0.2,
    metalness: 0.15,
  });
  const magentaButtonMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xd946ef,
    emissiveIntensity: 0.68,
    roughness: 0.2,
    metalness: 0.15,
  });

  // 1. Ergonomic sculpted controller silhouette
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.15, 0.52);
  bodyShape.quadraticCurveTo(0, 0.66, 1.15, 0.52);
  bodyShape.quadraticCurveTo(1.58, 0.42, 1.72, -0.35);
  bodyShape.quadraticCurveTo(1.78, -0.95, 1.32, -1.04);
  bodyShape.quadraticCurveTo(0.95, -1.08, 0.66, -0.45);
  bodyShape.quadraticCurveTo(0, -0.36, -0.66, -0.45);
  bodyShape.quadraticCurveTo(-0.95, -1.08, -1.32, -1.04);
  bodyShape.quadraticCurveTo(-1.78, -0.95, -1.72, -0.35);
  bodyShape.quadraticCurveTo(-1.58, 0.42, -1.15, 0.52);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.09,
    bevelSegments: 4,
  });
  bodyGeo.center();
  const chassis = new THREE.Mesh(bodyGeo, shellMat);
  chassis.castShadow = true;
  group.add(chassis);

  // 2. Glossy obsidian central visor faceplate (cleanly recessed behind controls)
  const visorShape = createRoundedRectShape(1.12, 0.56, 0.14);
  const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  visorGeo.center();
  const visor = new THREE.Mesh(visorGeo, faceplateMat);
  visor.position.set(0, 0.14, 0.25);
  group.add(visor);

  // 3. Illuminated central telemetry light bar
  const barGeo = new THREE.BoxGeometry(0.46, 0.05, 0.04);
  const bar = new THREE.Mesh(barGeo, cyanButtonMat);
  bar.position.set(0, 0.28, 0.31);
  group.add(bar);

  // 4 & 5. Dual concave analog sticks (LatheGeometry)
  const stickProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.08, 0.0),
    new THREE.Vector2(0.075, 0.11),
    new THREE.Vector2(0.18, 0.16),
    new THREE.Vector2(0.17, 0.21),
    new THREE.Vector2(0.1, 0.19),
    new THREE.Vector2(0.0, 0.185),
  ];
  const stickGeo = new THREE.LatheGeometry(stickProfile, 24);
  stickGeo.rotateX(Math.PI / 2);

  const leftStick = new THREE.Mesh(stickGeo, trimMat);
  leftStick.position.set(-0.68, 0.05, 0.28);
  const rightStick = new THREE.Mesh(stickGeo, trimMat);
  rightStick.position.set(0.36, -0.22, 0.28);
  group.add(leftStick, rightStick);

  // 6. Tactile D-Pad cross
  const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.08), trimMat);
  const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.08), trimMat);
  dpadH.position.set(-0.42, -0.22, 0.29);
  dpadV.position.set(-0.42, -0.22, 0.29);
  group.add(dpadH, dpadV);

  // 7-10. Four illuminated face buttons (diamond layout on right wing)
  const btnGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.07, 18);
  btnGeo.rotateX(Math.PI / 2);
  const btnOffsets: Array<[number, number, THREE.Material]> = [
    [0.88, 0.22, cyanButtonMat],
    [1.05, 0.06, magentaButtonMat],
    [0.88, -0.1, cyanButtonMat],
    [0.71, 0.06, magentaButtonMat],
  ];
  for (const [bx, by, mat] of btnOffsets) {
    const btn = new THREE.Mesh(btnGeo, mat);
    btn.position.set(bx, by, 0.3);
    group.add(btn);
  }

  // Shoulder triggers
  const triggerGeo = new THREE.BoxGeometry(0.55, 0.12, 0.22);
  const leftTrigger = new THREE.Mesh(triggerGeo, trimMat);
  leftTrigger.position.set(-0.88, 0.56, 0.02);
  leftTrigger.rotation.z = 0.14;
  const rightTrigger = new THREE.Mesh(triggerGeo, trimMat);
  rightTrigger.position.set(0.88, 0.56, 0.02);
  rightTrigger.rotation.z = -0.14;
  group.add(leftTrigger, rightTrigger);

  return group;
}

/**
 * Composite 4-part Holographic Digital Gift Card Slab
 */
export function buildHoloGiftCard(giftCardTexture: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x14161e,
    roughness: 0.28,
    metalness: 0.88,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: giftCardTexture,
    roughness: 0.24,
    metalness: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const chipMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c88a,
    roughness: 0.15,
    metalness: 0.96,
    clearcoat: 0.8,
  });
  const neonPipeMat = new THREE.MeshStandardMaterial({
    color: 0xe2b96f,
    emissive: 0xb68638,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.4,
  });

  // 1. Chamfered metallic slab body
  const slabShape = createRoundedRectShape(2.56, 1.6, 0.14);
  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  slabGeo.center();
  const slab = new THREE.Mesh(slabGeo, frameMat);
  slab.castShadow = true;
  group.add(slab);

  // 2. Textured front face plate (offset cleanly >= 0.015 on Z)
  const faceGeo = new THREE.PlaneGeometry(2.44, 1.48);
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.set(0, 0, 0.072);
  group.add(face);

  // 3. Brushed platinum smart-chip detail
  const chipGeo = new THREE.BoxGeometry(0.28, 0.21, 0.025);
  const chip = new THREE.Mesh(chipGeo, chipMat);
  chip.position.set(-0.82, 0.08, 0.078);
  group.add(chip);

  // 4. Perimeter glowing violet light-pipe (TubeGeometry)
  const pipePoints = [
    new THREE.Vector3(-1.26, -0.78, 0),
    new THREE.Vector3(1.26, -0.78, 0),
    new THREE.Vector3(1.26, 0.78, 0),
    new THREE.Vector3(-1.26, 0.78, 0),
    new THREE.Vector3(-1.26, -0.78, 0),
  ];
  const pipeCurve = new THREE.CatmullRomCurve3(pipePoints, true, 'catmullrom', 0.08);
  const pipeGeo = new THREE.TubeGeometry(pipeCurve, 48, 0.018, 8, true);
  const pipe = new THREE.Mesh(pipeGeo, neonPipeMat);
  group.add(pipe);

  return group;
}

/**
 * Composite 4-part Segmented Digital Frame Cube with glowing energy core
 */
export function buildHollowDataCube(accentHex: number): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.22,
    metalness: 0.92,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.2,
  });
  const wireMat = new THREE.LineBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.88,
  });

  // 1. Inner glowing core cube
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), coreMat);
  group.add(core);

  // 2. Wireframe cage
  const cageGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.76, 0.76, 0.76));
  const cage = new THREE.LineSegments(cageGeo, wireMat);
  group.add(cage);

  // 3. Corner bracket nodes (8 corners merged logically as children)
  const nodeGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const offset = 0.34;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const node = new THREE.Mesh(nodeGeo, frameMat);
        node.position.set(sx * offset, sy * offset, sz * offset);
        group.add(node);
      }
    }
  }

  return group;
}

export interface EnvironmentObjects {
  floorGroup: THREE.Group;
  monoliths: THREE.InstancedMesh;
  shards: THREE.InstancedMesh;
  particles: THREE.Points;
  shardCount: number;
  shardBaseData: Array<{
    x: number;
    y: number;
    z: number;
    scale: number;
    speed: number;
    phase: number;
  }>;
}

export function buildAtmosphericEnvironment(
  textures: ProceduralTextureBundle,
  maxParticleCount = 140,
): EnvironmentObjects {
  const floorGroup = new THREE.Group();

  // Base obsidian deck with specularIntensity: 0 to eliminate grazing Fresnel gray glare while preserving shadows
  const baseFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshPhysicalMaterial({
      color: 0x02040c,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.0,
      envMapIntensity: 0.0,
      alphaMap: textures.floorFadeTexture,
      transparent: true,
    }),
  );
  baseFloor.rotation.x = -Math.PI / 2;
  baseFloor.position.set(-1.6, -2.25, -2.5);
  baseFloor.receiveShadow = true;
  floorGroup.add(baseFloor);

  // Additive perspective grid layer over pure #000000 background so only crisp neon lines illuminate
  const gridFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshBasicMaterial({
      map: textures.gridTexture,
      alphaMap: textures.floorFadeTexture,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  gridFloor.rotation.x = -Math.PI / 2;
  gridFloor.position.set(-1.6, -2.22, -2.5);
  floorGroup.add(gridFloor);

  // Grounding AO shadow disc + subdued holographic deck rings under the hero cluster
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 32),
    new THREE.MeshBasicMaterial({
      map: textures.shadowTexture,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(-2.45, -2.2, -0.8);
  floorGroup.add(contactShadow);

  const deckRingInner = new THREE.Mesh(
    new THREE.RingGeometry(2.25, 2.295, 64),
    new THREE.MeshBasicMaterial({
      color: 0xe2b96f,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  deckRingInner.rotation.x = -Math.PI / 2;
  deckRingInner.position.set(-2.45, -2.19, -0.8);
  floorGroup.add(deckRingInner);

  const deckRingOuter = new THREE.Mesh(
    new THREE.RingGeometry(3.35, 3.385, 64),
    new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  deckRingOuter.rotation.x = -Math.PI / 2;
  deckRingOuter.position.set(-2.45, -2.19, -0.8);
  floorGroup.add(deckRingOuter);

  // Distant monolithic architectural structures kept deep obsidian-graphite
  const monolithCount = 24;
  const monolithGeo = new THREE.BoxGeometry(1.1, 1, 1.1);
  const monolithMat = new THREE.MeshStandardMaterial({
    color: 0x101219,
    roughness: 0.58,
    metalness: 0.56,
    envMapIntensity: 0.24,
    emissive: 0x16141a,
    emissiveIntensity: 0.18,
  });
  const monoliths = new THREE.InstancedMesh(monolithGeo, monolithMat, monolithCount);
  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();

  for (let i = 0; i < monolithCount; i++) {
    const t = i / (monolithCount - 1);
    const angle = -Math.PI * 0.85 + t * Math.PI * 0.7;
    const radius = 21.5 + (i % 3) * 4.5;
    const height = 4.2 + ((i * 7) % 9) * 1.05;
    dummy.position.set(
      Math.cos(angle) * radius - 1.8,
      -2.25 + height / 2,
      Math.sin(angle) * radius - 4.5,
    );
    dummy.rotation.set(0, -angle, 0);
    dummy.scale.set(0.85 + (i % 4) * 0.2, height, 0.85 + (i % 3) * 0.22);
    dummy.updateMatrix();
    monoliths.setMatrixAt(i, dummy.matrix);

    tintColor.setHex(i % 2 === 0 ? 0x0e1017 : 0x14151c);
    monoliths.setColorAt(i, tintColor);
  }
  monoliths.instanceMatrix.needsUpdate = true;
  if (monoliths.instanceColor) monoliths.instanceColor.needsUpdate = true;
  monoliths.computeBoundingSphere();

  // Floating geometric micro-shards (InstancedMesh)
  const shardCount = 36;
  const shardGeo = new THREE.TetrahedronGeometry(0.14, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0xe2b96f,
    roughness: 0.24,
    metalness: 0.88,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  shards.frustumCulled = false;

  const shardBaseData: EnvironmentObjects['shardBaseData'] = [];
  for (let i = 0; i < shardCount; i++) {
    const theta = (i / shardCount) * Math.PI * 2;
    const r = 3.8 + (i % 7) * 1.15;
    const x = -2.1 + Math.cos(theta) * r;
    const y = -1.1 + ((i * 13) % 10) * 0.42;
    const z = -4.2 - Math.abs(Math.sin(theta)) * r * 0.65;
    const scale = 0.58 + (i % 5) * 0.18;
    shardBaseData.push({
      x,
      y,
      z,
      scale,
      speed: 0.35 + (i % 4) * 0.14,
      phase: i * 0.85,
    });

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);

    if (i % 3 === 0) tintColor.setHex(0xe2b96f);
    else if (i % 3 === 1) tintColor.setHex(0xcbd5e1);
    else tintColor.setHex(0xc98a78);
    shards.setColorAt(i, tintColor);
  }
  shards.instanceMatrix.needsUpdate = true;
  if (shards.instanceColor) shards.instanceColor.needsUpdate = true;

  // Ambient glowing dust particles (THREE.Points)
  const particleCount = Math.max(16, maxParticleCount);
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cGold = new THREE.Color(0xe2b96f);
  const cPlatinum = new THREE.Color(0xcbd5e1);
  const cCopper = new THREE.Color(0xc98a78);

  for (let i = 0; i < particleCount; i++) {
    const px = (((i * 73) % 100) / 100) * 18 - 10.8;
    const py = (((i * 41) % 100) / 100) * 8 - 2.0;
    const pz = (((i * 29) % 100) / 100) * 14 - 9.5;
    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;

    const chosen = i % 5 === 0 ? cCopper : i % 2 === 0 ? cGold : cPlatinum;
    colors[i * 3] = chosen.r;
    colors[i * 3 + 1] = chosen.g;
    colors[i * 3 + 2] = chosen.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.14,
    map: textures.particleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(pGeo, pMat);

  return {
    floorGroup,
    monoliths,
    shards,
    particles,
    shardCount,
    shardBaseData,
  };
}
