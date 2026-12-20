// Fachada arquitectónica exterior y escaparate digital Hiperreal PBR para cafetería alsea-sbux-021.
// Cierra el frente sur (Z = 10.50) con acera urbana, bordillo, cristalera suelo-techo (raycast desactivado en vidrio),
// puerta doble con tiradores de latón, marquesina verde bosque con soffit de roble y downlights,
// rótulo luminoso neutro (COFFEE & ROASTERY · ALSEA DEMO), pantalla de escaparate 2500 nits (SBX021-FAC-01),
// tótem digital exterior (SBX021-FAC-02) y jardineras exteriores. 7 SKUs (SBX021-FAC-01..07).
// CERO logos de Starbucks y CERO precios inventados.

function makeTex(THREE, w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if ('SRGBColorSpace' in THREE) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 6;
  return t;
}

const FAC_FRANJAS = {
  manana: {
    label: 'Mañana (07:30–12:00 · Desayunos & Espresso)',
    emissiveWin: 1.28,
    emissiveTot: 1.18,
    win: {
      bg: ['#132f25', '#0b1e18', '#23160d'],
      halo: ['rgba(229, 173, 96, 0.85)', 'rgba(138, 84, 38, 0.42)'],
      border: 'rgba(222, 184, 112, 0.68)',
      accent: '#e5c17b',
      badge: 'BUENOS DÍAS · 07:30–12:00',
      h1: 'Tueste',
      h2: 'Recién Hecho',
      s1: 'Espresso de especialidad',
      s2: '& bollería recién horneada',
      foot: 'ADMIRA DIGITAL SIGNAGE · MAÑANA · 8/8 SYNC',
    },
    tot: {
      bg: ['#1b3d30', '#0d2019'],
      border: 'rgba(222, 184, 112, 0.60)',
      accent: '#e5c17b',
      badge: 'MENÚ MAÑANA · 07:30–12:00',
      h1: 'Coffee &',
      h2: 'Roastery',
      items: [
        ['ESPRESSO BAR', 'Tueste propio · Bebidas vegetales'],
        ['HORNO DE MAÑANA', 'Croissant · Bollería artesanal'],
        ['DESAYUNOS & ZUMOS', 'Focaccias · Zumos prensados'],
        ['SALA LOUNGE', 'Wi-Fi · Mesa comunal · Ambiente cálido'],
      ],
      foot: 'ADMIRA DIGITAL SIGNAGE · MAÑANA · 8/8 SYNC',
    },
  },
  tarde: {
    label: 'Tarde (12:00–20:00 · Cold Brew & Merienda)',
    emissiveWin: 1.34,
    emissiveTot: 1.22,
    win: {
      bg: ['#15344c', '#0b1d2e', '#2a1d11'],
      halo: ['rgba(240, 176, 86, 0.88)', 'rgba(34, 90, 130, 0.48)'],
      border: 'rgba(124, 224, 211, 0.72)',
      accent: '#f0b869',
      badge: 'FRANJA TARDE · 12:00–20:00',
      h1: 'Refresca tu',
      h2: 'Tarde · Cold Brew',
      s1: 'Hielo artesanal, Iced Latte',
      s2: '& pausa de merienda',
      foot: 'ADMIRA DIGITAL SIGNAGE · TARDE · 8/8 SYNC',
    },
    tot: {
      bg: ['#183a54', '#0b1b2b'],
      border: 'rgba(124, 224, 211, 0.68)',
      accent: '#f0b869',
      badge: 'MENÚ TARDE · 12:00–20:00',
      h1: 'Cold Brew',
      h2: '& Merienda',
      items: [
        ['COLD BREW NITRO', 'Infusión en frío · Hielo artesanal'],
        ['ICED LATTE & FRAPPÉS', 'Caramel · Matcha · Cremosos'],
        ['REFRESHERS FRÍOS', 'Hibisco · Botánicos · Tés helados'],
        ['REPOSTERÍA & PAUSA', 'Cheesecake · Brownie · Wraps'],
      ],
      foot: 'ADMIRA DIGITAL SIGNAGE · TARDE · 8/8 SYNC',
    },
  },
  campana: {
    label: 'Campaña (Takeover Digital Sincronizado · 8/8 SYNC)',
    emissiveWin: 1.48,
    emissiveTot: 1.36,
    win: {
      bg: ['#111316', '#07080a', '#0c1b15'],
      halo: ['rgba(232, 169, 74, 0.92)', 'rgba(24, 96, 68, 0.55)'],
      border: '#2ce090',
      accent: '#2ce090',
      badge: 'TAKEOVER DIGITAL · 8/8 SYNC',
      h1: 'EDICIÓN',
      h2: 'RESERVA',
      s1: 'Cosecha de altura · Solo esta temporada',
      s2: 'Circuito sincronizado en tiempo real',
      foot: 'ADMIRA DIGITAL SIGNAGE · SYNC 8/8 · CAMPAÑA',
    },
    tot: {
      bg: ['#131518', '#060809'],
      border: '#2ce090',
      accent: '#e8b85c',
      badge: 'TAKEOVER DIGITAL · SYNC 8/8',
      h1: 'Edición',
      h2: 'Reserva',
      items: [
        ['COSECHA DE ALTURA', 'Origen Etiopía & Colombia · Tueste ligero'],
        ['NOTAS CACAO & AVELLANA', 'Perfil sensorial · Solo esta temporada'],
        ['MARIDAJE DE TEMPORADA', 'Horno & cacao 70% · Selección reserva'],
        ['CIRCUITO ADMIRA 8/8', 'Escaparate + Tótem + 6 Menú Boards'],
      ],
      foot: 'ADMIRA DIGITAL SIGNAGE · SYNC 8/8 · CAMPAÑA',
    },
  },
};

function paintDisplayCanvas(c, kind, franjaKey = 'manana') {
  const g = c.getContext('2d');
  const f = FAC_FRANJAS[franjaKey] || FAC_FRANJAS.manana;
  if (kind === 'window') {
    const w = f.win;
    const grd = g.createLinearGradient(0, 0, 0, 896);
    grd.addColorStop(0, w.bg[0]);
    grd.addColorStop(0.5, w.bg[1]);
    grd.addColorStop(1, w.bg[2]);
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 896);

    const rg = g.createRadialGradient(256, 360, 24, 256, 360, 240);
    rg.addColorStop(0, w.halo[0]);
    rg.addColorStop(0.45, w.halo[1]);
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 110, 512, 480);

    g.strokeStyle = w.border;
    g.lineWidth = franjaKey === 'campana' ? 5 : 3;
    g.strokeRect(24, 24, 464, 848);

    if (franjaKey === 'campana') {
      g.strokeStyle = '#2ce090';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(256, 355, 138, 0, Math.PI * 2);
      g.stroke();
    }

    g.textAlign = 'center';
    g.fillStyle = w.accent;
    g.font = '700 20px Helvetica, Arial, sans-serif';
    g.fillText(w.badge, 256, 80);

    g.strokeStyle = '#fff1d6';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    if (franjaKey === 'tarde') {
      g.rect(198, 280, 116, 165);
      g.moveTo(222, 330); g.lineTo(256, 305);
      g.moveTo(256, 378); g.lineTo(290, 352);
      g.moveTo(276, 280); g.lineTo(306, 212);
    } else {
      g.moveTo(176, 325); g.lineTo(192, 435); g.lineTo(320, 435); g.lineTo(336, 325); g.closePath();
      g.moveTo(334, 345); g.arc(342, 375, 28, -Math.PI / 2, Math.PI / 2);
      g.moveTo(158, 452); g.lineTo(354, 452);
      g.moveTo(222, 294); g.quadraticCurveTo(238, 256, 220, 224);
      g.moveTo(256, 284); g.quadraticCurveTo(272, 244, 254, 210);
      g.moveTo(290, 294); g.quadraticCurveTo(306, 256, 288, 224);
    }
    g.stroke();

    g.fillStyle = '#faf2e4';
    g.font = '700 50px Georgia, serif';
    g.fillText(w.h1, 256, 560);
    g.font = '700 46px Georgia, serif';
    g.fillText(w.h2, 256, 620);

    g.fillStyle = w.accent;
    g.fillRect(196, 650, 120, 3);

    g.fillStyle = '#e6dbc6';
    g.font = '500 22px Helvetica, Arial, sans-serif';
    g.fillText(w.s1, 256, 698);
    g.fillText(w.s2, 256, 732);

    g.fillStyle = franjaKey === 'campana' ? 'rgba(44, 224, 144, 0.18)' : 'rgba(229, 193, 123, 0.16)';
    g.fillRect(42, 782, 428, 48);
    g.fillStyle = franjaKey === 'campana' ? '#7ef7be' : '#f2d394';
    g.font = '700 15px Helvetica, Arial, sans-serif';
    g.fillText(w.foot, 256, 812);
  } else {
    const t = f.tot;
    const grd = g.createLinearGradient(0, 0, 0, 896);
    grd.addColorStop(0, t.bg[0]);
    grd.addColorStop(1, t.bg[1]);
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 896);

    g.strokeStyle = t.border;
    g.lineWidth = franjaKey === 'campana' ? 5 : 3;
    g.strokeRect(24, 24, 464, 848);

    g.textAlign = 'center';
    g.fillStyle = franjaKey === 'campana' ? '#2ce090' : t.accent;
    g.font = '700 20px Helvetica, Arial, sans-serif';
    g.fillText(t.badge, 256, 86);

    g.fillStyle = '#faf2e4';
    g.font = '700 48px Georgia, serif';
    g.fillText(t.h1, 256, 182);
    g.fillText(t.h2, 256, 240);

    g.fillStyle = t.accent;
    g.fillRect(186, 270, 140, 3);

    t.items.forEach(([title, sub], i) => {
      const y = 354 + i * 102;
      g.fillStyle = 'rgba(255, 245, 224, 0.08)';
      g.fillRect(50, y - 34, 412, 78);
      g.fillStyle = t.accent;
      g.font = '700 21px Helvetica, Arial, sans-serif';
      g.fillText(title, 256, y - 4);
      g.fillStyle = '#e4dac9';
      g.font = '400 18px Helvetica, Arial, sans-serif';
      g.fillText(sub, 256, y + 26);
    });

    g.fillStyle = franjaKey === 'campana' ? '#7ef7be' : '#d5c6ac';
    g.font = '600 14px Helvetica, Arial, sans-serif';
    g.fillText(t.foot, 256, 838);
  }
}

function makeSignTex(THREE) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#153126';
  g.fillRect(0, 0, 1024, 128);
  g.strokeStyle = 'rgba(224, 189, 124, 0.55)';
  g.lineWidth = 4;
  g.strokeRect(8, 8, 1008, 112);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fbf3e4';
  g.font = '700 44px Georgia, serif';
  g.fillText('COFFEE & ROASTERY  ·  ALSEA DEMO', 512, 66);
  const tex = new THREE.CanvasTexture(c);
  if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function disableRaycast(mesh) {
  mesh.raycast = () => {};
  return mesh;
}

function addShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

function tagSku(obj, sku, nombre, categoria, nivel, zona, posicion, acabado, dimensionesCm, unidadesBloque) {
  obj.userData.product = {
    sku,
    nombre,
    categoria,
    nivel,
    zona,
    posicion,
    acabado,
    dimensionesCm,
    unidadesBloque,
    planograma: 'Planograma demo · alsea-sbux-021',
  };
  return obj;
}

function makeOutdoorPlanter(THREE, M) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.64), M.anthracite);
  core.position.y = 0.31;
  g.add(core);
  // Honey-oak vertical slats on all 4 sides
  for (let i = -0.25; i <= 0.26; i += 0.085) {
    const sf = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.54, 0.022), M.oak);
    sf.position.set(i, 0.32, 0.33);
    g.add(sf);
    const sb = sf.clone();
    sb.position.z = -0.33;
    g.add(sb);
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.54, 0.048), M.oak);
    sl.position.set(-0.33, 0.32, i);
    g.add(sl);
    const sr = sl.clone();
    sr.position.x = 0.33;
    g.add(sr);
  }
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.036, 0.70), M.anthracite);
  rim.position.y = 0.635;
  g.add(rim);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 0.58), M.soil);
  soil.position.y = 0.61;
  g.add(soil);

  // Ornamental multi-stem olive / ficus tree
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 0.85, 10), M.bark);
  trunk.position.y = 1.02;
  trunk.rotation.z = 0.04;
  g.add(trunk);

  const canopyGeo = new THREE.DodecahedronGeometry(0.24, 1);
  const clusters = [
    [0, 1.54, 0, 1.15],
    [-0.18, 1.38, 0.12, 0.88],
    [0.19, 1.42, 0.08, 0.92],
    [0.05, 1.34, -0.18, 0.85],
    [-0.12, 1.66, -0.06, 0.76],
    [0.14, 1.62, 0.10, 0.74],
  ];
  clusters.forEach(([cx, cy, cz, sc], idx) => {
    const m = new THREE.Mesh(canopyGeo, idx % 2 === 0 ? M.foliageDark : M.foliageSage);
    m.position.set(cx, cy, cz);
    m.scale.set(sc * 1.1, sc * 0.85, sc);
    g.add(m);
  });
  addShadows(g);
  return g;
}

export function buildFachadaStarbucks(THREE) {
  const root = new THREE.Group();
  root.name = 'FachadaStarbucks';

  // Procedural granite urban sidewalk texture
  const sidewalkTex = makeTex(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9e9a93';
    ctx.fillRect(0, 0, w, h);
    let s = 5153;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(225,222,216,0.22)' : 'rgba(80,78,74,0.20)';
      ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5);
    }
    ctx.strokeStyle = 'rgba(65, 62, 58, 0.32)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, 5, 2);

  // Honey oak texture for canopy soffit & planters
  const oakTex = makeTex(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b48350';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(82, 52, 24, 0.16)' : 'rgba(225, 185, 130, 0.12)';
      ctx.fillRect(0, y, w, 2);
    }
  }, 4, 1);

  const M = {
    sidewalk: new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.78, metalness: 0.04 }),
    curb: new THREE.MeshStandardMaterial({ color: 0x7b7872, roughness: 0.82, metalness: 0.04 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.92, metalness: 0.02 }),
    anthracite: new THREE.MeshPhysicalMaterial({ color: 0x1e2124, roughness: 0.34, metalness: 0.84, clearcoat: 0.15, clearcoatRoughness: 0.3 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0x343638, roughness: 0.68, metalness: 0.12 }),
    canopyGreen: new THREE.MeshPhysicalMaterial({ color: 0x1b3b2e, roughness: 0.42, metalness: 0.18, clearcoat: 0.25, clearcoatRoughness: 0.3 }),
    oak: new THREE.MeshPhysicalMaterial({ map: oakTex, roughness: 0.38, metalness: 0.02, clearcoat: 0.24 }),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xd0a75a, roughness: 0.24, metalness: 0.92, clearcoat: 0.2 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xe6f4f0, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.0, clearcoat: 0.9, clearcoatRoughness: 0.08, depthWrite: false }),
    downlight: new THREE.MeshStandardMaterial({ color: 0xfff3d8, emissive: 0xffd584, emissiveIntensity: 2.5 }),
    ledGreen: new THREE.MeshStandardMaterial({ color: 0x22d97f, emissive: 0x22d97f, emissiveIntensity: 2.2 }),
    matDark: new THREE.MeshStandardMaterial({ color: 0x262829, roughness: 0.95, metalness: 0.0 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3c2e22, roughness: 0.95 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.88 }),
    foliageDark: new THREE.MeshPhysicalMaterial({ color: 0x2e583b, roughness: 0.44, clearcoat: 0.22 }),
    foliageSage: new THREE.MeshPhysicalMaterial({ color: 0x4b7054, roughness: 0.46, clearcoat: 0.18 }),
  };

  const Z_FAC = 10.50;

  // --- 0. Acera exterior, bordillo y calzada urbana (no-pickable) ---
  const street = new THREE.Group();
  street.name = 'AceraUrbana';
  street.userData.nonPickable = true;

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.06, 3.60), M.sidewalk);
  sidewalk.position.set(7.2, -0.025, Z_FAC + 1.80);
  sidewalk.receiveShadow = true;
  street.add(sidewalk);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.14, 0.20), M.curb);
  curb.position.set(7.2, -0.04, Z_FAC + 3.68);
  curb.receiveShadow = true;
  street.add(curb);

  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(18.0, 4.0), M.asphalt);
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(7.2, -0.10, Z_FAC + 5.75);
  asphalt.receiveShadow = true;
  street.add(asphalt);
  root.add(street);

  // --- 1. SBX021-FAC-01: Pantalla Digital de Escaparate 55" Alto Brillo (2500 nits) ---
  const winDisp = new THREE.Group();
  winDisp.name = 'SBX021-FAC-01';
  winDisp.position.set(10.55, 0, Z_FAC - 0.34);

  // Slim floor-to-ceiling twin suspension poles
  for (const px of [-0.32, 0.32]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.95, 12), M.anthracite);
    pole.position.set(px, 1.475, -0.05);
    winDisp.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.024, 14), M.anthracite);
    foot.position.set(px, 0.012, -0.05);
    winDisp.add(foot);
  }
  // Display chassis (55" portrait ~ 0.80 × 1.38 m)
  const wBody = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.42, 0.068), M.anthracite);
  wBody.position.set(0, 1.56, 0);
  wBody.castShadow = true;
  winDisp.add(wBody);

  const winCanvas = document.createElement('canvas');
  winCanvas.width = 512; winCanvas.height = 896;
  const winTex = new THREE.CanvasTexture(winCanvas);
  if ('SRGBColorSpace' in THREE) winTex.colorSpace = THREE.SRGBColorSpace;
  winTex.anisotropy = 8;
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: winTex,
    emissiveIntensity: 1.28,
    roughness: 0.25,
    metalness: 0.0,
  });
  const wScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.79, 1.37), winMat);
  wScreen.position.set(0, 1.56, 0.036);
  winDisp.add(wScreen);

  const wLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.006, 0.006), M.ledGreen);
  wLed.position.set(0, 0.865, 0.037);
  winDisp.add(wLed);

  tagSku(
    winDisp,
    'SBX021-FAC-01',
    'Pantalla Digital de Escaparate 55" (2500 nits)',
    'Fachada · Digital Signage Escaparate',
    'Escaparate Derecho · Orientación Calle',
    'Fachada Sur · Tras Cristalera',
    'Escaparate derecho · x 10.55 u · z 10.16 u',
    'Panel IPS 55" Alto Brillo 2500 nits anti-reflejo · Chasis aluminio antracita + mástil suelo-techo',
    '84 × 142 × 7 cm (totem 295 cm)',
    1
  );
  root.add(winDisp);

  // --- 2. SBX021-FAC-02: Tótem Digital Exterior / Mupi de Acceso 49" ---
  const totem = new THREE.Group();
  totem.name = 'SBX021-FAC-02';
  totem.position.set(2.55, 0, Z_FAC + 1.18);
  totem.rotation.y = 0.16;

  const tPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.42), M.anthracite);
  tPlinth.position.y = 0.035;
  totem.add(tPlinth);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.88, 0.16), M.anthracite);
  tBody.position.y = 1.00;
  tBody.castShadow = true;
  totem.add(tBody);
  const tBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.025, 0.17), M.brass);
  tBrassTrim.position.y = 1.945;
  totem.add(tBrassTrim);
  const totCanvas = document.createElement('canvas');
  totCanvas.width = 512; totCanvas.height = 896;
  const totTex = new THREE.CanvasTexture(totCanvas);
  if ('SRGBColorSpace' in THREE) totTex.colorSpace = THREE.SRGBColorSpace;
  totTex.anisotropy = 8;
  const totMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: totTex,
    emissiveIntensity: 1.18,
    roughness: 0.22,
    metalness: 0.0,
  });
  const tScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.18), totMat);
  tScreen.position.set(0, 1.24, 0.082);
  totem.add(tScreen);

  tagSku(
    totem,
    'SBX021-FAC-02',
    'Tótem Digital Exterior IP65 · 49" (2500 nits)',
    'Fachada · Digital Signage Exterior',
    'Acera Exterior · Acceso Oeste',
    'Acera Calle · Frente Fachada',
    'Acera izquierda · x 2.55 u · z 11.68 u',
    'Monolito acero antracita IP65 + corona latón cepillado + pantalla 2500 nits',
    '76 × 195 × 16 cm',
    1
  );
  root.add(totem);

  // --- 3. SBX021-FAC-03: Rótulo Luminoso Neutro de Fachada ---
  const signGroup = new THREE.Group();
  signGroup.name = 'SBX021-FAC-03';
  signGroup.position.set(7.09, 3.22, Z_FAC + 0.78);

  const signBack = new THREE.Mesh(new THREE.BoxGeometry(5.56, 0.44, 0.09), M.brass);
  signGroup.add(signBack);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.46, 0.38),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0xffffff,
      emissiveMap: makeSignTex(THREE),
      emissiveIntensity: 1.15,
      roughness: 0.3,
    })
  );
  signFace.position.z = 0.047;
  signGroup.add(signFace);

  tagSku(
    signGroup,
    'SBX021-FAC-03',
    'Rótulo Luminoso Neutro (COFFEE & ROASTERY)',
    'Fachada · Identidad Neutro Demo',
    'Marquesina · Fascia Frontal',
    'Fachada Sur · Nivel Superior',
    'Centrado sobre marquesina · x 7.09 u · y 3.22 u',
    'Caja de luz aluminio + marco latón cepillado + frontal retroiluminado LED cálido (sin logo Starbucks)',
    '556 × 44 × 9 cm',
    1
  );
  root.add(signGroup);

  // --- 4. SBX021-FAC-04: Marquesina Arquitectónica Verde Bosque con Soffit LED ---
  const canopy = new THREE.Group();
  canopy.name = 'SBX021-FAC-04';

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(14.42, 0.56, 0.86), M.canopyGreen);
  fascia.position.set(7.09, 3.22, Z_FAC + 0.34);
  fascia.castShadow = true;
  fascia.receiveShadow = true;
  canopy.add(fascia);

  // Warm honey-oak soffit panel underneath the overhang
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(14.34, 0.03, 0.78), M.oak);
  soffit.position.set(7.09, 2.935, Z_FAC + 0.34);
  canopy.add(soffit);

  // 8 recessed warm soffit downlights
  for (let lx = 0.9; lx <= 13.5; lx += 1.78) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.014, 16), M.anthracite);
    ring.position.set(lx, 2.92, Z_FAC + 0.42);
    canopy.add(ring);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.016, 14), M.downlight);
    bulb.position.set(lx, 2.918, Z_FAC + 0.42);
    canopy.add(bulb);
  }

  // Thin top architectural cornice trim
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(14.48, 0.05, 0.90), M.anthracite);
  topTrim.position.set(7.09, 3.52, Z_FAC + 0.34);
  canopy.add(topTrim);

  tagSku(
    canopy,
    'SBX021-FAC-04',
    'Marquesina Arquitectónica Verde Bosque + Soffit LED',
    'Fachada · Arquitectura Exterior',
    'Friso Superior · Voladizo Calle',
    'Fachada Sur · Techo Acceso',
    'Todo el frente de fachada · x 7.09 u · y 2.94–3.52 u',
    'Aluminio lacado verde bosque + bajo voladizo en roble miel + 8 focos LED empotrados 2700K',
    '1442 × 86 × 58 cm',
    1
  );
  root.add(canopy);

  // --- 5. SBX021-FAC-05: Puerta de Entrada Doble Hoja con Tiradores de Latón ---
  const door = new THREE.Group();
  door.name = 'SBX021-FAC-05';
  const doorX = 5.45;
  const doorW = 2.10;
  const doorH = 2.58;

  // Outer door portal jambs & header
  for (const sx of [-doorW / 2, doorW / 2]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.94, 0.14), M.anthracite);
    jamb.position.set(doorX + sx, 1.47, Z_FAC);
    door.add(jamb);
  }
  const transom = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.08, 0.075, 0.14), M.anthracite);
  transom.position.set(doorX, doorH, Z_FAC);
  door.add(transom);

  // Two door leaf frames + vertical brushed-brass pulls
  for (const side of [-1, 1]) {
    const lx = doorX + side * (doorW / 4);
    const leafW = doorW / 2 - 0.05;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.07, 0.05), M.anthracite);
    topRail.position.set(lx, doorH - 0.055, Z_FAC);
    door.add(topRail);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.16, 0.05), M.anthracite);
    botRail.position.set(lx, 0.08, Z_FAC);
    door.add(botRail);
    const stileIn = new THREE.Mesh(new THREE.BoxGeometry(0.055, doorH - 0.04, 0.05), M.anthracite);
    stileIn.position.set(doorX + side * 0.032, doorH / 2, Z_FAC);
    door.add(stileIn);

    // Ultra-clear door glass (raycast disabled)
    const dGlass = disableRaycast(new THREE.Mesh(new THREE.PlaneGeometry(leafW - 0.08, doorH - 0.28), M.glass));
    dGlass.position.set(lx, doorH / 2 + 0.04, Z_FAC);
    door.add(dGlass);

    // Tall brushed-brass vertical pull handle (exterior + interior)
    for (const hz of [0.065, -0.065]) {
      const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 12), M.brass);
      pull.position.set(doorX + side * 0.13, 1.18, Z_FAC + hz);
      door.add(pull);
      for (const py of [0.86, 1.50]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.055, 8), M.brass);
        stand.rotation.x = Math.PI / 2;
        stand.position.set(doorX + side * 0.13, py, Z_FAC + hz * 0.55);
        door.add(stand);
      }
    }
  }
  // Entrance welcome mat
  const mat = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.014, 0.92), M.matDark);
  mat.position.set(doorX, 0.012, Z_FAC + 0.52);
  mat.receiveShadow = true;
  door.add(mat);

  tagSku(
    door,
    'SBX021-FAC-05',
    'Puerta Doble de Acceso con Tiradores de Latón',
    'Fachada · Acceso Principal',
    'Portal Central · Paso a Caja',
    'Fachada Sur · Acceso Clientes',
    'Alineada con pasillo a caja · x 5.45 u · z 10.50 u',
    'Carpintería aluminio anodizado antracita + vidrio templado + tiradores tubulares latón cepillado',
    '210 × 258 × 14 cm',
    2
  );
  root.add(door);

  // --- 6. SBX021-FAC-06: Escaparate Acristalado Suelo-Techo (Izquierdo y Derecho) ---
  const storefront = new THREE.Group();
  storefront.name = 'SBX021-FAC-06';

  const bays = [
    { x0: -0.06, x1: 4.38, mullions: [0.0, 2.18, 4.36] },
    { x0: 6.52, x1: 14.30, mullions: [6.54, 9.10, 11.70, 14.26] },
  ];
  for (const bay of bays) {
    const w = bay.x1 - bay.x0;
    const cx = (bay.x0 + bay.x1) / 2;
    // Low granite/anthracite plinth
    const pl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.14), M.plinth);
    pl.position.set(cx, 0.11, Z_FAC);
    pl.castShadow = true;
    pl.receiveShadow = true;
    storefront.add(pl);
    // Top frame bar
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.12), M.anthracite);
    topBar.position.set(cx, 2.90, Z_FAC);
    storefront.add(topBar);
    // Vertical slim mullions
    for (const mx of bay.mullions) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.068, 2.94, 0.11), M.anthracite);
      mul.position.set(mx, 1.47, Z_FAC);
      mul.castShadow = true;
      storefront.add(mul);
    }
    // Ultra-clear storefront glass pane (raycast disabled so interior & window screen stay clickable!)
    const pane = disableRaycast(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 2.64), M.glass));
    pane.position.set(cx, 1.54, Z_FAC);
    storefront.add(pane);
  }

  tagSku(
    storefront,
    'SBX021-FAC-06',
    'Escaparate Acristalado Suelo-Techo (Perfilería Antracita)',
    'Fachada · Cerramiento Acristalado',
    'Paños Izquierdo y Derecho · Calle',
    'Fachada Sur · Línea Escaparate',
    'Frente completo acristalado · z 10.50 u',
    'Vidrio laminado extra-claro 6+6 + perfilería aluminio antracita mate + zócalo piedra',
    '1222 × 294 × 14 cm (2 tramos)',
    2
  );
  root.add(storefront);

  // --- 7. SBX021-FAC-07: Pareja de Jardineras Exteriores de Acceso ---
  const planters = new THREE.Group();
  planters.name = 'SBX021-FAC-07';

  const plLeft = makeOutdoorPlanter(THREE, M);
  plLeft.position.set(3.92, 0.005, Z_FAC + 0.62);
  planters.add(plLeft);

  const plRight = makeOutdoorPlanter(THREE, M);
  plRight.position.set(6.98, 0.005, Z_FAC + 0.62);
  planters.add(plRight);

  tagSku(
    planters,
    'SBX021-FAC-07',
    'Pareja de Jardineras Exteriores Roble & Acero (Acceso)',
    'Fachada · Biofilia Exterior',
    'Acera Exterior · Flancos Puerta',
    'Fachada Sur · Acceso Calle',
    'Flanqueando puerta doble · x 3.92 / 6.98 u · z 11.12 u',
    'Acero antracita + listones verticales roble miel + arbolado ornamental de hoja perenne',
    '70 × 70 × 175 cm (pareja)',
    2
  );
  root.add(planters);

  function setFranja(mode = 'manana') {
    const f = FAC_FRANJAS[mode] || FAC_FRANJAS.manana;
    paintDisplayCanvas(winCanvas, 'window', mode);
    winTex.needsUpdate = true;
    winMat.emissiveIntensity = f.emissiveWin;
    winDisp.userData.product.franja = f.label;
    winDisp.userData.product.zona = 'Escaparate Digital · ' + f.label;
    winDisp.userData.product.nombre = 'Pantalla Escaparate 55" (2500 nits) · ' + f.win.h1 + ' ' + f.win.h2;

    paintDisplayCanvas(totCanvas, 'totem', mode);
    totTex.needsUpdate = true;
    totMat.emissiveIntensity = f.emissiveTot;
    totem.userData.product.franja = f.label;
    totem.userData.product.zona = 'Tótem Exterior IP65 · ' + f.label;
    totem.userData.product.nombre = 'Tótem Exterior IP65 49" · ' + f.tot.h1 + ' ' + f.tot.h2;
    return mode;
  }
  setFranja('manana');
  root.userData.setFranja = setFranja;
  return root;
}
