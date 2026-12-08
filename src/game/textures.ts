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

export function createGroundTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Organic cerrado / forest / earth patches
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 26;
    const shade = Math.random() > 0.5 ? 'rgba(255, 240, 195, 0.06)' : 'rgba(6, 15, 22, 0.12)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle agricultural furrows / cerrado texture lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 48);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm red-earth shoulder + BR-163 dark asphalt
  ctx.fillStyle = '#5c3c2a';
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#242936';
  ctx.fillRect(28, 0, 200, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(28 + Math.random() * 200, Math.random() * 512, 3, 3);
  }

  // Side white stripes
  ctx.fillStyle = '#d8dee9';
  ctx.fillRect(36, 0, 6, 512);
  ctx.fillRect(214, 0, 6, 512);

  // Dashed amber center markings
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

export function createWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const alpha = 0.04 + Math.random() * 0.08;
    ctx.fillStyle = `rgba(30, 15, 5, ${alpha})`;
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(6, 10, 20, 0.72)');
  grad.addColorStop(0.6, 'rgba(6, 10, 20, 0.3)');
  grad.addColorStop(1, 'rgba(6, 10, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyGradientTexture(topHex: string, horizonHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.55, horizonHex);
  grad.addColorStop(1, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle festive stars in upper hemisphere
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 290;
    const r = 0.6 + Math.random() * 1.4;
    const alpha = 0.35 + Math.random() * 0.65;
    ctx.fillStyle = `rgba(255, 248, 220, ${alpha})`;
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
