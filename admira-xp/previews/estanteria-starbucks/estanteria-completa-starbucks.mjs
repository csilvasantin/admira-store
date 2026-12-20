// Estantería doble completa de cafetería — Nivel Hiperreal / Matrix PBR
// Referencia: alsea-sbux-021 · Escala real 1:1 en metros (218 x 184 x 38 cm).
// Preset por defecto: 'foto' (10 columnas / 43 cajas). Sin logotipo oficial de Starbucks.

export const CAPSULE_PRESETS = Object.freeze({
  foto: [
    { h: 3, style: 'red' },
    { h: 4, style: 'red' },
    { h: 4, style: 'red' },
    { h: 4, style: 'yellow' },
    { h: 4, style: 'yellow' },
    { h: 4, style: 'orange' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
  ],
  carlos: [
    { h: 3, style: 'red' },
    { h: 4, style: 'red' },
    { h: 4, style: 'red' },
    { h: 4, style: 'yellow' },
    { h: 4, style: 'yellow' },
    { h: 4, style: 'orange' },
    { h: 4, style: 'orange' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
    { h: 5, style: 'dark' },
  ],
});

export const FULL_SHELF_SPEC = Object.freeze({
  totalWidth: 1.84,
  bayWidth: 0.92,
  totalHeight: 2.18,
  depth: 0.38,
  postSize: 0.034,
  legClearance: 0.11,
  cabinetTopY: 0.55,
  shelfYs: [1.86, 1.54, 1.22, 0.90, 0.58],
  trayThickness: 0.022,
  trayLipHeight: 0.034,
  trayLipThick: 0.015,
});

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Self-contained warm cafe studio PMREM environment (zero external HDRI 404s).
 * Gives realistic specular softbox reflections to clearcoat ceramics, brushed steel,
 * metallic emerald tumblers, and clear acrylic cups.
 */
export function createCafeStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2a231d);

  // Warm overhead cafe softboxes
  const warmPanel = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.25, 1.75) });
  const softWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.18, 0.92) });
  const coolWindow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.32, 1.55) });
  const oakBounce = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.38, 0.22) });

  const addPanel = (w, h, x, y, z, rx, ry, mat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    envScene.add(m);
  };
  // Overhead warm linear LED strips & ceiling bounce
  addPanel(6, 1.4, 0, 4.5, 1.2, Math.PI / 2, 0, warmPanel);
  addPanel(5, 1.2, 0, 4.2, -1.5, Math.PI / 2, 0, softWarm);
  // Front-right warm key softbox
  addPanel(3.2, 2.6, 4.0, 2.2, 3.2, 0, -Math.PI * 0.35, warmPanel);
  // Front-left cool daylight cafe window
  addPanel(3.4, 3.0, -4.5, 1.8, 2.8, 0, Math.PI * 0.38, coolWindow);
  // Warm wood floor bounce
  addPanel(10, 10, 0, -2.0, 0, -Math.PI / 2, 0, oakBounce);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

// ---------- HIGH-REALISM PBR MAPS (ALBEDO + BUMP + ROUGHNESS) ----------

function makeWoodMaps(THREE, vertical = false) {
  const W = vertical ? 512 : 1024, H = vertical ? 1024 : 512;
  const colC = makeCanvas(W, H), colCtx = colC.getContext('2d');
  const bmpC = makeCanvas(W / 2, H / 2), bmpCtx = bmpC.getContext('2d');
  const rghC = makeCanvas(W / 2, H / 2), rghCtx = rghC.getContext('2d');

  // Base honey-oak gradient
  const grad = vertical ? colCtx.createLinearGradient(0, 0, W, 0) : colCtx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#c89154');
  grad.addColorStop(0.5, '#d39e62');
  grad.addColorStop(1, '#be864b');
  colCtx.fillStyle = grad; colCtx.fillRect(0, 0, W, H);
  bmpCtx.fillStyle = '#808080'; bmpCtx.fillRect(0, 0, W / 2, H / 2);
  rghCtx.fillStyle = '#787878'; rghCtx.fillRect(0, 0, W / 2, H / 2);

  // Plank subtle tone variation
  const planks = 4;
  for (let p = 0; p < planks; p++) {
    const shade = p % 2 === 0 ? 'rgba(255,228,186,0.06)' : 'rgba(92,52,18,0.06)';
    colCtx.fillStyle = shade;
    if (vertical) colCtx.fillRect((p * W) / planks, 0, W / planks, H);
    else colCtx.fillRect(0, (p * H) / planks, W, H / planks);
  }

  // Fine oak fibers + bump pores + roughness variation
  const lines = 320;
  for (let i = 0; i < lines; i++) {
    const t = i / lines;
    const pos = t * (vertical ? W : H);
    const thick = 0.8 + (i % 4) * 0.7;
    const dark = i % 2 === 0;
    const alpha = 0.04 + ((i * 41) % 11) * 0.009;
    colCtx.fillStyle = dark ? `rgba(96, 52, 18, ${alpha})` : `rgba(248, 220, 174, ${alpha * 0.85})`;
    bmpCtx.fillStyle = dark ? 'rgba(40,40,40,0.22)' : 'rgba(215,215,215,0.18)';
    rghCtx.fillStyle = dark ? 'rgba(175,175,175,0.25)' : 'rgba(95,95,95,0.20)';
    if (vertical) {
      colCtx.fillRect(pos, 0, thick, H);
      bmpCtx.fillRect(pos / 2, 0, thick / 2 + 0.5, H / 2);
      rghCtx.fillRect(pos / 2, 0, thick / 2 + 0.5, H / 2);
    } else {
      colCtx.fillRect(0, pos, W, thick);
      bmpCtx.fillRect(0, pos / 2, W / 2, thick / 2 + 0.5);
      rghCtx.fillRect(0, pos / 2, W / 2, thick / 2 + 0.5);
    }
  }

  // Organic wavy wood rings + subtle knots
  colCtx.strokeStyle = 'rgba(88, 46, 16, 0.16)';
  colCtx.lineWidth = 1.5;
  bmpCtx.strokeStyle = 'rgba(30, 30, 30, 0.25)';
  bmpCtx.lineWidth = 1.0;
  for (let i = 0; i < 48; i++) {
    colCtx.beginPath(); bmpCtx.beginPath();
    if (vertical) {
      const x0 = (i * 47) % W;
      colCtx.moveTo(x0, 0);
      colCtx.bezierCurveTo(x0 + Math.sin(i) * 11, H * 0.33, x0 - Math.cos(i) * 11, H * 0.66, x0 + 2, H);
      bmpCtx.moveTo(x0 / 2, 0);
      bmpCtx.bezierCurveTo((x0 + Math.sin(i) * 11) / 2, H * 0.165, (x0 - Math.cos(i) * 11) / 2, H * 0.33, (x0 + 2) / 2, H / 2);
    } else {
      const y0 = (i * 67) % H;
      colCtx.moveTo(0, y0);
      colCtx.bezierCurveTo(W * 0.3, y0 + Math.sin(i) * 9, W * 0.7, y0 - Math.cos(i) * 9, W, y0 + 2);
      bmpCtx.moveTo(0, y0 / 2);
      bmpCtx.bezierCurveTo(W * 0.15, (y0 + Math.sin(i) * 9) / 2, W * 0.35, (y0 - Math.cos(i) * 9) / 2, W / 2, (y0 + 2) / 2);
    }
    colCtx.stroke(); bmpCtx.stroke();
  }

  // Subtle small natural oak knots
  for (let k = 0; k < 3; k++) {
    const kx = ((k * 289 + 110) % (W - 80)) + 40;
    const ky = ((k * 173 + 90) % (H - 80)) + 40;
    colCtx.fillStyle = 'rgba(84, 44, 16, 0.24)';
    colCtx.beginPath();
    colCtx.ellipse(kx, ky, vertical ? 6 : 16, vertical ? 16 : 6, 0, 0, Math.PI * 2);
    colCtx.fill();
  }

  const map = new THREE.CanvasTexture(colC); map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bmpC);
  const roughnessMap = new THREE.CanvasTexture(rghC);
  for (const t of [map, bumpMap, roughnessMap]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  return { map, bumpMap, roughnessMap };
}

function makeBrushedSteelMaps(THREE) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  const r = makeCanvas(256, 256), rCtx = r.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
  rCtx.fillStyle = '#585858'; rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const y = (i * 19.3) % 256;
    const v = 95 + ((i * 37) % 70);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(0, y, 256, 1);
    const rv = 65 + ((i * 29) % 55);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.32)`;
    rCtx.fillRect(0, y, 256, 1.2);
  }
  const bumpMap = new THREE.CanvasTexture(c);
  const roughnessMap = new THREE.CanvasTexture(r);
  for (const t of [bumpMap, roughnessMap]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  return { bumpMap, roughnessMap };
}

function makeBagCrinkleMaps(THREE) {
  const b = makeCanvas(256, 384), bCtx = b.getContext('2d');
  const r = makeCanvas(256, 384), rCtx = r.getContext('2d');
  bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, 256, 384);
  // Matte pouch with satin label rectangle
  rCtx.fillStyle = '#a8a8a8'; rCtx.fillRect(0, 0, 256, 384);
  rCtx.fillStyle = '#5c5c5c'; rCtx.fillRect(28, 110, 200, 130);
  // Soft organic vertical/diagonal pouch creases
  for (let i = 0; i < 28; i++) {
    const x = 18 + ((i * 43) % 220);
    const y0 = 35 + ((i * 67) % 220);
    bCtx.strokeStyle = i % 2 ? 'rgba(210,210,210,0.22)' : 'rgba(50,50,50,0.22)';
    bCtx.lineWidth = 4 + (i % 5);
    bCtx.beginPath();
    bCtx.moveTo(x, y0);
    bCtx.quadraticCurveTo(x + (i % 2 ? 12 : -12), y0 + 55, x + (i % 3 ? 6 : -8), y0 + 125);
    bCtx.stroke();
  }
  // Top heat-seal crimp ribs
  for (let x = 0; x < 256; x += 6) {
    bCtx.fillStyle = x % 12 === 0 ? '#c8c8c8' : '#404040';
    bCtx.fillRect(x, 0, 3, 18);
  }
  return { bumpMap: new THREE.CanvasTexture(b), roughnessMap: new THREE.CanvasTexture(r) };
}

function makeDimpledCeramicBump(THREE) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const x = (col + (row % 2) * 0.5) * (256 / 12);
      const y = row * (256 / 12);
      const g = ctx.createRadialGradient(x, y, 1, x, y, 10);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, '#909090'); g.addColorStop(1, '#303030');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeRibbedMetalBump(THREE) {
  const c = makeCanvas(256, 64), ctx = c.getContext('2d');
  for (let x = 0; x < 256; x++) {
    const v = Math.round(128 + 110 * Math.sin((x / 256) * Math.PI * 36));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeBagTexture(THREE, style) {
  const c = makeCanvas(512, 768);
  const ctx = c.getContext('2d');
  const roundRect = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.closePath(); };

  if (style === 'pastel') {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#f7e652'); g.addColorStop(0.35, '#72d2ee'); g.addColorStop(0.7, '#f5a5be'); g.addColorStop(1, '#bce89a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    for (const [bx, by, br, col] of [[90,140,115,'#f6dd3e'],[410,170,125,'#5ac4e8'],[120,520,145,'#f398b6'],[400,560,135,'#8ddba0'],[256,360,140,'#fff5a5']]) {
      ctx.fillStyle = col; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.94)'; roundRect(64, 214, 384, 272, 24); ctx.fill();
    ctx.strokeStyle = '#3899b8'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#1d5669'; ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SPRING', 256, 312); ctx.fillText('BLEND', 256, 366);
    ctx.fillStyle = '#d16083'; ctx.font = '600 22px system-ui, sans-serif'; ctx.fillText('WHOLE BEAN · 250g', 256, 424);
  } else if (style === 'pike') {
    ctx.fillStyle = '#f3efe6'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#184b3c'; ctx.fillRect(0, 0, 512, 118); ctx.fillRect(0, 690, 512, 78);
    ctx.strokeStyle = '#c5b89a'; ctx.lineWidth = 5; roundRect(42, 165, 428, 475, 10); ctx.stroke();
    ctx.fillStyle = '#184b3c'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('HOUSE', 256, 305); ctx.fillText('ROAST', 256, 368);
    ctx.fillStyle = '#6c5a45'; ctx.font = '600 24px system-ui, sans-serif'; ctx.fillText('MEDIUM ROAST · BALANCED', 256, 445);
    ctx.fillStyle = '#184b3c'; ctx.beginPath(); ctx.ellipse(256, 540, 32, 44, 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (style === 'copper') {
    const g = ctx.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, '#c47c60'); g.addColorStop(0.5, '#a85f44'); g.addColorStop(1, '#793d28');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = 'rgba(255,226,196,0.10)';
    for (let i = -3; i < 11; i++) {
      ctx.beginPath(); ctx.moveTo(i * 90, 0); ctx.lineTo(i * 90 + 36, 0); ctx.lineTo(i * 90 - 180, 768); ctx.lineTo(i * 90 - 216, 768); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#5a2b1c'; ctx.fillRect(0, 0, 512, 108);
    ctx.fillStyle = '#f5e9d9'; roundRect(44, 236, 424, 248, 12); ctx.fill();
    ctx.strokeStyle = '#c89a6a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#5a2b1c'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('ANTIGUA', 256, 330);
    ctx.font = '600 22px system-ui, sans-serif'; ctx.fillStyle = '#9c5238'; ctx.fillText('SINGLE ORIGIN · MEDIUM', 256, 385);
    ctx.fillText('COCOA & SOFT SPICE', 256, 424);
  } else if (style === 'ethiopia') {
    ctx.fillStyle = '#734130'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#4a261b'; ctx.fillRect(0, 0, 512, 115);
    ctx.fillStyle = '#d9a452'; ctx.fillRect(190, 145, 132, 540);
    ctx.fillStyle = '#3b1d14'; roundRect(62, 230, 388, 250, 14); ctx.fill();
    ctx.fillStyle = '#f6e6c8'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('HIGHLAND', 256, 330);
    ctx.fillStyle = '#e5b25d'; ctx.font = '600 22px system-ui, sans-serif'; ctx.fillText('SINGLE ORIGIN · FLORAL', 256, 390);
  } else if (style === 'verona') {
    ctx.fillStyle = '#332724'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#1e1513'; ctx.fillRect(0, 0, 512, 115);
    ctx.strokeStyle = '#c89b52'; ctx.lineWidth = 6; roundRect(48, 170, 416, 490, 14); ctx.stroke();
    ctx.fillStyle = '#e7d5b5'; ctx.beginPath(); ctx.arc(256, 515, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4f31'; ctx.beginPath(); ctx.arc(256, 515, 56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3e5cc'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('DARK ROAST', 256, 285);
    ctx.fillStyle = '#d4a65a'; ctx.font = '600 23px system-ui, sans-serif'; ctx.fillText('ROASTY & SWEET · 250g', 256, 344);
  } else if (style === 'espresso') {
    ctx.fillStyle = '#2b2322'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#181211'; ctx.fillRect(0, 0, 512, 115);
    ctx.fillStyle = '#c09058'; roundRect(72, 225, 368, 340, 18); ctx.fill();
    ctx.fillStyle = '#2b2322'; roundRect(92, 245, 328, 300, 12); ctx.fill();
    ctx.fillStyle = '#f2e6d5'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('ESPRESSO', 256, 365);
    ctx.fillStyle = '#d6a86e'; ctx.font = '600 22px system-ui, sans-serif'; ctx.fillText('INTENSE CARAMEL · 250g', 256, 430);
  } else if (style === 'iced') {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#edf7fc'); g.addColorStop(0.5, '#c6e5f5'); g.addColorStop(1, '#98cbe8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo((i % 3) * 180, Math.floor(i / 3) * 260);
      ctx.lineTo((i % 3) * 180 + 140, Math.floor(i / 3) * 260 + 80);
      ctx.lineTo((i % 3) * 180 + 40, Math.floor(i / 3) * 260 + 210); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#184b6b'; ctx.fillRect(0, 0, 512, 100);
    ctx.fillStyle = 'rgba(255,255,255,0.93)'; roundRect(54, 240, 404, 225, 16); ctx.fill();
    ctx.fillStyle = '#144463'; ctx.font = 'bold 46px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ICED', 256, 330); ctx.fillText('COFFEE', 256, 384);
  }
  // Soft vertical cylindrical highlight + heat-seal crimp
  const sheen = ctx.createLinearGradient(0, 0, 512, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.12)'); sheen.addColorStop(0.25, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(0.75, 'rgba(255,255,255,0.02)'); sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, 512, 34);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCapsuleBoxTexture(THREE, style) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  const palettes = {
    red:    { bg: '#d64933', band: '#f7ece4', accent: '#8e2415', text: '#6e1c10', label: 'ROAST 08', dots: 4 },
    yellow: { bg: '#e8a825', band: '#fcf5de', accent: '#9e6809', text: '#754d06', label: 'ROAST 06', dots: 3 },
    orange: { bg: '#df6b24', band: '#fae9dc', accent: '#8f3a08', text: '#6e2c05', label: 'ROAST 09', dots: 4 },
    dark:   { bg: '#282b30', band: '#e6e9ed', accent: '#565c66', text: '#1d2024', label: 'INTENSE 11', dots: 5 },
  };
  const p = palettes[style] || palettes.dark;
  ctx.fillStyle = p.bg; ctx.fillRect(0, 0, 256, 256);
  // Subtle flap crease & top bevel
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, 0, 256, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 240, 256, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 28); ctx.lineTo(242, 28); ctx.stroke();
  // Front cream band
  ctx.fillStyle = p.band; ctx.fillRect(18, 56, 220, 144);
  // Stylized 3D coffee capsule icon (neutral)
  const podGrad = ctx.createLinearGradient(104, 82, 152, 128);
  podGrad.addColorStop(0, p.bg); podGrad.addColorStop(1, p.accent);
  ctx.fillStyle = podGrad;
  ctx.beginPath(); ctx.moveTo(108, 124); ctx.lineTo(116, 86); ctx.lineTo(140, 86); ctx.lineTo(148, 124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.accent; ctx.fillRect(102, 124, 52, 6);
  // Intensity dots
  for (let d = 0; d < 5; d++) {
    ctx.fillStyle = d < p.dots ? p.accent : 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.arc(92 + d * 18, 148, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = p.text; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.label, 128, 184);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 250);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKraftTexture(THREE) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#c8a374'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(84,54,24,0.09)' : 'rgba(255,235,205,0.08)';
    ctx.fillRect((i * 73) % 256, (i * 131) % 256, 2 + (i % 2), 1 + (i % 2));
  }
  ctx.strokeStyle = 'rgba(72, 50, 28, 0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(185, 165, 36, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(185, 165, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(72, 50, 28, 0.58)'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('COLLECTION', 24, 62); ctx.fillText('CERAMIC MUG', 24, 82);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCityMugTexture(THREE) {
  const c = makeCanvas(512, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f6f1'; ctx.fillRect(0, 0, 512, 256);
  const blocks = [
    [30, 80, 55, 110, '#e3493b'], [95, 110, 48, 80, '#f4c430'], [155, 65, 42, 125, '#2b9e8f'],
    [215, 95, 65, 95, '#e87930'], [295, 75, 50, 115, '#e3493b'], [360, 105, 58, 85, '#f4c430'],
    [430, 80, 46, 110, '#2b9e8f'],
  ];
  for (const [x, y, w, h, col] of blocks) {
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f8f6f1'; ctx.beginPath(); ctx.arc(x + w / 2, y + 26, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2d6a4f'; ctx.fillRect(0, 198, 512, 22);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTerrazzoTexture(THREE) {
  const c = makeCanvas(768, 768), ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f0e8'; ctx.fillRect(0, 0, 768, 768);
  // Subtle mineral speckles
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = 'rgba(130,120,105,0.12)';
    ctx.fillRect((i * 113) % 768, (i * 197) % 768, 2, 2);
  }
  const cols = ['#252423', '#757168', '#cc8852', '#3d6656', '#b8b0a0', '#181a1b', '#d9a973'];
  for (let i = 0; i < 520; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = (i * 139 + (i % 7) * 29) % 768;
    const y = (i * 211 + (i % 5) * 31) % 768;
    const r = 5 + (i % 13);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r, y + (i % 7) - 3);
    ctx.lineTo(x + r * 0.7, y + r * 1.15);
    ctx.lineTo(x - r * 0.35, y + r * 0.8);
    ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.translate(384, 384); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#202020'; ctx.font = 'bold 38px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ROASTERY · 1971', 0, 14); ctx.restore();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWaveMarbleTexture(THREE) {
  const c = makeCanvas(768, 768), ctx = c.getContext('2d');
  ctx.fillStyle = '#eff5f2'; ctx.fillRect(0, 0, 768, 768);
  const cols = ['#0d523c', '#1e7d5d', '#4eb28c', '#9cdbc2', '#0b3d2d'];
  for (let k = 0; k < 32; k++) {
    ctx.strokeStyle = cols[k % cols.length];
    ctx.lineWidth = 10 + (k % 6) * 4;
    ctx.beginPath();
    for (let x = 0; x <= 768; x += 16) {
      const y = k * 25 + Math.sin(x * 0.018 + k * 0.65) * 36 + Math.cos(x * 0.009 - k * 0.8) * 18;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckerWaveTexture(THREE) {
  const c = makeCanvas(768, 768), ctx = c.getContext('2d');
  ctx.fillStyle = '#f5f5f3'; ctx.fillRect(0, 0, 768, 768);
  const cols = 16, rows = 16, cw = 768 / cols, rh = 768 / rows;
  ctx.fillStyle = '#181a1c';
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if ((r + col) % 2 === 0) {
        const dx = Math.sin(r * 0.55) * 18;
        ctx.fillRect(col * cw + dx, r * rh, cw + 1, rh + 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ---------- GEOMETRY HELPERS ----------

function createCoffeeBagGeometry(THREE, w, h, d) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 14, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i) + h / 2, z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / h));
    let zScale = t < 0.12 ? 0.92 + (t / 0.12) * 0.16 : t < 0.62 ? 1.08 - ((t - 0.12) / 0.50) * 0.22 : t < 0.84 ? 0.86 - ((t - 0.62) / 0.22) * 0.68 : 0.14;
    const nx = x / (w / 2);
    const puff = 1 + (1 - nx * nx) * 0.10 * Math.sin(t * Math.PI) * (t < 0.84 ? 1 : 0);
    const xScale = t < 0.08 ? 0.96 + (t / 0.08) * 0.04 : t > 0.86 ? 1.03 : 1.0;
    const nz = Math.abs(z / (d / 2));
    const gussetIndent = (Math.abs(nx) > 0.95 && nz < 0.5 && t > 0.1 && t < 0.82) ? 0.93 : 1.0;
    pos.setXYZ(i, x * xScale * gussetIndent, y, z * zScale * puff);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeTumbler(THREE, { rTop = 0.042, rBot = 0.031, h = 0.195, bodyMat, lidMat = null, strawMat = null, bandMat = null, emblem = false, woodLid = false }) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 28), bodyMat);
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  if (bandMat) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.02, rTop * 0.99, h * 0.24, 28), bandMat);
    band.position.y = h * 0.56; g.add(band);
  }
  if (emblem) {
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.002, 22), new THREE.MeshPhysicalMaterial({ color: 0xf6f6f2, roughness: 0.3, clearcoat: 0.5 }));
    badge.rotation.x = Math.PI / 2; badge.position.set(0, h * 0.52, rTop * 0.93); g.add(badge);
  }
  if (lidMat) {
    const lidH = woodLid ? 0.014 : 0.022;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.05, rTop * 1.03, lidH, 28), lidMat);
    lid.position.y = h + lidH / 2 - 0.002; lid.castShadow = true; g.add(lid);
  }
  if (strawMat) {
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.068, 12), strawMat);
    straw.position.set(0.006, h + 0.036, 0); straw.rotation.z = -0.10; g.add(straw);
  }
  return g;
}

function makeMug(THREE, { rTop = 0.046, rBot = 0.038, h = 0.088, outerMat, innerMat = null, handleSide = 1, wide = false }) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 28), outerMat);
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  if (innerMat) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.86, rTop * 0.86, 0.008, 24), innerMat);
    rim.position.y = h - 0.002; g.add(rim);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(wide ? h * 0.30 : h * 0.28, 0.0065, 12, 22, Math.PI), outerMat);
  handle.rotation.z = handleSide > 0 ? -Math.PI / 2 : Math.PI / 2;
  handle.position.set(handleSide * (rTop * 0.92), h * 0.50, 0); handle.castShadow = true; g.add(handle);
  return g;
}

// ---------- FULL SHELVING UNIT BUILDER (HIPERREAL PBR) ----------

export function buildEstanteriaCompletaStarbucks(THREE, options = {}) {
  const { capsulePreset = 'foto' } = options;
  const spec = FULL_SHELF_SPEC;

  const root = new THREE.Group();
  root.name = 'estanteria_completa_starbucks';

  // High-realism physical materials
  const steelMaps = makeBrushedSteelMaps(THREE);
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0x676c73, roughness: 0.34, metalness: 0.72,
    bumpMap: steelMaps.bumpMap, bumpScale: 0.0022, roughnessMap: steelMaps.roughnessMap,
    clearcoat: 0.14, clearcoatRoughness: 0.4,
  });
  const backMat = new THREE.MeshStandardMaterial({ color: 0x322d29, roughness: 0.88, metalness: 0.12 });

  const trayWoodMaps = makeWoodMaps(THREE, false);
  const woodTrayMat = new THREE.MeshPhysicalMaterial({
    map: trayWoodMaps.map, bumpMap: trayWoodMaps.bumpMap, bumpScale: 0.004,
    roughnessMap: trayWoodMaps.roughnessMap, roughness: 0.52, metalness: 0.02,
    clearcoat: 0.26, clearcoatRoughness: 0.36,
  });
  const doorWoodMaps = makeWoodMaps(THREE, true);
  const woodDoorMat = new THREE.MeshPhysicalMaterial({
    map: doorWoodMaps.map, bumpMap: doorWoodMaps.bumpMap, bumpScale: 0.0045,
    roughnessMap: doorWoodMaps.roughnessMap, roughness: 0.48, metalness: 0.02,
    clearcoat: 0.30, clearcoatRoughness: 0.32,
  });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe2a6, emissiveIntensity: 1.7, roughness: 0.15 });

  const addBox = (parent, w, h, d, x, y, z, mat, name) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    if (name) m.name = name; parent.add(m); return m;
  };

  const p = spec.postSize, totalW = spec.totalWidth, bayW = spec.bayWidth, D = spec.depth, H = spec.totalHeight;
  const innerBayW = bayW - p * 2 - 0.006, trayD = D - 0.02, bayCenters = [-bayW / 2, bayW / 2];

  // === 1. METALLIC FRAME ===
  const frameGroup = new THREE.Group(); frameGroup.name = 'estructura_metalica_completa'; root.add(frameGroup);
  const postXs = [-totalW / 2 + p / 2, -p / 2 - 0.002, p / 2 + 0.002, totalW / 2 - p / 2];
  const postZs = [-D / 2 + p / 2, D / 2 - p / 2];
  postXs.forEach((px, ix) => {
    postZs.forEach((pz, iz) => addBox(frameGroup, p, H, p, px, H / 2, pz, steelMat, `poste_${ix}_${iz}`));
    addBox(frameGroup, p, p, D - 2 * p, px, H - p / 2, 0, steelMat);
    addBox(frameGroup, p, p * 0.85, D - 2 * p, px, spec.legClearance + p * 0.42, 0, steelMat);
  });
  addBox(frameGroup, totalW, p, p, 0, H - p / 2, D / 2 - p / 2, steelMat, 'viga_superior_frontal');
  addBox(frameGroup, totalW, p, p, 0, H - p / 2, -D / 2 + p / 2, steelMat, 'viga_superior_trasera');
  addBox(frameGroup, totalW, p * 0.85, p, 0, spec.legClearance + p * 0.42, D / 2 - p / 2, steelMat);
  addBox(frameGroup, totalW, p * 0.85, p, 0, spec.legClearance + p * 0.42, -D / 2 + p / 2, steelMat);
  addBox(frameGroup, totalW - p * 0.5, H - spec.cabinetTopY - p, 0.010, 0, (H + spec.cabinetTopY) / 2 - p / 2, -D / 2 + 0.008, backMat);

  // === 2. LOWER OAK CABINETS (4 DOORS) ===
  const cabGroup = new THREE.Group(); cabGroup.name = 'armario_inferior_madera'; root.add(cabGroup);
  const cabBotY = spec.legClearance + p * 0.85, cabH = spec.cabinetTopY - cabBotY, cabCenterY = cabBotY + cabH / 2;
  const doorGap = 0.006, doorW = (innerBayW - doorGap * 3) / 2;
  bayCenters.forEach((bx, bi) => {
    const bayCab = new THREE.Group(); bayCab.name = bi === 0 ? 'armario_izquierdo' : 'armario_derecho'; cabGroup.add(bayCab);
    addBox(bayCab, innerBayW - 0.004, cabH - 0.006, D - 0.05, bx, cabCenterY, -0.012, woodTrayMat);
    addBox(bayCab, doorW, cabH - 0.008, 0.020, bx - doorW / 2 - doorGap / 2, cabCenterY, D / 2 - 0.018, woodDoorMat, 'puerta_izq');
    addBox(bayCab, doorW, cabH - 0.008, 0.020, bx + doorW / 2 + doorGap / 2, cabCenterY, D / 2 - 0.018, woodDoorMat, 'puerta_der');
  });

  // === 3. FIVE WOODEN TRAYS + LEDS ===
  spec.shelfYs.forEach((sy, idx) => {
    const railY = sy - spec.trayThickness - p * 0.36;
    addBox(frameGroup, totalW, p * 0.72, p * 0.85, 0, railY, D / 2 - p / 2, steelMat);
    addBox(frameGroup, totalW, p * 0.72, p * 0.85, 0, railY, -D / 2 + p / 2, steelMat);
    bayCenters.forEach((bx, bi) => {
      const tg = new THREE.Group(); tg.name = `bandeja_b${idx + 1}_${bi === 0 ? 'izq' : 'der'}`; root.add(tg);
      addBox(tg, innerBayW, spec.trayThickness, trayD, bx, sy - spec.trayThickness / 2, 0, woodTrayMat);
      addBox(tg, innerBayW, spec.trayLipHeight, spec.trayLipThick, bx, sy + spec.trayLipHeight / 2 - spec.trayThickness, trayD / 2 - spec.trayLipThick / 2, woodTrayMat);
      addBox(tg, innerBayW, spec.trayLipHeight, spec.trayLipThick, bx, sy + spec.trayLipHeight / 2 - spec.trayThickness, -trayD / 2 + spec.trayLipThick / 2, woodTrayMat);
      addBox(tg, spec.trayLipThick, spec.trayLipHeight, trayD - 2 * spec.trayLipThick, bx - innerBayW / 2 + spec.trayLipThick / 2, sy + spec.trayLipHeight / 2 - spec.trayThickness, 0, woodTrayMat);
      addBox(tg, spec.trayLipThick, spec.trayLipHeight, trayD - 2 * spec.trayLipThick, bx + innerBayW / 2 - spec.trayLipThick / 2, sy + spec.trayLipHeight / 2 - spec.trayThickness, 0, woodTrayMat);
      const ledY = idx === 0 ? (H - p - 0.006) : (spec.shelfYs[idx - 1] - spec.trayThickness - p * 0.72 - 0.005);
      const led = new THREE.Mesh(new THREE.BoxGeometry(innerBayW - 0.05, 0.010, 0.014), ledMat);
      led.position.set(bx, ledY, D / 2 - p - 0.016); frameGroup.add(led);
    });
  });

  // Helper para etiquetar cada producto individual con metadatos SKU reales del planograma demo
  let productCount = 0;
  const tagProduct = (obj, info) => {
    productCount++;
    obj.name = info.sku;
    obj.userData.product = {
      sku: info.sku,
      nombre: info.nombre,
      categoria: info.categoria,
      balda: info.balda,
      zona: info.zona,
      posicion: info.posicion,
      acabado: info.acabado,
      dimensionesCm: info.dimensionesCm,
      unidadesBloque: info.unidadesBloque,
      planograma: 'Planograma demo · alsea-sbux-021',
    };
    return obj;
  };

  // === BALDA 1: COFFEE BAGS (CRINKLE BUMP + FOIL/PAPER ROUGHNESS) + CAPSULE BOXES ===
  const y1 = spec.shelfYs[0];
  const b1Group = new THREE.Group(); b1Group.name = 'balda_1_superior'; root.add(b1Group);
  const bagCrinkle = makeBagCrinkleMaps(THREE);
  const bagSideColors = { pastel: 0x8fd6e8, pike: 0xebe6db, copper: 0x9b563c, ethiopia: 0x623526, verona: 0x2b201d, espresso: 0x221b1a, iced: 0xb7ddf2 };
  const bagNames = {
    pastel: 'Bolsa café en grano · Spring Blend (250 g)',
    pike: 'Bolsa café en grano · House Roast medio (250 g)',
    copper: 'Bolsa café en grano · Antigua origen único (250 g)',
    ethiopia: 'Bolsa café en grano · Highland floral (250 g)',
    verona: 'Bolsa café en grano · Dark Roast intenso (250 g)',
    espresso: 'Bolsa café en grano · Espresso caramelo (250 g)',
    iced: 'Bolsa café en grano · Iced Coffee Blend (250 g)',
  };
  const bagMats = {};
  for (const s of Object.keys(bagSideColors)) {
    const fMat = new THREE.MeshPhysicalMaterial({
      map: makeBagTexture(THREE, s), bumpMap: bagCrinkle.bumpMap, bumpScale: 0.0045,
      roughnessMap: bagCrinkle.roughnessMap, roughness: 0.60, metalness: 0.08, sheen: 0.18,
    });
    const sMat = new THREE.MeshPhysicalMaterial({ color: bagSideColors[s], bumpMap: bagCrinkle.bumpMap, bumpScale: 0.003, roughness: 0.58, metalness: 0.06 });
    bagMats[s] = [sMat, sMat, sMat, sMat, fMat, sMat];
  }
  const bagGeo = createCoffeeBagGeometry(THREE, 0.088, 0.236, 0.066);

  const leftBagSpecs = ['pastel', 'pike', 'pastel', 'copper', 'copper', 'copper', 'copper', 'ethiopia'];
  const leftStart = -bayW + p + spec.trayLipThick + 0.022;
  const leftSpan = innerBayW - 2 * spec.trayLipThick - 0.044;
  const leftStep = (leftSpan - 0.088) / (leftBagSpecs.length - 1);
  leftBagSpecs.forEach((st, i) => {
    const m = new THREE.Mesh(bagGeo, bagMats[st]);
    m.position.set(leftStart + 0.044 + i * leftStep, y1 + 0.001, 0.065 + (i % 2 ? -0.003 : 0.003));
    m.rotation.y = (i % 2 ? -0.02 : 0.02); m.castShadow = true; m.receiveShadow = true;
    tagProduct(m, {
      sku: `SBX021-B1I-0${i + 1}`,
      nombre: bagNames[st],
      categoria: 'Café en grano',
      balda: 1,
      zona: 'Módulo izquierdo',
      posicion: `Posición ${i + 1} de 8 (fila frontal)`,
      acabado: 'Foil/papel mate con micro-relieve y etiqueta satinada',
      dimensionesCm: '8,8 × 23,6 × 6,6 cm',
      unidadesBloque: '8 bolsas en módulo izq.',
    });
    b1Group.add(m);
  });

  const rightBagSpecs = ['verona', 'espresso', 'iced', 'iced'];
  const rightStart = p + 0.002 + spec.trayLipThick + 0.016, rBagW = 0.088, rBagGap = 0.008;
  rightBagSpecs.forEach((st, i) => {
    const m = new THREE.Mesh(bagGeo, bagMats[st]);
    m.position.set(rightStart + rBagW / 2 + i * (rBagW + rBagGap), y1 + 0.001, 0.065 + (i % 2 ? -0.003 : 0.003));
    m.rotation.y = (i % 2 ? -0.015 : 0.015); m.castShadow = true; m.receiveShadow = true;
    tagProduct(m, {
      sku: `SBX021-B1D-0${i + 1}`,
      nombre: bagNames[st],
      categoria: 'Café en grano',
      balda: 1,
      zona: 'Módulo derecho',
      posicion: `Posición ${i + 1} de 4 (izquierda de cápsulas)`,
      acabado: 'Foil/papel mate con micro-relieve y etiqueta satinada',
      dimensionesCm: '8,8 × 23,6 × 6,6 cm',
      unidadesBloque: '4 bolsas en módulo der.',
    });
    b1Group.add(m);
  });

  const cols = CAPSULE_PRESETS[capsulePreset] || CAPSULE_PRESETS.foto;
  const totalBoxesExpected = cols.reduce((acc, c) => acc + c.h, 0);
  const boxSideColors = { red: 0xc23e2a, yellow: 0xd9981c, orange: 0xcc5e1b, dark: 0x25282c };
  const boxNames = {
    red: 'Caja cápsulas café · Tueste Rojo (Intensidad 08)',
    yellow: 'Caja cápsulas café · Tueste Dorado (Intensidad 06)',
    orange: 'Caja cápsulas café · Tueste Naranja (Intensidad 09)',
    dark: 'Caja cápsulas café · Tueste Intenso Oscuro (11)',
  };
  const boxMats = {};
  for (const s of Object.keys(boxSideColors)) {
    const fMat = new THREE.MeshPhysicalMaterial({ map: makeCapsuleBoxTexture(THREE, s), roughness: 0.36, metalness: 0.05, clearcoat: 0.24, clearcoatRoughness: 0.28 });
    const sMat = new THREE.MeshPhysicalMaterial({ color: boxSideColors[s], roughness: 0.42, metalness: 0.04, clearcoat: 0.18, clearcoatRoughness: 0.35 });
    boxMats[s] = [sMat, sMat, sMat, sMat, fMat, sMat];
  }
  const bagsEndX = rightStart + 4 * rBagW + 3 * rBagGap + 0.014;
  const rightEndX = bayW - p - spec.trayLipThick - 0.014;
  const colPitch = (rightEndX - bagsEndX) / cols.length;
  const boxW = Math.min(0.041, colPitch - 0.0018), boxH = 0.044, boxD = 0.135;
  const boxGeo = new THREE.BoxGeometry(boxW, boxH - 0.0014, boxD);
  let totalCapsuleBoxes = 0;
  cols.forEach((col, ci) => {
    const cx = bagsEndX + colPitch * (ci + 0.5);
    for (let row = 0; row < col.h; row++) {
      const m = new THREE.Mesh(boxGeo, boxMats[col.style]);
      m.position.set(cx, y1 + boxH * (row + 0.5), 0.036); m.castShadow = true; m.receiveShadow = true;
      tagProduct(m, {
        sku: `SBX021-B1C-C${String(ci + 1).padStart(2, '0')}-F${row + 1}`,
        nombre: boxNames[col.style],
        categoria: 'Cápsulas',
        balda: 1,
        zona: `Bloque cápsulas (${cols.length} cols · ${totalBoxesExpected} cajas)`,
        posicion: `Columna ${ci + 1} de ${cols.length}, fila ${row + 1} de ${col.h}`,
        acabado: 'Cartoncillo satinado con clearcoat y relieve de solapa',
        dimensionesCm: `${(boxW * 100).toFixed(1).replace('.', ',')} × 4,4 × 13,5 cm`,
        unidadesBloque: `${col.h} en columna · ${totalBoxesExpected} en bloque`,
      });
      b1Group.add(m); totalCapsuleBoxes++;
    }
  });

  // === BALDA 2: PHYSICAL ACRYLIC TUMBLERS + KRAFT + LIME CITY BOXES ===
  const y2 = spec.shelfYs[1];
  const b2Group = new THREE.Group(); b2Group.name = 'balda_2_regalo_ciudad'; root.add(b2Group);
  const clearAcrylicMat = new THREE.MeshPhysicalMaterial({ color: 0xf0f7fa, transparent: true, opacity: 0.38, roughness: 0.06, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.04, ior: 1.49, reflectivity: 0.95 });
  const coralLidMat = new THREE.MeshPhysicalMaterial({ color: 0xd9453d, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.18 });
  const cityLinerMat = new THREE.MeshPhysicalMaterial({ map: makeCityMugTexture(THREE), roughness: 0.18, clearcoat: 0.88, clearcoatRoughness: 0.10 });
  const kraftMat = new THREE.MeshStandardMaterial({ map: makeKraftTexture(THREE), roughness: 0.86 });
  const limeMat = new THREE.MeshPhysicalMaterial({ color: 0x48d643, roughness: 0.44, clearcoat: 0.15, clearcoatRoughness: 0.4 });
  const whiteCeramicMat = new THREE.MeshPhysicalMaterial({ color: 0xf8f6f1, roughness: 0.15, clearcoat: 0.92, clearcoatRoughness: 0.08 });

  const makeClearCoralTumbler = (x, z, sku, zona, pos, units) => {
    const tg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.033, 0.215, 26), clearAcrylicMat); outer.position.y = 0.1075; tg.add(outer);
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.029, 0.075, 24), cityLinerMat); liner.position.y = 0.042; tg.add(liner);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.039, 0.022, 26), coralLidMat); lid.position.y = 0.224; lid.castShadow = true; tg.add(lid);
    tg.position.set(x, y2, z);
    tagProduct(tg, {
      sku, nombre: 'Vaso acrílico ciudad · Tapa rojo coral', categoria: 'Vasos acrílicos',
      balda: 2, zona, posicion: pos, acabado: 'Acrílico translúcido IOR 1.49 clearcoat + tapa lacada',
      dimensionesCm: '8,0 × 23,5 × 8,0 cm', unidadesBloque: units,
    });
    b2Group.add(tg);
  };
  const makeLimeDisplayBox = (x, y, z, sku, zona, pos, units) => {
    const g = new THREE.Group(), w = 0.145, h = 0.112, d = 0.115, t = 0.010;
    addBox(g, w, t, d, 0, t / 2, 0, limeMat); addBox(g, w, t, d, 0, h - t / 2, 0, limeMat);
    addBox(g, t, h, d, -w / 2 + t / 2, h / 2, 0, limeMat); addBox(g, t, h, d, w / 2 - t / 2, h / 2, 0, limeMat);
    addBox(g, w, h, t, 0, h / 2, -d / 2 + t / 2, limeMat);
    const mug = makeMug(THREE, { rTop: 0.040, rBot: 0.036, h: 0.082, outerMat: cityLinerMat, innerMat: whiteCeramicMat, handleSide: 1 });
    mug.position.set(-0.008, t, 0.006); g.add(mug); g.position.set(x, y, z);
    tagProduct(g, {
      sku, nombre: 'Estuche expositor verde lima · Taza ciudad', categoria: 'Cerámica / Tazas',
      balda: 2, zona, posicion: pos, acabado: 'Cerámica esmaltada clearcoat en estuche cartón satinado',
      dimensionesCm: '14,5 × 11,2 × 11,5 cm', unidadesBloque: units,
    });
    b2Group.add(g);
  };
  const makeKraftBox = (w, h, d, x, y, z, sku, zona, pos, units) => {
    const m = addBox(b2Group, w, h, d, x, y, z, kraftMat);
    tagProduct(m, {
      sku, nombre: 'Caja regalo kraft · Colección cerámica', categoria: 'Estuches / Regalo',
      balda: 2, zona, posicion: pos, acabado: 'Cartón kraft mate texturizado con sello neutro',
      dimensionesCm: `${(w * 100).toFixed(1).replace('.', ',')} × ${(h * 100).toFixed(1).replace('.', ',')} × ${(d * 100).toFixed(1).replace('.', ',')} cm`,
      unidadesBloque: units,
    });
  };

  [-0.81, -0.73, -0.65].forEach((x, i) => makeClearCoralTumbler(x, 0.06 - i * 0.015, `SBX021-B2I-0${i + 1}`, 'Módulo izquierdo', `Izquierda · vaso ${i + 1} de 3`, '5 vasos acrílicos en módulo izq.'));
  makeKraftBox(0.155, 0.105, 0.125, -0.51, y2 + 0.0525, 0.06, 'SBX021-B2I-K01', 'Módulo izquierdo', 'Base centro-izq.', '3 cajas kraft en módulo izq.');
  makeKraftBox(0.155, 0.105, 0.125, -0.34, y2 + 0.0525, -0.05, 'SBX021-B2I-K02', 'Módulo izquierdo', 'Fondo centro', '3 cajas kraft en módulo izq.');
  makeKraftBox(0.155, 0.105, 0.125, -0.25, y2 + 0.0525, 0.06, 'SBX021-B2I-K03', 'Módulo izquierdo', 'Base centro-der.', '3 cajas kraft en módulo izq.');
  makeLimeDisplayBox(-0.37, y2, 0.065, 'SBX021-B2I-L01', 'Módulo izquierdo', 'Nivel inferior centro', '3 estuches verde lima en módulo izq.');
  makeLimeDisplayBox(-0.42, y2 + 0.106, 0.02, 'SBX021-B2I-L02', 'Módulo izquierdo', 'Nivel superior izq.', '3 estuches verde lima en módulo izq.');
  makeLimeDisplayBox(-0.26, y2 + 0.106, 0.03, 'SBX021-B2I-L03', 'Módulo izquierdo', 'Nivel superior der.', '3 estuches verde lima en módulo izq.');
  [-0.145, -0.075].forEach((x, i) => makeClearCoralTumbler(x, 0.07, `SBX021-B2I-0${i + 4}`, 'Módulo izquierdo', `Derecha · vaso ${i + 1} de 2`, '5 vasos acrílicos en módulo izq.'));

  [0.085, 0.16, 0.23].forEach((x, i) => makeClearCoralTumbler(x, 0.07 - i * 0.018, `SBX021-B2D-0${i + 1}`, 'Módulo derecho', `Izquierda · vaso ${i + 1} de 3`, '6 vasos acrílicos en módulo der.'));
  makeKraftBox(0.145, 0.105, 0.12, 0.34, y2 + 0.0525, 0.06, 'SBX021-B2D-K01', 'Módulo derecho', 'Base centro-izq.', '3 cajas kraft en módulo der.');
  makeKraftBox(0.145, 0.105, 0.12, 0.37, y2 + 0.158, -0.02, 'SBX021-B2D-K02', 'Módulo derecho', 'Nivel superior izq.', '3 cajas kraft en módulo der.');
  makeLimeDisplayBox(0.47, y2, 0.065, 'SBX021-B2D-L01', 'Módulo derecho', 'Nivel inferior centro', '2 estuches verde lima en módulo der.');
  makeKraftBox(0.145, 0.105, 0.12, 0.60, y2 + 0.0525, 0.06, 'SBX021-B2D-K03', 'Módulo derecho', 'Base centro-der.', '3 cajas kraft en módulo der.');
  makeLimeDisplayBox(0.58, y2 + 0.106, 0.02, 'SBX021-B2D-L02', 'Módulo derecho', 'Nivel superior der.', '2 estuches verde lima en módulo der.');
  [0.71, 0.785, 0.855].forEach((x, i) => makeClearCoralTumbler(x, 0.065 - (i === 1 ? 0.02 : 0), `SBX021-B2D-0${i + 4}`, 'Módulo derecho', `Derecha · vaso ${i + 1} de 3`, '6 vasos acrílicos en módulo der.'));

  // === BALDA 3: GLAZED ORANGE CERAMIC + METALLIC EMERALD + DIMPLED DARK GREEN MUGS ===
  const y3 = spec.shelfYs[2];
  const b3Group = new THREE.Group(); b3Group.name = 'balda_3_naranja_y_verde'; root.add(b3Group);
  const orangeCeramicMat = new THREE.MeshPhysicalMaterial({ color: 0xf26c22, roughness: 0.16, clearcoat: 0.94, clearcoatRoughness: 0.08 });
  const darkEmeraldMat = new THREE.MeshPhysicalMaterial({ color: 0x0f4d3a, roughness: 0.26, metalness: 0.45, clearcoat: 0.60, clearcoatRoughness: 0.16 });
  const ribbedEmeraldMat = new THREE.MeshPhysicalMaterial({ color: 0x137253, roughness: 0.22, metalness: 0.62, bumpMap: makeRibbedMetalBump(THREE), bumpScale: 0.004, clearcoat: 0.50, clearcoatRoughness: 0.18 });
  const dimpledGreenMat = new THREE.MeshPhysicalMaterial({ color: 0x1b5241, roughness: 0.24, bumpMap: makeDimpledCeramicBump(THREE), bumpScale: 0.0085, clearcoat: 0.88, clearcoatRoughness: 0.12 });
  const greenStrawMat = new THREE.MeshPhysicalMaterial({ color: 0x177a57, roughness: 0.28, clearcoat: 0.4 });
  const goldTrimMat = new THREE.MeshPhysicalMaterial({ color: 0xd4aa5c, roughness: 0.22, metalness: 0.85, clearcoat: 0.3 });

  [[-0.78, 0.07], [-0.65, 0.07], [-0.52, 0.07], [-0.74, -0.05], [-0.61, -0.05], [-0.48, -0.05]].forEach(([x, z], i) => {
    const mug = makeMug(THREE, { rTop: 0.054, rBot: 0.038, h: 0.078, outerMat: orangeCeramicMat, innerMat: whiteCeramicMat, handleSide: i % 2 ? 1 : -1, wide: true });
    mug.position.set(x, y3, z);
    tagProduct(mug, {
      sku: `SBX021-B3I-0${i + 1}`,
      nombre: 'Taza cerámica ancha naranja · Interior blanco',
      categoria: 'Cerámica / Tazas', balda: 3, zona: 'Módulo izquierdo',
      posicion: `Fila ${i < 3 ? 'frontal' : 'trasera'}, unidad ${(i % 3) + 1} de 3`,
      acabado: 'Cerámica esmaltada clearcoat 0.94',
      dimensionesCm: '10,8 × 7,8 × 10,8 cm', unidadesBloque: '6 tazas naranjas en módulo izq.',
    });
    b3Group.add(mug);
  });
  [
    { x: -0.37, z: 0.06, rT: 0.044, rB: 0.031, h: 0.20, mat: darkEmeraldMat, straw: true, nom: 'Tumbler verde bosque con pajita', acab: 'Acero lacado satinado clearcoat' },
    { x: -0.28, z: 0.065, rT: 0.038, rB: 0.036, h: 0.215, mat: ribbedEmeraldMat, straw: false, nom: 'Termo metálico esmeralda acanalado', acab: 'Acero inoxidable acanalado metálico' },
    { x: -0.20, z: 0.06, rT: 0.036, rB: 0.033, h: 0.19, mat: darkEmeraldMat, straw: false, nom: 'Termo compacto verde bosque', acab: 'Acero lacado satinado clearcoat' },
    { x: -0.12, z: 0.055, rT: 0.044, rB: 0.031, h: 0.205, mat: darkEmeraldMat, straw: true, nom: 'Tumbler verde bosque con pajita', acab: 'Acero lacado satinado clearcoat' },
    { x: -0.31, z: -0.05, rT: 0.038, rB: 0.035, h: 0.21, mat: ribbedEmeraldMat, straw: false, nom: 'Termo metálico esmeralda acanalado', acab: 'Acero inoxidable acanalado metálico' },
    { x: -0.17, z: -0.05, rT: 0.040, rB: 0.032, h: 0.20, mat: darkEmeraldMat, straw: true, nom: 'Tumbler verde bosque con pajita', acab: 'Acero lacado satinado clearcoat' },
  ].forEach((t, i) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.mat, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    tagProduct(cup, {
      sku: `SBX021-B3I-${String(i + 7).padStart(2, '0')}`,
      nombre: t.nom, categoria: 'Termos y botellas', balda: 3, zona: 'Módulo izquierdo',
      posicion: `Bloque verde · unidad ${i + 1} de 6`, acabado: t.acab,
      dimensionesCm: `${(t.rT * 200).toFixed(1).replace('.', ',')} × ${(t.h * 100).toFixed(1).replace('.', ',')} × ${(t.rT * 200).toFixed(1).replace('.', ',')} cm`,
      unidadesBloque: '6 tumblers/termos verdes en módulo izq.',
    });
    b3Group.add(cup);
  });
  [
    { x: 0.11, z: 0.065, rT: 0.044, rB: 0.031, h: 0.205, mat: darkEmeraldMat, straw: true, nom: 'Tumbler verde bosque con pajita', acab: 'Acero lacado satinado clearcoat' },
    { x: 0.20, z: 0.06, rT: 0.036, rB: 0.033, h: 0.19, mat: ribbedEmeraldMat, straw: false, nom: 'Termo metálico esmeralda acanalado', acab: 'Acero inoxidable acanalado metálico' },
    { x: 0.28, z: 0.06, rT: 0.038, rB: 0.036, h: 0.215, mat: ribbedEmeraldMat, straw: false, nom: 'Termo metálico esmeralda alto', acab: 'Acero inoxidable acanalado metálico' },
  ].forEach((t, i) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.mat, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    tagProduct(cup, {
      sku: `SBX021-B3D-0${i + 1}`, nombre: t.nom, categoria: 'Termos y botellas',
      balda: 3, zona: 'Módulo derecho', posicion: `Izquierda · unidad ${i + 1} de 3`, acabado: t.acab,
      dimensionesCm: `${(t.rT * 200).toFixed(1).replace('.', ',')} × ${(t.h * 100).toFixed(1).replace('.', ',')} × ${(t.rT * 200).toFixed(1).replace('.', ',')} cm`,
      unidadesBloque: '7 tumblers/termos verdes en módulo der.',
    });
    b3Group.add(cup);
  });
  const gMug1 = makeMug(THREE, { rTop: 0.049, rBot: 0.046, h: 0.088, outerMat: dimpledGreenMat, handleSide: 1, wide: true }); gMug1.position.set(0.41, y3, 0.06);
  tagProduct(gMug1, { sku: 'SBX021-B3D-04', nombre: 'Taza redonda verde bosque texturizada', categoria: 'Cerámica / Tazas', balda: 3, zona: 'Módulo derecho', posicion: 'Centro · base de pila (1 de 2)', acabado: 'Cerámica esmaltada clearcoat con relieve dimpled', dimensionesCm: '9,8 × 8,8 × 9,8 cm', unidadesBloque: '2 tazas texturizadas apiladas' });
  b3Group.add(gMug1);
  const gMug2 = makeMug(THREE, { rTop: 0.047, rBot: 0.044, h: 0.085, outerMat: dimpledGreenMat, handleSide: 1, wide: true }); gMug2.position.set(0.41, y3 + 0.088, 0.045);
  tagProduct(gMug2, { sku: 'SBX021-B3D-05', nombre: 'Taza redonda verde bosque texturizada', categoria: 'Cerámica / Tazas', balda: 3, zona: 'Módulo derecho', posicion: 'Centro · superior de pila (2 de 2)', acabado: 'Cerámica esmaltada clearcoat con relieve dimpled', dimensionesCm: '9,4 × 8,5 × 9,4 cm', unidadesBloque: '2 tazas texturizadas apiladas' });
  b3Group.add(gMug2);
  [
    { x: 0.56, z: 0.06, rT: 0.036, rB: 0.034, h: 0.22, mat: ribbedEmeraldMat, lid: goldTrimMat, straw: false, nom: 'Termo alto esmeralda · Tapa dorada', acab: 'Acero inoxidable acanalado + remate latón dorado' },
    { x: 0.65, z: 0.03, rT: 0.036, rB: 0.034, h: 0.22, mat: darkEmeraldMat, lid: goldTrimMat, straw: false, nom: 'Termo alto verde bosque · Tapa dorada', acab: 'Acero lacado satinado + remate latón dorado' },
    { x: 0.74, z: 0.065, rT: 0.045, rB: 0.031, h: 0.205, mat: darkEmeraldMat, lid: darkEmeraldMat, straw: true, nom: 'Tumbler verde bosque con pajita', acab: 'Acero lacado satinado clearcoat' },
    { x: 0.82, z: -0.02, rT: 0.042, rB: 0.031, h: 0.20, mat: ribbedEmeraldMat, lid: ribbedEmeraldMat, straw: true, nom: 'Tumbler esmeralda acanalado con pajita', acab: 'Acero inoxidable acanalado metálico' },
  ].forEach((t, i) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.lid, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    tagProduct(cup, {
      sku: `SBX021-B3D-0${i + 6}`, nombre: t.nom, categoria: 'Termos y botellas',
      balda: 3, zona: 'Módulo derecho', posicion: `Derecha · unidad ${i + 1} de 4`, acabado: t.acab,
      dimensionesCm: `${(t.rT * 200).toFixed(1).replace('.', ',')} × ${(t.h * 100).toFixed(1).replace('.', ',')} × ${(t.rT * 200).toFixed(1).replace('.', ',')} cm`,
      unidadesBloque: '7 tumblers/termos verdes en módulo der.',
    });
    b3Group.add(cup);
  });

  // === BALDA 4 & 5: HIGH-RES TERRAZZO, FLUID MARBLE, MATTE RUBBER BLACK + SILICONE GREEN, CHECKERBOARD ===
  const y4 = spec.shelfYs[3], y5 = spec.shelfYs[4];
  const b4Group = new THREE.Group(); b4Group.name = 'balda_4_terrazzo_y_graficos'; root.add(b4Group);
  const b5Group = new THREE.Group(); b5Group.name = 'balda_5_inferior'; root.add(b5Group);

  const terrazzoMat = new THREE.MeshPhysicalMaterial({ map: makeTerrazzoTexture(THREE), roughness: 0.26, clearcoat: 0.72, clearcoatRoughness: 0.14 });
  const waveMat = new THREE.MeshPhysicalMaterial({ map: makeWaveMarbleTexture(THREE), roughness: 0.18, clearcoat: 0.88, clearcoatRoughness: 0.10 });
  const checkerMat = new THREE.MeshPhysicalMaterial({ map: makeCheckerWaveTexture(THREE), roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.18 });
  const matteBlackMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1d1f, roughness: 0.68, metalness: 0.08, sheen: 0.24 });
  const matteBlackCeramicMat = new THREE.MeshPhysicalMaterial({ color: 0x1e2022, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.28 });
  const brightGreenMat = new THREE.MeshPhysicalMaterial({ color: 0x14b866, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const clearMintMat = new THREE.MeshPhysicalMaterial({ color: 0xdcf0e8, transparent: true, opacity: 0.40, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.04, ior: 1.49 });
  const blackStrawMat = new THREE.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.35 });
  const bambooLidMat = new THREE.MeshPhysicalMaterial({ color: 0xc5965d, roughness: 0.45, clearcoat: 0.22, clearcoatRoughness: 0.35 });
  const creamCeramicMat = new THREE.MeshPhysicalMaterial({ color: 0xf6eee2, roughness: 0.16, clearcoat: 0.90, clearcoatRoughness: 0.09 });

  // Balda 4 Left
  [-0.79, -0.69].forEach((x, i) => {
    const t = makeTumbler(THREE, { rTop: 0.044, rBot: 0.031, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); t.position.set(x, y4, 0.065 - i * 0.025);
    tagProduct(t, { sku: `SBX021-B4I-0${i + 1}`, nombre: 'Vaso terrazzo con tapa negra y pajita', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo izquierdo', posicion: `Izquierda · vaso ${i + 1} de 2`, acabado: 'Acabado terrazzo satinado clearcoat + tapa goma mate', dimensionesCm: '8,8 × 18,5 × 8,8 cm', unidadesBloque: '2 vasos terrazzo en balda 4 izq.' });
    b4Group.add(t);
  });
  [-0.57, -0.50].forEach((x, i) => {
    const t = makeTumbler(THREE, { rTop: 0.034, rBot: 0.034, h: 0.18, bodyMat: darkEmeraldMat, lidMat: darkEmeraldMat }); t.position.set(x, y4, -0.05);
    tagProduct(t, { sku: `SBX021-B4I-0${i + 3}`, nombre: 'Termo cilíndrico verde bosque', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo izquierdo', posicion: `Fondo centro · unidad ${i + 1} de 2`, acabado: 'Acero lacado satinado clearcoat', dimensionesCm: '6,8 × 18,0 × 6,8 cm', unidadesBloque: '2 termos verdes al fondo' });
    b4Group.add(t);
  });
  [[-0.55, 0.075, 0.068], [-0.47, 0.075, 0.068], [-0.39, 0.065, 0.095], [-0.43, -0.01, 0.095]].forEach(([x, z, mh], i) => {
    const m = makeMug(THREE, { rTop: mh > 0.08 ? 0.045 : 0.033, rBot: mh > 0.08 ? 0.036 : 0.027, h: mh, outerMat: whiteCeramicMat, innerMat: brightGreenMat, handleSide: 1 }); m.position.set(x, y4, z);
    const small = mh < 0.08;
    tagProduct(m, { sku: `SBX021-B4I-0${i + 5}`, nombre: small ? 'Taza espresso blanca · Interior verde' : 'Taza mediana blanca · Interior verde', categoria: 'Cerámica / Tazas', balda: 4, zona: 'Módulo izquierdo', posicion: `Centro · unidad ${i + 1} de 4`, acabado: 'Cerámica blanca esmaltada clearcoat 0.92', dimensionesCm: small ? '6,6 × 6,8 × 6,6 cm' : '9,0 × 9,5 × 9,0 cm', unidadesBloque: '4 tazas blancas/verdes en centro' });
    b4Group.add(m);
  });
  const b4t1 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.175, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat }); b4t1.position.set(-0.28, y4, 0.065);
  tagProduct(b4t1, { sku: 'SBX021-B4I-09', nombre: 'Termo negro mate · Banda silicona verde', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo izquierdo', posicion: 'Derecha · posición 1 de 3', acabado: 'Recubrimiento goma mate + banda silicona verde', dimensionesCm: '7,2 × 17,5 × 7,2 cm', unidadesBloque: '11 artículos en balda 4 izq.' }); b4Group.add(b4t1);
  const b4t2 = makeTumbler(THREE, { rTop: 0.038, rBot: 0.032, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true }); b4t2.position.set(-0.19, y4, 0.065);
  tagProduct(b4t2, { sku: 'SBX021-B4I-10', nombre: 'Termo negro mate · Tapa verde brillante', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo izquierdo', posicion: 'Derecha · posición 2 de 3', acabado: 'Recubrimiento goma mate + tapa lacada verde', dimensionesCm: '7,6 × 16,5 × 7,6 cm', unidadesBloque: '11 artículos en balda 4 izq.' }); b4Group.add(b4t2);
  const b4w = makeTumbler(THREE, { rTop: 0.041, rBot: 0.031, h: 0.155, bodyMat: waveMat, lidMat: whiteCeramicMat }); b4w.position.set(-0.10, y4, 0.065);
  tagProduct(b4w, { sku: 'SBX021-B4I-11', nombre: 'Vaso marmolado ondas verde/blanco', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo izquierdo', posicion: 'Extremo derecho (3 de 3)', acabado: 'Acabado marmolado esmaltado clearcoat 0.88', dimensionesCm: '8,2 × 15,5 × 8,2 cm', unidadesBloque: '11 artículos en balda 4 izq.' }); b4Group.add(b4w);

  // Balda 4 Right
  const b4r1 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.029, h: 0.165, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat }); b4r1.position.set(0.11, y4, 0.07);
  tagProduct(b4r1, { sku: 'SBX021-B4D-01', nombre: 'Vaso acrílico transparente con pajita', categoria: 'Vasos acrílicos', balda: 4, zona: 'Módulo derecho', posicion: 'Extremo izquierdo', acabado: 'Acrílico translúcido IOR 1.49 clearcoat 1.0', dimensionesCm: '8,0 × 16,5 × 8,0 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r1);
  const b4r2 = makeTumbler(THREE, { rTop: 0.035, rBot: 0.033, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat }); b4r2.position.set(0.19, y4, 0.01);
  tagProduct(b4r2, { sku: 'SBX021-B4D-02', nombre: 'Termo alto negro mate minimal', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Izquierda · fondo', acabado: 'Recubrimiento goma mate tacto suave', dimensionesCm: '7,0 × 19,5 × 7,0 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r2);
  const b4r3 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.19, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); b4r3.position.set(0.27, y4, 0.07);
  tagProduct(b4r3, { sku: 'SBX021-B4D-03', nombre: 'Vaso terrazzo con tapa negra y pajita', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Izquierda · frente', acabado: 'Acabado terrazzo satinado clearcoat + tapa mate', dimensionesCm: '8,6 × 19,0 × 8,6 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r3);
  const bm1 = makeMug(THREE, { rTop: 0.042, rBot: 0.038, h: 0.095, outerMat: matteBlackCeramicMat, handleSide: 1 }); bm1.position.set(0.38, y4, 0.06);
  tagProduct(bm1, { sku: 'SBX021-B4D-04', nombre: 'Taza cerámica negro mate', categoria: 'Cerámica / Tazas', balda: 4, zona: 'Módulo derecho', posicion: 'Centro · base de pila (1 de 2)', acabado: 'Cerámica negro mate satinado clearcoat 0.35', dimensionesCm: '8,4 × 9,5 × 8,4 cm', unidadesBloque: '2 tazas negras apiladas' }); b4Group.add(bm1);
  const bm2 = makeMug(THREE, { rTop: 0.042, rBot: 0.038, h: 0.095, outerMat: matteBlackCeramicMat, handleSide: 1 }); bm2.position.set(0.38, y4 + 0.095, -0.01);
  tagProduct(bm2, { sku: 'SBX021-B4D-05', nombre: 'Taza cerámica negro mate', categoria: 'Cerámica / Tazas', balda: 4, zona: 'Módulo derecho', posicion: 'Centro · superior de pila (2 de 2)', acabado: 'Cerámica negro mate satinado clearcoat 0.35', dimensionesCm: '8,4 × 9,5 × 8,4 cm', unidadesBloque: '2 tazas negras apiladas' }); b4Group.add(bm2);
  const b4r5 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat }); b4r5.position.set(0.49, y4, 0.065);
  tagProduct(b4r5, { sku: 'SBX021-B4D-06', nombre: 'Termo negro mate · Banda silicona verde', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Centro-derecha', acabado: 'Recubrimiento goma mate + banda silicona verde', dimensionesCm: '7,2 × 18,5 × 7,2 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r5);
  const b4r6 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.031, h: 0.175, bodyMat: checkerMat, lidMat: brightGreenMat, strawMat: greenStrawMat }); b4r6.position.set(0.58, y4, 0.065);
  tagProduct(b4r6, { sku: 'SBX021-B4D-07', nombre: 'Vaso ajedrezado B&N · Tapa verde y pajita', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Derecha · posición 1 de 3', acabado: 'Gráfica óptica ajedrezada clearcoat + tapa verde', dimensionesCm: '8,0 × 17,5 × 8,0 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r6);
  const b4r7 = makeTumbler(THREE, { rTop: 0.038, rBot: 0.031, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true }); b4r7.position.set(0.68, y4, 0.065);
  tagProduct(b4r7, { sku: 'SBX021-B4D-08', nombre: 'Termo negro mate · Tapa verde brillante', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Derecha · posición 2 de 3', acabado: 'Recubrimiento goma mate + tapa lacada verde', dimensionesCm: '7,6 × 16,5 × 7,6 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r7);
  const b4r8 = makeTumbler(THREE, { rTop: 0.039, rBot: 0.035, h: 0.20, bodyMat: checkerMat, lidMat: matteBlackMat }); b4r8.position.set(0.79, y4, 0.065);
  tagProduct(b4r8, { sku: 'SBX021-B4D-09', nombre: 'Termo alto ajedrezado ondulado B&N', categoria: 'Termos y botellas', balda: 4, zona: 'Módulo derecho', posicion: 'Extremo derecho (3 de 3)', acabado: 'Gráfica óptica ajedrezada clearcoat + tapa mate', dimensionesCm: '7,8 × 20,0 × 7,8 cm', unidadesBloque: '9 artículos en balda 4 der.' }); b4Group.add(b4r8);

  // Balda 5 Left
  const b5l1 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.030, h: 0.17, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat }); b5l1.position.set(-0.80, y5, 0.01);
  tagProduct(b5l1, { sku: 'SBX021-B5I-01', nombre: 'Vaso acrílico transparente con pajita', categoria: 'Vasos acrílicos', balda: 5, zona: 'Módulo izquierdo', posicion: 'Extremo izquierdo (fondo)', acabado: 'Acrílico translúcido IOR 1.49 clearcoat 1.0', dimensionesCm: '8,0 × 17,0 × 8,0 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l1);
  const b5l2 = makeTumbler(THREE, { rTop: 0.041, rBot: 0.031, h: 0.16, bodyMat: waveMat, lidMat: whiteCeramicMat }); b5l2.position.set(-0.74, y5, 0.07);
  tagProduct(b5l2, { sku: 'SBX021-B5I-02', nombre: 'Vaso marmolado ondas verde/blanco', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo izquierdo', posicion: 'Izquierda · frente', acabado: 'Acabado marmolado esmaltado clearcoat 0.88', dimensionesCm: '8,2 × 16,0 × 8,2 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l2);
  const b5l3 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat }); b5l3.position.set(-0.63, y5, 0.065);
  tagProduct(b5l3, { sku: 'SBX021-B5I-03', nombre: 'Termo negro mate · Banda silicona verde', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo izquierdo', posicion: 'Posición 3 de 8', acabado: 'Recubrimiento goma mate + banda silicona verde', dimensionesCm: '7,2 × 18,5 × 7,2 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l3);
  const b5l4 = makeMug(THREE, { rTop: 0.044, rBot: 0.040, h: 0.095, outerMat: dimpledGreenMat, handleSide: 1 }); b5l4.position.set(-0.52, y5, 0.065);
  tagProduct(b5l4, { sku: 'SBX021-B5I-04', nombre: 'Taza cerámica verde bosque texturizada', categoria: 'Cerámica / Tazas', balda: 5, zona: 'Módulo izquierdo', posicion: 'Posición 4 de 8', acabado: 'Cerámica esmaltada clearcoat con relieve dimpled', dimensionesCm: '8,8 × 9,5 × 8,8 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l4);
  const b5l5 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.034, h: 0.20, bodyMat: checkerMat, lidMat: bambooLidMat, woodLid: true }); b5l5.position.set(-0.40, y5, 0.065);
  tagProduct(b5l5, { sku: 'SBX021-B5I-05', nombre: 'Termo ajedrezado B&N · Tapa de bambú', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo izquierdo', posicion: 'Centro-derecha (5 de 8)', acabado: 'Gráfica óptica ajedrezada + tapa madera bambú', dimensionesCm: '7,2 × 20,0 × 7,2 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l5);
  [-0.30, -0.20].forEach((x, i) => {
    const t = makeTumbler(THREE, { rTop: 0.038, rBot: 0.031, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true }); t.position.set(x, y5, 0.065);
    tagProduct(t, { sku: `SBX021-B5I-0${i + 6}`, nombre: 'Termo negro mate · Tapa verde brillante', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo izquierdo', posicion: `Posición ${i + 6} de 8`, acabado: 'Recubrimiento goma mate + tapa lacada verde', dimensionesCm: '7,6 × 16,5 × 7,6 cm', unidadesBloque: '2 termos negros/verdes contiguos' });
    b5Group.add(t);
  });
  const b5l8 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); b5l8.position.set(-0.10, y5, 0.065);
  tagProduct(b5l8, { sku: 'SBX021-B5I-08', nombre: 'Vaso terrazzo con tapa negra y pajita', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo izquierdo', posicion: 'Extremo derecho (8 de 8)', acabado: 'Acabado terrazzo satinado clearcoat + tapa mate', dimensionesCm: '8,6 × 18,5 × 8,6 cm', unidadesBloque: '8 artículos en balda 5 izq.' }); b5Group.add(b5l8);

  // Balda 5 Right
  const b5r1 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); b5r1.position.set(0.10, y5, 0.065);
  tagProduct(b5r1, { sku: 'SBX021-B5D-01', nombre: 'Vaso terrazzo con tapa negra y pajita', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo derecho', posicion: 'Extremo izquierdo (1 de 10)', acabado: 'Acabado terrazzo satinado clearcoat + tapa mate', dimensionesCm: '8,6 × 18,5 × 8,6 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r1);
  const b5r2 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat }); b5r2.position.set(0.20, y5, 0.065);
  tagProduct(b5r2, { sku: 'SBX021-B5D-02', nombre: 'Termo negro mate · Banda silicona verde', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo derecho', posicion: 'Posición 2 de 10', acabado: 'Recubrimiento goma mate + banda silicona verde', dimensionesCm: '7,2 × 18,5 × 7,2 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r2);
  const b5r3 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.031, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); b5r3.position.set(0.30, y5, 0.065);
  tagProduct(b5r3, { sku: 'SBX021-B5D-03', nombre: 'Tumbler negro mate alto con pajita', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo derecho', posicion: 'Posición 3 de 10', acabado: 'Recubrimiento goma mate tacto suave', dimensionesCm: '8,6 × 19,5 × 8,6 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r3);
  [0, 0.088].forEach((dy, idx) => {
    const cm = makeMug(THREE, { rTop: 0.045, rBot: 0.040, h: 0.088, outerMat: creamCeramicMat, handleSide: 1 }); cm.position.set(0.41, y5 + dy, 0.065);
    tagProduct(cm, { sku: `SBX021-B5D-0${idx + 4}`, nombre: 'Taza cerámica crema redondeada', categoria: 'Cerámica / Tazas', balda: 5, zona: 'Módulo derecho', posicion: `Centro · ${idx === 0 ? 'base' : 'superior'} de pila (${idx + 1} de 2)`, acabado: 'Cerámica crema esmaltada clearcoat 0.90', dimensionesCm: '9,0 × 8,8 × 9,0 cm', unidadesBloque: '2 tazas crema apiladas' });
    b5Group.add(cm);
  });
  const b5r5 = makeTumbler(THREE, { rTop: 0.035, rBot: 0.033, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat }); b5r5.position.set(0.51, y5, 0.05);
  tagProduct(b5r5, { sku: 'SBX021-B5D-06', nombre: 'Termo alto negro mate minimal', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo derecho', posicion: 'Centro-derecha', acabado: 'Recubrimiento goma mate tacto suave', dimensionesCm: '7,0 × 19,5 × 7,0 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r5);
  const b5r6 = makeTumbler(THREE, { rTop: 0.042, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat }); b5r6.position.set(0.61, y5, 0.065);
  tagProduct(b5r6, { sku: 'SBX021-B5D-07', nombre: 'Vaso terrazzo con tapa negra y pajita', categoria: 'Termos y botellas', balda: 5, zona: 'Módulo derecho', posicion: 'Derecha · posición 7 de 10', acabado: 'Acabado terrazzo satinado clearcoat + tapa mate', dimensionesCm: '8,4 × 18,5 × 8,4 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r6);
  [0, 0.105].forEach((dy, idx) => {
    const wm = makeMug(THREE, { rTop: 0.044, rBot: 0.040, h: 0.105, outerMat: whiteCeramicMat, handleSide: 1 }); wm.position.set(0.72, y5 + dy, 0.055 - idx * 0.02);
    tagProduct(wm, { sku: `SBX021-B5D-0${idx + 8}`, nombre: 'Taza cerámica blanca alta con asa', categoria: 'Cerámica / Tazas', balda: 5, zona: 'Módulo derecho', posicion: `Derecha · ${idx === 0 ? 'base' : 'superior'} de pila (${idx + 1} de 2)`, acabado: 'Cerámica blanca esmaltada clearcoat 0.92', dimensionesCm: '8,8 × 10,5 × 8,8 cm', unidadesBloque: '2 tazas blancas altas apiladas' });
    b5Group.add(wm);
  });
  const b5r8 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.029, h: 0.18, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat }); b5r8.position.set(0.83, y5, 0.065);
  tagProduct(b5r8, { sku: 'SBX021-B5D-10', nombre: 'Vaso acrílico transparente con pajita', categoria: 'Vasos acrílicos', balda: 5, zona: 'Módulo derecho', posicion: 'Extremo derecho (10 de 10)', acabado: 'Acrílico translúcido IOR 1.49 clearcoat 1.0', dimensionesCm: '8,0 × 18,0 × 8,0 cm', unidadesBloque: '10 artículos en balda 5 der.' }); b5Group.add(b5r8);

  root.userData = {
    preset: capsulePreset,
    quality: 'hiperreal',
    productCount,
    dimensionsMeters: { width: spec.totalWidth, height: spec.totalHeight, depth: spec.depth },
    shelves: 5,
    cabinetDoors: 4,
    balda1: { leftBags: 8, rightBags: 4, capsuleColumns: cols.length, capsuleBoxes: totalCapsuleBoxes },
  };
  return root;
}
