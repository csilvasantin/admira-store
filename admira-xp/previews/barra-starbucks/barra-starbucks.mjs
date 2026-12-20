// Barra de preparación y espresso (sb-backbar) · Hiperreal PBR · Planograma demo alsea-sbux-021
// CERO logos oficiales de Starbucks · CERO precios inventados.
// Dimensiones exactas del cuerpo de catálogo 44 (sb-backbar) en admira-xp:
//   Slot: col=3, row=0, fp=[10, 1]
//   Caja local exacta de catalog/44/best.glb: X ∈ [0, 10], Y ∈ [0, 0.96], Z ∈ [0, 1.00]
//   Centrado para visor: X ∈ [-5, +5], Y ∈ [0, 0.96] (cuerpo) / [0, 1.66] (con equipos), Z ∈ [-0.5, +0.5].
//   Pared trasera: -Z · Frente barista / tienda: +Z.
//   Partes vivas preservadas en admira-xp: starbucks:sb-backbar:equipo (parts 10..end),
//   starbucks-ipad-01 (local X=4.60..5.25, Y>=0.96) y 6 menú boards (Y>=1.75).

function makeCanvas(w, h, draw) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  return c;
}

function makeTexture(THREE, w, h, draw, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const c = makeCanvas(w, h, draw);
  if (!c) return null;
  const tex = new THREE.CanvasTexture(c);
  if (srgb && 'SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Autocontained warm cafe studio PMREM environment (matches sb-mugs & sb-pastry)
export function createCafeStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2a221b);

  const addPanel = (color, intensity, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };
  addPanel(0xfff1d6, 3.2, 10, 3.2, [0, 5.4, 1.5], [Math.PI / 2, 0, 0]);
  addPanel(0xffe6bd, 2.3, 6, 2.6, [5.5, 3.8, 3.5], [0.4, -0.7, 0]);
  addPanel(0xdbeeff, 2.0, 6, 4.0, [-6.0, 2.8, 3.5], [0, 0.85, 0]);
  addPanel(0xffd79e, 1.6, 8, 2.2, [0, 3.0, -5.0], [0, 0, 0]);
  addPanel(0x6e5c4a, 0.65, 16, 16, [0, -2.5, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

function createMaterials(THREE) {
  // 1. Roble miel satinado con veta y nudos sutiles
  const oakColor = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c7148';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 0.14) * 8 + Math.sin(y * 0.43) * 4 + (Math.sin(y * 1.7) * 2);
      const r = Math.min(255, Math.max(0, 156 + n)) | 0;
      const g = Math.min(255, Math.max(0, 113 + n * 0.78)) | 0;
      const b = Math.min(255, Math.max(0, 72 + n * 0.52)) | 0;
      ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
      ctx.fillRect(0, y, w, 1);
    }
    ctx.strokeStyle = 'rgba(65,42,22,0.22)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const yy = (i * 11.3) % h;
      ctx.moveTo(0, yy);
      ctx.bezierCurveTo(w * 0.3, yy + ((i % 3) - 1) * 4, w * 0.7, yy - ((i % 2) * 3), w, yy);
      ctx.lineWidth = 0.8 + (i % 2) * 0.5;
      ctx.stroke();
    }
    for (const [kx, ky, kr] of [[68, 92, 7], [190, 184, 5]]) {
      const gr = ctx.createRadialGradient(kx, ky, 1, kx, ky, kr);
      gr.addColorStop(0, 'rgba(62,38,20,0.45)');
      gr.addColorStop(1, 'rgba(62,38,20,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(kx, ky, kr * 1.7, kr * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeatX: 2, repeatY: 1, srgb: true });

  const oakBump = makeTexture(THREE, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = (128 + Math.sin(y * 0.45) * 16 + Math.sin(y * 1.9) * 8) | 0;
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeatX: 2, repeatY: 1, srgb: false });

  // 2. Acero inoxidable cepillado
  const steelTex = makeTexture(THREE, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#b9c0c2';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const d = (Math.sin(y * 2.7) * 6 + Math.cos(y * 7.1) * 4);
      const v = Math.min(240, Math.max(150, 188 + d)) | 0;
      ctx.fillStyle = 'rgb(' + v + ',' + (v + 2) + ',' + (v + 4) + ')';
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeatX: 2, repeatY: 2, srgb: true });

  const steelBump = makeTexture(THREE, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = (128 + Math.sin(y * 3.1) * 18) | 0;
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeatX: 3, repeatY: 3, srgb: false });

  // 3. Cuarzo / piedra técnica satinada (encimera)
  const quartzColor = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ddd5c7';
    ctx.fillRect(0, 0, w, h);
    let seed = 42;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (let i = 0; i < 2400; i++) {
      const x = rand() * w, y = rand() * h, r = 0.5 + rand() * 1.6;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(135,126,112,0.16)' : 'rgba(255,252,245,0.25)';
      ctx.fillRect(x, y, r, r);
    }
    ctx.strokeStyle = 'rgba(155,145,130,0.14)';
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      ctx.moveTo(0, v * 52 + 18);
      ctx.bezierCurveTo(w * 0.35, v * 52 + 6, w * 0.65, v * 52 + 32, w, v * 52 + 14);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }, { repeatX: 6, repeatY: 1, srgb: true });

  // 4. Azulejo cerámico biselado (salpicadero)
  const tileColor = makeTexture(THREE, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#cfc7bc';
    ctx.fillRect(0, 0, w, h);
    const cols = 4, rows = 4;
    const tw = w / cols, th = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (tw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * tw + off + 2;
        const y = r * th + 2;
        const shade = 236 + ((r * 3 + c * 5) % 7) - 3;
        const gr = ctx.createLinearGradient(x, y, x, y + th - 4);
        gr.addColorStop(0, 'rgb(' + (shade + 4) + ',' + (shade + 1) + ',' + (shade - 5) + ')');
        gr.addColorStop(0.5, 'rgb(' + shade + ',' + (shade - 3) + ',' + (shade - 9) + ')');
        gr.addColorStop(1, 'rgb(' + (shade - 7) + ',' + (shade - 10) + ',' + (shade - 15) + ')');
        ctx.fillStyle = gr;
        ctx.fillRect(x, y, tw - 4, th - 4);
      }
    }
  }, { repeatX: 10, repeatY: 2, srgb: true });

  const tileBump = makeTexture(THREE, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, w, h);
    const cols = 4, rows = 4;
    const tw = w / cols, th = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (tw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = '#e6e6e6';
        ctx.fillRect(c * tw + off + 3, r * th + 3, tw - 6, th - 6);
      }
    }
  }, { repeatX: 10, repeatY: 2, srgb: false });

  // 5. Granos de café tostado
  const beansTex = makeTexture(THREE, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#2c190e';
    ctx.fillRect(0, 0, w, h);
    let s = 17;
    const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
    for (let i = 0; i < 240; i++) {
      const x = rnd() * w, y = rnd() * h, ang = rnd() * Math.PI;
      const tone = 44 + Math.floor(rnd() * 34);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgb(' + (tone + 20) + ',' + tone + ',' + Math.max(10, tone - 18) + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1d0f07';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
      ctx.restore();
    }
  }, { repeatX: 2, repeatY: 2, srgb: true });

  // 6. Rejilla perforada de goteo / ventilación
  const grateTex = makeTexture(THREE, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#9aa1a4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#202426';
    for (let y = 6; y < h; y += 12) {
      for (let x = 6; x < w; x += 12) {
        ctx.fillRect(x, y, 7, 4);
      }
    }
  }, { repeatX: 4, repeatY: 2, srgb: true });

  function makeDisplayMat(text, accent = '#4be39b', bg = '#101618') {
    const tex = makeTexture(THREE, 128, 48, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2a3438';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = accent;
      ctx.font = 'bold 21px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2 + 1);
    }, { srgb: true });
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.1,
    });
  }

  function makeLabelMat(title, subtitle, bandColor = '#1f5a44') {
    const tex = makeTexture(THREE, 128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#f3ecdf';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = bandColor;
      ctx.fillRect(0, 0, w, 28);
      ctx.fillRect(0, h - 16, w, 16);
      ctx.fillStyle = '#1f2321';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 62);
      ctx.fillStyle = '#5a5348';
      ctx.font = '11px sans-serif';
      ctx.fillText(subtitle, w / 2, 86);
    }, { srgb: true });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.04 });
  }

  return {
    oak: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: oakColor,
      bumpMap: oakBump,
      bumpScale: 0.004,
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.26,
      clearcoatRoughness: 0.38,
    }),
    oakDark: new THREE.MeshPhysicalMaterial({
      color: 0xb69574,
      map: oakColor,
      bumpMap: oakBump,
      bumpScale: 0.004,
      roughness: 0.52,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.45,
    }),
    anthracite: new THREE.MeshPhysicalMaterial({
      color: 0x26292c,
      bumpMap: steelBump,
      bumpScale: 0.002,
      roughness: 0.36,
      metalness: 0.74,
    }),
    pianoBlack: new THREE.MeshPhysicalMaterial({
      color: 0x131618,
      roughness: 0.14,
      metalness: 0.18,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    }),
    steel: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: steelTex,
      bumpMap: steelBump,
      bumpScale: 0.003,
      roughness: 0.24,
      metalness: 0.88,
    }),
    chrome: new THREE.MeshPhysicalMaterial({
      color: 0xe8eef0,
      roughness: 0.08,
      metalness: 0.96,
      clearcoat: 0.4,
    }),
    quartz: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: quartzColor,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.34,
      clearcoatRoughness: 0.24,
    }),
    tile: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: tileColor,
      bumpMap: tileBump,
      bumpScale: 0.006,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.62,
      clearcoatRoughness: 0.14,
    }),
    grate: new THREE.MeshStandardMaterial({
      map: grateTex,
      roughness: 0.35,
      metalness: 0.78,
    }),
    beans: new THREE.MeshStandardMaterial({
      map: beansTex,
      bumpMap: beansTex,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.04,
    }),
    acrylicClear: new THREE.MeshPhysicalMaterial({
      color: 0xdff2f0,
      transparent: true,
      opacity: 0.34,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    }),
    glassAmber: new THREE.MeshPhysicalMaterial({
      color: 0x8f4e18,
      transparent: true,
      opacity: 0.78,
      roughness: 0.09,
      metalness: 0.04,
      clearcoat: 0.9,
    }),
    glassGreen: new THREE.MeshPhysicalMaterial({
      color: 0x265b3d,
      transparent: true,
      opacity: 0.76,
      roughness: 0.09,
      metalness: 0.04,
      clearcoat: 0.9,
    }),
    glassCream: new THREE.MeshPhysicalMaterial({
      color: 0xc99652,
      transparent: true,
      opacity: 0.82,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.85,
    }),
    ceramicWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf1ece2,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.82,
      clearcoatRoughness: 0.1,
    }),
    ceramicSage: new THREE.MeshPhysicalMaterial({
      color: 0x215842,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    }),
    kraft: new THREE.MeshStandardMaterial({
      color: 0xb99164,
      roughness: 0.78,
      metalness: 0.01,
    }),
    cupWhite: new THREE.MeshStandardMaterial({
      color: 0xf4f0e7,
      roughness: 0.56,
      metalness: 0.01,
    }),
    ledWarm: new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffd58a,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    sinkDark: new THREE.MeshStandardMaterial({
      color: 0x42484b,
      roughness: 0.34,
      metalness: 0.82,
    }),
    ice: new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.82,
    }),
    dispFridge1: makeDisplayMat('+3.5°C', '#4be39b'),
    dispFridge2: makeDisplayMat('+4.0°C', '#4be39b'),
    dispEspresso: makeDisplayMat('93°C 9BAR', '#f7c86a'),
    dispOven: makeDisplayMat('245°C', '#ff9259'),
    makeLabelMat,
  };
}

export function buildBarraStarbucks(THREE, { admiraSlotTransform = false, catalogBodyOnly = false } = {}) {
  const root = new THREE.Group();
  root.name = 'sb-backbar-hiperreal';

  const mats = createMaterials(THREE);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 20);
  const cylLowGeo = new THREE.CylinderGeometry(1, 1, 1, 14);
  const sphereGeo = new THREE.SphereGeometry(1, 14, 10);

  const products = [];

  function addMesh(parent, geo, mat, x, y, z, sx, sy, sz, { cast = true, receive = true, rx = 0, ry = 0, rz = 0 } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  function registerProduct(group, meta) {
    const info = {
      ...meta,
      planograma: 'Planograma demo · alsea-sbux-021',
    };
    group.name = 'sku:' + info.sku;
    group.userData.product = info;
    products.push(info);
    return group;
  }

  // =========================================================================
  // 1. CHASIS ESTRUCTURAL Y ENCIMERA (NO clicable como SKU, Y ∈ [0, 0.96])
  //    Exactamente X ∈ [-5, +5], Y ∈ [0, 0.96], Z ∈ [-0.5, +0.5]
  //    -> con admiraSlotTransform (+5, 0, +0.5): [0, 0, 0] a [10, 0.96, 1.00]
  // =========================================================================
  const chassis = new THREE.Group();
  chassis.name = 'chassis:estructura-barra';
  root.add(chassis);

  // Zócalo retranqueado antracita (Y: 0.00..0.08)
  addMesh(chassis, boxGeo, mats.anthracite, 0, 0.04, -0.05, 9.96, 0.08, 0.84);
  // Cuerpo estructural trasero e interiores (Y: 0.08..0.88, Z: -0.50..+0.36)
  addMesh(chassis, boxGeo, mats.oakDark, 0, 0.48, -0.07, 10.0, 0.80, 0.86);
  // Laterales exteriores de roble miel
  addMesh(chassis, boxGeo, mats.oak, -4.98, 0.48, -0.04, 0.04, 0.80, 0.92);
  addMesh(chassis, boxGeo, mats.oak, 4.98, 0.48, -0.04, 0.04, 0.80, 0.92);
  // Encimera de cuarzo técnico satinado (Y: 0.88..0.96, X: -5..+5, Z: -0.5..+0.5)
  addMesh(chassis, boxGeo, mats.quartz, 0, 0.92, 0.0, 10.0, 0.08, 1.00);
  // Listón metálico de remate bajo borde frontal de encimera + tira LED cálida sutil
  addMesh(chassis, boxGeo, mats.anthracite, 0, 0.875, 0.465, 9.96, 0.012, 0.05, { cast: false });
  addMesh(chassis, boxGeo, mats.ledWarm, 0, 0.868, 0.455, 9.76, 0.008, 0.014, { cast: false, receive: false });

  // Detalles empotrados a ras de encimera (Y <= 0.96, seguros para catalogBodyOnly!)
  addMesh(chassis, boxGeo, mats.steel, 4.35, 0.957, 0.02, 0.72, 0.006, 0.56, { cast: false });
  addMesh(chassis, boxGeo, mats.sinkDark, 4.35, 0.958, 0.02, 0.62, 0.004, 0.46, { cast: false });
  addMesh(chassis, boxGeo, mats.steel, -0.78, 0.957, 0.26, 0.24, 0.006, 0.24, { cast: false });
  addMesh(chassis, boxGeo, mats.grate, -0.78, 0.959, 0.26, 0.20, 0.002, 0.20, { cast: false });
  addMesh(chassis, boxGeo, mats.anthracite, -1.10, 0.957, 0.26, 0.22, 0.006, 0.24, { cast: false });
  addMesh(chassis, boxGeo, mats.steel, 3.20, 0.957, 0.05, 0.62, 0.006, 0.54, { cast: false });

  // =========================================================================
  // 2. MÓDULOS BAJO ENCIMERA CON SKU (Y ∈ [0.08, 0.87], Z ∈ [+0.36, +0.44])
  //    (Presentes en ambos GLBs: sb-backbar-best.glb y barra-starbucks.glb)
  // =========================================================================
  function buildOakCabinet(xCenter, width, meta) {
    const g = new THREE.Group();
    root.add(g);
    const doorW = (width - 0.06) / 2;
    for (const side of [-1, 1]) {
      const dx = xCenter + side * (doorW / 2 + 0.015);
      addMesh(g, boxGeo, mats.oak, dx, 0.47, 0.39, doorW, 0.74, 0.032);
      addMesh(g, boxGeo, mats.oakDark, dx, 0.47, 0.404, doorW - 0.07, 0.66, 0.008, { cast: false });
      const hx = xCenter + side * 0.055;
      addMesh(g, boxGeo, mats.anthracite, hx, 0.58, 0.425, 0.016, 0.22, 0.024);
      addMesh(g, boxGeo, mats.anthracite, hx, 0.67, 0.412, 0.016, 0.016, 0.022);
      addMesh(g, boxGeo, mats.anthracite, hx, 0.49, 0.412, 0.016, 0.016, 0.022);
    }
    return registerProduct(g, meta);
  }

  function buildUnderCounterFridge(xCenter, width, dispMat, meta) {
    const g = new THREE.Group();
    root.add(g);
    addMesh(g, boxGeo, mats.steel, xCenter, 0.47, 0.38, width, 0.76, 0.04);
    const doorW = (width - 0.08) / 2;
    for (const side of [-1, 1]) {
      const dx = xCenter + side * (doorW / 2 + 0.015);
      addMesh(g, boxGeo, mats.steel, dx, 0.53, 0.41, doorW, 0.56, 0.035);
      addMesh(g, boxGeo, mats.anthracite, dx, 0.53, 0.395, doorW + 0.01, 0.57, 0.01, { cast: false });
      addMesh(g, boxGeo, mats.chrome, dx, 0.77, 0.44, doorW * 0.65, 0.016, 0.022);
    }
    addMesh(g, boxGeo, mats.anthracite, xCenter, 0.165, 0.408, width - 0.06, 0.13, 0.025);
    addMesh(g, boxGeo, mats.grate, xCenter - width * 0.16, 0.165, 0.422, width * 0.54, 0.09, 0.008, { cast: false });
    addMesh(g, boxGeo, dispMat, xCenter + width * 0.30, 0.165, 0.424, 0.22, 0.075, 0.006, { cast: false });
    return registerProduct(g, meta);
  }

  buildOakCabinet(-3.80, 2.26, {
    sku: 'SBX021-BAR-18',
    nombre: 'Armario Bajo Almacén · Café en Grano y Consumibles',
    categoria: 'Mobiliario Bajo Encimera',
    zona: 'Zona Izquierda · Molinos y Espresso',
    posicion: 'Módulos 1–2 (bajo encimera)',
    acabado: 'Roble miel con veta satinada y tiradores de acero antracita',
    dimensionesCm: '226 × 80 × 86 cm',
    unidadesBloque: '2 cuerpos con puertas dobles y balda interior regulable',
  });

  buildUnderCounterFridge(-1.40, 2.26, mats.dispFridge1, {
    sku: 'SBX021-BAR-16',
    nombre: 'Módulo Frigorífico Bajo Encimera #1 · Lácteos y Vegetales',
    categoria: 'Refrigeración Profesional',
    zona: 'Zona Espresso Central',
    posicion: 'Módulos 3–4 (bajo encimera)',
    acabado: 'Acero inoxidable cepillado AISI 304, tiradores cromados, display +3.5°C',
    dimensionesCm: '226 × 76 × 86 cm',
    unidadesBloque: '2 puertas refrigeradas + rejilla ventilada',
  });

  buildOakCabinet(1.00, 2.26, {
    sku: 'SBX021-BAR-19',
    nombre: 'Armario Bajo Servicio · Vasos, Tapas y Menaje',
    categoria: 'Mobiliario Bajo Encimera',
    zona: 'Zona Central · Siropes y Tés',
    posicion: 'Módulos 5–6 (bajo encimera)',
    acabado: 'Roble miel con veta satinada y tiradores de acero antracita',
    dimensionesCm: '226 × 80 × 86 cm',
    unidadesBloque: '2 cuerpos de almacenamiento rápido de servicio',
  });

  buildUnderCounterFridge(3.15, 1.76, mats.dispFridge2, {
    sku: 'SBX021-BAR-17',
    nombre: 'Módulo Frigorífico Bajo Encimera #2 · Fríos y Bases',
    categoria: 'Refrigeración Profesional',
    zona: 'Zona Fríos y Blenders',
    posicion: 'Módulo 7 (bajo encimera)',
    acabado: 'Acero inoxidable cepillado AISI 304, display digital +4.0°C',
    dimensionesCm: '176 × 76 × 86 cm',
    unidadesBloque: '2 puertas refrigeradas para bases frías y purés',
  });

  // Puerta de registro bajo fregadero (chasis)
  addMesh(chassis, boxGeo, mats.oak, 4.51, 0.47, 0.39, 0.78, 0.74, 0.032);
  addMesh(chassis, boxGeo, mats.anthracite, 4.18, 0.58, 0.425, 0.016, 0.22, 0.024);

  if (catalogBodyOnly) {
    if (admiraSlotTransform) {
      root.position.set(5.0, 0, 0.5);
    }
    root.userData.productCount = products.length;
    root.userData.products = products;
    return root;
  }

  // =========================================================================
  // 3. SALPICADERO CERÁMICO CON TIRA LED Y BALDA AUXILIAR (Y: 0.96..1.66)
  // =========================================================================
  {
    const g = new THREE.Group();
    root.add(g);
    addMesh(g, boxGeo, mats.tile, 0, 1.30, -0.482, 9.98, 0.68, 0.034);
    addMesh(g, boxGeo, mats.anthracite, 0, 1.648, -0.475, 10.0, 0.024, 0.048);
    addMesh(g, boxGeo, mats.ledWarm, 0, 1.445, -0.435, 9.70, 0.014, 0.022, { cast: false, receive: false });
    for (const [bx, bw] of [[-2.55, 3.80], [2.45, 4.10]]) {
      addMesh(g, boxGeo, mats.oak, bx, 1.468, -0.37, bw, 0.032, 0.21);
      for (const sx of [-bw * 0.42, 0, bw * 0.42]) {
        addMesh(g, boxGeo, mats.anthracite, bx + sx, 1.425, -0.41, 0.022, 0.06, 0.13);
      }
    }
    registerProduct(g, {
      sku: 'SBX021-BAR-20',
      nombre: 'Salpicadero Cerámico Biselado con Iluminación LED y Balda',
      categoria: 'Revestimiento y Servicio',
      zona: 'Pared Trasera de Barra',
      posicion: 'Tramo completo (Y: 96–166 cm)',
      acabado: 'Azulejo cerámico esmaltado con lechada cálida, perfil antracita y LED 3000K',
      dimensionesCm: '1000 × 68 × 21 cm',
      unidadesBloque: 'Salpicadero continuo + 2 baldas auxiliares de roble miel',
    });
  }

  // =========================================================================
  // 4. EQUIPOS PROFESIONALES SOBRE ENCIMERA (Y >= 0.96, 15 SKUs adicionales)
  // =========================================================================
  function buildGrinder(x, z, meta) {
    const g = new THREE.Group();
    root.add(g);
    addMesh(g, boxGeo, mats.pianoBlack, x, 1.11, z, 0.24, 0.30, 0.30);
    addMesh(g, boxGeo, mats.steel, x, 1.14, z + 0.155, 0.18, 0.18, 0.02);
    addMesh(g, boxGeo, mats.chrome, x, 1.07, z + 0.175, 0.08, 0.03, 0.05);
    addMesh(g, cylLowGeo, mats.anthracite, x, 1.29, z - 0.01, 0.055, 0.07, 0.055);
    addMesh(g, cylLowGeo, mats.beans, x, 1.41, z - 0.01, 0.095, 0.20, 0.095);
    addMesh(g, cylGeo, mats.acrylicClear, x, 1.44, z - 0.01, 0.112, 0.28, 0.112, { cast: false });
    addMesh(g, cylLowGeo, mats.pianoBlack, x, 1.59, z - 0.01, 0.118, 0.024, 0.118);
    return registerProduct(g, meta);
  }

  buildGrinder(-4.58, -0.08, {
    sku: 'SBX021-BAR-01',
    nombre: 'Molino Profesional #1 · Espresso House Blend',
    categoria: 'Molienda de Café',
    zona: 'Estación Izquierda · Café en Grano',
    posicion: 'Encimera izq. · Posición 1',
    acabado: 'Cuerpo negro piano clearcoat, frente inox, tolva acrílica con granos',
    dimensionesCm: '24 × 64 × 30 cm',
    unidadesBloque: '1 molino electrónico on-demand con tolva 1,5 kg',
  });

  buildGrinder(-4.18, -0.08, {
    sku: 'SBX021-BAR-02',
    nombre: 'Molino Profesional #2 · Descafeinado / Origen Único',
    categoria: 'Molienda de Café',
    zona: 'Estación Izquierda · Café en Grano',
    posicion: 'Encimera izq. · Posición 2',
    acabado: 'Cuerpo negro piano clearcoat, frente inox, tolva acrílica con granos',
    dimensionesCm: '24 × 64 × 30 cm',
    unidadesBloque: '1 molino electrónico on-demand con tolva 1,5 kg',
  });

  // Torre dispensadora de vasos y tapas
  {
    const g = new THREE.Group();
    root.add(g);
    const tx = -3.62, tz = -0.10;
    addMesh(g, boxGeo, mats.anthracite, tx, 0.99, tz, 0.56, 0.06, 0.34);
    const cols = [
      { ox: -0.18, r: 0.048, h: 0.36, mat: mats.kraft },
      { ox: -0.05, r: 0.052, h: 0.42, mat: mats.cupWhite },
      { ox: 0.08, r: 0.044, h: 0.32, mat: mats.kraft },
      { ox: 0.20, r: 0.050, h: 0.26, mat: mats.pianoBlack },
    ];
    for (const c of cols) {
      addMesh(g, cylLowGeo, mats.steel, tx + c.ox, 1.03 + c.h * 0.42, tz - 0.02, c.r + 0.006, c.h * 0.84, c.r + 0.006);
      addMesh(g, cylLowGeo, c.mat, tx + c.ox, 1.04 + c.h * 0.5, tz - 0.02, c.r, c.h, c.r);
      addMesh(g, cylLowGeo, mats.pianoBlack, tx + c.ox, 1.04 + c.h + 0.012, tz - 0.02, c.r + 0.004, 0.018, c.r + 0.004);
    }
    registerProduct(g, {
      sku: 'SBX021-BAR-03',
      nombre: 'Torre Dispensadora de Vasos y Tapas (Sin Logos)',
      categoria: 'Consumibles de Barra',
      zona: 'Estación Izquierda · Servicio Rápido',
      posicion: 'Encimera izq. · Posición 3',
      acabado: 'Organizador acero antracita con vasos kraft/blancos neutros y tapas negras',
      dimensionesCm: '56 × 48 × 34 cm',
      unidadesBloque: '3 columnas de vasos (S/M/L) + 1 columna de tapas',
    });
  }

  // Dos máquinas espresso automáticas
  function buildEspressoMachine(x, z, meta) {
    const g = new THREE.Group();
    root.add(g);
    addMesh(g, boxGeo, mats.steel, x, 1.19, z - 0.04, 0.96, 0.46, 0.52);
    addMesh(g, boxGeo, mats.pianoBlack, x, 1.32, z + 0.225, 0.92, 0.18, 0.03);
    addMesh(g, boxGeo, mats.dispEspresso, x, 1.33, z + 0.242, 0.22, 0.085, 0.006, { cast: false });
    for (const gx of [-0.24, 0.24]) {
      addMesh(g, cylLowGeo, mats.chrome, x + gx, 1.18, z + 0.25, 0.055, 0.08, 0.055);
      addMesh(g, cylLowGeo, mats.pianoBlack, x + gx, 1.13, z + 0.28, 0.022, 0.03, 0.07, { rx: Math.PI / 2 });
      addMesh(g, cylLowGeo, mats.ceramicWhite, x + gx, 1.045, z + 0.25, 0.042, 0.075, 0.042);
    }
    for (const side of [-1, 1]) {
      addMesh(g, cylLowGeo, mats.chrome, x + side * 0.40, 1.15, z + 0.25, 0.009, 0.19, 0.009, { rz: side * 0.18 });
      addMesh(g, cylLowGeo, mats.pianoBlack, x + side * 0.42, 1.24, z + 0.24, 0.022, 0.028, 0.022);
    }
    addMesh(g, boxGeo, mats.steel, x, 0.985, z + 0.28, 0.94, 0.045, 0.16);
    addMesh(g, boxGeo, mats.grate, x, 1.01, z + 0.28, 0.88, 0.008, 0.13, { cast: false });
    addMesh(g, boxGeo, mats.chrome, x, 1.45, z + 0.19, 0.92, 0.012, 0.012);
    addMesh(g, boxGeo, mats.chrome, x - 0.46, 1.45, z - 0.04, 0.012, 0.012, 0.46);
    addMesh(g, boxGeo, mats.chrome, x + 0.46, 1.45, z - 0.04, 0.012, 0.012, 0.46);
    for (let i = 0; i < 4; i++) {
      const cx = x - 0.34 + i * 0.11;
      const mat = i % 2 ? mats.ceramicSage : mats.ceramicWhite;
      addMesh(g, cylLowGeo, mat, cx, 1.46, z + 0.08, 0.038, 0.068, 0.038);
    }
    for (const hx of [0.16, 0.34]) {
      addMesh(g, cylLowGeo, mats.beans, x + hx, 1.52, z - 0.10, 0.068, 0.16, 0.068);
      addMesh(g, cylGeo, mats.acrylicClear, x + hx, 1.54, z - 0.10, 0.078, 0.22, 0.078, { cast: false });
      addMesh(g, cylLowGeo, mats.pianoBlack, x + hx, 1.655, z - 0.10, 0.082, 0.018, 0.082);
    }
    return registerProduct(g, meta);
  }

  buildEspressoMachine(-2.68, -0.06, {
    sku: 'SBX021-BAR-04',
    nombre: 'Máquina Espresso Automática #1 · Doble Grupo',
    categoria: 'Extracción Espresso',
    zona: 'Zona Espresso Principal',
    posicion: 'Encimera central-izq. · Estación 1',
    acabado: 'Acero inoxidable cepillado, panel negro piano clearcoat, tolvas acrílicas y lanzas cromadas',
    dimensionesCm: '96 × 70 × 64 cm',
    unidadesBloque: '1 máquina superautomática doble grupo + calientatazas + 2 tolvas',
  });

  buildEspressoMachine(-1.60, -0.06, {
    sku: 'SBX021-BAR-05',
    nombre: 'Máquina Espresso Automática #2 · Doble Grupo',
    categoria: 'Extracción Espresso',
    zona: 'Zona Espresso Principal',
    posicion: 'Encimera central-izq. · Estación 2',
    acabado: 'Acero inoxidable cepillado, panel negro piano clearcoat, tolvas acrílicas y lanzas cromadas',
    dimensionesCm: '96 × 70 × 64 cm',
    unidadesBloque: '1 máquina superautomática doble grupo + calientatazas + 2 tolvas',
  });

  // Estación de jarras de leche, knock-box y pitcher rinser
  {
    const g = new THREE.Group();
    root.add(g);
    const kx = -0.82;
    addMesh(g, cylLowGeo, mats.pianoBlack, -1.10, 0.975, 0.26, 0.014, 0.20, 0.014, { rx: Math.PI / 2 });
    for (let i = 0; i < 3; i++) {
      const px = kx - 0.14 + i * 0.15;
      const pz = -0.06 + (i % 2) * 0.08;
      const h = 0.13 + (i % 2) * 0.025;
      addMesh(g, cylLowGeo, mats.chrome, px, 0.96 + h / 2, pz, 0.048, h, 0.048);
      addMesh(g, boxGeo, mats.chrome, px + 0.055, 0.96 + h * 0.55, pz, 0.022, h * 0.55, 0.012);
    }
    addMesh(g, boxGeo, mats.pianoBlack, -0.58, 0.968, 0.24, 0.16, 0.014, 0.18);
    addMesh(g, cylLowGeo, mats.chrome, -0.58, 0.99, 0.24, 0.032, 0.03, 0.032);
    addMesh(g, cylLowGeo, mats.oak, -0.58, 1.035, 0.24, 0.022, 0.065, 0.022);
    registerProduct(g, {
      sku: 'SBX021-BAR-06',
      nombre: 'Estación de Jarras de Leche, Pitcher Rinser y Knock-Box',
      categoria: 'Utillaje Barista',
      zona: 'Zona Espresso Principal',
      posicion: 'Encimera entre espresso y comandas',
      acabado: 'Acero inoxidable cromado, knock-box antracita y tamper en roble miel',
      dimensionesCm: '68 × 18 × 44 cm',
      unidadesBloque: '3 jarras de emulsión + rinser empotrado + knock-box + tamper',
    });
  }

  // Organizador de comandas
  {
    const g = new THREE.Group();
    root.add(g);
    const ox = -0.05, oz = -0.22;
    addMesh(g, boxGeo, mats.oak, ox, 1.01, oz, 0.52, 0.10, 0.22);
    addMesh(g, boxGeo, mats.cupWhite, ox - 0.15, 1.06, oz, 0.15, 0.09, 0.14);
    addMesh(g, boxGeo, mats.kraft, ox + 0.02, 1.055, oz, 0.14, 0.08, 0.14);
    addMesh(g, cylLowGeo, mats.oakDark, ox + 0.18, 1.09, oz, 0.038, 0.14, 0.038);
    registerProduct(g, {
      sku: 'SBX021-BAR-07',
      nombre: 'Organizador de Comandas · Servilletas, Mangas y Agitadores',
      categoria: 'Servicio de Barra',
      zona: 'Zona Central · Punto de Comandas',
      posicion: 'Encimera central (tras hueco iPad)',
      acabado: 'Caja de roble miel satinado con consumibles kraft y blancos neutros',
      dimensionesCm: '52 × 19 × 22 cm',
      unidadesBloque: '3 compartimentos de servicio rápido',
    });
  }

  // Gradillas de siropes y toppings
  function buildSyrupRack(xCenter, bottles, meta) {
    const g = new THREE.Group();
    root.add(g);
    const w = bottles.length * 0.145 + 0.10;
    addMesh(g, boxGeo, mats.anthracite, xCenter, 0.99, -0.04, w, 0.06, 0.26);
    addMesh(g, boxGeo, mats.anthracite, xCenter, 1.03, -0.11, w, 0.06, 0.12);
    bottles.forEach((b, idx) => {
      const bx = xCenter - ((bottles.length - 1) * 0.145) / 2 + idx * 0.145;
      const bz = idx % 2 === 0 ? 0.01 : -0.11;
      const baseY = idx % 2 === 0 ? 1.02 : 1.06;
      addMesh(g, cylLowGeo, b.glassMat, bx, baseY + 0.105, bz, 0.038, 0.21, 0.038);
      addMesh(g, cylLowGeo, b.glassMat, bx, baseY + 0.23, bz, 0.018, 0.05, 0.018);
      const labelMat = mats.makeLabelMat(b.name, 'SYRUP · 750ML', b.band);
      addMesh(g, boxGeo, labelMat, bx, baseY + 0.105, bz + 0.036, 0.056, 0.095, 0.005, { cast: false });
      addMesh(g, cylLowGeo, mats.chrome, bx, baseY + 0.265, bz, 0.020, 0.028, 0.020);
      addMesh(g, cylLowGeo, mats.chrome, bx, baseY + 0.305, bz, 0.006, 0.055, 0.006);
      addMesh(g, boxGeo, mats.chrome, bx, baseY + 0.33, bz + 0.024, 0.012, 0.012, 0.062);
    });
    return registerProduct(g, meta);
  }

  buildSyrupRack(0.76, [
    { name: 'VAINILLA', band: '#c79c56', glassMat: mats.glassAmber },
    { name: 'CARAMELO', band: '#a86428', glassMat: mats.glassAmber },
    { name: 'AVELLANA', band: '#6e4526', glassMat: mats.glassAmber },
    { name: 'CLÁSICO', band: '#285a43', glassMat: mats.glassCream },
  ], {
    sku: 'SBX021-BAR-08',
    nombre: 'Gradilla de Siropes Clásicos (4 Botellas + Pumps)',
    categoria: 'Siropes y Toppings',
    zona: 'Estación de Siropes y Bebidas',
    posicion: 'Encimera central-der. · Rack 1',
    acabado: 'Gradilla escalonada antracita, cristal ambarino y dosificadores cromados',
    dimensionesCm: '68 × 44 × 26 cm',
    unidadesBloque: '4 botellas 750 ml (Vainilla, Caramelo, Avellana, Clásico)',
  });

  buildSyrupRack(1.56, [
    { name: 'CHAI', band: '#8c4428', glassMat: mats.glassAmber },
    { name: 'MATCHA', band: '#2f6d42', glassMat: mats.glassGreen },
    { name: 'MOCHA', band: '#42291c', glassMat: mats.glassAmber },
    { name: 'SAL. CARAM', band: '#b57b36', glassMat: mats.glassCream },
    { name: 'TOFFEE', band: '#7c4d24', glassMat: mats.glassAmber },
  ], {
    sku: 'SBX021-BAR-09',
    nombre: 'Gradilla de Siropes Especialidad y Salsas (5 Botellas + Pumps)',
    categoria: 'Siropes y Toppings',
    zona: 'Estación de Siropes y Bebidas',
    posicion: 'Encimera central-der. · Rack 2',
    acabado: 'Gradilla escalonada antracita, botellas cristal/salsa y pumps cromados',
    dimensionesCm: '82 × 44 × 26 cm',
    unidadesBloque: '5 botellas/dispensadores (Chai, Matcha, Mocha, Caramelo Salado, Toffee)',
  });

  // Estación de tés e infusiones
  {
    const g = new THREE.Group();
    root.add(g);
    const tx = 2.16, tz = -0.10;
    addMesh(g, boxGeo, mats.steel, tx - 0.14, 1.19, tz - 0.04, 0.22, 0.46, 0.28);
    addMesh(g, boxGeo, mats.pianoBlack, tx - 0.14, 1.33, tz + 0.105, 0.18, 0.10, 0.015);
    addMesh(g, cylLowGeo, mats.chrome, tx - 0.14, 1.22, tz + 0.13, 0.014, 0.06, 0.014);
    addMesh(g, boxGeo, mats.grate, tx - 0.14, 0.975, tz + 0.14, 0.20, 0.025, 0.11);
    const teas = [
      { ox: 0.06, oz: -0.10, n: 'EARL GREY', c: '#2c3d55' },
      { ox: 0.19, oz: -0.10, n: 'SENCHA', c: '#2f6d42' },
      { ox: 0.06, oz: 0.04, n: 'ROOIBOS', c: '#963b28' },
      { ox: 0.19, oz: 0.04, n: 'MANZANILLA', c: '#c79a3a' },
    ];
    for (const t of teas) {
      addMesh(g, cylLowGeo, mats.acrylicClear, tx + t.ox, 1.065, tz + t.oz, 0.052, 0.18, 0.052, { cast: false });
      addMesh(g, cylLowGeo, mats.oak, tx + t.ox, 1.165, tz + t.oz, 0.054, 0.024, 0.054);
      const lm = mats.makeLabelMat(t.n, 'INFUSIÓN HOJA', t.c);
      addMesh(g, boxGeo, lm, tx + t.ox, 1.06, tz + t.oz + 0.05, 0.068, 0.078, 0.004, { cast: false });
    }
    registerProduct(g, {
      sku: 'SBX021-BAR-10',
      nombre: 'Estación de Tés e Infusiones + Dispensador Agua Caliente',
      categoria: 'Tés e Infusiones',
      zona: 'Zona Central-Derecha',
      posicion: 'Encimera entre siropes y fríos',
      acabado: 'Dispensador inox cepillado y 4 tarros herméticos de cristal con tapa roble',
      dimensionesCm: '56 × 46 × 34 cm',
      unidadesBloque: '1 hervidor profesional + 4 variedades de té en hoja',
    });
  }

  // Dos batidoras (blenders) con campana acrílica
  function buildBlender(x, z, meta) {
    const g = new THREE.Group();
    root.add(g);
    addMesh(g, boxGeo, mats.pianoBlack, x, 1.045, z, 0.24, 0.17, 0.26);
    addMesh(g, boxGeo, mats.steel, x, 1.05, z + 0.132, 0.18, 0.06, 0.01);
    addMesh(g, cylLowGeo, mats.chrome, x, 1.15, z, 0.055, 0.03, 0.055);
    addMesh(g, cylGeo, mats.acrylicClear, x, 1.27, z, 0.072, 0.22, 0.072, { cast: false });
    addMesh(g, cylLowGeo, mats.pianoBlack, x, 1.39, z, 0.075, 0.022, 0.075);
    addMesh(g, boxGeo, mats.acrylicClear, x, 1.29, z, 0.24, 0.34, 0.25, { cast: false });
    addMesh(g, boxGeo, mats.anthracite, x, 1.462, z, 0.245, 0.014, 0.255);
    addMesh(g, boxGeo, mats.chrome, x, 1.21, z + 0.135, 0.10, 0.014, 0.022);
    return registerProduct(g, meta);
  }

  buildBlender(2.58, -0.06, {
    sku: 'SBX021-BAR-11',
    nombre: 'Batidora Profesional #1 · Bebidas Frías (Con Campana)',
    categoria: 'Estación de Fríos',
    zona: 'Zona Fríos y Blenders',
    posicion: 'Encimera derecha · Blender 1',
    acabado: 'Base negro piano, jarra graduada y campana acrílica insonorizada',
    dimensionesCm: '24 × 51 × 26 cm',
    unidadesBloque: '1 blender de alta potencia con cerramiento acústico',
  });

  buildBlender(2.88, -0.06, {
    sku: 'SBX021-BAR-12',
    nombre: 'Batidora Profesional #2 · Frappés y Smoothies (Con Campana)',
    categoria: 'Estación de Fríos',
    zona: 'Zona Fríos y Blenders',
    posicion: 'Encimera derecha · Blender 2',
    acabado: 'Base negro piano, jarra graduada y campana acrílica insonorizada',
    dimensionesCm: '24 × 51 × 26 cm',
    unidadesBloque: '1 blender de alta potencia con cerramiento acústico',
  });

  // Estación de hielo y pala
  {
    const g = new THREE.Group();
    root.add(g);
    const ix = 3.24, iz = 0.04;
    addMesh(g, boxGeo, mats.steel, ix, 0.972, iz - 0.12, 0.56, 0.022, 0.26);
    addMesh(g, boxGeo, mats.chrome, ix, 0.992, iz - 0.02, 0.18, 0.014, 0.016);
    addMesh(g, boxGeo, mats.ice, ix, 0.968, iz + 0.12, 0.50, 0.018, 0.22, { cast: false });
    addMesh(g, boxGeo, mats.anthracite, ix + 0.30, 1.03, iz - 0.16, 0.09, 0.14, 0.12);
    addMesh(g, cylLowGeo, mats.chrome, ix + 0.30, 1.13, iz - 0.16, 0.022, 0.12, 0.022, { rz: 0.18 });
    registerProduct(g, {
      sku: 'SBX021-BAR-13',
      nombre: 'Estación de Hielo Empotrada con Tapa Deslizante y Pala',
      categoria: 'Estación de Fríos',
      zona: 'Zona Fríos y Blenders',
      posicion: 'Encimera derecha · Junto a blenders',
      acabado: 'Acero inoxidable AISI 304, tapa corredera y pala dosificadora cromada',
      dimensionesCm: '62 × 22 × 54 cm',
      unidadesBloque: '1 cuba aislada de hielo + soporte y pala de servicio',
    });
  }

  // Horno rápido de calentado
  {
    const g = new THREE.Group();
    root.add(g);
    const ox = 3.84, oz = -0.08;
    addMesh(g, boxGeo, mats.steel, ox, 1.24, oz, 0.62, 0.56, 0.54);
    addMesh(g, boxGeo, mats.anthracite, ox, 1.49, oz, 0.60, 0.06, 0.52);
    addMesh(g, boxGeo, mats.steel, ox, 1.19, oz + 0.28, 0.56, 0.34, 0.032);
    addMesh(g, boxGeo, mats.pianoBlack, ox, 1.20, oz + 0.298, 0.42, 0.18, 0.008);
    addMesh(g, boxGeo, mats.chrome, ox, 1.33, oz + 0.33, 0.44, 0.022, 0.026);
    addMesh(g, boxGeo, mats.anthracite, ox - 0.19, 1.33, oz + 0.31, 0.025, 0.025, 0.03);
    addMesh(g, boxGeo, mats.anthracite, ox + 0.19, 1.33, oz + 0.31, 0.025, 0.025, 0.03);
    addMesh(g, boxGeo, mats.pianoBlack, ox, 1.43, oz + 0.275, 0.56, 0.10, 0.018);
    addMesh(g, boxGeo, mats.dispOven, ox - 0.12, 1.43, oz + 0.288, 0.20, 0.068, 0.006, { cast: false });
    addMesh(g, boxGeo, mats.steel, ox, 1.535, oz, 0.44, 0.016, 0.36);
    registerProduct(g, {
      sku: 'SBX021-BAR-14',
      nombre: 'Horno Rápido de Calentado Profesional (Impingement)',
      categoria: 'Calentado y Cocina Rápida',
      zona: 'Estación Derecha · Horneado',
      posicion: 'Encimera derecha · Junto a fregadero',
      acabado: 'Acero inoxidable cepillado, asa cromada robusta y display digital 245°C',
      dimensionesCm: '62 × 58 × 58 cm',
      unidadesBloque: '1 horno rápido de convección + bandeja superior de servicio',
    });
  }

  // Fregadero empotrado con grifo cuello de cisne
  {
    const g = new THREE.Group();
    root.add(g);
    const fx = 4.46, fz = -0.22;
    addMesh(g, cylLowGeo, mats.chrome, fx, 1.00, fz, 0.026, 0.08, 0.026);
    addMesh(g, boxGeo, mats.chrome, fx + 0.055, 1.02, fz, 0.08, 0.014, 0.016);
    addMesh(g, cylLowGeo, mats.chrome, fx, 1.18, fz, 0.012, 0.30, 0.012);
    addMesh(g, sphereGeo, mats.chrome, fx, 1.33, fz + 0.04, 0.024, 0.024, 0.055);
    addMesh(g, cylLowGeo, mats.chrome, fx, 1.33, fz + 0.11, 0.011, 0.16, 0.011, { rx: Math.PI / 2 });
    addMesh(g, cylLowGeo, mats.chrome, fx, 1.28, fz + 0.19, 0.011, 0.10, 0.011);
    addMesh(g, cylLowGeo, mats.chrome, fx - 0.18, 1.02, fz, 0.018, 0.10, 0.018);
    addMesh(g, boxGeo, mats.chrome, fx - 0.18, 1.06, fz + 0.035, 0.012, 0.012, 0.07);
    addMesh(g, boxGeo, mats.grate, 4.78, 0.97, 0.05, 0.24, 0.016, 0.42);
    addMesh(g, cylLowGeo, mats.ceramicWhite, 4.78, 1.02, -0.04, 0.038, 0.08, 0.038);
    addMesh(g, cylLowGeo, mats.ceramicSage, 4.78, 1.02, 0.10, 0.038, 0.08, 0.038);
    registerProduct(g, {
      sku: 'SBX021-BAR-15',
      nombre: 'Fregadero Profesional Empotrado con Grifo Cuello de Cisne',
      categoria: 'Agua y Limpieza',
      zona: 'Estación Derecha · Lavado',
      posicion: 'Extremo derecho de encimera',
      acabado: 'Cubeta acero inoxidable AISI 304, grifería cromada y escurridor',
      dimensionesCm: '92 × 42 × 60 cm',
      unidadesBloque: '1 fregadero empotrado + grifo profesional + dosificador + escurridor',
    });
  }

  if (admiraSlotTransform) {
    root.position.set(5.0, 0, 0.5);
  }
  root.userData.productCount = products.length;
  root.userData.products = products;
  return root;
}
