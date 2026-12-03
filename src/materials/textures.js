import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function createPcbTexture() {
  const { canvas, ctx } = createCanvas(512, 512);

  // Dark matte emerald-slate solder mask
  ctx.fillStyle = '#07221d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fiberglass weave grid
  ctx.strokeStyle = 'rgba(20, 90, 75, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Gold copper routing bus traces
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 2.2;
  for (let row = 36; row < 480; row += 28) {
    ctx.beginPath();
    ctx.moveTo(24, row);
    const knee = 90 + ((row * 37) % 180);
    ctx.lineTo(knee, row);
    ctx.lineTo(knee + 22, row + 12);
    ctx.lineTo(488, row + 12);
    ctx.stroke();
  }

  // Secondary thin signal traces
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.4;
  for (let col = 48; col < 470; col += 42) {
    ctx.beginPath();
    ctx.moveTo(col, 24);
    ctx.lineTo(col, 200);
    ctx.lineTo(col + 14, 214);
    ctx.lineTo(col + 14, 488);
    ctx.stroke();
  }

  // Gold plated vias
  for (let i = 0; i < 95; i++) {
    const x = 32 + ((i * 73) % 448);
    const y = 32 + ((i * 137) % 448);
    ctx.fillStyle = '#e5b95c';
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#04120f';
    ctx.beginPath();
    ctx.arc(x, y, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // SMD capacitors / resistors banks
  for (let i = 0; i < 42; i++) {
    const x = 44 + ((i * 61) % 420);
    const y = 40 + ((i * 89) % 430);
    ctx.fillStyle = '#d4d4d8';
    ctx.fillRect(x, y, 14, 6);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x + 3, y, 8, 6);
  }

  // Central SoC pads frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(140, 120, 232, 232);

  // Edge gold finger connector along bottom
  for (let x = 60; x < 452; x += 12) {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x, 476, 7, 28);
  }

  // Silkscreen markings
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('AETHER-01 // VLA-SOC REV 4.2', 36, 44);
  ctx.font = '12px monospace';
  ctx.fillText('BUS: ETHERCAT 1000Hz  |  PWR: 72V->12V', 36, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createCarbonFiberTexture() {
  const { canvas, ctx } = createCanvas(128, 128);
  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, 128, 128);

  const cell = 16;
  for (let y = 0; y < 128; y += cell) {
    for (let x = 0; x < 128; x += cell) {
      const diag = ((x + y) / cell) % 2 === 0;
      const grad = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        grad.addColorStop(0, '#2a303c');
        grad.addColorStop(0.5, '#1b2029');
        grad.addColorStop(1, '#12151c');
      } else {
        grad.addColorStop(0, '#141820');
        grad.addColorStop(0.5, '#252b36');
        grad.addColorStop(1, '#10131a');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 4;
  return tex;
}

export function createBrushedMetalTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#8b95a5';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const lum = 122 + Math.floor(Math.sin(y * 0.7) * 14 + ((y * 53) % 27));
    ctx.fillStyle = `rgb(${lum}, ${lum + 3}, ${lum + 8})`;
    ctx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 420; i++) {
    const y = (i * 37) % 256;
    const x = (i * 89) % 256;
    const w = 30 + ((i * 29) % 90);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.09)';
    ctx.fillRect(x, y, w, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createBatteryCellTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  // Technical industrial wrap
  ctx.fillStyle = '#0f3d4c';
  ctx.fillRect(0, 0, 256, 256);

  // Silver top and bottom collar bands
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillRect(0, 234, 256, 22);

  // Safety amber accent band
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 28, 256, 10);

  // Technical print
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('4680-SS  3.85V', 22, 108);
  ctx.font = '15px monospace';
  ctx.fillText('SOLID-STATE HIGH RATE', 22, 138);
  ctx.fillText('AETHER ENERGY CELL', 22, 168);

  // Polarity symbols
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('+   +   +   +', 24, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMetrologyFloorTexture() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;

  ctx.clearRect(0, 0, 1024, 1024);

  // Subtle dark radial vignette base
  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  rad.addColorStop(0, 'rgba(30, 44, 66, 0.52)');
  rad.addColorStop(0.55, 'rgba(15, 23, 38, 0.34)');
  rad.addColorStop(1, 'rgba(8, 12, 20, 0.0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine rectilinear subgrid masked inside circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 480, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = 'rgba(100, 160, 210, 0.08)';
  ctx.lineWidth = 1;
  for (let p = 32; p < 1024; p += 32) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }
  ctx.restore();

  // Concentric precision rings
  const rings = [
    { r: 120, color: 'rgba(56, 189, 248, 0.36)', width: 1.5, dash: [] },
    { r: 210, color: 'rgba(148, 163, 184, 0.22)', width: 1.2, dash: [8, 8] },
    { r: 310, color: 'rgba(56, 189, 248, 0.28)', width: 1.8, dash: [] },
    { r: 420, color: 'rgba(148, 163, 184, 0.16)', width: 1.2, dash: [4, 10] },
    { r: 478, color: 'rgba(56, 189, 248, 0.22)', width: 1.5, dash: [] }
  ];

  rings.forEach(({ r, color, width, dash }) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Degree tick marks on r=310
  for (let deg = 0; deg < 360; deg += 5) {
    const radAngle = (deg * Math.PI) / 180;
    const major = deg % 30 === 0;
    const r0 = major ? 295 : 303;
    const r1 = 310;
    ctx.strokeStyle = major ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(radAngle) * r0, cy + Math.sin(radAngle) * r0);
    ctx.lineTo(cx + Math.cos(radAngle) * r1, cy + Math.sin(radAngle) * r1);
    ctx.stroke();
  }

  // Axis crosshairs
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 460, cy);
  ctx.lineTo(cx + 460, cy);
  ctx.moveTo(cx, cy - 460);
  ctx.lineTo(cx, cy + 460);
  ctx.stroke();

  // Floor technical typography
  ctx.fillStyle = 'rgba(148, 197, 235, 0.55)';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AETHER-01 // ANATOMY CALIBRATION BAY', cx, cy + 348);
  ctx.font = '13px monospace';
  ctx.fillText('FRONT +Z', cx, cy + 455);
  ctx.fillText('REAR -Z', cx, cy - 442);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
