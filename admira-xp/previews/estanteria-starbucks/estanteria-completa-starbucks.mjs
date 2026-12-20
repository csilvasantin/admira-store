// Estantería doble completa de cafetería (5 baldas + armario inferior de roble)
// Referencia: alsea-sbux-021 · Escala real 1:1 en metros (218 x 184 x 38 cm).
// Sin logotipo ni marca registrada oficial de Starbucks (norma de marca Alsea).

export const CAPSULE_PRESETS = Object.freeze({
  // Especificación Carlos: 3 en la 1ª col, 4 en las 6 siguientes, 5 en las 4 últimas (11 cols = 47 cajas)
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
  // Conteo visual foto: 3 rojas (3,4,4) + 2 amarillas (4,4) + 1 naranja (4) + 4 oscuras (5,5,5,5) = 10 cols / 43 cajas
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
});

export const FULL_SHELF_SPEC = Object.freeze({
  totalWidth: 1.84,      // 184 cm (2 módulos de 92 cm)
  bayWidth: 0.92,
  totalHeight: 2.18,     // 218 cm altura total desde el suelo
  depth: 0.38,           // 38 cm fondo metálico
  postSize: 0.034,       // perfil acero cuadrado 3.4 x 3.4 cm
  legClearance: 0.11,    // 11 cm despeje inferior al suelo
  cabinetTopY: 0.55,     // altura superior del armario inferior de madera
  shelfYs: [1.86, 1.54, 1.22, 0.90, 0.58], // Baldas 1 (arriba) a 5 (abajo), superficie superior de cada bandeja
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

// ---------- PROCEDURAL PBR TEXTURES (ZERO STARBUCKS LOGOS) ----------

function makeWoodTexture(THREE, vertical = false) {
  const c = makeCanvas(vertical ? 512 : 1024, vertical ? 1024 : 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = vertical ? '#c99457' : '#cfa06b';
  ctx.fillRect(0, 0, c.width, c.height);

  const count = 220;
  for (let i = 0; i < count; i++) {
    const pos = (i / count) * (vertical ? c.width : c.height);
    const thick = 1 + (i % 5);
    const alpha = 0.04 + ((i * 37) % 10) * 0.008;
    ctx.fillStyle = i % 2 === 0 ? `rgba(116, 66, 24, ${alpha})` : `rgba(246, 214, 166, ${alpha})`;
    if (vertical) ctx.fillRect(pos, 0, thick, c.height);
    else ctx.fillRect(0, pos, c.width, thick);
  }
  ctx.strokeStyle = 'rgba(104, 58, 22, 0.14)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    if (vertical) {
      const x0 = (i * 53) % c.width;
      ctx.moveTo(x0, 0);
      ctx.bezierCurveTo(x0 + Math.sin(i) * 9, c.height * 0.33, x0 - Math.cos(i) * 9, c.height * 0.66, x0 + 2, c.height);
    } else {
      const y0 = (i * 73) % c.height;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(c.width * 0.3, y0 + Math.sin(i) * 8, c.width * 0.7, y0 - Math.cos(i) * 8, c.width, y0 + 2);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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
    for (const [bx, by, br, col] of [[90,140,110,'#f6dd3e'],[410,170,120,'#5ac4e8'],[120,520,140,'#f398b6'],[400,560,130,'#8ddba0'],[256,360,135,'#fff5a5']]) {
      ctx.fillStyle = col; ctx.globalAlpha = 0.72; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(68, 220, 376, 260, 24); ctx.fill();
    ctx.strokeStyle = '#3899b8'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#1d5669'; ctx.font = 'bold 42px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SPRING', 256, 315); ctx.fillText('BLEND', 256, 368);
    ctx.fillStyle = '#d16083'; ctx.font = '600 22px system-ui, sans-serif'; ctx.fillText('WHOLE BEAN · 250g', 256, 425);
  } else if (style === 'pike') {
    ctx.fillStyle = '#f2efe7'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#1b4d3e'; ctx.fillRect(0, 0, 512, 118); ctx.fillRect(0, 690, 512, 78);
    ctx.strokeStyle = '#c5b89a'; ctx.lineWidth = 5; roundRect(42, 165, 428, 475, 10); ctx.stroke();
    ctx.fillStyle = '#1b4d3e'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('HOUSE', 256, 305); ctx.fillText('ROAST', 256, 368);
    ctx.fillStyle = '#6c5a45'; ctx.font = '600 24px system-ui, sans-serif'; ctx.fillText('MEDIUM ROAST · BALANCED', 256, 445);
    ctx.fillStyle = '#1b4d3e'; ctx.beginPath(); ctx.ellipse(256, 540, 32, 44, 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (style === 'copper') {
    const g = ctx.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, '#c07a5f'); g.addColorStop(0.5, '#a85f44'); g.addColorStop(1, '#7e402b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#5a2b1c'; ctx.fillRect(0, 0, 512, 108);
    ctx.fillStyle = '#f4e8d8'; roundRect(44, 240, 424, 240, 12); ctx.fill();
    ctx.fillStyle = '#5a2b1c'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('ANTIGUA', 256, 330);
    ctx.font = '600 22px system-ui, sans-serif'; ctx.fillStyle = '#9c5238'; ctx.fillText('SINGLE ORIGIN · MEDIUM', 256, 385);
  } else if (style === 'ethiopia') {
    ctx.fillStyle = '#734130'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#4e291d'; ctx.fillRect(0, 0, 512, 115);
    ctx.fillStyle = '#d9a452'; ctx.fillRect(190, 145, 132, 540);
    ctx.fillStyle = '#3b1d14'; roundRect(62, 230, 388, 250, 14); ctx.fill();
    ctx.fillStyle = '#f6e6c8'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('HIGHLAND', 256, 330);
    ctx.fillStyle = '#e5b25d'; ctx.font = '600 22px system-ui, sans-serif'; ctx.fillText('SINGLE ORIGIN · FLORAL', 256, 390);
  } else if (style === 'verona') {
    ctx.fillStyle = '#332724'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#201715'; ctx.fillRect(0, 0, 512, 115);
    ctx.strokeStyle = '#c89b52'; ctx.lineWidth = 6; roundRect(48, 170, 416, 490, 14); ctx.stroke();
    ctx.fillStyle = '#e7d5b5'; ctx.beginPath(); ctx.arc(256, 515, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4f31'; ctx.beginPath(); ctx.arc(256, 515, 56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3e5cc'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('DARK ROAST', 256, 285);
  } else if (style === 'espresso') {
    ctx.fillStyle = '#2c2423'; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#1b1514'; ctx.fillRect(0, 0, 512, 115);
    ctx.fillStyle = '#b98b56'; roundRect(72, 225, 368, 340, 18); ctx.fill();
    ctx.fillStyle = '#2c2423'; roundRect(92, 245, 328, 300, 12); ctx.fill();
    ctx.fillStyle = '#f2e6d5'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('ESPRESSO', 256, 365);
  } else if (style === 'iced') {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#eaf6fc'); g.addColorStop(0.5, '#c6e5f5'); g.addColorStop(1, '#9fd0ec');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#184b6b'; ctx.fillRect(0, 0, 512, 100);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(54, 240, 404, 225, 16); ctx.fill();
    ctx.fillStyle = '#144463'; ctx.font = 'bold 46px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ICED', 256, 330); ctx.fillText('COFFEE', 256, 384);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(0, 0, 512, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCapsuleBoxTexture(THREE, style) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const palettes = {
    red:    { bg: '#d64933', band: '#f7ece4', accent: '#8e2415', text: '#6e1c10', label: 'ROAST 08' },
    yellow: { bg: '#e8a825', band: '#fcf5de', accent: '#9e6809', text: '#754d06', label: 'ROAST 06' },
    orange: { bg: '#df6b24', band: '#fae9dc', accent: '#8f3a08', text: '#6e2c05', label: 'ROAST 09' },
    dark:   { bg: '#2b2e33', band: '#e4e7eb', accent: '#565c66', text: '#1f2226', label: 'INTENSE 11' },
  };
  const p = palettes[style] || palettes.dark;
  ctx.fillStyle = p.bg; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = p.band; ctx.fillRect(20, 62, 216, 132);
  ctx.fillStyle = p.bg; ctx.beginPath(); ctx.arc(128, 108, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.accent; ctx.fillRect(98, 138, 60, 6);
  ctx.fillStyle = p.text; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.label, 128, 174);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 250);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKraftTexture(THREE) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cca97b';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle kraft speckles
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(92,62,30,0.08)' : 'rgba(255,235,205,0.08)';
    ctx.fillRect((i * 73) % 256, (i * 131) % 256, 2, 2);
  }
  // Neutral botanical stamp on right side (no siren)
  ctx.strokeStyle = 'rgba(72, 50, 28, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(185, 165, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(185, 165, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(72, 50, 28, 0.55)';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('COLLECTION', 24, 62);
  ctx.fillText('CERAMIC MUG', 24, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCityMugTexture(THREE) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f4ef';
  ctx.fillRect(0, 0, 512, 256);
  // Cheerful Barcelona/Mediterranean stylized blocks (red, yellow, teal, orange) - no trademark
  const blocks = [
    [30, 80, 55, 110, '#e3493b'], [95, 110, 48, 80, '#f4c430'], [155, 65, 42, 125, '#2b9e8f'],
    [215, 95, 65, 95, '#e87930'], [295, 75, 50, 115, '#e3493b'], [360, 105, 58, 85, '#f4c430'],
    [430, 80, 46, 110, '#2b9e8f'],
  ];
  for (const [x, y, w, h, col] of blocks) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f6f4ef';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 26, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(0, 198, 512, 22);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTerrazzoTexture(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3efe6';
  ctx.fillRect(0, 0, 512, 512);
  const cols = ['#2b2a29', '#7d7a72', '#c88957', '#4a6b5d', '#b8b1a3', '#1e1f20'];
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = (i * 97 + (i % 7) * 19) % 512;
    const y = (i * 151 + (i % 5) * 23) % 512;
    const r = 4 + (i % 9);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r, y + (i % 5) - 2);
    ctx.lineTo(x + r * 0.6, y + r * 1.1);
    ctx.lineTo(x - r * 0.4, y + r * 0.7);
    ctx.closePath();
    ctx.fill();
  }
  // Vertical neutral typography stripe (no STARBUCKS)
  ctx.save();
  ctx.translate(256, 256);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#232323';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROASTERY · 1971', 0, 10);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWaveMarbleTexture(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f0f5f2';
  ctx.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 22; k++) {
    ctx.strokeStyle = k % 3 === 0 ? '#115e46' : k % 3 === 1 ? '#2e9e75' : '#8ed4b7';
    ctx.lineWidth = 10 + (k % 5) * 3;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const y = k * 25 + Math.sin(x * 0.025 + k * 0.7) * 26 + Math.cos(x * 0.012 - k) * 14;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckerWaveTexture(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f4f2';
  ctx.fillRect(0, 0, 512, 512);
  const cols = 16, rows = 16;
  const cw = 512 / cols, rh = 512 / rows;
  ctx.fillStyle = '#1b1d1f';
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if ((r + col) % 2 === 0) {
        const dx = Math.sin(r * 0.55) * 12;
        ctx.fillRect(col * cw + dx, r * rh, cw + 1, rh + 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ---------- GEOMETRY HELPERS ----------

function createCoffeeBagGeometry(THREE, w, h, d) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 14, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) + h / 2;
    let z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / h));
    let zScale = 1.0;
    if (t < 0.12) zScale = 0.92 + (t / 0.12) * 0.16;
    else if (t < 0.62) zScale = 1.08 - ((t - 0.12) / 0.50) * 0.22;
    else if (t < 0.84) zScale = 0.86 - ((t - 0.62) / 0.22) * 0.68;
    else zScale = 0.14;
    const nx = x / (w / 2);
    const puff = 1 + (1 - nx * nx) * 0.10 * Math.sin(t * Math.PI) * (t < 0.84 ? 1 : 0);
    let xScale = t < 0.08 ? 0.96 + (t / 0.08) * 0.04 : t > 0.86 ? 1.03 : 1.0;
    const nz = Math.abs(z / (d / 2));
    const gussetIndent = (Math.abs(nx) > 0.95 && nz < 0.5 && t > 0.1 && t < 0.82) ? 0.93 : 1.0;
    pos.setXYZ(i, x * xScale * gussetIndent, y, z * zScale * puff);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeTumbler(THREE, {
  rTop = 0.042, rBot = 0.031, h = 0.195, bodyMat, lidMat = null,
  strawMat = null, bandMat = null, emblem = false, woodLid = false,
}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 24), bodyMat);
  body.position.y = h / 2;
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  if (bandMat) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.02, rTop * 0.99, h * 0.24, 24), bandMat);
    band.position.y = h * 0.56;
    g.add(band);
  }
  if (emblem) {
    // Neutral white circular badge (no siren)
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.002, 20),
      new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.4 })
    );
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, h * 0.52, rTop * 0.93);
    g.add(badge);
  }
  if (lidMat) {
    const lidH = woodLid ? 0.014 : 0.022;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.05, rTop * 1.03, lidH, 24), lidMat);
    lid.position.y = h + lidH / 2 - 0.002;
    lid.castShadow = true;
    g.add(lid);
  }
  if (strawMat) {
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.068, 10), strawMat);
    straw.position.set(0.006, h + 0.036, 0);
    straw.rotation.z = -0.10;
    g.add(straw);
  }
  return g;
}

function makeMug(THREE, {
  rTop = 0.046, rBot = 0.038, h = 0.088, outerMat, innerMat = null, handleSide = 1, wide = false,
}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 24), outerMat);
  body.position.y = h / 2;
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  if (innerMat) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.86, rTop * 0.86, 0.008, 22), innerMat);
    rim.position.y = h - 0.002;
    g.add(rim);
  }
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(wide ? h * 0.30 : h * 0.28, 0.0065, 10, 18, Math.PI),
    outerMat
  );
  handle.rotation.z = handleSide > 0 ? -Math.PI / 2 : Math.PI / 2;
  handle.position.set(handleSide * (rTop * 0.92), h * 0.50, 0);
  handle.castShadow = true;
  g.add(handle);
  return g;
}

// ---------- FULL SHELVING UNIT BUILDER ----------

export function buildEstanteriaCompletaStarbucks(THREE, options = {}) {
  const { capsulePreset = 'carlos' } = options;
  const spec = FULL_SHELF_SPEC;

  const root = new THREE.Group();
  root.name = 'estanteria_completa_starbucks';

  // Shared PBR Materials
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x73787e, roughness: 0.40, metalness: 0.58 });
  const backMat = new THREE.MeshStandardMaterial({ color: 0x35312d, roughness: 0.88, metalness: 0.10 });
  const woodTrayMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(THREE, false), roughness: 0.56, metalness: 0.04 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(THREE, true), roughness: 0.54, metalness: 0.04 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffe0a3, emissiveIntensity: 1.5, roughness: 0.2 });

  const addBox = (parent, w, h, d, x, y, z, mat, name) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    if (name) m.name = name;
    parent.add(m);
    return m;
  };

  const p = spec.postSize;
  const totalW = spec.totalWidth;
  const bayW = spec.bayWidth;
  const D = spec.depth;
  const H = spec.totalHeight;
  const innerBayW = bayW - p * 2 - 0.006;
  const trayD = D - 0.02;
  const bayCenters = [-bayW / 2, bayW / 2];

  // === 1. METALLIC FRAME STRUCTURE (FULL HEIGHT 218 cm) ===
  const frameGroup = new THREE.Group();
  frameGroup.name = 'estructura_metalica_completa';
  root.add(frameGroup);

  const postXs = [-totalW / 2 + p / 2, -p / 2 - 0.002, p / 2 + 0.002, totalW / 2 - p / 2];
  const postZs = [-D / 2 + p / 2, D / 2 - p / 2];
  postXs.forEach((px, ix) => {
    postZs.forEach((pz, iz) => {
      addBox(frameGroup, p, H, p, px, H / 2, pz, steelMat, `poste_${ix}_${iz}`);
    });
    // Top & bottom side crossbars
    addBox(frameGroup, p, p, D - 2 * p, px, H - p / 2, 0, steelMat);
    addBox(frameGroup, p, p * 0.85, D - 2 * p, px, spec.legClearance + p * 0.42, 0, steelMat);
  });

  // Top & bottom horizontal front/back beams
  addBox(frameGroup, totalW, p, p, 0, H - p / 2, D / 2 - p / 2, steelMat, 'viga_superior_frontal');
  addBox(frameGroup, totalW, p, p, 0, H - p / 2, -D / 2 + p / 2, steelMat, 'viga_superior_trasera');
  addBox(frameGroup, totalW, p * 0.85, p, 0, spec.legClearance + p * 0.42, D / 2 - p / 2, steelMat, 'viga_base_frontal');
  addBox(frameGroup, totalW, p * 0.85, p, 0, spec.legClearance + p * 0.42, -D / 2 + p / 2, steelMat, 'viga_base_trasera');

  // Subtle dark mesh/charcoal backing behind top 5 shelves
  addBox(frameGroup, totalW - p * 0.5, H - spec.cabinetTopY - p, 0.010, 0, (H + spec.cabinetTopY) / 2 - p / 2, -D / 2 + 0.008, backMat, 'fondo_estanteria');

  // === 2. LOWER OAK CABINETS (2 BAYS x 2 HINGED DOORS = 4 DOORS) ===
  const cabGroup = new THREE.Group();
  cabGroup.name = 'armario_inferior_madera';
  root.add(cabGroup);

  const cabBotY = spec.legClearance + p * 0.85;
  const cabH = spec.cabinetTopY - cabBotY;
  const cabCenterY = cabBotY + cabH / 2;
  const doorGap = 0.006;
  const doorW = (innerBayW - doorGap * 3) / 2;

  bayCenters.forEach((bx, bi) => {
    const bayCab = new THREE.Group();
    bayCab.name = bi === 0 ? 'armario_izquierdo' : 'armario_derecho';
    cabGroup.add(bayCab);
    // Cabinet inner carcass
    addBox(bayCab, innerBayW - 0.004, cabH - 0.006, D - 0.05, bx, cabCenterY, -0.012, woodTrayMat, 'cuerpo_armario');
    // Left & right hinged vertical-grain oak doors
    addBox(bayCab, doorW, cabH - 0.008, 0.020, bx - doorW / 2 - doorGap / 2, cabCenterY, D / 2 - 0.018, woodDoorMat, 'puerta_izq');
    addBox(bayCab, doorW, cabH - 0.008, 0.020, bx + doorW / 2 + doorGap / 2, cabCenterY, D / 2 - 0.018, woodDoorMat, 'puerta_der');
  });

  // === 3. FIVE WOODEN SHELF TRAYS + STEEL SUPPORT RAILS + LED STRIPS ===
  spec.shelfYs.forEach((sy, idx) => {
    const railY = sy - spec.trayThickness - p * 0.36;
    addBox(frameGroup, totalW, p * 0.72, p * 0.85, 0, railY, D / 2 - p / 2, steelMat);
    addBox(frameGroup, totalW, p * 0.72, p * 0.85, 0, railY, -D / 2 + p / 2, steelMat);

    bayCenters.forEach((bx, bi) => {
      const tg = new THREE.Group();
      tg.name = `bandeja_b${idx + 1}_${bi === 0 ? 'izq' : 'der'}`;
      root.add(tg);
      addBox(tg, innerBayW, spec.trayThickness, trayD, bx, sy - spec.trayThickness / 2, 0, woodTrayMat);
      addBox(tg, innerBayW, spec.trayLipHeight, spec.trayLipThick, bx, sy + spec.trayLipHeight / 2 - spec.trayThickness, trayD / 2 - spec.trayLipThick / 2, woodTrayMat);
      addBox(tg, innerBayW, spec.trayLipHeight, spec.trayLipThick, bx, sy + spec.trayLipHeight / 2 - spec.trayThickness, -trayD / 2 + spec.trayLipThick / 2, woodTrayMat);
      addBox(tg, spec.trayLipThick, spec.trayLipHeight, trayD - 2 * spec.trayLipThick, bx - innerBayW / 2 + spec.trayLipThick / 2, sy + spec.trayLipHeight / 2 - spec.trayThickness, 0, woodTrayMat);
      addBox(tg, spec.trayLipThick, spec.trayLipHeight, trayD - 2 * spec.trayLipThick, bx + innerBayW / 2 - spec.trayLipThick / 2, sy + spec.trayLipHeight / 2 - spec.trayThickness, 0, woodTrayMat);

      // Under-shelf warm LED strip tucked above this bay
      const ledY = idx === 0 ? (H - p - 0.006) : (spec.shelfYs[idx - 1] - spec.trayThickness - p * 0.72 - 0.005);
      const led = new THREE.Mesh(new THREE.BoxGeometry(innerBayW - 0.05, 0.010, 0.014), ledMat);
      led.position.set(bx, ledY, D / 2 - p - 0.016);
      frameGroup.add(led);
    });
  });

  // =========================================================================
  // BALDA 1 (SUPERIOR): 8 BOLSAS IZQ + 4 BOLSAS DER + CAJAS DE CÁPSULAS
  // =========================================================================
  const y1 = spec.shelfYs[0];
  const b1Group = new THREE.Group();
  b1Group.name = 'balda_1_superior';
  root.add(b1Group);

  const bagSideColors = { pastel: 0x8fd6e8, pike: 0xebe6db, copper: 0x9b563c, ethiopia: 0x623526, verona: 0x2b201d, espresso: 0x221b1a, iced: 0xb7ddf2 };
  const bagMats = {};
  for (const s of Object.keys(bagSideColors)) {
    const fMat = new THREE.MeshStandardMaterial({ map: makeBagTexture(THREE, s), roughness: 0.56, metalness: 0.05 });
    const sMat = new THREE.MeshStandardMaterial({ color: bagSideColors[s], roughness: 0.62, metalness: 0.04 });
    bagMats[s] = [sMat, sMat, sMat, sMat, fMat, sMat];
  }
  const bagGeo = createCoffeeBagGeometry(THREE, 0.088, 0.236, 0.066);

  // Left 8 bags
  const leftBagSpecs = ['pastel', 'pike', 'pastel', 'copper', 'copper', 'copper', 'copper', 'ethiopia'];
  const leftStart = -bayW + p + spec.trayLipThick + 0.022;
  const leftSpan = innerBayW - 2 * spec.trayLipThick - 0.044;
  const leftStep = (leftSpan - 0.088) / (leftBagSpecs.length - 1);
  leftBagSpecs.forEach((st, i) => {
    const m = new THREE.Mesh(bagGeo, bagMats[st]);
    m.position.set(leftStart + 0.044 + i * leftStep, y1 + 0.001, 0.065 + (i % 2 ? -0.003 : 0.003));
    m.rotation.y = (i % 2 ? -0.02 : 0.02);
    m.castShadow = true; m.receiveShadow = true;
    b1Group.add(m);
  });

  // Right 4 bags
  const rightBagSpecs = ['verona', 'espresso', 'iced', 'iced'];
  const rightStart = p + 0.002 + spec.trayLipThick + 0.016;
  const rBagW = 0.088, rBagGap = 0.008;
  rightBagSpecs.forEach((st, i) => {
    const m = new THREE.Mesh(bagGeo, bagMats[st]);
    m.position.set(rightStart + rBagW / 2 + i * (rBagW + rBagGap), y1 + 0.001, 0.065 + (i % 2 ? -0.003 : 0.003));
    m.rotation.y = (i % 2 ? -0.015 : 0.015);
    m.castShadow = true; m.receiveShadow = true;
    b1Group.add(m);
  });

  // Stepped capsule boxes
  const cols = CAPSULE_PRESETS[capsulePreset] || CAPSULE_PRESETS.carlos;
  const boxSideColors = { red: 0xc23e2a, yellow: 0xd9981c, orange: 0xcc5e1b, dark: 0x25282c };
  const boxMats = {};
  for (const s of Object.keys(boxSideColors)) {
    const fMat = new THREE.MeshStandardMaterial({ map: makeCapsuleBoxTexture(THREE, s), roughness: 0.45, metalness: 0.06 });
    const sMat = new THREE.MeshStandardMaterial({ color: boxSideColors[s], roughness: 0.52, metalness: 0.05 });
    boxMats[s] = [sMat, sMat, sMat, sMat, fMat, sMat];
  }
  const bagsEndX = rightStart + 4 * rBagW + 3 * rBagGap + 0.014;
  const rightEndX = bayW - p - spec.trayLipThick - 0.014;
  const colPitch = (rightEndX - bagsEndX) / cols.length;
  const boxW = Math.min(0.041, colPitch - 0.0018);
  const boxH = 0.044, boxD = 0.135;
  const boxGeo = new THREE.BoxGeometry(boxW, boxH - 0.0014, boxD);
  let totalCapsuleBoxes = 0;
  cols.forEach((col, ci) => {
    const cx = bagsEndX + colPitch * (ci + 0.5);
    for (let row = 0; row < col.h; row++) {
      const m = new THREE.Mesh(boxGeo, boxMats[col.style]);
      m.position.set(cx, y1 + boxH * (row + 0.5), 0.036);
      m.castShadow = true; m.receiveShadow = true;
      b1Group.add(m);
      totalCapsuleBoxes++;
    }
  });

  // =========================================================================
  // BALDA 2: VASOS TRANSPARENTES TAPA ROJA + CAJAS KRAFT + CAJAS VERDE LIMA
  // =========================================================================
  const y2 = spec.shelfYs[1];
  const b2Group = new THREE.Group();
  b2Group.name = 'balda_2_regalo_ciudad';
  root.add(b2Group);

  const clearAcrylicMat = new THREE.MeshStandardMaterial({ color: 0xeef5f8, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.1 });
  const coralLidMat = new THREE.MeshStandardMaterial({ color: 0xd94840, roughness: 0.35, metalness: 0.08 });
  const cityLinerMat = new THREE.MeshStandardMaterial({ map: makeCityMugTexture(THREE), roughness: 0.5 });
  const kraftMat = new THREE.MeshStandardMaterial({ map: makeKraftTexture(THREE), roughness: 0.82 });
  const limeMat = new THREE.MeshStandardMaterial({ color: 0x4cd946, roughness: 0.55 });
  const whiteCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.22 });

  const makeClearCoralTumbler = (x, z) => {
    const tg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.033, 0.215, 20), clearAcrylicMat);
    outer.position.y = 0.1075;
    tg.add(outer);
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.029, 0.075, 20), cityLinerMat);
    liner.position.y = 0.042;
    tg.add(liner);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.039, 0.022, 20), coralLidMat);
    lid.position.y = 0.224;
    lid.castShadow = true;
    tg.add(lid);
    tg.position.set(x, y2, z);
    b2Group.add(tg);
  };

  const makeLimeDisplayBox = (x, y, z) => {
    const g = new THREE.Group();
    const w = 0.145, h = 0.112, d = 0.115, t = 0.010;
    addBox(g, w, t, d, 0, t / 2, 0, limeMat);
    addBox(g, w, t, d, 0, h - t / 2, 0, limeMat);
    addBox(g, t, h, d, -w / 2 + t / 2, h / 2, 0, limeMat);
    addBox(g, t, h, d, w / 2 - t / 2, h / 2, 0, limeMat);
    addBox(g, w, h, t, 0, h / 2, -d / 2 + t / 2, limeMat);
    // White city mug inside window
    const mug = makeMug(THREE, { rTop: 0.040, rBot: 0.036, h: 0.082, outerMat: cityLinerMat, innerMat: whiteCeramicMat, handleSide: 1 });
    mug.position.set(-0.008, t, 0.006);
    g.add(mug);
    g.position.set(x, y, z);
    b2Group.add(g);
  };

  // Balda 2 Left Bay: 3 clear/coral tumblers left, kraft + 3 lime boxes center, 2 clear/coral tumblers right
  [-0.81, -0.73, -0.65].forEach((x, i) => makeClearCoralTumbler(x, 0.06 - i * 0.015));
  // Kraft base row
  addBox(b2Group, 0.155, 0.105, 0.125, -0.51, y2 + 0.0525, 0.06, kraftMat);
  addBox(b2Group, 0.155, 0.105, 0.125, -0.34, y2 + 0.0525, -0.05, kraftMat);
  addBox(b2Group, 0.155, 0.105, 0.125, -0.25, y2 + 0.0525, 0.06, kraftMat);
  // 3 vibrant lime-green display boxes (1 lower center, 2 stacked above)
  makeLimeDisplayBox(-0.37, y2, 0.065);
  makeLimeDisplayBox(-0.42, y2 + 0.106, 0.02);
  makeLimeDisplayBox(-0.26, y2 + 0.106, 0.03);
  // 2 clear/coral tumblers right
  [-0.145, -0.075].forEach((x) => makeClearCoralTumbler(x, 0.07));

  // Balda 2 Right Bay: 3 clear/coral tumblers left, kraft + lime center, 3 clear/coral tumblers right
  [0.085, 0.16, 0.23].forEach((x, i) => makeClearCoralTumbler(x, 0.07 - i * 0.018));
  addBox(b2Group, 0.145, 0.105, 0.12, 0.34, y2 + 0.0525, 0.06, kraftMat);
  addBox(b2Group, 0.145, 0.105, 0.12, 0.37, y2 + 0.158, -0.02, kraftMat);
  makeLimeDisplayBox(0.47, y2, 0.065);
  addBox(b2Group, 0.145, 0.105, 0.12, 0.60, y2 + 0.0525, 0.06, kraftMat);
  makeLimeDisplayBox(0.58, y2 + 0.106, 0.02);
  [0.71, 0.785, 0.855].forEach((x, i) => makeClearCoralTumbler(x, 0.065 - (i === 1 ? 0.02 : 0)));

  // =========================================================================
  // BALDA 3: TAZAS NARANJAS + TUMBLERS Y TERMOS VERDE ESMERALDA / OSCURO
  // =========================================================================
  const y3 = spec.shelfYs[2];
  const b3Group = new THREE.Group();
  b3Group.name = 'balda_3_naranja_y_verde';
  root.add(b3Group);

  const orangeCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf06e24, roughness: 0.24 });
  const darkEmeraldMat = new THREE.MeshStandardMaterial({ color: 0x104a38, roughness: 0.32, metalness: 0.25 });
  const brightEmeraldMat = new THREE.MeshStandardMaterial({ color: 0x147052, roughness: 0.25, metalness: 0.45 });
  const darkGreenMatteMat = new THREE.MeshStandardMaterial({ color: 0x1b4d3e, roughness: 0.58, metalness: 0.08 });
  const greenStrawMat = new THREE.MeshStandardMaterial({ color: 0x197856, roughness: 0.35 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 0.3, metalness: 0.7 });

  // Left bay left side: 6 wide orange mugs with white interior (2 rows x 3)
  [[-0.78, 0.07], [-0.65, 0.07], [-0.52, 0.07], [-0.74, -0.05], [-0.61, -0.05], [-0.48, -0.05]].forEach(([x, z], i) => {
    const mug = makeMug(THREE, { rTop: 0.054, rBot: 0.038, h: 0.078, outerMat: orangeCeramicMat, innerMat: whiteCeramicMat, handleSide: i % 2 ? 1 : -1, wide: true });
    mug.position.set(x, y3, z);
    b3Group.add(mug);
  });

  // Left bay right side: emerald & dark green tumblers/thermoses
  [
    { x: -0.37, z: 0.06, rT: 0.044, rB: 0.031, h: 0.20, mat: darkEmeraldMat, straw: true },
    { x: -0.28, z: 0.065, rT: 0.038, rB: 0.036, h: 0.215, mat: brightEmeraldMat, straw: false },
    { x: -0.20, z: 0.06, rT: 0.036, rB: 0.033, h: 0.19, mat: darkEmeraldMat, straw: false },
    { x: -0.12, z: 0.055, rT: 0.044, rB: 0.031, h: 0.205, mat: darkEmeraldMat, straw: true },
    { x: -0.31, z: -0.05, rT: 0.038, rB: 0.035, h: 0.21, mat: brightEmeraldMat, straw: false },
    { x: -0.17, z: -0.05, rT: 0.040, rB: 0.032, h: 0.20, mat: darkEmeraldMat, straw: true },
  ].forEach((t) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.mat, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    b3Group.add(cup);
  });

  // Right bay left: 3 green tumblers/thermoses
  [
    { x: 0.11, z: 0.065, rT: 0.044, rB: 0.031, h: 0.205, mat: darkEmeraldMat, straw: true },
    { x: 0.20, z: 0.06, rT: 0.036, rB: 0.033, h: 0.19, mat: brightEmeraldMat, straw: false },
    { x: 0.28, z: 0.06, rT: 0.038, rB: 0.036, h: 0.215, mat: brightEmeraldMat, straw: false },
  ].forEach((t) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.mat, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    b3Group.add(cup);
  });

  // Right bay center: 2 stacked textured round dark-green mugs
  const gMug1 = makeMug(THREE, { rTop: 0.049, rBot: 0.046, h: 0.088, outerMat: darkGreenMatteMat, handleSide: 1, wide: true });
  gMug1.position.set(0.41, y3, 0.06);
  b3Group.add(gMug1);
  const gMug2 = makeMug(THREE, { rTop: 0.047, rBot: 0.044, h: 0.085, outerMat: darkGreenMatteMat, handleSide: 1, wide: true });
  gMug2.position.set(0.41, y3 + 0.088, 0.045);
  b3Group.add(gMug2);

  // Right bay right: tall emerald thermoses & studded dark-green tumbler with straw
  [
    { x: 0.56, z: 0.06, rT: 0.036, rB: 0.034, h: 0.22, mat: brightEmeraldMat, lid: goldTrimMat, straw: false },
    { x: 0.65, z: 0.03, rT: 0.036, rB: 0.034, h: 0.22, mat: darkEmeraldMat, lid: goldTrimMat, straw: false },
    { x: 0.74, z: 0.065, rT: 0.045, rB: 0.031, h: 0.205, mat: darkEmeraldMat, lid: darkEmeraldMat, straw: true },
    { x: 0.82, z: -0.02, rT: 0.042, rB: 0.031, h: 0.20, mat: brightEmeraldMat, lid: brightEmeraldMat, straw: true },
  ].forEach((t) => {
    const cup = makeTumbler(THREE, { rTop: t.rT, rBot: t.rB, h: t.h, bodyMat: t.mat, lidMat: t.lid, strawMat: t.straw ? greenStrawMat : null });
    cup.position.set(t.x, y3, t.z);
    b3Group.add(cup);
  });

  // =========================================================================
  // BALDA 4: TERRAZZO, TAZAS BLANCAS/VERDES, NEGRO/VERDE, ONDAS Y AJEDREZADO
  // =========================================================================
  const y4 = spec.shelfYs[3];
  const b4Group = new THREE.Group();
  b4Group.name = 'balda_4_terrazzo_y_graficos';
  root.add(b4Group);

  const terrazzoMat = new THREE.MeshStandardMaterial({ map: makeTerrazzoTexture(THREE), roughness: 0.42 });
  const waveMat = new THREE.MeshStandardMaterial({ map: makeWaveMarbleTexture(THREE), roughness: 0.35 });
  const checkerMat = new THREE.MeshStandardMaterial({ map: makeCheckerWaveTexture(THREE), roughness: 0.38 });
  const matteBlackMat = new THREE.MeshStandardMaterial({ color: 0x1d1f21, roughness: 0.55, metalness: 0.12 });
  const brightGreenMat = new THREE.MeshStandardMaterial({ color: 0x16b364, roughness: 0.38 });
  const clearMintMat = new THREE.MeshStandardMaterial({ color: 0xd8ede4, transparent: true, opacity: 0.46, roughness: 0.12 });
  const blackStrawMat = new THREE.MeshStandardMaterial({ color: 0x191b1d, roughness: 0.4 });
  const bambooLidMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.5 });

  // Balda 4 Left: 2 terrazzo tumblers, white/green mugs + green thermoses behind, black/green thermoses, wave marble cup
  [-0.79, -0.69].forEach((x, i) => {
    const t = makeTumbler(THREE, { rTop: 0.044, rBot: 0.031, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
    t.position.set(x, y4, 0.065 - i * 0.025);
    b4Group.add(t);
  });
  // Background green thermoses
  [-0.57, -0.50].forEach((x) => {
    const t = makeTumbler(THREE, { rTop: 0.034, rBot: 0.034, h: 0.18, bodyMat: darkEmeraldMat, lidMat: darkEmeraldMat });
    t.position.set(x, y4, -0.05);
    b4Group.add(t);
  });
  // Center white mugs with green rim/interior
  [[-0.55, 0.075, 0.068], [-0.47, 0.075, 0.068], [-0.39, 0.065, 0.095], [-0.43, -0.01, 0.095]].forEach(([x, z, mh]) => {
    const m = makeMug(THREE, { rTop: mh > 0.08 ? 0.045 : 0.033, rBot: mh > 0.08 ? 0.036 : 0.027, h: mh, outerMat: whiteCeramicMat, innerMat: brightGreenMat, handleSide: 1 });
    m.position.set(x, y4, z);
    b4Group.add(m);
  });
  // Black thermos with green band + black thermos with bright green lid + marble wave cup
  const b4t1 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.175, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat });
  b4t1.position.set(-0.28, y4, 0.065); b4Group.add(b4t1);
  const b4t2 = makeTumbler(THREE, { rTop: 0.038, rBot: 0.032, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true });
  b4t2.position.set(-0.19, y4, 0.065); b4Group.add(b4t2);
  const b4w = makeTumbler(THREE, { rTop: 0.041, rBot: 0.031, h: 0.155, bodyMat: waveMat, lidMat: whiteCeramicMat });
  b4w.position.set(-0.10, y4, 0.065); b4Group.add(b4w);

  // Balda 4 Right: clear cup, black thermos, terrazzo cup, stacked black mugs, black/green thermos, checker + green lid, black + green lid, tall checker
  const b4r1 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.029, h: 0.165, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat });
  b4r1.position.set(0.11, y4, 0.07); b4Group.add(b4r1);
  const b4r2 = makeTumbler(THREE, { rTop: 0.035, rBot: 0.033, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat });
  b4r2.position.set(0.19, y4, 0.01); b4Group.add(b4r2);
  const b4r3 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.19, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
  b4r3.position.set(0.27, y4, 0.07); b4Group.add(b4r3);
  // Matte black mugs stacked
  const bm1 = makeMug(THREE, { rTop: 0.042, rBot: 0.038, h: 0.095, outerMat: matteBlackMat, handleSide: 1 });
  bm1.position.set(0.38, y4, 0.06); b4Group.add(bm1);
  const bm2 = makeMug(THREE, { rTop: 0.042, rBot: 0.038, h: 0.095, outerMat: matteBlackMat, handleSide: 1 });
  bm2.position.set(0.38, y4 + 0.095, -0.01); b4Group.add(bm2);
  // Black thermos with green grip + checker with green lid + black with green lid + tall checker
  const b4r5 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat });
  b4r5.position.set(0.49, y4, 0.065); b4Group.add(b4r5);
  const b4r6 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.031, h: 0.175, bodyMat: checkerMat, lidMat: brightGreenMat, strawMat: greenStrawMat });
  b4r6.position.set(0.58, y4, 0.065); b4Group.add(b4r6);
  const b4r7 = makeTumbler(THREE, { rTop: 0.038, rBot: 0.031, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true });
  b4r7.position.set(0.68, y4, 0.065); b4Group.add(b4r7);
  const b4r8 = makeTumbler(THREE, { rTop: 0.039, rBot: 0.035, h: 0.20, bodyMat: checkerMat, lidMat: matteBlackMat });
  b4r8.position.set(0.79, y4, 0.065); b4Group.add(b4r8);

  // =========================================================================
  // BALDA 5 (INFERIOR): MIX DE TERMOS, AJEDREZADO TAPA MADERA, TAZAS CREMA
  // =========================================================================
  const y5 = spec.shelfYs[4];
  const b5Group = new THREE.Group();
  b5Group.name = 'balda_5_inferior';
  root.add(b5Group);

  const creamCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.26 });

  // Balda 5 Left
  const b5l1 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.030, h: 0.17, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat });
  b5l1.position.set(-0.80, y5, 0.01); b5Group.add(b5l1);
  const b5l2 = makeTumbler(THREE, { rTop: 0.041, rBot: 0.031, h: 0.16, bodyMat: waveMat, lidMat: whiteCeramicMat });
  b5l2.position.set(-0.74, y5, 0.07); b5Group.add(b5l2);
  const b5l3 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat });
  b5l3.position.set(-0.63, y5, 0.065); b5Group.add(b5l3);
  const b5l4 = makeMug(THREE, { rTop: 0.044, rBot: 0.040, h: 0.095, outerMat: darkEmeraldMat, handleSide: 1 });
  b5l4.position.set(-0.52, y5, 0.065); b5Group.add(b5l4);
  const b5l5 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.034, h: 0.20, bodyMat: checkerMat, lidMat: bambooLidMat, woodLid: true });
  b5l5.position.set(-0.40, y5, 0.065); b5Group.add(b5l5);
  [-0.30, -0.20].forEach((x) => {
    const t = makeTumbler(THREE, { rTop: 0.038, rBot: 0.031, h: 0.165, bodyMat: matteBlackMat, lidMat: brightGreenMat, emblem: true });
    t.position.set(x, y5, 0.065); b5Group.add(t);
  });
  const b5l8 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
  b5l8.position.set(-0.10, y5, 0.065); b5Group.add(b5l8);

  // Balda 5 Right
  const b5r1 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
  b5r1.position.set(0.10, y5, 0.065); b5Group.add(b5r1);
  const b5r2 = makeTumbler(THREE, { rTop: 0.036, rBot: 0.032, h: 0.185, bodyMat: matteBlackMat, lidMat: matteBlackMat, bandMat: brightGreenMat });
  b5r2.position.set(0.20, y5, 0.065); b5Group.add(b5r2);
  const b5r3 = makeTumbler(THREE, { rTop: 0.043, rBot: 0.031, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
  b5r3.position.set(0.30, y5, 0.065); b5Group.add(b5r3);
  // 2 stacked rounded cream mugs
  [0, 0.088].forEach((dy) => {
    const cm = makeMug(THREE, { rTop: 0.045, rBot: 0.040, h: 0.088, outerMat: creamCeramicMat, handleSide: 1 });
    cm.position.set(0.41, y5 + dy, 0.065); b5Group.add(cm);
  });
  const b5r5 = makeTumbler(THREE, { rTop: 0.035, rBot: 0.033, h: 0.195, bodyMat: matteBlackMat, lidMat: matteBlackMat });
  b5r5.position.set(0.51, y5, 0.05); b5Group.add(b5r5);
  const b5r6 = makeTumbler(THREE, { rTop: 0.042, rBot: 0.030, h: 0.185, bodyMat: terrazzoMat, lidMat: matteBlackMat, strawMat: blackStrawMat });
  b5r6.position.set(0.61, y5, 0.065); b5Group.add(b5r6);
  // Tall white mugs with handles
  [0.72, 0.72].forEach((x, idx) => {
    const wm = makeMug(THREE, { rTop: 0.044, rBot: 0.040, h: 0.105, outerMat: whiteCeramicMat, handleSide: 1 });
    wm.position.set(x, y5 + idx * 0.105, 0.055 - idx * 0.02); b5Group.add(wm);
  });
  const b5r8 = makeTumbler(THREE, { rTop: 0.040, rBot: 0.029, h: 0.18, bodyMat: clearMintMat, lidMat: clearMintMat, strawMat: clearMintMat });
  b5r8.position.set(0.83, y5, 0.065); b5Group.add(b5r8);

  root.userData = {
    preset: capsulePreset,
    dimensionsMeters: { width: spec.totalWidth, height: spec.totalHeight, depth: spec.depth },
    shelves: 5,
    cabinetDoors: 4,
    balda1: { leftBags: 8, rightBags: 4, capsuleColumns: cols.length, capsuleBoxes: totalCapsuleBoxes },
  };

  return root;
}
