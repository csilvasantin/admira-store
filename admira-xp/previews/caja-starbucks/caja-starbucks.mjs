// Mostrador de Caja / TPV (sb-pos / sb-register) · Hiperreal PBR · Starbucks Paseo de Gràcia 103 (alsea-sbux-021)
// Continuidad estética exacta con sb-pastry (listones de roble miel satinado, cuarzo claro, repisa cliente y zócalo antracita).
// CERO logos oficiales de Starbucks · CERO precios inventados (Planograma demo · alsea-sbux-021).

function makeTexture(THREE, width, height, drawFn, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildPBRMaterials(THREE) {
  // 1. Roble miel satinado (idéntico al de vitrina-starbucks.mjs para continuidad al milímetro)
  const oakMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c7148';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 0.14) * 8 + Math.sin(y * 0.43) * 4 + Math.sin(y * 1.7) * 2;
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
      ctx.bezierCurveTo(w * 0.3, yy + ((i % 3) - 1) * 4, w * 0.7, yy - (i % 2) * 3, w, yy);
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

  // 2. Cuarzo claro satinado (idéntico al de sb-pastry)
  const stoneMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dcd2be';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = (i * 47) % w;
      const y = (i * 89) % h;
      const r = 1 + (i % 3);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,118,98,0.16)' : i % 3 === 1 ? 'rgba(252,248,238,0.22)' : 'rgba(170,158,136,0.14)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(155,142,120,0.16)';
    ctx.lineWidth = 1.4;
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      ctx.moveTo(0, (v * 53) % h);
      ctx.bezierCurveTo(w * 0.35, (v * 61 + 20) % h, w * 0.7, (v * 43 + 40) % h, w, (v * 59 + 15) % h);
      ctx.stroke();
    }
  }, { repeatX: 3, repeatY: 1 });

  // 3. Acero / aluminio cepillado bump
  const steelBump = makeTexture(THREE, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = (128 + Math.sin(y * 2.7) * 12 + Math.cos(y * 7.1) * 7) | 0;
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeatX: 2, repeatY: 2, srgb: false });

  // 4. Ratán / mimbre trenzado para la cesta de snacks
  const rattanMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b48a58';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = alt ? '#c99f6c' : '#8d653a';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.fillStyle = 'rgba(55,34,14,0.22)';
        ctx.fillRect(x, y, step, 2);
        ctx.fillRect(x, y, 2, step);
      }
    }
  }, { repeatX: 3, repeatY: 2 });

  const rattanBump = makeTexture(THREE, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#707070';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = alt ? '#d0d0d0' : '#969696';
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  }, { repeatX: 3, repeatY: 2, srgb: false });

  // 5. Papel kraft natural
  const kraftMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c59b6d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(90,60,30,0.12)' : 'rgba(245,225,195,0.11)';
      ctx.fillRect((i * 37) % w, (i * 83) % h, 9, 2);
    }
  });

  // 6. Pizarra oscura mate para bandeja hand-off
  const slateMap = makeTexture(THREE, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#23272b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const v = 28 + (i % 18);
      ctx.fillStyle = 'rgba(' + v + ',' + (v + 3) + ',' + (v + 5) + ',0.35)';
      ctx.fillRect((i * 41) % w, (i * 67) % h, 24, 6);
    }
  }, { repeatX: 2, repeatY: 2 });

  // 7. Pantalla TPV Barista (neutra, cero precios en €, cero logos Starbucks)
  const posBaristaTex = makeTexture(THREE, 512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#121a18';
    ctx.fillRect(0, 0, w, h);
    // Top bar
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#e8f3ec';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('TPV · alsea-sbux-021 · Planograma demo', 16, 26);
    ctx.fillStyle = '#74c69d';
    ctx.font = 'bold 14px ui-monospace, monospace';
    ctx.fillText('CAJA 01 · ACTIVA', w - 150, 25);
    // Category tiles (left 65%)
    const tiles = [
      ['ESPRESSO', '#2d6a4f'], ['LATTES', '#40916c'], ['FRÍOS', '#3a7ca5'],
      ['TÉ / MATCHA', '#52796f'], ['BOLLERÍA', '#b07d4f'], ['SALADOS', '#9c6644'],
      ['SNACKS', '#7f5539'], ['TAKE AWAY', '#495057'], ['EXTRAS', '#5c677d'],
    ];
    for (let i = 0; i < tiles.length; i++) {
      const col = i % 3, row = (i / 3) | 0;
      const tx = 14 + col * 104, ty = 54 + row * 78;
      ctx.fillStyle = tiles[i][1];
      ctx.fillRect(tx, ty, 96, 68);
      ctx.fillStyle = '#f8f9fa';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(tiles[i][0], tx + 8, ty + 39);
    }
    // Order ticket panel (right 35%)
    ctx.fillStyle = '#1b2421';
    ctx.fillRect(334, 54, 164, 248);
    ctx.fillStyle = '#b7e4c7';
    ctx.font = 'bold 13px ui-monospace, monospace';
    ctx.fillText('COMANDA DEMO', 346, 78);
    ctx.fillStyle = '#d8e2dc';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('1× Latte Avena', 346, 108);
    ctx.fillText('1× Croissant Mant.', 346, 130);
    ctx.fillText('1× Agua Mineral', 346, 152);
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(346, 248, 140, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('ENVIAR A BARRA', 360, 273);
  }, { repeatX: 1, repeatY: 1 });

  // 8. Pantalla Cliente TPV (+Z, neutra, cero precios, cero logos)
  const posClientTex = makeTexture(THREE, 512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#16382b');
    grad.addColorStop(1, '#0e221b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(212,175,112,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#e9d8a6';
    ctx.font = 'bold 15px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PLANOGRAMA DEMO · ALSEA-SBUX-021', w / 2, 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('Bienvenido · Welcome', w / 2, 138);
    ctx.fillStyle = '#b7e4c7';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Tu pedido se prepara al momento', w / 2, 184);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(96, 218, 320, 50);
    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillText('PAGO CONTACTLESS · NFC / QR', w / 2, 249);
  }, { repeatX: 1, repeatY: 1 });

  // 9. Pantalla Datáfono NFC
  const nfcScreenTex = makeTexture(THREE, 256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0d1821';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#52b788';
    ctx.lineWidth = 5;
    for (let r = 16; r <= 44; r += 12) {
      ctx.beginPath();
      ctx.arc(w / 2, 66, r, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8f5e9';
    ctx.font = 'bold 18px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CONTACTLESS NFC', w / 2, 138);
  });

  // 10. Atril QR Fidelización (neutro, sin logos Starbucks ni precios)
  const qrCardTex = makeTexture(THREE, 256, 360, (ctx, w, h) => {
    ctx.fillStyle = '#f6f1e7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(0, 0, w, 64);
    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLUB CAFÉ DEMO', w / 2, 40);
    ctx.fillStyle = '#24302b';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('Escanea y acumula puntos', w / 2, 98);
    // Clean geometric QR code
    const qx = 58, qy = 118, qs = 140, cell = 10;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qx - 8, qy - 8, qs + 16, qs + 16);
    ctx.fillStyle = '#151c19';
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const corner = (r < 4 && c < 4) || (r < 4 && c > 9) || (r > 9 && c < 4);
        const bit = corner ? (r === 0 || r === 3 || r === 10 || r === 13 || c === 0 || c === 3 || c === 10 || c === 13 || ((r === 1 || r === 2 || r === 11 || r === 12) && (c === 1 || c === 2 || c === 11 || c === 12))) : ((r * 7 + c * 13 + r * c) % 3 === 0);
        if (bit) ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
      }
    }
    ctx.fillStyle = '#4a5752';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('Planograma · alsea-sbux-021', w / 2, 312);
    ctx.fillText('Sin precios · Demo digital', w / 2, 334);
  });

  // 11. Ticket térmico neutro
  const receiptTex = makeTexture(THREE, 128, 192, (ctx, w, h) => {
    ctx.fillStyle = '#faf9f5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#333';
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CAFETERÍA DEMO', w / 2, 22);
    ctx.fillStyle = '#777';
    for (let y = 38; y < 168; y += 14) {
      ctx.fillRect(14, y, 64 + ((y * 17) % 34), 4);
    }
  });

  // 12. Cartela expositor snacks
  const snackHeaderTex = makeTexture(THREE, 256, 72, (ctx, w, h) => {
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SNACKS ARTESANALES', w / 2, 44);
  });

  return {
    oak: new THREE.MeshPhysicalMaterial({ map: oakMap, bumpMap: oakBump, bumpScale: 0.008, roughness: 0.46, metalness: 0.02, clearcoat: 0.24, clearcoatRoughness: 0.35 }),
    oakDark: new THREE.MeshPhysicalMaterial({ color: 0x8d633b, map: oakMap, bumpMap: oakBump, bumpScale: 0.007, roughness: 0.50, metalness: 0.02, clearcoat: 0.20, clearcoatRoughness: 0.40 }),
    stone: new THREE.MeshPhysicalMaterial({ map: stoneMap, roughness: 0.34, metalness: 0.02, clearcoat: 0.18, clearcoatRoughness: 0.32 }),
    anthracite: new THREE.MeshPhysicalMaterial({ color: 0x1e2124, bumpMap: steelBump, bumpScale: 0.004, roughness: 0.34, metalness: 0.78, clearcoat: 0.15, clearcoatRoughness: 0.30 }),
    matteBlack: new THREE.MeshPhysicalMaterial({ color: 0x181b1e, roughness: 0.48, metalness: 0.35, clearcoat: 0.10, clearcoatRoughness: 0.45 }),
    stainless: new THREE.MeshPhysicalMaterial({ color: 0xbac1c4, bumpMap: steelBump, bumpScale: 0.003, roughness: 0.26, metalness: 0.88 }),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xc5a25d, roughness: 0.28, metalness: 0.85, clearcoat: 0.20 }),
    acrylic: new THREE.MeshPhysicalMaterial({ color: 0xeef7f5, transparent: true, opacity: 0.26, roughness: 0.06, metalness: 0.04, ior: 1.49, clearcoat: 1.0, clearcoatRoughness: 0.05, depthWrite: false }),
    acrylicEdge: new THREE.MeshPhysicalMaterial({ color: 0xcbe4df, transparent: true, opacity: 0.48, roughness: 0.10, metalness: 0.08, clearcoat: 0.95 }),
    rattan: new THREE.MeshStandardMaterial({ map: rattanMap, bumpMap: rattanBump, bumpScale: 0.012, roughness: 0.82, metalness: 0.02 }),
    kraft: new THREE.MeshStandardMaterial({ map: kraftMap, roughness: 0.84, metalness: 0.01 }),
    slate: new THREE.MeshStandardMaterial({ map: slateMap, roughness: 0.74, metalness: 0.08 }),
    cupCream: new THREE.MeshPhysicalMaterial({ color: 0xf1eadc, roughness: 0.32, metalness: 0.02, clearcoat: 0.25 }),
    cupGreen: new THREE.MeshPhysicalMaterial({ color: 0x1b4d3e, roughness: 0.34, metalness: 0.04, clearcoat: 0.28 }),
    napkin: new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: 0.92, metalness: 0.0 }),
    woodStir: new THREE.MeshStandardMaterial({ color: 0xdfc198, roughness: 0.72, metalness: 0.0 }),
    packTerracotta: new THREE.MeshPhysicalMaterial({ color: 0xb55d3c, roughness: 0.42, metalness: 0.05, clearcoat: 0.25 }),
    packSage: new THREE.MeshPhysicalMaterial({ color: 0x4f7a63, roughness: 0.44, metalness: 0.05, clearcoat: 0.22 }),
    packOchre: new THREE.MeshPhysicalMaterial({ color: 0xd49a45, roughness: 0.42, metalness: 0.06, clearcoat: 0.25 }),
    packCream: new THREE.MeshPhysicalMaterial({ color: 0xeee5d3, roughness: 0.46, metalness: 0.02, clearcoat: 0.18 }),
    packCocoa: new THREE.MeshPhysicalMaterial({ color: 0x5c3a28, roughness: 0.45, metalness: 0.05, clearcoat: 0.22 }),
    ledGreen: new THREE.MeshStandardMaterial({ color: 0x52e59b, emissive: 0x2ec474, emissiveIntensity: 1.6, roughness: 0.2 }),
    posBarista: new THREE.MeshStandardMaterial({ map: posBaristaTex, emissive: 0xffffff, emissiveMap: posBaristaTex, emissiveIntensity: 0.45, roughness: 0.15 }),
    posClient: new THREE.MeshStandardMaterial({ map: posClientTex, emissive: 0xffffff, emissiveMap: posClientTex, emissiveIntensity: 0.42, roughness: 0.15 }),
    nfcScreen: new THREE.MeshStandardMaterial({ map: nfcScreenTex, emissive: 0xffffff, emissiveMap: nfcScreenTex, emissiveIntensity: 0.45, roughness: 0.18 }),
    qrCard: new THREE.MeshStandardMaterial({ map: qrCardTex, roughness: 0.35 }),
    receipt: new THREE.MeshStandardMaterial({ map: receiptTex, roughness: 0.78 }),
    snackHeader: new THREE.MeshStandardMaterial({ map: snackHeaderTex, roughness: 0.35 }),
  };
}

export function buildCajaStarbucks(THREE, { admiraSlotTransform = false, catalogBodyOnly = false } = {}) {
  const root = new THREE.Group();
  root.name = catalogBodyOnly ? 'CajaStarbucksBodyBest' : 'CajaStarbucksHiperreal';

  const mats = buildPBRMaterials(THREE);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  const cupGeo = new THREE.CylinderGeometry(0.044, 0.032, 0.145, 18);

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

  // =========================================================================
  // 1. CUERPO DEL MOSTRADOR (idéntico al catálogo 45: 4.12 × 1.035 × 1.21 u)
  //    Continuidad visual exacta con sb-pastry (roble miel, listones, cuarzo)
  // =========================================================================
  const structure = new THREE.Group();
  structure.name = 'CajaEstructura';
  structure.userData.nonPickable = true;
  root.add(structure);

  // Zócalo antracita retranqueado (y: 0.00..0.08)
  addMesh(structure, boxGeo, mats.anthracite, 0, 0.04, 0, 3.96, 0.08, 0.94, { nonPickable: true });
  // Cuerpo principal roble miel satinado (y: 0.08..0.95, w: 4.00, d: 1.00)
  addMesh(structure, boxGeo, mats.oak, 0, 0.515, 0, 4.00, 0.87, 1.00, { nonPickable: true });
  // Panel inferior frontal oscuro/roble alineado con el zócalo de la vitrina (y: 0.09..0.33)
  addMesh(structure, boxGeo, mats.oakDark, 0, 0.21, 0.504, 3.92, 0.24, 0.014, { nonPickable: true });
  // Perfil horizontal antracita a y = 0.34 (misma cota exacta que sb-pastry)
  addMesh(structure, boxGeo, mats.anthracite, 0, 0.34, 0.512, 3.96, 0.028, 0.028, { nonPickable: true });
  // 32 listones verticales de roble miel oscuro en el frente cliente (+Z, z = 0.513, y = 0.64, h = 0.58)
  for (let i = 0; i < 32; i++) {
    const sx = -1.94 + i * (3.88 / 31);
    addMesh(structure, boxGeo, mats.oakDark, sx, 0.64, 0.513, 0.042, 0.58, 0.026, { nonPickable: true });
  }
  // Repisa frontal de apoyo para cliente en cuarzo claro (misma cota exacta que sb-pastry: y=0.515, z=0.605 -> zMax=0.67)
  addMesh(structure, boxGeo, mats.stone, 0, 0.515, 0.605, 3.76, 0.11, 0.13, { nonPickable: true });
  for (const bx of [-1.42, 0, 1.42]) {
    addMesh(structure, boxGeo, mats.anthracite, bx, 0.445, 0.56, 0.05, 0.04, 0.14, { nonPickable: true });
  }
  // Encimera de cuarzo claro satinado (x: [-2.06, 2.06], y: [0.950, 1.035], z: [-0.54, 0.58])
  // Nota: y = 0.9925 (top = 1.0350 vs vitrina 1.0345) evita Z-fighting en el encuentro con sb-pastry.
  addMesh(structure, boxGeo, mats.stone, 0, 0.9925, 0.02, 4.12, 0.085, 1.12, { nonPickable: true });
  // Pasacables cepillado empotrado en la encimera para el TPV (y <= 1.035)
  addMesh(structure, cylGeo, mats.anthracite, -0.15, 1.033, -0.05, 0.032, 0.004, 0.032, { cast: false, nonPickable: true });

  // Trasera barista (-Z): zócalo inox y bastidores de mueble dentro de z >= -0.512 (no excede -0.54)
  addMesh(structure, boxGeo, mats.stainless, 0, 0.12, -0.504, 3.92, 0.14, 0.012, { nonPickable: true });
  for (const px of [-1.96, -0.66, 0.42, 1.96]) {
    addMesh(structure, boxGeo, mats.oakDark, px, 0.56, -0.505, 0.04, 0.76, 0.016, { nonPickable: true });
  }
  // Estante interior trasero lado izquierdo (almacenaje bolsas/vasos)
  addMesh(structure, boxGeo, mats.oakDark, -1.31, 0.48, -0.503, 1.24, 0.025, 0.014, { nonPickable: true });

  // =========================================================================
  // 2. EQUIPAMIENTO Y ESTACIONES SKU (solo cuando catalogBodyOnly === false)
  // =========================================================================
  const productsGroup = new THREE.Group();
  productsGroup.name = 'EquiposCajaSKU';
  root.add(productsGroup);
  const productsList = [];

  function registerSKU(spec, buildFn) {
    const g = new THREE.Group();
    g.name = spec.sku;
    g.position.set(spec.x, spec.y, spec.z);
    g.userData.product = {
      sku: spec.sku,
      nombre: spec.nombre,
      categoria: spec.categoria,
      nivel: spec.nivel || 'Encimera Caja · Nivel TPV',
      zona: spec.zona,
      posicion: spec.posicion,
      acabado: spec.acabado,
      dimensionesCm: spec.dimensionesCm,
      unidadesBloque: spec.unidadesBloque,
      planograma: 'Planograma demo · alsea-sbux-021',
    };
    buildFn(g);
    productsGroup.add(g);
    productsList.push(g);
    return g;
  }

  const TOP = 1.035;

  if (!catalogBodyOnly) {
    // 1. SBX021-CAJ-01: Terminal TPV Doble Pantalla
    registerSKU({
      sku: 'SBX021-CAJ-01',
      nombre: 'Terminal TPV Doble Pantalla (Barista + Cliente)',
      categoria: 'Cobro · Punto de Venta',
      zona: 'Centro encimera',
      posicion: 'Puesto central TPV',
      acabado: 'Aluminio antracita cepillado · Doble panel táctil',
      dimensionesCm: '38 × 32 × 42 cm',
      unidadesBloque: '1 terminal doble pantalla (interfaz demo neutra)',
      x: -0.15, y: TOP, z: -0.05,
    }, (g) => {
      // Base pesada y mástil articulado
      addMesh(g, boxGeo, mats.anthracite, 0, 0.014, 0, 0.24, 0.028, 0.22);
      addMesh(g, boxGeo, mats.anthracite, 0, 0.145, -0.01, 0.068, 0.24, 0.058, { rx: 0.10 });
      addMesh(g, cylGeo, mats.stainless, 0, 0.25, 0.005, 0.022, 0.09, 0.022, { rz: Math.PI / 2 });
      // Pantalla Barista (inclinada mirando a -Z)
      const bPanel = new THREE.Group();
      bPanel.position.set(0, 0.285, -0.055);
      bPanel.rotation.x = -0.34;
      addMesh(bPanel, boxGeo, mats.anthracite, 0, 0, 0, 0.38, 0.245, 0.022);
      addMesh(bPanel, boxGeo, mats.posBarista, 0, 0, -0.012, 0.352, 0.218, 0.004, { ry: Math.PI, cast: false });
      g.add(bPanel);
      // Pantalla Cliente (orientada a +Z)
      const cPanel = new THREE.Group();
      cPanel.position.set(0, 0.295, 0.062);
      cPanel.rotation.x = -0.16;
      addMesh(cPanel, boxGeo, mats.anthracite, 0, 0, 0, 0.32, 0.205, 0.018);
      addMesh(cPanel, boxGeo, mats.posClient, 0, 0, 0.010, 0.296, 0.182, 0.004, { cast: false });
      g.add(cPanel);
    });

    // 2. SBX021-CAJ-02: Datáfono Contactless NFC en soporte giratorio
    registerSKU({
      sku: 'SBX021-CAJ-02',
      nombre: 'Datáfono Contactless NFC con Soporte Giratorio',
      categoria: 'Cobro · Pagos NFC',
      zona: 'Frente cliente (+Z)',
      posicion: 'Derecha del TPV',
      acabado: 'Polímero antracita mate · Mástil acero giratorio',
      dimensionesCm: '11 × 16 × 22 cm',
      unidadesBloque: '1 pinpad contactless NFC / EMV',
      x: 0.34, y: TOP, z: 0.24,
    }, (g) => {
      addMesh(g, cylGeo, mats.anthracite, 0, 0.010, 0, 0.052, 0.020, 0.052);
      addMesh(g, cylGeo, mats.stainless, 0, 0.070, 0, 0.016, 0.11, 0.016);
      const pad = new THREE.Group();
      pad.position.set(0, 0.145, 0.018);
      pad.rotation.x = -0.52;
      addMesh(pad, boxGeo, mats.matteBlack, 0, 0, 0, 0.095, 0.165, 0.032);
      addMesh(pad, boxGeo, mats.nfcScreen, 0, 0.038, 0.017, 0.078, 0.058, 0.004, { cast: false });
      // Teclado táctil 3×4
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          const kMat = (r === 3 && c === 2) ? mats.ledGreen : mats.anthracite;
          addMesh(pad, boxGeo, kMat, -0.022 + c * 0.022, -0.016 - r * 0.016, 0.017, 0.016, 0.011, 0.005, { cast: false });
        }
      }
      g.add(pad);
    });

    // 3. SBX021-CAJ-03: Impresora Térmica de Tickets
    registerSKU({
      sku: 'SBX021-CAJ-03',
      nombre: 'Impresora Térmica de Tickets 80 mm',
      categoria: 'Cobro · Periféricos',
      zona: 'Centro-izquierda encimera',
      posicion: 'Izquierda del TPV',
      acabado: 'Carcasa negro mate · Cortador acero cepillado',
      dimensionesCm: '15 × 19 × 14 cm',
      unidadesBloque: '1 impresora térmica con salida de recibo',
      x: -0.62, y: TOP, z: -0.10,
    }, (g) => {
      addMesh(g, boxGeo, mats.matteBlack, 0, 0.068, 0, 0.15, 0.136, 0.185);
      addMesh(g, boxGeo, mats.anthracite, 0, 0.138, 0.01, 0.136, 0.008, 0.14);
      addMesh(g, boxGeo, mats.stainless, 0, 0.142, 0.055, 0.092, 0.006, 0.012, { cast: false });
      addMesh(g, boxGeo, mats.ledGreen, 0.054, 0.138, 0.072, 0.012, 0.006, 0.008, { cast: false });
      // Papel térmico saliendo
      addMesh(g, boxGeo, mats.receipt, 0, 0.195, 0.068, 0.078, 0.115, 0.003, { rx: 0.28, cast: false });
    });

    // 4. SBX021-CAJ-04: Cajón Portamonedas Empotrado (lado barista -Z)
    registerSKU({
      sku: 'SBX021-CAJ-04',
      nombre: 'Cajón Portamonedas Metálico Empotrado',
      categoria: 'Cobro · Efectivo',
      nivel: 'Bajo encimera · Lado Barista (-Z)',
      zona: 'Trasera barista centro',
      posicion: 'Bajo terminal TPV',
      acabado: 'Acero antracita reforzado · Cerradura inox',
      dimensionesCm: '46 × 42 × 12 cm',
      unidadesBloque: '1 cajón portamonedas con cerradura',
      x: -0.15, y: 0.855, z: -0.45,
    }, (g) => {
      addMesh(g, boxGeo, mats.anthracite, 0, 0, -0.04, 0.46, 0.125, 0.16);
      addMesh(g, boxGeo, mats.matteBlack, 0, 0, -0.122, 0.44, 0.108, 0.012);
      addMesh(g, boxGeo, mats.stainless, 0, -0.012, -0.134, 0.18, 0.016, 0.018);
      addMesh(g, cylGeo, mats.stainless, 0.16, 0.022, -0.130, 0.012, 0.012, 0.012, { rx: Math.PI / 2 });
    });

    // 5. SBX021-CAJ-05: Escáner de Mesa QR / Código de Barras
    registerSKU({
      sku: 'SBX021-CAJ-05',
      nombre: 'Escáner Omnidireccional QR / Barras',
      categoria: 'Cobro · Fidelización',
      zona: 'Centro-derecha encimera',
      posicion: 'Junto al TPV (zona lectura)',
      acabado: 'Antracita mate · Ventana óptica LED',
      dimensionesCm: '10 × 10 × 16 cm',
      unidadesBloque: '1 lector omnidireccional 2D/QR',
      x: 0.22, y: TOP, z: -0.14,
    }, (g) => {
      addMesh(g, cylGeo, mats.anthracite, 0, 0.010, 0, 0.048, 0.020, 0.048);
      addMesh(g, boxGeo, mats.matteBlack, 0, 0.088, 0, 0.088, 0.135, 0.068, { rx: -0.22 });
      addMesh(g, boxGeo, mats.anthracite, 0, 0.095, 0.032, 0.068, 0.088, 0.012, { rx: -0.22 });
      addMesh(g, boxGeo, mats.ledGreen, 0, 0.142, 0.024, 0.042, 0.008, 0.008, { cast: false });
    });

    // 6. SBX021-CAJ-06: Cesta Trenzada de Snacks Artesanales
    registerSKU({
      sku: 'SBX021-CAJ-06',
      nombre: 'Cesta Trenzada de Snacks Artesanales (Impulso)',
      categoria: 'Impulso · Grab & Go',
      zona: 'Derecha encimera (junto a vitrina)',
      posicion: 'Frente cliente (+Z)',
      acabado: 'Ratán natural trenzado · Bolsas kraft y barritas',
      dimensionesCm: '40 × 28 × 22 cm',
      unidadesBloque: '1 cesta con 12 snacks surtidos sin logo',
      x: 0.96, y: TOP, z: 0.14,
    }, (g) => {
      // Cesta abierta (4 paredes + base)
      addMesh(g, boxGeo, mats.rattan, 0, 0.012, 0, 0.40, 0.024, 0.28);
      addMesh(g, boxGeo, mats.rattan, 0, 0.068, 0.132, 0.40, 0.105, 0.018);
      addMesh(g, boxGeo, mats.rattan, 0, 0.078, -0.132, 0.40, 0.125, 0.018);
      addMesh(g, boxGeo, mats.rattan, -0.192, 0.072, 0, 0.018, 0.115, 0.28);
      addMesh(g, boxGeo, mats.rattan, 0.192, 0.072, 0, 0.018, 0.115, 0.28);
      // Bolsas kraft de frutos secos y barritas artesanales (neutras)
      const snackMats = [mats.packTerracotta, mats.packSage, mats.packOchre, mats.kraft, mats.packCream, mats.packCocoa];
      for (let i = 0; i < 6; i++) {
        const sx = -0.14 + i * 0.056;
        addMesh(g, boxGeo, snackMats[i % snackMats.length], sx, 0.115, -0.045, 0.048, 0.145, 0.042, { rx: -0.18 });
      }
      for (let i = 0; i < 6; i++) {
        const sx = -0.14 + i * 0.056;
        addMesh(g, boxGeo, snackMats[(i + 2) % snackMats.length], sx, 0.095, 0.048, 0.046, 0.115, 0.036, { rx: -0.26 });
      }
    });

    // 7. SBX021-CAJ-07: Expositor Acrílico de Galletas y Barritas
    registerSKU({
      sku: 'SBX021-CAJ-07',
      nombre: 'Expositor Acrílico 2 Niveles · Galletas y Barritas',
      categoria: 'Impulso · Grab & Go',
      zona: 'Extremo derecho (transición a vitrina)',
      posicion: 'Derecha encimera',
      acabado: 'Metacrilato cristal pulido · Cartela neutra',
      dimensionesCm: '36 × 26 × 32 cm',
      unidadesBloque: '1 expositor acrílico con 10 packs individuales',
      x: 1.54, y: TOP, z: 0.12,
    }, (g) => {
      // Base y laterales acrílicos
      addMesh(g, boxGeo, mats.acrylicEdge, 0, 0.008, 0, 0.36, 0.016, 0.25);
      addMesh(g, boxGeo, mats.acrylic, -0.175, 0.135, 0, 0.010, 0.25, 0.24, { cast: false });
      addMesh(g, boxGeo, mats.acrylic, 0.175, 0.135, 0, 0.010, 0.25, 0.24, { cast: false });
      addMesh(g, boxGeo, mats.acrylic, 0, 0.135, -0.118, 0.36, 0.25, 0.010, { cast: false });
      addMesh(g, boxGeo, mats.acrylicEdge, 0, 0.125, -0.01, 0.35, 0.010, 0.22, { cast: false });
      // Cartela superior neutra
      addMesh(g, boxGeo, mats.snackHeader, 0, 0.29, -0.112, 0.34, 0.068, 0.010);
      // Packs de galletas y barritas en 2 niveles
      const pMats = [mats.packCocoa, mats.packOchre, mats.packCream, mats.packSage, mats.packTerracotta];
      for (let i = 0; i < 5; i++) {
        const px = -0.128 + i * 0.064;
        addMesh(g, boxGeo, pMats[i], px, 0.056, 0.03, 0.052, 0.082, 0.044, { rx: -0.15 });
        addMesh(g, boxGeo, pMats[(i + 3) % 5], px, 0.172, -0.01, 0.052, 0.082, 0.044, { rx: -0.15 });
      }
    });

    // 8. SBX021-CAJ-08: Dispensador de Servilletas y Removedores
    registerSKU({
      sku: 'SBX021-CAJ-08',
      nombre: 'Organizador de Servilletas, Removedores y Azúcares',
      categoria: 'Servicio · Condimentos',
      zona: 'Izquierda encimera',
      posicion: 'Zona cliente (+Z)',
      acabado: 'Roble miel y acero antracita · Servilletas kraft',
      dimensionesCm: '28 × 18 × 16 cm',
      unidadesBloque: '1 caddy con servilletas, palillos madera y sobres',
      x: -1.04, y: TOP, z: 0.22,
    }, (g) => {
      addMesh(g, boxGeo, mats.anthracite, 0, 0.010, 0, 0.28, 0.020, 0.18);
      addMesh(g, boxGeo, mats.oak, 0, 0.068, -0.082, 0.28, 0.115, 0.016);
      addMesh(g, boxGeo, mats.oak, -0.132, 0.055, 0, 0.016, 0.09, 0.18);
      addMesh(g, boxGeo, mats.oak, 0.132, 0.055, 0, 0.016, 0.09, 0.18);
      addMesh(g, boxGeo, mats.oak, 0.01, 0.055, 0, 0.012, 0.09, 0.17);
      // Pila de servilletas kraft (izquierda)
      addMesh(g, boxGeo, mats.napkin, -0.06, 0.058, 0.005, 0.115, 0.085, 0.13);
      addMesh(g, boxGeo, mats.stainless, -0.06, 0.104, 0.005, 0.095, 0.008, 0.020);
      // Removedores de madera (derecha fondo)
      for (let i = 0; i < 8; i++) {
        addMesh(g, boxGeo, mats.woodStir, 0.045 + (i % 4) * 0.016, 0.088, -0.032 + ((i / 4) | 0) * 0.016, 0.008, 0.13, 0.004, { rz: (i % 3 - 1) * 0.06 });
      }
      // Sobres de azúcar (derecha frente)
      addMesh(g, boxGeo, mats.packCream, 0.055, 0.045, 0.038, 0.048, 0.055, 0.032);
      addMesh(g, boxGeo, mats.kraft, 0.098, 0.045, 0.038, 0.042, 0.055, 0.032);
    });

    // 9. SBX021-CAJ-09: Expositor de Bolsas Kraft Take-Away
    registerSKU({
      sku: 'SBX021-CAJ-09',
      nombre: 'Expositor de Bolsas Kraft Take-Away',
      categoria: 'Servicio · Empaquetado',
      zona: 'Extremo izquierdo encimera',
      posicion: 'Lado barista / entrega',
      acabado: 'Papel kraft natural con asas rizadas · Soporte acero',
      dimensionesCm: '26 × 20 × 30 cm',
      unidadesBloque: '1 soporte con lote de bolsas kraft neutras',
      x: -1.72, y: TOP, z: -0.14,
    }, (g) => {
      addMesh(g, boxGeo, mats.anthracite, 0, 0.009, 0, 0.26, 0.018, 0.20);
      addMesh(g, boxGeo, mats.anthracite, 0, 0.11, -0.092, 0.26, 0.20, 0.012);
      // 4 bolsas kraft dobladas de pie
      for (let i = 0; i < 4; i++) {
        const bz = -0.055 + i * 0.038;
        addMesh(g, boxGeo, mats.kraft, 0, 0.138, bz, 0.22, 0.245, 0.026);
        // Asas de papel retorcido
        addMesh(g, boxGeo, mats.oakDark, -0.04, 0.275, bz, 0.010, 0.038, 0.010);
        addMesh(g, boxGeo, mats.oakDark, 0.04, 0.275, bz, 0.010, 0.038, 0.010);
        addMesh(g, boxGeo, mats.oakDark, 0, 0.292, bz, 0.090, 0.010, 0.010);
      }
    });

    // 10. SBX021-CAJ-10: Atril Acrílico de Fidelización QR
    registerSKU({
      sku: 'SBX021-CAJ-10',
      nombre: 'Atril Acrílico de Fidelización / QR',
      categoria: 'Comunicación · Fidelización',
      zona: 'Centro-derecha frente cliente (+Z)',
      posicion: 'Entre datáfono NFC y cesta de snacks',
      acabado: 'Acrílico cristal inclinado · Tarjeta QR demo',
      dimensionesCm: '14 × 9 × 21 cm',
      unidadesBloque: '1 atril sobremesa con código QR neutro',
      x: 0.62, y: TOP, z: 0.34,
    }, (g) => {
      addMesh(g, boxGeo, mats.acrylicEdge, 0, 0.006, 0.01, 0.14, 0.012, 0.088);
      const sign = new THREE.Group();
      sign.position.set(0, 0.105, -0.005);
      sign.rotation.x = -0.22;
      addMesh(sign, boxGeo, mats.acrylicEdge, 0, 0, 0, 0.142, 0.202, 0.010);
      addMesh(sign, boxGeo, mats.qrCard, 0, 0, 0.006, 0.130, 0.190, 0.003, { cast: false });
      g.add(sign);
    });

    // 11. SBX021-CAJ-11: Bandeja de Entrega de Pedidos (Hand-off)
    registerSKU({
      sku: 'SBX021-CAJ-11',
      nombre: 'Bandeja de Entrega de Pedidos (Hand-off)',
      categoria: 'Servicio · Entrega',
      zona: 'Izquierda frente cliente (+Z)',
      posicion: 'Zona de recogida rápida',
      acabado: 'Pizarra mate con ribete latón · 2 vasos térmicos neutros',
      dimensionesCm: '34 × 24 × 18 cm',
      unidadesBloque: '1 bandeja hand-off + 2 vasos take-away neutros',
      x: -1.48, y: TOP, z: 0.24,
    }, (g) => {
      addMesh(g, boxGeo, mats.slate, 0, 0.010, 0, 0.34, 0.020, 0.24);
      addMesh(g, boxGeo, mats.brass, 0, 0.022, 0.116, 0.34, 0.008, 0.008, { cast: false });
      addMesh(g, boxGeo, mats.brass, 0, 0.022, -0.116, 0.34, 0.008, 0.008, { cast: false });
      addMesh(g, boxGeo, mats.brass, -0.166, 0.022, 0, 0.008, 0.008, 0.24, { cast: false });
      addMesh(g, boxGeo, mats.brass, 0.166, 0.022, 0, 0.008, 0.008, 0.24, { cast: false });
      // 2 vasos take-away neutros con manga kraft y tapa negra
      for (const [cx, cz, cMat] of [[-0.075, -0.01, mats.cupCream], [0.068, 0.02, mats.cupGreen]]) {
        addMesh(g, cupGeo, cMat, cx, 0.092, cz, 1, 1, 1);
        addMesh(g, cylGeo, mats.kraft, cx, 0.090, cz, 0.041, 0.056, 0.041);
        addMesh(g, cylGeo, mats.matteBlack, cx, 0.170, cz, 0.048, 0.018, 0.048);
      }
    });

    // 12. SBX021-CAJ-12: Módulo Cajonera y Almacenaje Barista (trasera -Z)
    registerSKU({
      sku: 'SBX021-CAJ-12',
      nombre: 'Módulo Cajonera y Almacenaje Barista',
      categoria: 'Mobiliario · Operativa Barista',
      nivel: 'Bajo encimera · Lado Barista (-Z)',
      zona: 'Trasera barista derecha',
      posicion: 'Bajo zona de impulso',
      acabado: 'Roble miel satinado · 3 cajones con tirador inox',
      dimensionesCm: '112 × 48 × 72 cm',
      unidadesBloque: '1 módulo de 3 cajones de reposición',
      x: 1.18, y: 0.54, z: -0.45,
    }, (g) => {
      addMesh(g, boxGeo, mats.oakDark, 0, 0, -0.04, 1.12, 0.72, 0.12);
      for (const dy of [-0.22, 0, 0.22]) {
        addMesh(g, boxGeo, mats.oak, 0, dy, -0.104, 1.06, 0.195, 0.018);
        addMesh(g, boxGeo, mats.stainless, 0, dy + 0.025, -0.120, 0.28, 0.014, 0.016);
      }
    });
  }

  // Transformación opcional para clavar la caja local de inventario/assets/catalog/45/best.glb
  // min [-0.06, 0.0, -0.04], max [4.06, 1.035, 1.17], size [4.12, 1.035, 1.21]
  if (admiraSlotTransform) {
    root.position.set(2.0, 0, 0.5);
  }

  root.userData.productCount = productsList.length;
  root.userData.products = productsList.map((p) => p.userData.product);
  return root;
}
