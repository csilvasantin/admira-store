// Zona de Sala de Clientes Hiperreal PBR para cafetería alsea-sbux-021.
// Incluye Zona Lounge (3 sillones + mesa baja + alfombra), 3 Mesas Bistró con sillas y atrezzo,
// Mesa Comunal de roble con 6 sillas y 3 lámparas colgantes cálidas, y 3 jardineras cerámicas.
// 14 SKUs clicables (SBX021-SAL-01..SBX021-SAL-14). Sin logos oficiales de Starbucks ni precios inventados.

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
  t.anisotropy = 4;
  return t;
}

function makeMaterials(THREE) {
  // Honey oak with rich wood grain matching vitrina/caja slats
  const oakTex = makeTex(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b98956';
    ctx.fillRect(0, 0, w, h);
    let s = 7319;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let y = 0; y < h; y += 2) {
      const shade = Math.sin(y * 0.09) * 10 + (rnd() - 0.5) * 16;
      const r = Math.min(255, Math.max(0, 178 + shade));
      const g = Math.min(255, Math.max(0, 130 + shade * 0.78));
      const b = Math.min(255, Math.max(0, 82 + shade * 0.55));
      ctx.fillStyle = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
      ctx.fillRect(0, y, w, 2);
    }
    ctx.strokeStyle = 'rgba(78, 48, 22, 0.20)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const y0 = rnd() * h;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(w * 0.33, y0 + (rnd() - 0.5) * 18, w * 0.66, y0 + (rnd() - 0.5) * 18, w, y0 + (rnd() - 0.5) * 10);
      ctx.stroke();
    }
  }, 2, 2);

  // Cognac leather micro-grain
  const leatherTex = makeTex(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b4c28';
    ctx.fillRect(0, 0, w, h);
    let s = 3191;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(166, 98, 52, 0.16)' : 'rgba(62, 30, 14, 0.16)';
      ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4);
    }
  }, 3, 3);

  // Forest green woven upholstery
  const greenTex = makeTex(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1f493b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 4, 4);

  // Woven neutral rug
  const rugTex = makeTex(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cbbba5';
    ctx.fillRect(0, 0, w, h);
    let s = 9001;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(150, 134, 114, 0.28)' : 'rgba(225, 214, 198, 0.22)';
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = 'rgba(120, 106, 90, 0.14)';
      ctx.fillRect(x, 0, 2, h);
    }
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(245,238,226,0.18)' : 'rgba(110,95,78,0.14)';
      ctx.fillRect(rnd() * w, rnd() * h, 4, 2);
    }
    // Subtle woven border band
    ctx.strokeStyle = 'rgba(92, 76, 58, 0.34)';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, w - 40, h - 40);
  }, 1, 1);

  return {
    oak: new THREE.MeshPhysicalMaterial({ map: oakTex, roughness: 0.36, metalness: 0.02, clearcoat: 0.28, clearcoatRoughness: 0.35 }),
    oakBack: new THREE.MeshPhysicalMaterial({ map: oakTex, roughness: 0.36, metalness: 0.02, clearcoat: 0.28, clearcoatRoughness: 0.35, side: THREE.DoubleSide }),
    oakDark: new THREE.MeshPhysicalMaterial({ map: oakTex, color: 0xd0b08a, roughness: 0.42, metalness: 0.02, clearcoat: 0.22, clearcoatRoughness: 0.4 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0x1e2022, roughness: 0.36, metalness: 0.86, clearcoat: 0.12, clearcoatRoughness: 0.3 }),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xc9a056, roughness: 0.28, metalness: 0.88, clearcoat: 0.2, clearcoatRoughness: 0.2 }),
    leather: new THREE.MeshPhysicalMaterial({ map: leatherTex, roughness: 0.42, metalness: 0.04, clearcoat: 0.18, clearcoatRoughness: 0.45 }),
    greenFabric: new THREE.MeshPhysicalMaterial({ map: greenTex, roughness: 0.82, metalness: 0.02, sheen: 0.45, sheenRoughness: 0.65 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92, metalness: 0.0 }),
    ceramicCream: new THREE.MeshPhysicalMaterial({ color: 0xf0e7d8, roughness: 0.18, metalness: 0.02, clearcoat: 0.75, clearcoatRoughness: 0.12 }),
    ceramicGreen: new THREE.MeshPhysicalMaterial({ color: 0x1f5542, roughness: 0.20, metalness: 0.02, clearcoat: 0.72, clearcoatRoughness: 0.14 }),
    ceramicSage: new THREE.MeshPhysicalMaterial({ color: 0x5c7165, roughness: 0.35, metalness: 0.02, clearcoat: 0.42, clearcoatRoughness: 0.26 }),
    ceramicTerra: new THREE.MeshPhysicalMaterial({ color: 0xd6c7b2, roughness: 0.42, metalness: 0.02, clearcoat: 0.32, clearcoatRoughness: 0.32 }),
    coffee: new THREE.MeshPhysicalMaterial({ color: 0x3b2213, roughness: 0.12, metalness: 0.0, clearcoat: 0.8 }),
    latte: new THREE.MeshPhysicalMaterial({ color: 0xb98d62, roughness: 0.22, metalness: 0.0, clearcoat: 0.5 }),
    pastry: new THREE.MeshStandardMaterial({ color: 0xc98b44, roughness: 0.68, metalness: 0.0 }),
    glassCold: new THREE.MeshPhysicalMaterial({ color: 0xdff2ec, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.0, clearcoat: 0.9, depthWrite: false }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.95, metalness: 0.0 }),
    stem: new THREE.MeshStandardMaterial({ color: 0x4c5838, roughness: 0.78, metalness: 0.0 }),
    leafDark: new THREE.MeshPhysicalMaterial({ color: 0x245136, roughness: 0.34, metalness: 0.02, clearcoat: 0.35, clearcoatRoughness: 0.28, side: THREE.DoubleSide }),
    leafMid: new THREE.MeshPhysicalMaterial({ color: 0x326a44, roughness: 0.38, metalness: 0.02, clearcoat: 0.30, clearcoatRoughness: 0.32, side: THREE.DoubleSide }),
    bulbGlow: new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffd27d, emissiveIntensity: 2.6, roughness: 0.2 }),
    magCover: new THREE.MeshStandardMaterial({ color: 0x2b3e36, roughness: 0.55, metalness: 0.05 }),
    magPages: new THREE.MeshStandardMaterial({ color: 0xefe7da, roughness: 0.82, metalness: 0.0 }),
  };
}

function addShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

function makeCeramicCup(THREE, M, variant = 'latte') {
  const g = new THREE.Group();
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.012, 20), M.ceramicCream);
  saucer.position.y = 0.006;
  g.add(saucer);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.072, 20), variant === 'green' ? M.ceramicGreen : M.ceramicCream);
  body.position.y = 0.046;
  g.add(body);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.008, 18), variant === 'espresso' ? M.coffee : M.latte);
  liquid.position.y = 0.078;
  g.add(liquid);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0055, 8, 16, Math.PI * 1.15), variant === 'green' ? M.ceramicGreen : M.ceramicCream);
  handle.position.set(0.042, 0.048, 0);
  handle.rotation.z = -Math.PI * 0.58;
  g.add(handle);
  return g;
}

function makeColdTumbler(THREE, M) {
  const g = new THREE.Group();
  const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.027, 0.115, 18), M.latte);
  drink.position.y = 0.062;
  g.add(drink);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.030, 0.145, 20), M.glassCold);
  cup.position.y = 0.074;
  g.add(cup);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.041, 0.014, 20), M.ceramicCream);
  lid.position.y = 0.148;
  g.add(lid);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.09, 8), M.ceramicGreen);
  straw.position.set(0.008, 0.175, 0);
  straw.rotation.z = -0.14;
  g.add(straw);
  return g;
}

function makePastryPlate(THREE, M) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.014, 22), M.ceramicCream);
  plate.position.y = 0.007;
  g.add(plate);
  // Stylized crescent croissant
  const body = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.016, 10, 16, Math.PI * 1.05), M.pastry);
  body.rotation.x = Math.PI / 2;
  body.rotation.z = -0.3;
  body.position.set(0, 0.026, 0.006);
  g.add(body);
  return g;
}

function makeLoungeChair(THREE, M, upholsteryMat) {
  const g = new THREE.Group();
  // Tapered oak legs (4)
  for (const [lx, lz, rx, rz] of [
    [-0.29, -0.26, -0.09, -0.06],
    [0.29, -0.26, -0.09, 0.06],
    [-0.29, 0.26, 0.08, -0.06],
    [0.29, 0.26, 0.08, 0.06],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.34, 12), M.oak);
    leg.position.set(lx, 0.17, lz);
    leg.rotation.set(rx, 0, rz);
    g.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 10), M.steel);
    foot.position.set(lx * 1.04, 0.018, lz * 1.04);
    g.add(foot);
  }
  // Base oak frame
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.60), M.oak);
  baseFrame.position.set(0, 0.33, 0);
  g.add(baseFrame);
  // Plush seat cushion
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.135, 0.56), upholsteryMat);
  seat.position.set(0, 0.42, 0.02);
  g.add(seat);
  // Slight bolster front edge
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.60, 14), upholsteryMat);
  bolster.rotation.z = Math.PI / 2;
  bolster.position.set(0, 0.42, 0.29);
  g.add(bolster);
  // Angled backrest cushion
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.12), upholsteryMat);
  back.position.set(0, 0.67, -0.22);
  back.rotation.x = -0.18;
  g.add(back);
  // Oak armrests (left & right)
  for (const sx of [-0.33, 0.33]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.58), M.oak);
    arm.position.set(sx, 0.59, 0.01);
    g.add(arm);
    const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10), M.oak);
    postF.position.set(sx, 0.46, 0.24);
    g.add(postF);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), M.oak);
    postB.position.set(sx, 0.46, -0.22);
    g.add(postB);
  }
  addShadows(g);
  return g;
}

function makeBistroChair(THREE, M, padMat = null) {
  const g = new THREE.Group();
  // 4 slim matte-black steel legs
  for (const [lx, lz, rx, rz] of [
    [-0.18, -0.18, -0.07, -0.05],
    [0.18, -0.18, -0.07, 0.05],
    [-0.18, 0.18, 0.07, -0.05],
    [0.18, 0.18, 0.07, 0.05],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.010, 0.45, 10), M.steel);
    leg.position.set(lx, 0.225, lz);
    leg.rotation.set(rx, 0, rz);
    g.add(leg);
  }
  // Curved oak seat
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.205, 0.028, 22), M.oak);
  seat.position.y = 0.455;
  g.add(seat);
  if (padMat) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.19, 0.024, 20), padMat);
    pad.position.y = 0.478;
    g.add(pad);
  }
  // Backrest uprights + curved oak back rail
  for (const sx of [-0.145, 0.145]) {
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 10), M.steel);
    up.position.set(sx, 0.62, -0.175);
    up.rotation.x = -0.12;
    g.add(up);
  }
  const backCurve = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.14, 20, 1, true, Math.PI * 0.65, Math.PI * 0.70), M.oakBack);
  backCurve.position.set(0, 0.74, -0.02);
  g.add(backCurve);
  addShadows(g);
  return g;
}

function makePlant(THREE, M, potH = 0.46, potR = 0.21, potMat = M.ceramicTerra, foliageScale = 1.0) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(potR, potR * 0.78, potH, 22), potMat);
  pot.position.y = potH / 2;
  g.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(potR * 0.99, 0.014, 10, 24), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = potH - 0.008;
  g.add(rim);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(potR * 0.92, potR * 0.92, 0.03, 18), M.soil);
  soil.position.y = potH - 0.025;
  g.add(soil);

  // Multi-stem organic foliage cluster
  const leafGeo = new THREE.SphereGeometry(0.11 * foliageScale, 10, 8);
  leafGeo.scale(1.35, 0.18, 0.78);
  const branches = [
    [0, 0.52, 0, 0, 0],
    [0.09, 0.44, 0.07, 0.35, 0.4],
    [-0.09, 0.48, 0.05, -0.30, 2.2],
    [0.05, 0.42, -0.09, 0.28, -1.6],
    [-0.07, 0.38, -0.07, -0.35, -2.5],
  ];
  branches.forEach(([bx, bh, bz, tilt, yaw], idx) => {
    const h = bh * foliageScale;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, h, 8), M.stem);
    stem.position.set(bx * 0.5, potH + h * 0.45, bz * 0.5);
    stem.rotation.set(tilt * 0.5, yaw, tilt * 0.35);
    g.add(stem);
    for (let k = 0; k < 4; k++) {
      const ang = yaw + k * 1.55 + idx * 0.5;
      const ly = potH + h * (0.55 + k * 0.16);
      const rad = (0.08 + k * 0.035) * foliageScale;
      const leaf = new THREE.Mesh(leafGeo, (idx + k) % 2 === 0 ? M.leafDark : M.leafMid);
      leaf.position.set(bx + Math.cos(ang) * rad, ly, bz + Math.sin(ang) * rad);
      leaf.rotation.set(0.32 + (k % 2) * 0.18, -ang, 0.15);
      g.add(leaf);
    }
  });
  addShadows(g);
  return g;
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

export function buildSalaStarbucks(THREE) {
  const root = new THREE.Group();
  root.name = 'SalaClientesStarbucks';
  const M = makeMaterials(THREE);

  // --- 0. Alfombra tejida bajo Zona Lounge (decorativa no-SKU para no tapar el raycast de los sillones/mesa) ---
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.010, 2.35), M.rug);
  rug.position.set(2.65, 0.005, 8.25);
  rug.receiveShadow = true;
  rug.userData.nonPickable = true;
  root.add(rug);

  // --- 1. ZONA LOUNGE (SBX021-SAL-01..04) ---
  const loungeSpecs = [
    {
      sku: 'SBX021-SAL-01',
      nombre: 'Sillón Lounge Cuero Coñac (Norte)',
      pos: [1.55, 0, 7.45],
      rotY: 0.72,
      mat: M.leather,
      acabado: 'Cuero coñac envejecido + brazos y patas de roble miel satinado',
      posicion: 'Zona Lounge · Esquina norte · x 1.55 u · z 7.45 u',
    },
    {
      sku: 'SBX021-SAL-02',
      nombre: 'Sillón Lounge Tapizado Verde Bosque',
      pos: [1.55, 0, 9.05],
      rotY: 2.35,
      mat: M.greenFabric,
      acabado: 'Tejido bouclé verde bosque profundo + estructura de roble miel',
      posicion: 'Zona Lounge · Esquina sur · x 1.55 u · z 9.05 u',
    },
    {
      sku: 'SBX021-SAL-03',
      nombre: 'Sillón Lounge Cuero Coñac (Este)',
      pos: [3.65, 0, 9.15],
      rotY: -2.45,
      mat: M.leather,
      acabado: 'Cuero coñac envejecido + brazos y patas de roble miel satinado',
      posicion: 'Zona Lounge · Lateral este · x 3.65 u · z 9.15 u',
    },
  ];

  for (const s of loungeSpecs) {
    const chair = makeLoungeChair(THREE, M, s.mat);
    chair.name = s.sku;
    chair.position.set(...s.pos);
    chair.rotation.y = s.rotY;
    tagSku(
      chair,
      s.sku,
      s.nombre,
      'Sala Clientes · Zona Lounge',
      'Zona Lounge · Asientos',
      'Sala Clientes Oeste',
      s.posicion,
      s.acabado,
      '72 × 74 × 86 cm',
      1
    );
    root.add(chair);
  }

  // Mesa baja de centro (SBX021-SAL-04)
  const coffeeTable = new THREE.Group();
  coffeeTable.name = 'SBX021-SAL-04';
  coffeeTable.position.set(2.65, 0, 8.25);
  const ctTop = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.042, 0.62), M.oak);
  ctTop.position.y = 0.42;
  coffeeTable.add(ctTop);
  for (const sx of [-0.46, 0.46]) {
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.40, 0.032), M.steel);
    legL.position.set(sx, 0.20, -0.24);
    coffeeTable.add(legL);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.40, 0.032), M.steel);
    legR.position.set(sx, 0.20, 0.24);
    coffeeTable.add(legR);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.50), M.steel);
    bar.position.set(sx, 0.08, 0);
    coffeeTable.add(bar);
  }
  const ctCross = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.026, 0.026), M.steel);
  ctCross.position.set(0, 0.08, 0);
  coffeeTable.add(ctCross);
  // Tabletop props: ceramic cup, tray, coffee-table magazine
  const ctCup = makeCeramicCup(THREE, M, 'latte');
  ctCup.position.set(-0.26, 0.441, 0.06);
  coffeeTable.add(ctCup);
  const ctCup2 = makeCeramicCup(THREE, M, 'green');
  ctCup2.position.set(-0.08, 0.441, -0.10);
  coffeeTable.add(ctCup2);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.21), M.magCover);
  mag.position.set(0.25, 0.450, 0.02);
  mag.rotation.y = 0.18;
  coffeeTable.add(mag);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.268, 0.014, 0.198), M.magPages);
  pages.position.set(0.25, 0.450, 0.02);
  pages.rotation.y = 0.18;
  coffeeTable.add(pages);
  addShadows(coffeeTable);
  tagSku(
    coffeeTable,
    'SBX021-SAL-04',
    'Mesa Baja de Centro en Roble y Acero',
    'Sala Clientes · Zona Lounge',
    'Zona Lounge · Mesa Centro',
    'Sala Clientes Oeste',
    'Centro alfombra lounge · x 2.65 u · z 8.25 u',
    'Tablero roble miel satinado + estructura acero negro mate + atrezzo cerámico',
    '108 × 62 × 44 cm',
    1
  );
  root.add(coffeeTable);

  // --- 2. MESAS BISTRÓ (SBX021-SAL-05..07) ---
  const bistroSpecs = [
    {
      sku: 'SBX021-SAL-05',
      nombre: 'Mesa Bistró Redonda #1 + 2 Sillas',
      pos: [4.55, 0, 6.95],
      round: true,
      pad: null,
      props: 'croissant',
      posicion: 'Pasillo central (sb-table-a) · x 4.55 u · z 6.95 u',
    },
    {
      sku: 'SBX021-SAL-06',
      nombre: 'Mesa Bistró Redonda #2 + 2 Sillas',
      pos: [6.85, 0, 6.95],
      round: true,
      pad: M.leather,
      props: 'iced',
      posicion: 'Pasillo central (sb-table-b) · x 6.85 u · z 6.95 u',
    },
    {
      sku: 'SBX021-SAL-07',
      nombre: 'Mesa Bistró Cuadrada #3 + 2 Sillas',
      pos: [6.25, 0, 8.95],
      round: false,
      pad: M.greenFabric,
      props: 'croissant',
      posicion: 'Zona bistró sur · x 6.25 u · z 8.95 u',
    },
  ];

  for (const b of bistroSpecs) {
    const grp = new THREE.Group();
    grp.name = b.sku;
    grp.position.set(...b.pos);
    // Cast-iron pedestal & base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.032, 22), M.steel);
    base.position.y = 0.016;
    grp.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.70, 16), M.steel);
    col.position.y = 0.37;
    grp.add(col);
    // Oak tabletop
    const top = b.round
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.38, 0.036, 28), M.oak)
      : new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.036, 0.76), M.oak);
    top.position.y = 0.738;
    grp.add(top);

    // 2 Curved bistro chairs facing the table
    const c1 = makeBistroChair(THREE, M, b.pad);
    c1.position.set(-0.56, 0, 0.04);
    c1.rotation.y = Math.PI / 2 - 0.14;
    grp.add(c1);
    const c2 = makeBistroChair(THREE, M, b.pad);
    c2.position.set(0.56, 0, -0.04);
    c2.rotation.y = -Math.PI / 2 + 0.14;
    grp.add(c2);

    // Tabletop props
    const cupA = makeCeramicCup(THREE, M, b.props === 'iced' ? 'green' : 'latte');
    cupA.position.set(-0.14, 0.756, 0.06);
    grp.add(cupA);
    if (b.props === 'iced') {
      const cold = makeColdTumbler(THREE, M);
      cold.position.set(0.14, 0.756, -0.08);
      grp.add(cold);
    } else {
      const pl = makePastryPlate(THREE, M);
      pl.position.set(0.12, 0.756, -0.07);
      grp.add(pl);
    }

    addShadows(grp);
    tagSku(
      grp,
      b.sku,
      b.nombre,
      'Sala Clientes · Mesas Bistró',
      'Zona Bistró · Conjunto Mesa + 2 Sillas',
      'Sala Clientes Central',
      b.posicion,
      'Tablero roble miel + pie hierro fundido negro + sillas curvadas + atrezzo',
      b.round ? 'Ø 78 × 75 cm (conjunto 155 × 78 cm)' : '76 × 76 × 75 cm (conjunto 155 × 76 cm)',
      3
    );
    root.add(grp);
  }

  // --- 3. MESA COMUNAL + 6 SILLAS + 3 LÁMPARAS COLGANTES (SBX021-SAL-08..11) ---
  const comm = new THREE.Group();
  comm.name = 'SBX021-SAL-08';
  comm.position.set(10.55, 0, 8.05);
  const commTop = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.058, 1.02), M.oak);
  commTop.position.y = 0.75;
  comm.add(commTop);
  // Central brass power/USB grommet rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.008, 0.065), M.brass);
  rail.position.y = 0.781;
  comm.add(rail);
  // Architectural A-frame matte-black steel legs
  for (const sx of [-1.22, 1.22]) {
    for (const [sz, tilt] of [[-0.36, 0.14], [0.36, -0.14]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.74, 0.055), M.steel);
      leg.position.set(sx, 0.365, sz);
      leg.rotation.x = tilt;
      comm.add(leg);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.76), M.steel);
    cross.position.set(sx, 0.18, 0);
    comm.add(cross);
  }
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.042, 0.042), M.steel);
  stretcher.position.set(0, 0.18, 0);
  comm.add(stretcher);

  // Tabletop props on communal table
  const cm1 = makeCeramicCup(THREE, M, 'latte'); cm1.position.set(-0.95, 0.779, 0.24); comm.add(cm1);
  const cm2 = makeColdTumbler(THREE, M); cm2.position.set(-0.18, 0.779, -0.26); comm.add(cm2);
  const cm3 = makePastryPlate(THREE, M); cm3.position.set(0.75, 0.779, 0.22); comm.add(cm3);
  const cm4 = makeCeramicCup(THREE, M, 'green'); cm4.position.set(1.02, 0.779, -0.22); comm.add(cm4);
  // Small ceramic bud vase at center
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.042, 0.13, 16), M.ceramicSage);
  vase.position.set(0.28, 0.844, 0.0);
  comm.add(vase);
  const sprig = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), M.leafMid);
  sprig.scale.set(0.7, 1.3, 0.7);
  sprig.position.set(0.28, 0.94, 0.0);
  comm.add(sprig);
  addShadows(comm);
  tagSku(
    comm,
    'SBX021-SAL-08',
    'Mesa Comunal de Roble 6 Plazas',
    'Sala Clientes · Mesa Comunal',
    'Zona Comunal · Mesa Principal',
    'Sala Clientes Este',
    'Zona trabajo / comunal · x 10.55 u · z 8.05 u',
    'Tablero macizo roble miel 58 mm + caballetes acero negro + regleta latón cepillado',
    '305 × 102 × 78 cm',
    1
  );
  root.add(comm);

  // 2 sets of 3 communal chairs (North side SBX021-SAL-09, South side SBX021-SAL-10)
  for (const [sku, label, zOff, rotY, sideName, pad] of [
    ['SBX021-SAL-09', 'Trío de Sillas Comunales (Lado Norte)', 7.22, 0, 'Lado norte mesa comunal · z 7.22 u', M.leather],
    ['SBX021-SAL-10', 'Trío de Sillas Comunales (Lado Sur)', 8.88, Math.PI, 'Lado sur mesa comunal · z 8.88 u', M.greenFabric],
  ]) {
    const trio = new THREE.Group();
    trio.name = sku;
    trio.position.set(10.55, 0, zOff);
    for (const cx of [-0.92, 0, 0.92]) {
      const ch = makeBistroChair(THREE, M, pad);
      ch.position.set(cx, 0, 0);
      ch.rotation.y = rotY;
      trio.add(ch);
    }
    tagSku(
      trio,
      sku,
      label,
      'Sala Clientes · Mesa Comunal',
      'Zona Comunal · Sillería',
      'Sala Clientes Este',
      sideName,
      'Estructura acero negro mate + respaldo curvado roble + asiento tapizado',
      '46 × 48 × 81 cm (set de 3)',
      3
    );
    root.add(trio);
  }

  // 3 Warm Hanging Pendant Lamps over Communal Table (SBX021-SAL-11)
  const pendants = new THREE.Group();
  pendants.name = 'SBX021-SAL-11';
  pendants.position.set(10.55, 0, 8.05);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.045, 0.085), M.steel);
  canopy.position.set(0, 3.16, 0);
  pendants.add(canopy);
  for (const px of [-0.98, 0, 0.98]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.96, 8), M.steel);
    cord.position.set(px, 2.68, 0);
    pendants.add(cord);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.065, 14), M.brass);
    neck.position.set(px, 2.22, 0);
    pendants.add(neck);
    const shadeOuter = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.19, 24, 1, true), M.steel);
    shadeOuter.position.set(px, 2.11, 0);
    pendants.add(shadeOuter);
    const shadeInner = new THREE.Mesh(new THREE.ConeGeometry(0.193, 0.184, 24, 1, true), M.brass);
    shadeInner.position.set(px, 2.108, 0);
    shadeInner.material = M.brass.clone();
    shadeInner.material.side = THREE.BackSide;
    pendants.add(shadeInner);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), M.bulbGlow);
    bulb.position.set(px, 2.08, 0);
    pendants.add(bulb);
  }
  tagSku(
    pendants,
    'SBX021-SAL-11',
    'Conjunto 3 Lámparas Colgantes Cálidas',
    'Sala Clientes · Iluminación',
    'Zona Comunal · Luminaria Suspendida',
    'Sala Clientes Este · Techo',
    'Sobre mesa comunal · x 10.55 u · y 2.10–3.16 u',
    'Pantalla campana acero negro mate + interior latón cepillado + bombilla LED 2700K',
    'Ø 40 × 19 cm (barra 235 cm · 3 pantallas)',
    3
  );
  root.add(pendants);

  // --- 4. JARDINERAS Y PLANTAS DE INTERIOR (SBX021-SAL-12..14) ---
  const p1 = makePlant(THREE, M, 0.48, 0.22, M.ceramicTerra, 1.15);
  p1.name = 'SBX021-SAL-12';
  p1.position.set(0.72, 0, 6.25);
  tagSku(
    p1,
    'SBX021-SAL-12',
    'Macetero Cerámico Crema · Ficus de Interior',
    'Sala Clientes · Biofilia',
    'Zona Lounge · Vegetación',
    'Pared Izquierda · Transición Estantería',
    'Junto a zona lounge · x 0.72 u · z 6.25 u',
    'Cerámica esmaltada crema piedra + planta de interior hoja ancha',
    'Ø 44 × 118 cm',
    1
  );
  root.add(p1);

  const p2 = makePlant(THREE, M, 0.42, 0.20, M.ceramicSage, 1.05);
  p2.name = 'SBX021-SAL-13';
  p2.position.set(0.72, 0, 9.75);
  tagSku(
    p2,
    'SBX021-SAL-13',
    'Macetero Cerámico Salvia · Planta de Interior',
    'Sala Clientes · Biofilia',
    'Zona Lounge · Vegetación',
    'Pared Izquierda · Esquina Sur',
    'Esquina lounge sur · x 0.72 u · z 9.75 u',
    'Cerámica esmaltada verde salvia mate + follaje ornamental',
    'Ø 40 × 106 cm',
    1
  );
  root.add(p2);

  // Architectural oak-slat planter divider on the right edge (SBX021-SAL-14)
  const divider = new THREE.Group();
  divider.name = 'SBX021-SAL-14';
  divider.position.set(13.15, 0, 6.35);
  const boxCore = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 1.38), M.steel);
  boxCore.position.y = 0.30;
  divider.add(boxCore);
  // Vertical honey-oak slats around planter box matching vitrina/caja
  for (let sz = -0.62; sz <= 0.63; sz += 0.09) {
    const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.52, 0.05), M.oak);
    slatL.position.set(-0.24, 0.31, sz);
    divider.add(slatL);
    const slatR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.52, 0.05), M.oak);
    slatR.position.set(0.24, 0.31, sz);
    divider.add(slatR);
  }
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.032, 1.44), M.oak);
  topTrim.position.y = 0.59;
  divider.add(topTrim);
  for (const pz of [-0.42, 0, 0.42]) {
    const miniPlant = makePlant(THREE, M, 0.16, 0.16, M.ceramicCream, 0.85);
    miniPlant.position.set(0, 0.45, pz);
    divider.add(miniPlant);
  }
  addShadows(divider);
  tagSku(
    divider,
    'SBX021-SAL-14',
    'Jardinera Separadora Listones Roble (3 Plantas)',
    'Sala Clientes · Biofilia',
    'Zona Comunal · Separador',
    'Lateral Este · Transición Vitrina',
    'Cierre este zona comunal · x 13.15 u · z 6.35 u',
    'Listones de roble miel satinado + núcleo acero negro + 3 plantas en maceta cerámica',
    '52 × 144 × 112 cm',
    3
  );
  root.add(divider);

  return root;
}
