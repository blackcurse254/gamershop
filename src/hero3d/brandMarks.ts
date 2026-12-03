import * as THREE from 'three';
import { BrandId, BrandPlaqueSpec } from './sceneConfig';

function drawBrandGlyph(
  ctx: CanvasRenderingContext2D,
  brandId: BrandId,
  accentHex: number,
) {
  const accent = `#${accentHex.toString(16).padStart(6, '0')}`;
  ctx.save();
  ctx.translate(256, 256);

  switch (brandId) {
    case 'steam': {
      // Official Steam circular badge silhouette with solid disc & clean negative-space piston/crank
      const off = document.createElement('canvas');
      off.width = 512;
      off.height = 512;
      const sCtx = off.getContext('2d')!;
      sCtx.translate(256, 256);

      // Solid white circular emblem
      sCtx.fillStyle = '#f8fafc';
      sCtx.beginPath();
      sCtx.arc(0, 0, 148, 0, Math.PI * 2);
      sCtx.fill();

      // Carve smooth negative-space mechanical crank housing & entry channel
      sCtx.globalCompositeOperation = 'destination-out';

      // Upper-right joint outer ring cutout
      sCtx.beginPath();
      sCtx.arc(44, -40, 56, 0, Math.PI * 2);
      sCtx.fill();

      // Lower-left pivot outer ring cutout
      sCtx.beginPath();
      sCtx.arc(-46, 52, 40, 0, Math.PI * 2);
      sCtx.fill();

      // Smooth connecting piston channel + clean lower-left entry channel (no jagged wedge steps)
      sCtx.lineCap = 'round';
      sCtx.lineJoin = 'round';
      sCtx.lineWidth = 66;
      sCtx.beginPath();
      sCtx.moveTo(44, -40);
      sCtx.lineTo(-46, 52);
      sCtx.stroke();

      sCtx.lineWidth = 54;
      sCtx.beginPath();
      sCtx.moveTo(-46, 52);
      sCtx.lineTo(-162, 4);
      sCtx.stroke();

      // Draw crisp white mechanical crank inside cutouts
      sCtx.globalCompositeOperation = 'source-over';

      // Upper-right white ring + cyan-accent center pin
      sCtx.strokeStyle = '#f8fafc';
      sCtx.lineWidth = 17;
      sCtx.beginPath();
      sCtx.arc(44, -40, 38, 0, Math.PI * 2);
      sCtx.stroke();

      sCtx.fillStyle = accent;
      sCtx.beginPath();
      sCtx.arc(44, -40, 20, 0, Math.PI * 2);
      sCtx.fill();

      // Lower-left white pivot ring
      sCtx.strokeStyle = '#f8fafc';
      sCtx.lineWidth = 15;
      sCtx.beginPath();
      sCtx.arc(-46, 52, 26, 0, Math.PI * 2);
      sCtx.stroke();

      // Solid white piston rod connecting both pivots & smooth left entry arm
      sCtx.strokeStyle = '#f8fafc';
      sCtx.lineCap = 'round';
      sCtx.lineWidth = 25;
      sCtx.beginPath();
      sCtx.moveTo(20, -16);
      sCtx.lineTo(-46, 52);
      sCtx.stroke();

      sCtx.lineWidth = 30;
      sCtx.beginPath();
      sCtx.moveTo(-46, 52);
      sCtx.lineTo(-152, 8);
      sCtx.stroke();

      ctx.drawImage(off, -256, -256);
      break;
    }

    case 'playstation': {
      // Official PlayStation upright P with continuous foreshortened S wave ribbon
      // 1. Foreshortened S ribbon in PlayStation cyan-blue behind/under P
      ctx.fillStyle = accent;
      // Left sweeping curve
      ctx.beginPath();
      ctx.moveTo(-14, 78);
      ctx.bezierCurveTo(-66, 62, -132, 66, -152, 94);
      ctx.bezierCurveTo(-170, 120, -124, 148, -46, 136);
      ctx.lineTo(-46, 112);
      ctx.bezierCurveTo(-96, 120, -126, 108, -114, 96);
      ctx.bezierCurveTo(-102, 84, -56, 86, -14, 100);
      ctx.closePath();
      ctx.fill();

      // Right sweeping curve
      ctx.beginPath();
      ctx.moveTo(8, 62);
      ctx.bezierCurveTo(68, 46, 136, 56, 152, 88);
      ctx.bezierCurveTo(166, 118, 112, 138, 34, 126);
      ctx.lineTo(34, 102);
      ctx.bezierCurveTo(86, 110, 118, 98, 108, 86);
      ctx.bezierCurveTo(96, 72, 52, 74, 8, 88);
      ctx.closePath();
      ctx.fill();

      // 2. Crisp upright PlayStation 'P'
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-42, -142);
      ctx.lineTo(4, -142);
      ctx.bezierCurveTo(98, -142, 112, -26, 12, -16);
      ctx.lineTo(-4, -16);
      ctx.lineTo(-4, -52);
      ctx.lineTo(8, -52);
      ctx.bezierCurveTo(58, -52, 56, -104, 4, -104);
      ctx.lineTo(-4, -104);
      ctx.lineTo(-4, 118);
      ctx.lineTo(-42, 130);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'xbox': {
      // Official Xbox solid spherical badge carved by two sweeping tapered 3D-curved X ribbons
      const off = document.createElement('canvas');
      off.width = 512;
      off.height = 512;
      const xCtx = off.getContext('2d')!;
      xCtx.translate(256, 256);

      // High-contrast 3D shaded sphere base
      const sphereGrad = xCtx.createRadialGradient(-34, -46, 14, 0, 0, 144);
      sphereGrad.addColorStop(0, '#ffffff');
      sphereGrad.addColorStop(0.62, '#e2e8f0');
      sphereGrad.addColorStop(1, '#64748b');
      xCtx.fillStyle = sphereGrad;
      xCtx.beginPath();
      xCtx.arc(0, 0, 140, 0, Math.PI * 2);
      xCtx.fill();

      // Carve curved Xbox X channels cleanly through the sphere
      xCtx.globalCompositeOperation = 'destination-out';

      // Top-left to bottom-right curved ribbon (tapers wider toward outer edges)
      xCtx.beginPath();
      xCtx.moveTo(-102, -108);
      xCtx.quadraticCurveTo(-16, -46, 116, 90);
      xCtx.lineTo(76, 124);
      xCtx.quadraticCurveTo(-22, -4, -126, -74);
      xCtx.closePath();
      xCtx.fill();

      // Top-right to bottom-left curved ribbon
      xCtx.beginPath();
      xCtx.moveTo(102, -108);
      xCtx.quadraticCurveTo(16, -46, -116, 90);
      xCtx.lineTo(-76, 124);
      xCtx.quadraticCurveTo(22, -4, 126, -74);
      xCtx.closePath();
      xCtx.fill();

      // Paint crisp dark-emerald recessed seam behind cutout so the 4 Xbox quadrants separate sharply
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 139, 0, Math.PI * 2);
      ctx.fillStyle = '#041814';
      ctx.fill();
      ctx.strokeStyle = `${accent}aa`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-108, -90);
      ctx.quadraticCurveTo(0, -18, 96, 106);
      ctx.moveTo(108, -90);
      ctx.quadraticCurveTo(0, -18, -96, 106);
      ctx.stroke();
      ctx.restore();

      ctx.drawImage(off, -256, -256);
      break;
    }

    case 'apple': {
      // Official Apple silhouette proportions with clean right bite and 42° teardrop leaf
      const off = document.createElement('canvas');
      off.width = 512;
      off.height = 512;
      const aCtx = off.getContext('2d')!;
      aCtx.translate(256, 266);

      aCtx.fillStyle = '#f8fafc';
      aCtx.beginPath();
      aCtx.moveTo(0, -64);
      aCtx.bezierCurveTo(-28, -78, -98, -72, -108, 2);
      aCtx.bezierCurveTo(-118, 76, -66, 134, -32, 134);
      aCtx.bezierCurveTo(-16, 134, -8, 124, 6, 124);
      aCtx.bezierCurveTo(20, 124, 28, 134, 44, 134);
      aCtx.bezierCurveTo(78, 134, 114, 82, 116, 16);
      aCtx.bezierCurveTo(118, -56, 54, -78, 14, -64);
      aCtx.bezierCurveTo(6, -61, 4, -61, 0, -64);
      aCtx.closePath();
      aCtx.fill();

      // Classic crisp circular bite on right flank
      aCtx.globalCompositeOperation = 'destination-out';
      aCtx.beginPath();
      aCtx.arc(118, -8, 48, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.globalCompositeOperation = 'source-over';

      // Sleek Apple leaf tilted cleanly above top dimple
      aCtx.fillStyle = '#f8fafc';
      aCtx.beginPath();
      aCtx.moveTo(4, -78);
      aCtx.bezierCurveTo(4, -124, 42, -154, 72, -152);
      aCtx.bezierCurveTo(74, -110, 38, -76, 4, -78);
      aCtx.closePath();
      aCtx.fill();

      ctx.drawImage(off, -256, -256);
      break;
    }

    case 'google-play': {
      // Official Google Play rounded prism triangle drawn cleanly on an offscreen canvas
      // with exact 4 non-overlapping faceted sectors (Blue, Green, Coral-Red, Gold)
      const off = document.createElement('canvas');
      off.width = 512;
      off.height = 512;
      const gCtx = off.getContext('2d')!;
      gCtx.translate(244, 256);

      // Rounded triangle clip path
      gCtx.beginPath();
      gCtx.moveTo(-88, -134);
      gCtx.quadraticCurveTo(-104, -142, -104, -122);
      gCtx.lineTo(-104, 122);
      gCtx.quadraticCurveTo(-104, 142, -88, 134);
      gCtx.lineTo(138, 12);
      gCtx.quadraticCurveTo(154, 0, 138, -12);
      gCtx.closePath();
      gCtx.clip();

      // Exact geometric intersection vertices for all 4 facets:
      // T = (-104, -136), B = (-104, 136), R = (148, 0), C = (18, 0)
      // M1 = (60, -48) on T->R, M2 = (60, 48) on B->R

      // 1. Left facet: Google Play Blue
      gCtx.fillStyle = '#38bdf8';
      gCtx.beginPath();
      gCtx.moveTo(-110, -142);
      gCtx.lineTo(18, 0);
      gCtx.lineTo(-110, 142);
      gCtx.closePath();
      gCtx.fill();

      // 2. Top facet: Google Play Green
      gCtx.fillStyle = '#34d399';
      gCtx.beginPath();
      gCtx.moveTo(-110, -142);
      gCtx.lineTo(66, -52);
      gCtx.lineTo(18, 0);
      gCtx.closePath();
      gCtx.fill();

      // 3. Bottom facet: Google Play Coral-Red
      gCtx.fillStyle = '#fb7185';
      gCtx.beginPath();
      gCtx.moveTo(-110, 142);
      gCtx.lineTo(18, 0);
      gCtx.lineTo(66, 52);
      gCtx.closePath();
      gCtx.fill();

      // 4. Right tip facet: Google Play Gold-Amber
      gCtx.fillStyle = '#fbbf24';
      gCtx.beginPath();
      gCtx.moveTo(18, 0);
      gCtx.lineTo(66, -52);
      gCtx.lineTo(156, 0);
      gCtx.lineTo(66, 52);
      gCtx.closePath();
      gCtx.fill();

      // Subtle crisp crease highlights along facet seams
      gCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      gCtx.lineWidth = 2.5;
      gCtx.beginPath();
      gCtx.moveTo(-104, -136);
      gCtx.lineTo(62, 49);
      gCtx.moveTo(-104, 136);
      gCtx.lineTo(62, -49);
      gCtx.stroke();

      ctx.drawImage(off, -256, -256);
      break;
    }

    case 'nintendo': {
      // Classic Nintendo Switch dual Joy-Con silhouette proportions
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-118, -122, 100, 244, [50, 10, 10, 50]);
      ctx.fill();

      ctx.fillStyle = '#090e1f';
      ctx.beginPath();
      ctx.arc(-68, -42, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.roundRect(18, -112, 92, 224, [10, 46, 46, 10]);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(64, 38, 23, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'epic': {
      // Epic Games tapered shield crest
      ctx.fillStyle = '#0b1124';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 18;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-104, -134);
      ctx.lineTo(104, -134);
      ctx.lineTo(104, 48);
      ctx.lineTo(0, 140);
      ctx.lineTo(-104, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bold EPIC crest bars inside shield
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 64px Oxanium, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EPIC', 0, -24);

      ctx.fillStyle = accent;
      ctx.fillRect(-52, 26, 104, 10);

      // Shield bottom notch accent
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-22, 68);
      ctx.lineTo(22, 68);
      ctx.lineTo(0, 104);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export function createBrandBadgeTexture(
  spec: BrandPlaqueSpec,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const accent = `#${spec.accentHex.toString(16).padStart(6, '0')}`;

  // Rich luminous sapphire-obsidian frosted glass backdrop
  const bg = ctx.createRadialGradient(256, 232, 18, 256, 256, 268);
  bg.addColorStop(0, '#1e2c54');
  bg.addColorStop(0.52, '#0e1733');
  bg.addColorStop(1, '#060a18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Local inner radial backlight halo behind the brand glyph
  const coreGlow = ctx.createRadialGradient(256, 256, 12, 256, 256, 195);
  coreGlow.addColorStop(0, `${accent}44`);
  coreGlow.addColorStop(0.55, `${accent}18`);
  coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coreGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal crisp glass specular sheen
  const glassSheen = ctx.createLinearGradient(0, 0, 512, 512);
  glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  glassSheen.addColorStop(0.32, 'rgba(255, 255, 255, 0.03)');
  glassSheen.addColorStop(0.55, 'rgba(139, 92, 246, 0.0)');
  glassSheen.addColorStop(1, `${accent}26`);
  ctx.fillStyle = glassSheen;
  ctx.fillRect(0, 0, 512, 512);

  // Recessed dark bezel gasket margin for crisp ambient occlusion depth
  ctx.strokeStyle = 'rgba(2, 6, 18, 0.85)';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 494);

  // Inner technical hairline frame + corner reticle brackets
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(22, 22, 468, 468);

  ctx.strokeStyle = `${accent}dd`;
  ctx.lineWidth = 4;
  const tick = 26;
  const pad = 22;
  const max = 490;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(pad, pad + tick);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + tick, pad);
  // Top-right
  ctx.moveTo(max - tick, pad);
  ctx.lineTo(max, pad);
  ctx.lineTo(max, pad + tick);
  // Bottom-right
  ctx.moveTo(max, max - tick);
  ctx.lineTo(max, max);
  ctx.lineTo(max - tick, max);
  // Bottom-left
  ctx.moveTo(pad + tick, max);
  ctx.lineTo(pad, max);
  ctx.lineTo(pad, max - tick);
  ctx.stroke();

  // Crisp etched glow behind brand glyph (tight blur preserves sharp vector edges)
  ctx.save();
  ctx.shadowColor = `${accent}88`;
  ctx.shadowBlur = 10;
  drawBrandGlyph(ctx, spec.id, spec.accentHex);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export interface BrandPlaqueInstance {
  spec: BrandPlaqueSpec;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  rimMesh: THREE.Mesh;
  rimMaterial: THREE.MeshStandardMaterial;
  faceMaterial: THREE.MeshStandardMaterial;
  texture: THREE.CanvasTexture;
  currentScale: number;
  baseRimEmissive: number;
}

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const half = size / 2;
  shape.moveTo(-half + radius, -half);
  shape.lineTo(half - radius, -half);
  shape.quadraticCurveTo(half, -half, half, -half + radius);
  shape.lineTo(half, half - radius);
  shape.quadraticCurveTo(half, half, half - radius, half);
  shape.lineTo(-half + radius, half);
  shape.quadraticCurveTo(-half, half, -half, half - radius);
  shape.lineTo(-half, -half + radius);
  shape.quadraticCurveTo(-half, -half, -half + radius, -half);
  return shape;
}

/**
 * Composite 4-part floating 3D glass plaque for each platform brand mark
 */
export function buildBrandPlaque(
  spec: BrandPlaqueSpec,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): BrandPlaqueInstance {
  const group = new THREE.Group();
  group.position.set(...spec.position);
  group.rotation.set(...spec.rotation);
  group.scale.setScalar(spec.scale);

  const isBackground = spec.depthLayer === 'background';
  const baseOpacity = isBackground ? 0.9 : 0.98;
  const baseRimEmissive = isBackground ? 0.42 : spec.depthLayer === 'midground' ? 0.62 : 0.78;

  // 1. Machined titanium-obsidian chamfered housing
  const slabShape = createRoundedSquareShape(1.36, 0.22);
  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.03,
    bevelSegments: isSoftwareGl ? 2 : 3,
    curveSegments: isSoftwareGl ? 8 : 14,
  });
  slabGeo.center();

  const slabMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0x1a2747,
        roughness: 0.2,
        metalness: 0.78,
        transparent: isBackground,
        opacity: isBackground ? 0.86 : 0.98,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x1a2747,
        roughness: 0.14,
        metalness: 0.82,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: isBackground ? 0.86 : 0.98,
      });
  const slabMesh = new THREE.Mesh(slabGeo, slabMat);
  group.add(slabMesh);

  // 2. Luminous etched-glass face tile with emissiveMap for razor-sharp, self-lit glyph clarity
  const texture = createBrandBadgeTexture(spec, maxAnisotropy);
  const baseFaceEmissive = isBackground ? 0.22 : spec.depthLayer === 'midground' ? 0.32 : 0.42;
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texture,
    emissive: 0xffffff,
    emissiveMap: texture,
    emissiveIntensity: baseFaceEmissive,
    roughness: 0.18,
    metalness: 0.22,
    transparent: true,
    opacity: baseOpacity,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), faceMat);
  faceMesh.position.set(0, 0, 0.086);
  group.add(faceMesh);

  // 3. Illuminated machined perimeter bezel frame hugging the rounded-square slab
  const bezelOuter = createRoundedSquareShape(1.44, 0.24);
  const bezelHole = createRoundedSquareShape(1.37, 0.215);
  bezelOuter.holes.push(bezelHole);
  const rimGeo = new THREE.ExtrudeGeometry(bezelOuter, {
    depth: 0.055,
    bevelEnabled: false,
    curveSegments: isSoftwareGl ? 10 : 18,
  });
  rimGeo.center();
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: spec.accentHex,
    emissive: spec.accentHex,
    emissiveIntensity: baseRimEmissive,
    roughness: 0.18,
    metalness: 0.35,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMaterial);
  rimMesh.position.set(0, 0, 0.022);
  group.add(rimMesh);

  // 4. Precision brushed-titanium corner stabilizer clamps for close-up detail
  const clampGeo = new THREE.BoxGeometry(0.14, 0.045, 0.06);
  const clampMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.9,
  });
  const clampCoords: Array<[number, number, number]> = [
    [-0.56, 0.56, Math.PI / 4],
    [0.56, 0.56, -Math.PI / 4],
    [-0.56, -0.56, -Math.PI / 4],
    [0.56, -0.56, Math.PI / 4],
  ];
  for (const [cx, cy, rz] of clampCoords) {
    const clampMesh = new THREE.Mesh(clampGeo, clampMat);
    clampMesh.position.set(cx, cy, 0.072);
    clampMesh.rotation.z = rz;
    group.add(clampMesh);
  }

  // 5. Invisible simplified proxy box for fast, reliable raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 1.56, 0.28),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.userData.brandId = spec.id;
  group.add(hitMesh);

  return {
    spec,
    group,
    hitMesh,
    rimMesh,
    rimMaterial,
    faceMaterial: faceMat,
    texture,
    currentScale: spec.scale,
    baseRimEmissive,
  };
}
