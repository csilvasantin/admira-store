// Vitrina refrigerada y de bollería (sb-pastry) · Hiperreal PBR · Planograma demo alsea-sbux-021
// CERO logos oficiales de Starbucks · CERO precios inventados.
// Dimensiones exactas del slot sb-pastry en admira-xp:
//   Ancho: 6.00 (encimera 6.12), Alto: 1.98, Fondo: 1.00 (encimera 1.12, barra cliente hasta +0.67 desde centro).
//   Centrado en X ∈ [-3.06, +3.06], Y ∈ [0, 1.98], Z ∈ [-0.54, +0.67].
//   Frente cliente: +Z · Trasera barista: -Z.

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

// Autocontained warm cafe studio PMREM environment (matches sb-mugs)
export function createCafeStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2c241d);

  const addPanel = (color, intensity, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };
  addPanel(0xfff1d6, 3.2, 8, 3, [0, 5.2, 1.5], [Math.PI / 2, 0, 0]);
  addPanel(0xffe6bd, 2.4, 5, 2.5, [4.5, 3.8, 3.0], [0.4, -0.7, 0]);
  addPanel(0xdbeeff, 2.0, 5, 4, [-5.5, 2.6, 3.5], [0, 0.85, 0]);
  addPanel(0xffd79e, 1.5, 7, 2.2, [0, 3.0, -5.0], [0, 0, 0]);
  addPanel(0x6e5c4a, 0.65, 14, 14, [0, -2.5, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

function buildPBRMaterials(THREE) {
  const oakMap = makeTexture(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b48758';
    ctx.fillRect(0, 0, w, h);
    const planks = 8;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ['#b78a5b', '#aa7d4e', '#be9161', '#a6794b'][i % 4];
      ctx.fillStyle = shade;
      ctx.fillRect(i * pw, 0, pw - 1, h);
      ctx.fillStyle = 'rgba(55, 34, 16, 0.25)';
      ctx.fillRect(i * pw + pw - 1, 0, 1, h);
      for (let g = 0; g < 28; g++) {
        const x = i * pw + (g / 28) * pw;
        ctx.strokeStyle = g % 2 ? 'rgba(72,44,20,0.16)' : 'rgba(240,210,165,0.12)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 3, h * 0.33, x - 3, h * 0.66, x + 1, h);
        ctx.stroke();
      }
      if (i % 3 === 1) {
        ctx.fillStyle = 'rgba(66,38,16,0.22)';
        ctx.beginPath();
        ctx.ellipse(i * pw + pw * 0.5, (i * 137) % h, 5, 13, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeatX: 3, repeatY: 1 });

  const oakBump = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 ? '#989898' : '#6c6c6c';
      ctx.fillRect(i * 4, 0, 2, h);
    }
  }, { repeatX: 3, repeatY: 1, srgb: false });

  const steelBump = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const v = 116 + ((y * 37) % 24);
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeatX: 4, repeatY: 2, srgb: false });

  const stoneMap = makeTexture(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dad0be';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % w;
      const y = (i * 199) % h;
      const r = 0.8 + (i % 4) * 0.7;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,118,100,0.22)' : i % 3 === 1 ? 'rgba(255,250,240,0.34)' : 'rgba(168,154,132,0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeatX: 3, repeatY: 1 });

  const grilleMap = makeTexture(THREE, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#232629';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0c0e10';
    for (let y = 6; y < h; y += 10) {
      for (let x = 6; x < w; x += 10) {
        ctx.beginPath();
        ctx.arc(x + ((y / 10) % 2) * 5, y, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeatX: 12, repeatY: 2 });

  const pastryBump = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 53) % w;
      const y = (i * 97) % h;
      const v = 90 + (i % 75);
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + (i % 7), 3 + (i % 3), (i % 5) * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeatX: 2, repeatY: 2, srgb: false });

  const slateMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#24272a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const v = 30 + (i % 18);
      ctx.fillStyle = 'rgba(' + v + ',' + (v + 2) + ',' + (v + 4) + ',0.35)';
      ctx.fillRect((i * 41) % w, (i * 67) % h, 26, 6);
    }
  }, { repeatX: 2, repeatY: 2 });

  const waxMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f3ebd8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180,162,130,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 31) % w, 0);
      ctx.lineTo((i * 59 + 40) % w, h);
      ctx.stroke();
    }
  });

  const kraftMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c59b6d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 350; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(90,60,30,0.12)' : 'rgba(245,225,195,0.10)';
      ctx.fillRect((i * 37) % w, (i * 83) % h, 8, 2);
    }
  });

  return {
    oak: new THREE.MeshPhysicalMaterial({ map: oakMap, bumpMap: oakBump, bumpScale: 0.008, roughness: 0.46, metalness: 0.02, clearcoat: 0.24, clearcoatRoughness: 0.35 }),
    oakDark: new THREE.MeshPhysicalMaterial({ color: 0x8d633b, map: oakMap, bumpMap: oakBump, bumpScale: 0.007, roughness: 0.50, metalness: 0.02, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
    stone: new THREE.MeshPhysicalMaterial({ map: stoneMap, roughness: 0.34, metalness: 0.02, clearcoat: 0.18, clearcoatRoughness: 0.32 }),
    anthracite: new THREE.MeshPhysicalMaterial({ color: 0x1e2124, bumpMap: steelBump, bumpScale: 0.004, roughness: 0.34, metalness: 0.78, clearcoat: 0.15, clearcoatRoughness: 0.3 }),
    stainless: new THREE.MeshPhysicalMaterial({ color: 0xbac1c4, bumpMap: steelBump, bumpScale: 0.003, roughness: 0.26, metalness: 0.88 }),
    grille: new THREE.MeshStandardMaterial({ map: grilleMap, roughness: 0.55, metalness: 0.65 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xeaf6f4, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0.05, ior: 1.5, reflectivity: 0.9, clearcoat: 1.0, clearcoatRoughness: 0.04, depthWrite: false }),
    glassShelf: new THREE.MeshPhysicalMaterial({ color: 0xdcf0ec, transparent: true, opacity: 0.30, roughness: 0.08, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.06, depthWrite: false }),
    glassEdge: new THREE.MeshPhysicalMaterial({ color: 0x9cd1c7, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.15, clearcoat: 0.9 }),
    ledWarm: new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffd993, emissiveIntensity: 1.45, roughness: 0.2 }),
    deckDark: new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.42, metalness: 0.55 }),
    slate: new THREE.MeshStandardMaterial({ map: slateMap, bumpMap: pastryBump, bumpScale: 0.004, roughness: 0.78, metalness: 0.06 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf7f4ee, roughness: 0.18, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
    woodTray: new THREE.MeshPhysicalMaterial({ color: 0xc2935e, map: oakMap, roughness: 0.48, clearcoat: 0.2 }),
    waxPaper: new THREE.MeshStandardMaterial({ map: waxMap, roughness: 0.72, metalness: 0.0 }),
    kraft: new THREE.MeshStandardMaterial({ map: kraftMap, roughness: 0.84, metalness: 0.0 }),
    croissant: new THREE.MeshPhysicalMaterial({ color: 0xcf873a, bumpMap: pastryBump, bumpScale: 0.012, roughness: 0.44, metalness: 0.0, clearcoat: 0.30, clearcoatRoughness: 0.38 }),
    croissantGrain: new THREE.MeshPhysicalMaterial({ color: 0xa56934, bumpMap: pastryBump, bumpScale: 0.015, roughness: 0.56, metalness: 0.0, clearcoat: 0.16, clearcoatRoughness: 0.45 }),
    puffPastry: new THREE.MeshPhysicalMaterial({ color: 0xd89948, bumpMap: pastryBump, bumpScale: 0.010, roughness: 0.42, clearcoat: 0.28, clearcoatRoughness: 0.35 }),
    darkChoc: new THREE.MeshPhysicalMaterial({ color: 0x3b2114, roughness: 0.28, metalness: 0.04, clearcoat: 0.65, clearcoatRoughness: 0.22 }),
    brownie: new THREE.MeshStandardMaterial({ color: 0x3f2416, bumpMap: pastryBump, bumpScale: 0.014, roughness: 0.72 }),
    glazeWhite: new THREE.MeshPhysicalMaterial({ color: 0xfbf7ef, roughness: 0.16, clearcoat: 0.92, clearcoatRoughness: 0.10 }),
    glazePink: new THREE.MeshPhysicalMaterial({ color: 0xe98aa8, roughness: 0.18, clearcoat: 0.92, clearcoatRoughness: 0.12 }),
    coulisRed: new THREE.MeshPhysicalMaterial({ color: 0xb21e2b, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.08 }),
    carrotCake: new THREE.MeshStandardMaterial({ color: 0x9b5626, bumpMap: pastryBump, bumpScale: 0.013, roughness: 0.78 }),
    redVelvet: new THREE.MeshStandardMaterial({ color: 0x8e1f27, bumpMap: pastryBump, bumpScale: 0.012, roughness: 0.76 }),
    cheesecake: new THREE.MeshStandardMaterial({ color: 0xf4e7cc, roughness: 0.52 }),
    lemonCake: new THREE.MeshStandardMaterial({ color: 0xe7c666, bumpMap: pastryBump, bumpScale: 0.010, roughness: 0.68 }),
    cookieDough: new THREE.MeshStandardMaterial({ color: 0xc28a4c, bumpMap: pastryBump, bumpScale: 0.014, roughness: 0.72 }),
    cookieOat: new THREE.MeshStandardMaterial({ color: 0xb4844e, bumpMap: pastryBump, bumpScale: 0.016, roughness: 0.80 }),
    muffinLight: new THREE.MeshStandardMaterial({ color: 0xdca760, bumpMap: pastryBump, bumpScale: 0.012, roughness: 0.68 }),
    muffinPaper: new THREE.MeshStandardMaterial({ color: 0xefe5d0, roughness: 0.85 }),
    muffinPaperDark: new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.85 }),
    blueberry: new THREE.MeshPhysicalMaterial({ color: 0x2f2d5e, roughness: 0.3, clearcoat: 0.5 }),
    breadCrust: new THREE.MeshStandardMaterial({ color: 0xcfa062, bumpMap: pastryBump, bumpScale: 0.012, roughness: 0.70 }),
    tortilla: new THREE.MeshStandardMaterial({ color: 0xe5cca0, roughness: 0.76 }),
    lettuce: new THREE.MeshStandardMaterial({ color: 0x4f8c3d, roughness: 0.62 }),
    tomato: new THREE.MeshPhysicalMaterial({ color: 0xc73228, roughness: 0.25, clearcoat: 0.6 }),
    yogurt: new THREE.MeshPhysicalMaterial({ color: 0xfaf7f0, roughness: 0.22, clearcoat: 0.4 }),
    granola: new THREE.MeshStandardMaterial({ color: 0xa97239, bumpMap: pastryBump, bumpScale: 0.015, roughness: 0.82 }),
    clearCup: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.06, depthWrite: false }),
    juiceOrange: new THREE.MeshPhysicalMaterial({ color: 0xf08c1e, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.1 }),
    juiceGreen: new THREE.MeshPhysicalMaterial({ color: 0x4d923a, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.1 }),
    juiceAmber: new THREE.MeshPhysicalMaterial({ color: 0x9b5424, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.1 }),
    capBlack: new THREE.MeshStandardMaterial({ color: 0x1b1d1f, roughness: 0.35, metalness: 0.1 }),
    labelNeutral: new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.65 }),
  };
}

// Neutral product card (no prices, no official logos)
function makeNameCard(THREE, title, subtitle) {
  const tex = makeTexture(THREE, 256, 112, (ctx, w, h) => {
    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8b89d';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#1f2321';
    ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 18), w / 2, 46);
    ctx.fillStyle = '#2d6a4f';
    ctx.font = '600 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle.slice(0, 24), w / 2, 78);
    ctx.fillStyle = '#8b7d6b';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('PLANOGRAMA DEMO', w / 2, 99);
  });
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.085, 0.006),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
  );
  card.rotation.x = -0.35;
  card.castShadow = false;
  return card;
}

export function buildVitrinaStarbucks(THREE, options = {}) {
  const { admiraSlotTransform = false } = options;
  const root = new THREE.Group();
  root.name = 'VitrinaStarbucksHiperreal';

  const mats = buildPBRMaterials(THREE);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  const sphGeo = new THREE.SphereGeometry(1, 14, 10);
  const torusGeo = new THREE.TorusGeometry(0.042, 0.020, 10, 18);
  const wedgeGeo = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.13, -0.048);
    shape.lineTo(0.13, 0.048);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    g.center();
    return g;
  })();

  const addMesh = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, { rx = 0, ry = 0, rz = 0, cast = true, receive = true, nonPickable = false } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    m.castShadow = cast;
    m.receiveShadow = receive;
    if (nonPickable) m.userData.nonPickable = true;
    parent.add(m);
    return m;
  };

  // 1. STRUCTURE GROUP (non-pickable)
  const structure = new THREE.Group();
  structure.name = 'VitrinaEstructura';
  structure.userData.nonPickable = true;
  root.add(structure);

  addMesh(structure, boxGeo, mats.anthracite, 0, 0.04, 0, 5.96, 0.08, 0.94, { nonPickable: true });
  addMesh(structure, boxGeo, mats.oak, 0, 0.515, 0, 6.00, 0.87, 1.00, { nonPickable: true });
  addMesh(structure, boxGeo, mats.grille, 0, 0.21, 0.506, 5.84, 0.24, 0.015, { nonPickable: true });
  for (let i = 0; i < 48; i++) {
    const sx = -2.94 + i * (5.88 / 47);
    addMesh(structure, boxGeo, mats.oakDark, sx, 0.64, 0.513, 0.042, 0.58, 0.026, { nonPickable: true });
  }
  addMesh(structure, boxGeo, mats.anthracite, 0, 0.34, 0.512, 5.94, 0.028, 0.028, { nonPickable: true });
  addMesh(structure, boxGeo, mats.stone, 0, 0.515, 0.605, 5.76, 0.11, 0.13, { nonPickable: true });
  for (const bx of [-2.4, -0.8, 0.8, 2.4]) {
    addMesh(structure, boxGeo, mats.anthracite, bx, 0.445, 0.56, 0.05, 0.04, 0.14, { nonPickable: true });
  }

  addMesh(structure, boxGeo, mats.stainless, 0, 0.515, -0.506, 5.86, 0.82, 0.016, { nonPickable: true });
  for (const gx of [-1.95, 0, 1.95]) {
    addMesh(structure, boxGeo, mats.grille, gx, 0.42, -0.516, 1.55, 0.44, 0.012, { nonPickable: true });
  }
  const tempTex = makeTexture(THREE, 128, 48, (ctx, w, h) => {
    ctx.fillStyle = '#0d1412';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#49e29c';
    ctx.font = 'bold 26px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('+4.0°C', w / 2, 33);
  });
  addMesh(structure, boxGeo, new THREE.MeshStandardMaterial({ map: tempTex, emissive: 0x1b5e40, emissiveIntensity: 0.7 }), 2.62, 0.80, -0.518, 0.24, 0.08, 0.012, { cast: false, nonPickable: true });

  addMesh(structure, boxGeo, mats.stone, 0, 0.992, 0.02, 6.12, 0.085, 1.12, { nonPickable: true });
  addMesh(structure, boxGeo, mats.deckDark, 0, 1.052, 0.02, 5.96, 0.036, 0.92, { nonPickable: true });
  addMesh(structure, boxGeo, mats.stainless, 0, 1.045, 0.49, 5.96, 0.022, 0.028, { nonPickable: true });

  // 2. GLASS SUPERSTRUCTURE & MULLIONS
  const frontSlopeAngle = Math.atan2(0.51 - 0.36, 1.96 - 1.04);
  const frontGlassHeight = Math.hypot(1.96 - 1.04, 0.51 - 0.36);

  for (const mx of [-2.98, -1.0, 1.0, 2.98]) {
    addMesh(structure, boxGeo, mats.anthracite, mx, 1.50, 0.435, 0.036, frontGlassHeight, 0.036, { rx: -frontSlopeAngle, nonPickable: true });
    addMesh(structure, boxGeo, mats.anthracite, mx, 1.50, -0.45, 0.036, 0.92, 0.036, { nonPickable: true });
    addMesh(structure, boxGeo, mats.anthracite, mx, 1.96, -0.045, 0.036, 0.036, 0.84, { nonPickable: true });
  }
  addMesh(structure, boxGeo, mats.anthracite, 0, 1.962, 0.36, 6.00, 0.036, 0.040, { nonPickable: true });
  addMesh(structure, boxGeo, mats.anthracite, 0, 1.962, -0.45, 6.00, 0.036, 0.040, { nonPickable: true });

  const shelfSpecs = [
    { y: 1.35, zCenter: 0.01, depth: 0.74, ledZ: 0.36 },
    { y: 1.63, zCenter: -0.02, depth: 0.66, ledZ: 0.29 },
  ];
  for (const sh of shelfSpecs) {
    const sGlass = addMesh(structure, boxGeo, mats.glassShelf, 0, sh.y, sh.zCenter, 5.90, 0.016, sh.depth, { cast: false, receive: true, nonPickable: true });
    sGlass.userData.isGlass = true;
    addMesh(structure, boxGeo, mats.glassEdge, 0, sh.y, sh.zCenter + sh.depth / 2 + 0.004, 5.90, 0.018, 0.008, { cast: false, nonPickable: true });
    addMesh(structure, boxGeo, mats.anthracite, 0, sh.y - 0.016, sh.ledZ, 5.84, 0.014, 0.022, { cast: false, nonPickable: true });
    addMesh(structure, boxGeo, mats.ledWarm, 0, sh.y - 0.024, sh.ledZ, 5.80, 0.008, 0.014, { cast: false, receive: false, nonPickable: true });
    for (const mx of [-2.94, -1.0, 1.0, 2.94]) {
      addMesh(structure, boxGeo, mats.stainless, mx, sh.y - 0.018, sh.zCenter, 0.024, 0.020, sh.depth * 0.92, { cast: false, nonPickable: true });
    }
  }
  addMesh(structure, boxGeo, mats.anthracite, 0, 1.938, 0.26, 5.86, 0.016, 0.024, { cast: false, nonPickable: true });
  addMesh(structure, boxGeo, mats.ledWarm, 0, 1.928, 0.26, 5.82, 0.009, 0.015, { cast: false, receive: false, nonPickable: true });

  const glassGroup = new THREE.Group();
  glassGroup.name = 'VitrinaCristales';
  glassGroup.userData.isGlass = true;
  glassGroup.userData.nonPickable = true;
  root.add(glassGroup);

  for (const bx of [-1.99, 0, 1.99]) {
    const fg = addMesh(glassGroup, boxGeo, mats.glass, bx, 1.50, 0.438, 1.94, frontGlassHeight - 0.02, 0.012, { rx: -frontSlopeAngle, cast: false, receive: false, nonPickable: true });
    fg.userData.isGlass = true;
    fg.renderOrder = 10;
  }
  const tg = addMesh(glassGroup, boxGeo, mats.glass, 0, 1.968, -0.045, 5.94, 0.012, 0.80, { cast: false, receive: false, nonPickable: true });
  tg.userData.isGlass = true;
  tg.renderOrder = 10;
  for (const sx of [-2.985, 2.985]) {
    const sg = addMesh(glassGroup, boxGeo, mats.glass, sx, 1.50, -0.01, 0.012, 0.90, 0.84, { cast: false, receive: false, nonPickable: true });
    sg.userData.isGlass = true;
    sg.renderOrder = 10;
  }
  for (const [rx, rz] of [[-1.5, -0.44], [1.4, -0.46]]) {
    const dg = addMesh(glassGroup, boxGeo, mats.glass, rx, 1.50, rz, 2.85, 0.88, 0.010, { cast: false, receive: false, nonPickable: true });
    dg.userData.isGlass = true;
    dg.renderOrder = 9;
    addMesh(glassGroup, boxGeo, mats.stainless, rx + (rx < 0 ? 1.32 : -1.32), 1.48, rz - 0.014, 0.018, 0.22, 0.014, { cast: false, nonPickable: true });
  }

  // 3. PRODUCTS & TRAYS WITH SKU METADATA
  const productsGroup = new THREE.Group();
  productsGroup.name = 'ProductosSKU';
  root.add(productsGroup);
  const productsList = [];

  function createTrayBase(parent, trayType, w, d, withWax = true) {
    const mat = trayType === 'slate' ? mats.slate : trayType === 'ceramic' ? mats.ceramic : mats.woodTray;
    addMesh(parent, boxGeo, mat, 0, 0.009, 0, w, 0.018, d);
    addMesh(parent, boxGeo, mat, 0, 0.020, d / 2 - 0.008, w, 0.008, 0.014, { cast: false });
    addMesh(parent, boxGeo, mat, 0, 0.020, -d / 2 + 0.008, w, 0.008, 0.014, { cast: false });
    if (withWax) addMesh(parent, boxGeo, mats.waxPaper, 0, 0.020, 0, w - 0.04, 0.003, d - 0.04, { cast: false });
  }

  function addProductTray(spec, buildItems) {
    const g = new THREE.Group();
    g.name = spec.sku;
    g.position.set(spec.x, spec.y, spec.z);
    g.userData.product = {
      sku: spec.sku,
      nombre: spec.nombre,
      categoria: spec.categoria,
      nivel: spec.nivel,
      zona: spec.zona,
      posicion: spec.posicion,
      acabado: spec.acabado,
      dimensionesCm: spec.dimensionesCm,
      unidadesBandeja: spec.unidadesBandeja,
      planograma: 'Planograma demo · alsea-sbux-021',
    };
    createTrayBase(g, spec.tray, spec.w, spec.d, spec.wax !== false);
    buildItems(g, spec.w, spec.d);
    const card = makeNameCard(THREE, spec.cardTitle || spec.nombre, spec.categoria);
    card.position.set(0, 0.046, spec.d / 2 + 0.016);
    g.add(card);
    productsGroup.add(g);
    productsList.push(g);
    return g;
  }

  const buildCroissant = (p, x, y, z, mat, ry = 0) => {
    const c = new THREE.Group();
    c.position.set(x, y, z);
    c.rotation.y = ry;
    const segs = [
      [-0.056, 0.018, 0.018, 0.020, 0.016, 0.018, 0.4],
      [-0.032, 0.026, 0.005, 0.026, 0.024, 0.025, 0.2],
      [0.000, 0.031, 0.000, 0.032, 0.029, 0.030, 0.0],
      [0.032, 0.026, 0.005, 0.026, 0.024, 0.025, -0.2],
      [0.056, 0.018, 0.018, 0.020, 0.016, 0.018, -0.4],
    ];
    for (const [sx, sy, sz, rx, ryS, rz, rotY] of segs) addMesh(c, sphGeo, mat, sx, sy, sz, rx, ryS, rz, { ry: rotY });
    p.add(c);
  };

  const buildNapolitana = (p, x, y, z) => {
    addMesh(p, boxGeo, mats.puffPastry, x, y + 0.024, z, 0.12, 0.044, 0.088);
    addMesh(p, boxGeo, mats.darkChoc, x, y + 0.024, z, 0.124, 0.014, 0.036, { cast: false });
    for (const dz of [-0.022, 0, 0.022]) addMesh(p, boxGeo, mats.darkChoc, x, y + 0.048, z + dz, 0.112, 0.006, 0.008, { cast: false });
  };

  const buildCinnamonRoll = (p, x, y, z) => {
    addMesh(p, cylGeo, mats.puffPastry, x, y + 0.028, z, 0.052, 0.054, 0.052);
    addMesh(p, torusGeo, mats.croissant, x, y + 0.050, z, 0.85, 0.85, 0.45, { rx: Math.PI / 2 });
    addMesh(p, cylGeo, mats.glazeWhite, x, y + 0.058, z, 0.042, 0.009, 0.042, { cast: false });
  };

  const buildMuffin = (p, x, y, z, dark = false) => {
    addMesh(p, cylGeo, dark ? mats.muffinPaperDark : mats.muffinPaper, x, y + 0.030, z, 0.038, 0.058, 0.038);
    addMesh(p, sphGeo, dark ? mats.brownie : mats.muffinLight, x, y + 0.062, z, 0.048, 0.032, 0.048);
    const chipMat = dark ? mats.darkChoc : mats.blueberry;
    for (const [dx, dz] of [[-0.018, 0.012], [0.016, 0.015], [0.0, -0.018], [-0.014, -0.012], [0.020, -0.006]]) {
      addMesh(p, sphGeo, chipMat, x + dx, y + 0.084, z + dz, 0.008, 0.007, 0.008, { cast: false });
    }
  };

  const buildCakeSlice = (p, x, y, z, bodyMat, topMat, ry = 0.25) => {
    const s = new THREE.Group();
    s.position.set(x, y + 0.042, z);
    s.rotation.y = ry;
    addMesh(s, wedgeGeo, bodyMat, 0, 0, 0, 1, 1, 1);
    addMesh(s, wedgeGeo, mats.glazeWhite, 0, 0.004, 0, 1.01, 0.14, 1.01, { cast: false });
    addMesh(s, wedgeGeo, topMat, 0, 0.042, 0, 1.02, 0.18, 1.02, { cast: false });
    p.add(s);
  };

  const buildCookieStack = (p, x, y, z, baseMat, chipMat, count = 4) => {
    for (let i = 0; i < count; i++) {
      const cy = y + 0.010 + i * 0.020;
      const ox = ((i % 2) - 0.5) * 0.008;
      addMesh(p, cylGeo, baseMat, x + ox, cy, z, 0.052, 0.018, 0.052);
      if (i === count - 1) {
        for (const [dx, dz] of [[-0.02, 0.01], [0.018, 0.016], [0.004, -0.022], [-0.016, -0.018], [0.022, -0.008]]) {
          addMesh(p, sphGeo, chipMat, x + ox + dx, cy + 0.010, z + dz, 0.007, 0.004, 0.007, { cast: false });
        }
      }
    }
  };

  const buildBottle = (p, x, y, z, liquidMat) => {
    addMesh(p, cylGeo, liquidMat, x, y + 0.068, z, 0.028, 0.125, 0.028);
    addMesh(p, cylGeo, mats.clearCup, x, y + 0.082, z, 0.030, 0.155, 0.030, { cast: false });
    addMesh(p, cylGeo, mats.labelNeutral, x, y + 0.068, z, 0.0305, 0.048, 0.0305, { cast: false });
    addMesh(p, cylGeo, mats.capBlack, x, y + 0.165, z, 0.018, 0.020, 0.018);
  };

  // NIVEL 1 (SUPERIOR · y = 1.638) — 9 SKUs
  const y1 = 1.638, z1 = -0.02;
  addProductTray({ sku: 'SBX021-PAS-N1-01', nombre: 'Croissant de Mantequilla', cardTitle: 'Croissant Mant.', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Izquierdo', posicion: 'Columna 1 · Bandeja 1', acabado: 'Hojaldre dorado con relieve bump y barniz satinado', dimensionesCm: '54 × 50 × 12 cm (bandeja)', unidadesBandeja: '6 piezas sobre pizarra y papel manteca', x: -2.62, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCroissant(g, -0.17 + c * 0.17, 0.022, -0.11 + r * 0.21, mats.croissant, (r + c) % 2 ? 0.18 : -0.14);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-02', nombre: 'Napolitana de Chocolate', cardTitle: 'Napolitana Choc.', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Izquierdo', posicion: 'Columna 2 · Bandeja 2', acabado: 'Hojaldre dorado con líneas de chocolate clearcoat', dimensionesCm: '54 × 50 × 11 cm (bandeja)', unidadesBandeja: '6 piezas sobre cerámica blanca', x: -1.99, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildNapolitana(g, -0.165 + c * 0.165, 0.022, -0.11 + r * 0.20);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-03', nombre: 'Cinnamon Roll Glaseado', cardTitle: 'Cinnamon Roll', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Izquierdo', posicion: 'Columna 3 · Bandeja 3', acabado: 'Masa espiral de canela con glaseado blanco clearcoat', dimensionesCm: '54 × 50 × 12 cm (bandeja)', unidadesBandeja: '6 espirales sobre bandeja de roble', x: -1.36, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCinnamonRoll(g, -0.16 + c * 0.16, 0.022, -0.11 + r * 0.21);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-04', nombre: 'Muffin de Arándanos', cardTitle: 'Muffin Arándanos', categoria: 'Bollería · Muffins', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Central', posicion: 'Columna 4 · Bandeja 4', acabado: 'Bizcocho dorado en cápsula plisada con arándanos', dimensionesCm: '54 × 50 × 14 cm (bandeja)', unidadesBandeja: '6 muffins sobre cerámica blanca', x: -0.63, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildMuffin(g, -0.16 + c * 0.16, 0.022, -0.11 + r * 0.21, false);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-05', nombre: 'Muffin Doble Chocolate', cardTitle: 'Muffin 2x Choc.', categoria: 'Bollería · Muffins', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Central', posicion: 'Columna 5 · Bandeja 5', acabado: 'Bizcocho cacao intenso con pepitas chocolate clearcoat', dimensionesCm: '54 × 50 × 14 cm (bandeja)', unidadesBandeja: '6 muffins sobre pizarra negra', x: 0.00, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildMuffin(g, -0.16 + c * 0.16, 0.022, -0.11 + r * 0.21, true);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-06', nombre: 'Bagel Semillas y Sésamo', cardTitle: 'Bagel Semillas', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Central', posicion: 'Columna 6 · Bandeja 6', acabado: 'Corteza horneada con textura bump de semillas', dimensionesCm: '54 × 50 × 12 cm (bandeja)', unidadesBandeja: '6 bagels sobre madera de roble', x: 0.63, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) addMesh(g, torusGeo, mats.breadCrust, -0.16 + c * 0.16, 0.045, -0.10 + r * 0.20, 1.35, 1.35, 1.15, { rx: Math.PI / 2 - 0.18 });
  });
  addProductTray({ sku: 'SBX021-PAS-N1-07', nombre: 'Croissant Multicereales', cardTitle: 'Croissant Cereal', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Derecho', posicion: 'Columna 7 · Bandeja 7', acabado: 'Hojaldre integral tostado con semillas', dimensionesCm: '54 × 50 × 12 cm (bandeja)', unidadesBandeja: '6 piezas sobre pizarra negra', x: 1.36, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCroissant(g, -0.17 + c * 0.17, 0.022, -0.11 + r * 0.21, mats.croissantGrain, (r + c) % 2 ? -0.16 : 0.16);
  });
  addProductTray({ sku: 'SBX021-PAS-N1-08', nombre: 'Trenza de Nuez y Arce', cardTitle: 'Trenza Nuez Arce', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Derecho', posicion: 'Columna 8 · Bandeja 8', acabado: 'Hojaldre trenzado con glaseado ámbar satinado', dimensionesCm: '54 × 50 × 11 cm (bandeja)', unidadesBandeja: '6 trenzas sobre cerámica blanca', x: 1.99, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const tx = -0.16 + c * 0.16, tz = -0.10 + r * 0.20;
      addMesh(g, boxGeo, mats.croissant, tx, 0.042, tz, 0.115, 0.036, 0.085, { ry: 0.12 });
      addMesh(g, boxGeo, mats.glazeWhite, tx, 0.062, tz, 0.095, 0.006, 0.022, { ry: 0.12, cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N1-09', nombre: 'Brioche de Mantequilla', cardTitle: 'Brioche Mant.', categoria: 'Bollería · Horno', nivel: 'Nivel 1 (Superior)', zona: 'Módulo Derecho', posicion: 'Columna 9 · Bandeja 9', acabado: 'Miga tierna horneada con brillo satinado', dimensionesCm: '54 × 50 × 13 cm (bandeja)', unidadesBandeja: '6 piezas sobre madera de roble', x: 2.62, y: y1, z: z1, w: 0.56, d: 0.52, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const bx = -0.16 + c * 0.16, bz = -0.10 + r * 0.20;
      addMesh(g, sphGeo, mats.puffPastry, bx, 0.048, bz, 0.052, 0.034, 0.048);
      addMesh(g, sphGeo, mats.croissant, bx, 0.080, bz, 0.024, 0.018, 0.024);
    }
  });

  // NIVEL 2 (MEDIO · y = 1.358) — 9 SKUs
  const y2 = 1.358, z2 = 0.02;
  addProductTray({ sku: 'SBX021-PAS-N2-01', nombre: 'Tarta de Zanahoria', cardTitle: 'Tarta Zanahoria', categoria: 'Repostería · Tartas', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Izquierdo', posicion: 'Columna 1 · Bandeja 1', acabado: 'Bizcocho especiado en capas con frosting clearcoat', dimensionesCm: '54 × 56 × 14 cm (bandeja)', unidadesBandeja: '6 porciones sobre cerámica blanca', x: -2.62, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCakeSlice(g, -0.16 + c * 0.16, 0.022, -0.12 + r * 0.23, mats.carrotCake, mats.glazeWhite, 0.22);
  });
  addProductTray({ sku: 'SBX021-PAS-N2-02', nombre: 'Cheesecake Frutos Rojos', cardTitle: 'Cheesecake Rojo', categoria: 'Repostería · Tartas', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Izquierdo', posicion: 'Columna 2 · Bandeja 2', acabado: 'Crema de queso horneada con coulis rojo brillante', dimensionesCm: '54 × 56 × 14 cm (bandeja)', unidadesBandeja: '6 porciones sobre pizarra negra', x: -1.99, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCakeSlice(g, -0.16 + c * 0.16, 0.022, -0.12 + r * 0.23, mats.cheesecake, mats.coulisRed, -0.20);
  });
  addProductTray({ sku: 'SBX021-PAS-N2-03', nombre: 'Brownie Chocolate Belga', cardTitle: 'Brownie Belga', categoria: 'Repostería · Brownies', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Izquierdo', posicion: 'Columna 3 · Bandeja 3', acabado: 'Cacao denso con corteza craquelada y glaseado', dimensionesCm: '54 × 56 × 10 cm (bandeja)', unidadesBandeja: '6 dados sobre madera y papel manteca', x: -1.36, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const bx = -0.16 + c * 0.16, bz = -0.11 + r * 0.22;
      addMesh(g, boxGeo, mats.brownie, bx, 0.048, bz, 0.105, 0.052, 0.105);
      addMesh(g, boxGeo, mats.darkChoc, bx, 0.076, bz, 0.095, 0.006, 0.095, { cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N2-04', nombre: 'Cookie Pepitas Chocolate', cardTitle: 'Cookie Pepitas', categoria: 'Repostería · Cookies', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Central', posicion: 'Columna 4 · Bandeja 4', acabado: 'Masa artesana horneada con pepitas de chocolate', dimensionesCm: '54 × 56 × 12 cm (bandeja)', unidadesBandeja: '4 pilas (16 cookies) sobre cerámica', x: -0.63, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'ceramic' }, (g) => {
    for (const [cx, cz] of [[-0.12, -0.11], [0.12, -0.11], [-0.12, 0.11], [0.12, 0.11]]) buildCookieStack(g, cx, 0.022, cz, mats.cookieDough, mats.darkChoc, 4);
  });
  addProductTray({ sku: 'SBX021-PAS-N2-05', nombre: 'Cookie Doble Cacao', cardTitle: 'Cookie 2x Cacao', categoria: 'Repostería · Cookies', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Central', posicion: 'Columna 5 · Bandeja 5', acabado: 'Masa de cacao negro con pepitas blancas', dimensionesCm: '54 × 56 × 12 cm (bandeja)', unidadesBandeja: '4 pilas (16 cookies) sobre pizarra', x: 0.00, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'slate' }, (g) => {
    for (const [cx, cz] of [[-0.12, -0.11], [0.12, -0.11], [-0.12, 0.11], [0.12, 0.11]]) buildCookieStack(g, cx, 0.022, cz, mats.brownie, mats.glazeWhite, 4);
  });
  addProductTray({ sku: 'SBX021-PAS-N2-06', nombre: 'Bizcocho Glaseado Limón', cardTitle: 'Bizcocho Limón', categoria: 'Repostería · Bizcochos', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Central', posicion: 'Columna 6 · Bandeja 6', acabado: 'Miga esponjosa de limón con glaseado blanco clearcoat', dimensionesCm: '54 × 56 × 12 cm (bandeja)', unidadesBandeja: '6 rebanadas sobre cerámica blanca', x: 0.63, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const lx = -0.15 + c * 0.15, lz = -0.12 + r * 0.22;
      addMesh(g, boxGeo, mats.lemonCake, lx, 0.056, lz, 0.095, 0.068, 0.036, { rx: -0.18 });
      addMesh(g, boxGeo, mats.glazeWhite, lx, 0.091, lz - 0.006, 0.096, 0.012, 0.038, { rx: -0.18, cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N2-07', nombre: 'Cake Pops Vainilla y Rosa', cardTitle: 'Cake Pops', categoria: 'Repostería · Cake Pops', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Derecho', posicion: 'Columna 7 · Bandeja 7', acabado: 'Esferas con baño pastel clearcoat en soporte de roble', dimensionesCm: '54 × 56 × 16 cm (expositor)', unidadesBandeja: '8 unidades en expositor de madera', x: 1.36, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'wood', wax: false }, (g) => {
    addMesh(g, boxGeo, mats.oakDark, 0, 0.040, 0, 0.44, 0.036, 0.32);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const px = -0.165 + c * 0.11, pz = -0.08 + r * 0.16;
      addMesh(g, cylGeo, mats.ceramic, px, 0.095, pz, 0.004, 0.09, 0.004);
      addMesh(g, sphGeo, (r + c) % 2 ? mats.glazePink : mats.glazeWhite, px, 0.145, pz, 0.026, 0.026, 0.026);
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N2-08', nombre: 'Tarta Red Velvet', cardTitle: 'Tarta Red Velvet', categoria: 'Repostería · Tartas', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Derecho', posicion: 'Columna 8 · Bandeja 8', acabado: 'Bizcocho aterciopelado rojo con crema de queso', dimensionesCm: '54 × 56 × 14 cm (bandeja)', unidadesBandeja: '6 porciones sobre pizarra negra', x: 1.99, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) buildCakeSlice(g, -0.16 + c * 0.16, 0.022, -0.12 + r * 0.23, mats.redVelvet, mats.glazeWhite, 0.15);
  });
  addProductTray({ sku: 'SBX021-PAS-N2-09', nombre: 'Cookie de Avena y Pasas', cardTitle: 'Cookie Avena', categoria: 'Repostería · Cookies', nivel: 'Nivel 2 (Medio)', zona: 'Módulo Derecho', posicion: 'Columna 9 · Bandeja 9', acabado: 'Masa rústica de avena horneada con pasas', dimensionesCm: '54 × 56 × 12 cm (bandeja)', unidadesBandeja: '4 pilas (16 cookies) sobre roble', x: 2.62, y: y2, z: z2, w: 0.56, d: 0.56, tray: 'wood' }, (g) => {
    for (const [cx, cz] of [[-0.12, -0.11], [0.12, -0.11], [-0.12, 0.11], [0.12, 0.11]]) buildCookieStack(g, cx, 0.022, cz, mats.cookieOat, mats.brownie, 4);
  });

  // NIVEL 3 (INFERIOR REFRIGERADO · y = 1.070) — 10 SKUs
  const y3 = 1.070, z3 = 0.06;
  addProductTray({ sku: 'SBX021-PAS-N3-01', nombre: 'Focaccia Caprese', cardTitle: 'Focaccia Caprese', categoria: 'Salados · Panadería', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Izquierdo', posicion: 'Columna 1 · Bandeja 1', acabado: 'Pan focaccia con funda kraft, tomate y albahaca', dimensionesCm: '54 × 62 × 11 cm (bandeja)', unidadesBandeja: '4 piezas en papel kraft sobre roble', x: -2.62, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const fx = -0.13 + c * 0.26, fz = -0.13 + r * 0.25;
      addMesh(g, boxGeo, mats.breadCrust, fx, 0.048, fz, 0.18, 0.052, 0.14);
      addMesh(g, boxGeo, mats.kraft, fx, 0.048, fz - 0.02, 0.185, 0.056, 0.085);
      addMesh(g, boxGeo, mats.tomato, fx, 0.048, fz + 0.068, 0.15, 0.012, 0.012, { cast: false });
      addMesh(g, boxGeo, mats.lettuce, fx, 0.058, fz + 0.068, 0.15, 0.008, 0.014, { cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-02', nombre: 'Panini Pollo y Pesto', cardTitle: 'Panini Pollo', categoria: 'Salados · Paninis', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Izquierdo', posicion: 'Columna 2 · Bandeja 2', acabado: 'Pan rústico con marcas grill en funda kraft', dimensionesCm: '54 × 62 × 11 cm (bandeja)', unidadesBandeja: '4 piezas sobre pizarra negra', x: -1.99, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const px = -0.13 + c * 0.26, pz = -0.13 + r * 0.25;
      addMesh(g, boxGeo, mats.breadCrust, px, 0.046, pz, 0.20, 0.046, 0.11);
      addMesh(g, boxGeo, mats.kraft, px - 0.02, 0.046, pz, 0.11, 0.050, 0.116);
      addMesh(g, boxGeo, mats.lettuce, px + 0.098, 0.046, pz, 0.012, 0.014, 0.095, { cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-03', nombre: 'Sándwich Club Clásico', cardTitle: 'Sándwich Club', categoria: 'Salados · Sándwiches', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Izquierdo', posicion: 'Columna 3 · Bandeja 3', acabado: 'Triángulos de pan de molde con capas vegetales frescas', dimensionesCm: '54 × 62 × 12 cm (bandeja)', unidadesBandeja: '4 mitades dobles sobre cerámica blanca', x: -1.36, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'ceramic' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const sx = -0.12 + c * 0.24, sz = -0.12 + r * 0.24;
      addMesh(g, wedgeGeo, mats.tortilla, sx, 0.058, sz, 1.25, 1.15, 1.25, { ry: 0.35 });
      addMesh(g, wedgeGeo, mats.lettuce, sx, 0.058, sz, 1.27, 0.18, 1.27, { ry: 0.35, cast: false });
      addMesh(g, wedgeGeo, mats.tomato, sx, 0.070, sz, 1.26, 0.14, 1.26, { ry: 0.35, cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-04', nombre: 'Wrap César al Bies', cardTitle: 'Wrap César', categoria: 'Salados · Wraps', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Central', posicion: 'Columna 4 · Bandeja 4', acabado: 'Tortilla enrollada partida al bies en funda kraft', dimensionesCm: '54 × 62 × 12 cm (bandeja)', unidadesBandeja: '6 mitades al bies sobre pizarra', x: -0.63, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'slate' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const wx = -0.15 + c * 0.15, wz = -0.12 + r * 0.24;
      addMesh(g, cylGeo, mats.tortilla, wx, 0.056, wz, 0.036, 0.14, 0.036, { rx: Math.PI / 2 - 0.35 });
      addMesh(g, cylGeo, mats.kraft, wx, 0.044, wz - 0.03, 0.038, 0.075, 0.038, { rx: Math.PI / 2 - 0.35 });
      addMesh(g, cylGeo, mats.lettuce, wx, 0.076, wz + 0.052, 0.030, 0.012, 0.030, { rx: Math.PI / 2 - 0.35, cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-05', nombre: 'Wrap Vegetal y Hummus', cardTitle: 'Wrap Vegetal', categoria: 'Salados · Wraps', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Central', posicion: 'Columna 5 · Bandeja 5', acabado: 'Tortilla integral partida al bies con relleno fresco', dimensionesCm: '54 × 62 × 12 cm (bandeja)', unidadesBandeja: '6 mitades al bies sobre roble', x: 0.00, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'wood' }, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const wx = -0.15 + c * 0.15, wz = -0.12 + r * 0.24;
      addMesh(g, cylGeo, mats.breadCrust, wx, 0.056, wz, 0.036, 0.14, 0.036, { rx: Math.PI / 2 - 0.35 });
      addMesh(g, cylGeo, mats.kraft, wx, 0.044, wz - 0.03, 0.038, 0.075, 0.038, { rx: Math.PI / 2 - 0.35 });
      addMesh(g, cylGeo, mats.tomato, wx, 0.076, wz + 0.052, 0.028, 0.012, 0.028, { rx: Math.PI / 2 - 0.35, cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-06', nombre: 'Ensalada Bowl Quinoa', cardTitle: 'Bowl Quinoa', categoria: 'Salados · Bowls', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Central', posicion: 'Columna 6 · Bandeja 6', acabado: 'Bowls transparentes con mezcla verde y tomate cherry', dimensionesCm: '54 × 62 × 13 cm (bandeja)', unidadesBandeja: '4 bowls refrigerados sobre cerámica', x: 0.63, y: y3, z: z3, w: 0.56, d: 0.62, tray: 'ceramic', wax: false }, (g) => {
    for (const [bx, bz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      addMesh(g, cylGeo, mats.clearCup, bx, 0.056, bz, 0.088, 0.074, 0.088);
      addMesh(g, cylGeo, mats.lettuce, bx, 0.054, bz, 0.078, 0.056, 0.078, { cast: false });
      addMesh(g, sphGeo, mats.tomato, bx + 0.025, 0.084, bz + 0.015, 0.014, 0.012, 0.014, { cast: false });
      addMesh(g, sphGeo, mats.tomato, bx - 0.024, 0.084, bz - 0.018, 0.014, 0.012, 0.014, { cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-07', nombre: 'Parfait Yogur y Granola', cardTitle: 'Parfait Yogur', categoria: 'Frío · Yogures', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Derecho', posicion: 'Columna 7 · Bandeja 7', acabado: 'Vaso transparente con capas de yogur, coulis rojo y granola', dimensionesCm: '44 × 62 × 15 cm (bandeja)', unidadesBandeja: '6 vasos refrigerados sobre pizarra', x: 1.29, y: y3, z: z3, w: 0.44, d: 0.62, tray: 'slate', wax: false }, (g) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const yx = -0.095 + c * 0.19, yz = -0.17 + r * 0.17;
      addMesh(g, cylGeo, mats.yogurt, yx, 0.055, yz, 0.044, 0.064, 0.044);
      addMesh(g, cylGeo, mats.coulisRed, yx, 0.092, yz, 0.045, 0.018, 0.045, { cast: false });
      addMesh(g, cylGeo, mats.granola, yx, 0.110, yz, 0.046, 0.020, 0.046, { cast: false });
      addMesh(g, cylGeo, mats.clearCup, yx, 0.082, yz, 0.048, 0.115, 0.048, { cast: false });
    }
  });
  addProductTray({ sku: 'SBX021-PAS-N3-08', nombre: 'Zumo Prensado Naranja-Mango', cardTitle: 'Zumo Naranja', categoria: 'Bebidas Frías · Zumos', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Derecho', posicion: 'Columna 8 · Bandeja 8', acabado: 'Botella transparente con zumo prensado y etiqueta neutra', dimensionesCm: '44 × 62 × 18 cm (bandeja)', unidadesBandeja: '6 botellas refrigeradas (250 ml)', x: 1.77, y: y3, z: z3, w: 0.44, d: 0.62, tray: 'slate', wax: false }, (g) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) buildBottle(g, -0.085 + c * 0.17, 0.020, -0.17 + r * 0.17, mats.juiceOrange);
  });
  addProductTray({ sku: 'SBX021-PAS-N3-09', nombre: 'Zumo Prensado Verde Detox', cardTitle: 'Zumo Verde', categoria: 'Bebidas Frías · Zumos', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Derecho', posicion: 'Columna 9 · Bandeja 9', acabado: 'Botella transparente con zumo verde y etiqueta neutra', dimensionesCm: '44 × 62 × 18 cm (bandeja)', unidadesBandeja: '6 botellas refrigeradas (250 ml)', x: 2.25, y: y3, z: z3, w: 0.44, d: 0.62, tray: 'slate', wax: false }, (g) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) buildBottle(g, -0.085 + c * 0.17, 0.020, -0.17 + r * 0.17, mats.juiceGreen);
  });
  addProductTray({ sku: 'SBX021-PAS-N3-10', nombre: 'Té Frío Artesanal Melocotón', cardTitle: 'Té Frío Meloc.', categoria: 'Bebidas Frías · Tés', nivel: 'Nivel 3 (Inferior Refrigerado)', zona: 'Módulo Derecho', posicion: 'Columna 10 · Bandeja 10', acabado: 'Botella cristal ámbar con etiqueta neutra', dimensionesCm: '44 × 62 × 18 cm (bandeja)', unidadesBandeja: '6 botellas refrigeradas (330 ml)', x: 2.73, y: y3, z: z3, w: 0.44, d: 0.62, tray: 'slate', wax: false }, (g) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) buildBottle(g, -0.085 + c * 0.17, 0.020, -0.17 + r * 0.17, mats.juiceAmber);
  });

  root.userData.productCount = productsList.length;
  root.userData.dimensions = { width: 6.12, height: 1.98, depth: 1.21 };
  root.userData.levels = 3;

  if (admiraSlotTransform) {
    const wrapper = new THREE.Group();
    wrapper.name = 'sb-pastry-best';
    root.position.set(3.0, 0, 0.5);
    wrapper.add(root);
    wrapper.userData.productCount = productsList.length;
    return wrapper;
  }
  return root;
}