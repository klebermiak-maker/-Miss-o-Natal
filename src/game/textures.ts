import * as THREE from 'three';

export interface ProceduralTexturePack {
  groundMap: THREE.CanvasTexture;
  roadMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  skyMap: THREE.CanvasTexture;
  sparkleMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Converts a grayscale heightfield Float32Array [0..1] into a linear-space
 * tangent-space Normal Map CanvasTexture (THREE.NoColorSpace).
 */
function buildNormalMapFromHeight(
  width: number,
  height: number,
  heights: Float32Array,
  strength: number,
  wrapS: THREE.Wrapping,
  wrapT: THREE.Wrapping,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % width) + width) % width;
    const wy = ((y % height) + height) % height;
    return heights[wy * width + wx];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hU = sample(x, y - 1);
      const hD = sample(x, y + 1);

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * width + x) * 4;
      data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = wrapS;
  tex.wrapT = wrapT;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGroundTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Layered organic cerrado / forest / terracotta earth patches
  for (let i = 0; i < 620; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 5 + Math.random() * 28;
    const pick = Math.random();
    const shade =
      pick > 0.66
        ? 'rgba(255, 236, 185, 0.065)'
        : pick > 0.33
          ? 'rgba(138, 76, 44, 0.08)'
          : 'rgba(6, 15, 22, 0.14)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine soil & grass micro-grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Subtle agricultural furrows / cerrado texture contours
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.035)';
  ctx.lineWidth = 1.6;
  for (let y = 0; y < 512; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 52);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGroundNormalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const ridge =
        Math.sin(u * 4 + Math.cos(v * 3)) * 0.3 +
        Math.cos(v * 7 + Math.sin(u * 5)) * 0.22 +
        Math.sin((u + v) * 11) * 0.12;
      const grit = (Math.random() - 0.5) * 0.36;
      heights[y * size + x] = 0.5 + ridge * 0.4 + grit * 0.3;
    }
  }
  return buildNormalMapFromHeight(
    size,
    size,
    heights,
    2.4,
    THREE.RepeatWrapping,
    THREE.RepeatWrapping,
    18,
    52,
    maxAnisotropy,
  );
}

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm Mato Grosso red-earth gravel shoulder
  ctx.fillStyle = '#5c3a27';
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 480; i++) {
    const sx = Math.random() > 0.5 ? Math.random() * 28 : 228 + Math.random() * 28;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,210,170,0.08)' : 'rgba(25,12,6,0.18)';
    ctx.fillRect(sx, Math.random() * 512, 3, 3);
  }

  // BR-163 dark weathered asphalt surface
  ctx.fillStyle = '#1f2430';
  ctx.fillRect(28, 0, 200, 512);

  // Subtle darker wheel-wear tire tracks on both lanes
  ctx.fillStyle = 'rgba(8, 12, 20, 0.24)';
  ctx.fillRect(58, 0, 22, 512);
  ctx.fillRect(92, 0, 20, 512);
  ctx.fillRect(144, 0, 20, 512);
  ctx.fillRect(176, 0, 22, 512);

  // Fine asphalt mineral aggregate speckles
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = Math.random() > 0.55 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(28 + Math.random() * 200, Math.random() * 512, 2, 2);
  }

  // Crisp side white reflective stripes
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(35, 0, 6, 512);
  ctx.fillRect(215, 0, 6, 512);

  // Reflective amber center dashed highway markings
  ctx.fillStyle = '#f59e0b';
  for (let y = 12; y < 512; y += 64) {
    ctx.fillRect(124, y, 8, 36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 55);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRoadNormalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 128;
  const height = 256;
  const heights = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isShoulder = x < 14 || x > width - 14;
      const noise = (Math.random() - 0.5) * (isShoulder ? 0.85 : 0.35);
      // Slight crown dip along lanes
      const nx = (x / width) * 2 - 1;
      const crown = -nx * nx * 0.12;
      heights[y * width + x] = 0.5 + crown + noise;
    }
  }
  return buildNormalMapFromHeight(
    width,
    height,
    heights,
    1.9,
    THREE.ClampToEdgeWrapping,
    THREE.RepeatWrapping,
    1,
    55,
    maxAnisotropy,
  );
}

export function createWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle carved wood grain striations & organic fiber bands
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 0.03;
    const alpha = Math.max(0.02, 0.05 + wave + Math.random() * 0.06);
    ctx.fillStyle = `rgba(28, 14, 5, ${alpha})`;
    ctx.fillRect(0, y, 256, 2);
  }

  // Plank seam hairlines
  ctx.fillStyle = 'rgba(20, 8, 2, 0.16)';
  for (let y = 64; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodNormalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const plankGroove = y % 32 === 0 ? -0.35 : 0;
    const grain = Math.sin(y * 0.55) * 0.16;
    for (let x = 0; x < size; x++) {
      const micro = Math.sin(x * 0.18 + y * 0.6) * 0.09 + (Math.random() - 0.5) * 0.08;
      heights[y * size + x] = 0.5 + grain + micro + plankGroove;
    }
  }
  return buildNormalMapFromHeight(
    size,
    size,
    heights,
    1.8,
    THREE.RepeatWrapping,
    THREE.RepeatWrapping,
    1,
    1,
    maxAnisotropy,
  );
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(6, 10, 20, 0.76)');
  grad.addColorStop(0.6, 'rgba(6, 10, 20, 0.32)');
  grad.addColorStop(1, 'rgba(6, 10, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyGradientTexture(topHex: string, horizonHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.46, horizonHex);
  grad.addColorStop(0.56, horizonHex);
  grad.addColorStop(1, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle warm atmospheric twilight scattering band along the horizon
  const horizonGlow = ctx.createLinearGradient(0, 210, 0, 310);
  horizonGlow.addColorStop(0, 'rgba(251, 191, 36, 0)');
  horizonGlow.addColorStop(0.52, 'rgba(251, 191, 36, 0.14)');
  horizonGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 210, 1024, 100);

  // Soft high-altitude wispy twilight clouds near horizon
  for (let i = 0; i < 28; i++) {
    const cx = Math.random() * 1024;
    const cy = 195 + Math.random() * 75;
    const rx = 38 + Math.random() * 78;
    const ry = 6 + Math.random() * 14;
    const cGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cGrad.addColorStop(0, 'rgba(226, 232, 240, 0.08)');
    cGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crisp glowing Full Moon with soft atmospheric halo in the forward night sky
  const moonX = 640;
  const moonY = 128;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 76);
  halo.addColorStop(0, 'rgba(255, 250, 224, 0.65)');
  halo.addColorStop(0.28, 'rgba(254, 240, 188, 0.22)');
  halo.addColorStop(1, 'rgba(254, 240, 188, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
  ctx.fill();

  // Subtle lunar maria shading
  ctx.fillStyle = 'rgba(180, 175, 160, 0.25)';
  ctx.beginPath();
  ctx.arc(moonX - 4, moonY - 3, 4.5, 0, Math.PI * 2);
  ctx.arc(moonX + 5, moonY + 2, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Multi-magnitude festive stars in upper hemisphere
  for (let i = 0; i < 360; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 255;
    const r = 0.5 + Math.random() * 1.45;
    const alpha = 0.3 + Math.random() * 0.7;
    const tint =
      i % 7 === 0
        ? `rgba(186, 230, 253, ${alpha})`
        : i % 5 === 0
          ? `rgba(254, 240, 138, ${alpha})`
          : `rgba(255, 250, 235, ${alpha})`;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSparkleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 240, 180, 0.85)');
  grad.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial puff texture used for realistic rising chimney smoke wisps.
 */
export function createSmokePuffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(226, 232, 240, 0.42)');
  grad.addColorStop(0.55, 'rgba(203, 213, 225, 0.16)');
  grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp 6-pointed frosted snow crystal & ice mist sprite for banking snow spray
 * and high-speed turbo wingtip vortices.
 */
export function createSnowCrystalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.28, 'rgba(224, 242, 254, 0.78)');
  grad.addColorStop(0.65, 'rgba(186, 230, 253, 0.22)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  // Subtle 6-spoke frost crystal star in the core
  ctx.save();
  ctx.translate(32, 32);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -17);
    ctx.moveTo(0, -10);
    ctx.lineTo(-4, -14);
    ctx.moveTo(0, -10);
    ctx.lineTo(4, -14);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft multi-lobe volumetric dust/mist puff sprite for Cerrado turn dust swirls
 * and turbo slipstream plumes (tinted via per-vertex colors).
 */
export function createDustMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const lobes = [
    { x: 32, y: 32, r: 24, a: 0.42 },
    { x: 24, y: 29, r: 16, a: 0.28 },
    { x: 40, y: 34, r: 15, a: 0.26 },
    { x: 31, y: 40, r: 14, a: 0.22 },
  ];

  for (const lobe of lobes) {
    const grad = ctx.createRadialGradient(lobe.x, lobe.y, 2, lobe.x, lobe.y, lobe.r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${lobe.a})`);
    grad.addColorStop(0.55, `rgba(245, 240, 232, ${lobe.a * 0.45})`);
    grad.addColorStop(1, 'rgba(245, 240, 232, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a crisp 256x256 sRGB medallion emblem texture for floating
 * Knowledge Collectibles (golden letters vs. magical sky-emerald numbers).
 */
export function createCollectibleGlyphTexture(
  symbol: string,
  kind: 'letter' | 'number',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const cx = 128;
  const cy = 128;

  // Deep radial medallion face
  const bg = ctx.createRadialGradient(cx, cy - 18, 12, cx, cy, 124);
  if (kind === 'letter') {
    bg.addColorStop(0, '#fff7cc');
    bg.addColorStop(0.32, '#f59e0b');
    bg.addColorStop(0.75, '#b45309');
    bg.addColorStop(1, '#78350f');
  } else {
    bg.addColorStop(0, '#e0f2fe');
    bg.addColorStop(0.32, '#0ea5e9');
    bg.addColorStop(0.76, '#0369a1');
    bg.addColorStop(1, '#0c4a6e');
  }

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 124, 0, Math.PI * 2);
  ctx.fill();

  // Inner ornamental filigree ring
  ctx.strokeStyle = kind === 'letter' ? 'rgba(255, 251, 235, 0.85)' : 'rgba(224, 242, 254, 0.88)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle dashed outer accent ring
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = kind === 'letter' ? 'rgba(254, 240, 138, 0.55)' : 'rgba(125, 211, 252, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Four small festive diamond sparkles at cardinal points
  ctx.fillStyle = '#ffffff';
  const cardinals = [
    [cx, 22],
    [cx, 234],
    [22, cy],
    [234, cy],
  ];
  for (const [px, py] of cardinals) {
    ctx.beginPath();
    ctx.moveTo(px, py - 6);
    ctx.lineTo(px + 5, py);
    ctx.lineTo(px, py + 6);
    ctx.lineTo(px - 5, py);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp, high-contrast centered letter or mathematical symbol
  const len = symbol.length;
  const fontSize = len <= 1 ? 132 : len === 2 ? 104 : len === 3 ? 78 : 66;
  ctx.font = `900 ${fontSize}px "Inter", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft dark outline & drop shadow for effortless 3D readability
  ctx.shadowColor = 'rgba(10, 15, 30, 0.65)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.lineWidth = 10;
  ctx.strokeStyle = kind === 'letter' ? '#451a03' : '#082f49';
  ctx.strokeText(symbol, cx, cy + 4);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(symbol, cx, cy + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
