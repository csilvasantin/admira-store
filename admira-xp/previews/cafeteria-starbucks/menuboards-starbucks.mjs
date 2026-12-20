// 6 menú boards digitales verticales Hiperreal PBR sobre sb-backbar (alsea-sbux-021).
// Colocación exacta de starbucks-room.js: x izq [3.3,4.22,6.25,9.05,9.97,10.89] para pantallas [6,5,4,3,2,1],
// ancho 0.86 u, alto 1.10 u. Numeración de calle 1,2,3 / 4 / 5,6.
// Soporta 3 franjas horarias sincronizadas: 'manana', 'tarde', 'campana'. Sin logos oficiales ni precios.

const LAYOUT = [
  { n: 1, x: 10.89, grupo: 'Grupo Izquierdo (3/3)', pos: 'Pantalla 1 de 3 (lado calle)' },
  { n: 2, x: 9.97,  grupo: 'Grupo Izquierdo (3/3)', pos: 'Pantalla 2 de 3' },
  { n: 3, x: 9.05,  grupo: 'Grupo Izquierdo (3/3)', pos: 'Pantalla 3 de 3' },
  { n: 4, x: 6.25,  grupo: 'Grupo Central (1/1)',   pos: 'Pantalla única central' },
  { n: 5, x: 4.22,  grupo: 'Grupo Derecho (2/2)',   pos: 'Pantalla 1 de 2' },
  { n: 6, x: 3.30,  grupo: 'Grupo Derecho (2/2)',   pos: 'Pantalla 2 de 2 (fondo)' },
];

const FRANJAS = {
  manana: {
    label: 'Mañana (07:30–12:00 · Desayunos & Espresso)',
    short: 'MAÑANA · 07:30–12:00',
    emissive: 0.94,
    boards: {
      1: { titulo: 'Espresso & Clásicos', sub: '07:30–12:00 · Recién molido', items: ['Flat White', 'Cappuccino', 'Latte', 'Cortado', 'Americano', 'Doble Espresso'], bg: ['#0f3a2c', '#062419'], icon: 'cup' },
      2: { titulo: 'Cold Brew & Iced', sub: 'Mañana · Infusión fría', items: ['Cold Brew Nitro', 'Iced Latte', 'Iced Caramel', 'Matcha Frío', 'Refrescos Botánicos'], bg: ['#123f3a', '#07211f'], icon: 'ice' },
      3: { titulo: 'Especialidades & Temporada', sub: 'Recetas de mañana', items: ['Latte Vainilla', 'Chai Especiado', 'Mocha Oscuro', 'Bebidas Vegetales', 'Avena · Almendra'], bg: ['#3a2a1d', '#1d130c'], icon: 'leaf' },
      4: { titulo: 'Desayuno de Origen', sub: '07:30–12:00 · Franja Mañana', heroLines: ['Desayuno', 'de Origen'], heroSub: ['Café de origen', '& bollería recién horneada'], heroFoot: 'Admira Digital Signage · 8/8 Sync', bg: ['#24170f', '#0b1f17'], halo: ['#c98b45', '#5a3520'], icon: 'hero', hero: true },
      5: { titulo: 'Bollería & Horno', sub: 'Horneado cada mañana', items: ['Croissant Mantequilla', 'Napolitana Chocolate', 'Cinnamon Roll', 'Cheesecake Frutos Rojos', 'Carrot Cake'], bg: ['#efe3cc', '#d9c6a3'], icon: 'croissant', light: true },
      6: { titulo: 'Desayunos, Salados & Zumos', sub: 'Para empezar el día', items: ['Focaccias', 'Paninis', 'Wraps', 'Parfait Yogur & Granola', 'Zumos Prensados en Frío'], bg: ['#16352a', '#0a1c15'], icon: 'juice' },
    },
  },
  tarde: {
    label: 'Tarde (12:00–20:00 · Cold Brew & Merienda)',
    short: 'TARDE · 12:00–20:00',
    emissive: 1.00,
    boards: {
      1: { titulo: 'Cold Brew & Nitro', sub: '12:00–20:00 · Hielo artesanal', items: ['Cold Brew Clásico', 'Cold Brew Nitro', 'Vanilla Sweet Cream', 'Cold Brew Tónica', 'Espresso Tonic'], bg: ['#16334a', '#0b1b2b'], accent: '#e8a855', icon: 'ice' },
      2: { titulo: 'Iced Latte & Frappés', sub: 'Franja Tarde · Cremosos', items: ['Iced Caramel Latte', 'Iced Mocha', 'Frappé Café', 'Frappé Matcha', 'Iced Chai Vainilla'], bg: ['#1e4158', '#0d2233'], accent: '#f0b869', icon: 'ice' },
      3: { titulo: 'Refreshers & Tés Helados', sub: 'Botánicos fríos', items: ['Hibisco & Frutos Rojos', 'Lima & Menta', 'Té Verde Melocotón', 'Té Negro Limón', 'Matcha Yuzu'], bg: ['#194950', '#0b262c'], accent: '#7ce0d3', icon: 'leaf' },
      4: { titulo: 'Tarde de Cold Brew', sub: '12:00–20:00 · Franja Tarde', heroLines: ['Tarde de', 'Cold Brew'], heroSub: ['Hielo artesanal', '& pausa de merienda'], heroFoot: 'Admira Digital Signage · 8/8 Sync', bg: ['#18354d', '#0c1a2a'], halo: ['#e39a42', '#265378'], accent: '#f0b869', icon: 'ice', hero: true },
      5: { titulo: 'Repostería & Meriendas', sub: 'Especial tarde', items: ['Cheesecake Frutos Rojos', 'Carrot Cake', 'Brownie Belga', 'Cookie Pepitas', 'Muffin Arándanos'], bg: ['#f2e6d5', '#dcc4a4'], accent: '#b86b24', icon: 'croissant', light: true },
      6: { titulo: 'Wraps, Ensaladas & Zumos', sub: 'Pausa de tarde', items: ['Wrap Pollo & Pesto', 'Focaccia Caprese', 'Panini Ibérico', 'Yogur & Granola', 'Zumo Verde Prensado'], bg: ['#3d2817', '#1f130b'], accent: '#e8a855', icon: 'juice' },
    },
  },
  campana: {
    label: 'Campaña (Takeover Digital Sincronizado · 8/8 SYNC)',
    short: 'CAMPAÑA · TAKEOVER 8/8',
    emissive: 1.14,
    boards: {
      1: { titulo: 'Edición Reserva', sub: 'Takeover 8/8 · Cosecha Altura', items: ['Origen Etiopía', 'Origen Colombia', 'Tueste Ligero', 'Extracción Precisa', 'Solo Esta Temporada'], bg: ['#111316', '#060708'], accent: '#e8b85c', border: '#2ce090', icon: 'cup' },
      2: { titulo: 'Notas de Cacao & Avellana', sub: 'Takeover 8/8 · Perfil Sensorial', items: ['Espresso Reserva', 'Flat White Reserva', 'Cortado Intenso', 'Cold Brew Reserva', 'Maridaje Cacao 70%'], bg: ['#16120f', '#070605'], accent: '#e8b85c', border: '#e8b85c', icon: 'cup' },
      3: { titulo: 'Lanzamiento Digital', sub: 'Takeover 8/8 · Circuito Admira', items: ['Experiencia Inmersiva', 'Cartelería en Vivo', 'Cambio de Franja', 'Sincronía Total', 'Demo Alsea'], bg: ['#0c1a15', '#050b09'], accent: '#2ce090', border: '#2ce090', icon: 'leaf' },
      4: { titulo: 'TAKEOVER CIRCUITO', sub: '8/8 PANTALLAS SYNC · CAMPAÑA', heroLines: ['TAKEOVER', 'CIRCUITO'], heroSub: ['Edición Reserva · 8/8 Sync', 'Cosecha de Altura'], heroFoot: 'Admira Digital Signage · Sync 8/8', bg: ['#14110e', '#060708'], halo: ['#e8a94a', '#174f3b'], accent: '#2ce090', border: '#2ce090', icon: 'hero', hero: true },
      5: { titulo: 'Maridaje de Temporada', sub: 'Takeover 8/8 · Horno & Cacao', items: ['Croissant Reserva', 'Brownie Cacao 70%', 'Tartaleta Avellana', 'Cookie Caramelo', 'Selección del Día'], bg: ['#191410', '#090706'], accent: '#e8b85c', border: '#e8b85c', icon: 'croissant' },
      6: { titulo: 'Circuito Sincronizado', sub: 'Takeover 8/8 · Tiempo Real', items: ['6 Menú Boards Barra', 'Escaparate 2500 nits', 'Tótem Exterior IP65', 'Control Centralizado', 'Admira Signage'], bg: ['#0c1914', '#050a08'], accent: '#2ce090', border: '#2ce090', icon: 'juice' },
    },
  },
};

const W = 0.86, H = 1.10, CY = 2.20, WALL_Z = 0.0;

function drawIcon(g, kind, cx, cy, s, col) {
  g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
  if (kind === 'cup' || kind === 'hero') {
    g.moveTo(cx - s, cy - s * 0.6); g.lineTo(cx - s * 0.8, cy + s * 0.7); g.lineTo(cx + s * 0.8, cy + s * 0.7); g.lineTo(cx + s, cy - s * 0.6); g.closePath();
    g.moveTo(cx + s, cy - s * 0.2); g.arc(cx + s * 1.1, cy, s * 0.3, -Math.PI / 2, Math.PI / 2);
    g.moveTo(cx - s * 0.3, cy - s); g.quadraticCurveTo(cx - s * 0.1, cy - s * 1.4, cx - s * 0.3, cy - s * 1.8);
    g.moveTo(cx + s * 0.3, cy - s); g.quadraticCurveTo(cx + s * 0.5, cy - s * 1.4, cx + s * 0.3, cy - s * 1.8);
  } else if (kind === 'ice') {
    g.rect(cx - s * 0.7, cy - s, s * 1.4, s * 1.9);
    g.moveTo(cx - s * 0.4, cy - s * 0.3); g.lineTo(cx, cy - s * 0.6);
    g.moveTo(cx + s * 0.1, cy + s * 0.2); g.lineTo(cx + s * 0.4, cy - s * 0.1);
    g.moveTo(cx + s * 0.2, cy - s); g.lineTo(cx + s * 0.5, cy - s * 1.6);
  } else if (kind === 'leaf') {
    g.moveTo(cx, cy + s); g.quadraticCurveTo(cx - s * 1.2, cy, cx, cy - s); g.quadraticCurveTo(cx + s * 1.2, cy, cx, cy + s); g.lineTo(cx, cy - s * 0.7);
  } else if (kind === 'croissant') {
    g.arc(cx, cy + s * 0.4, s, Math.PI * 1.1, Math.PI * 1.9);
    g.moveTo(cx - s * 0.3, cy - s * 0.55); g.lineTo(cx - s * 0.15, cy + s * 0.1);
    g.moveTo(cx + s * 0.3, cy - s * 0.55); g.lineTo(cx + s * 0.15, cy + s * 0.1);
  } else {
    g.rect(cx - s * 0.55, cy - s * 0.6, s * 1.1, s * 1.6);
    g.moveTo(cx - s * 0.55, cy - s * 0.1); g.lineTo(cx + s * 0.55, cy - s * 0.1);
    g.moveTo(cx + s * 0.2, cy - s * 0.6); g.lineTo(cx + s * 0.5, cy - s * 1.3);
  }
  g.stroke();
}

function fitText(g, t, max, size, weight, fam) {
  let s = size;
  do { g.font = weight + ' ' + s + 'px ' + fam; s -= 1; } while (g.measureText(t).width > max && s > 12);
}

function paintBoard(canvas, n, b, franjaShort) {
  const g = canvas.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 896);
  grd.addColorStop(0, b.bg[0]);
  grd.addColorStop(1, b.bg[1]);
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 896);

  const ink = b.light ? '#2b1d12' : '#f4ead8';
  const gold = b.accent || (b.light ? '#9a6b2c' : '#d9b46a');
  const borderCol = b.border || gold;
  const soft = b.light ? '#6a5440' : '#b9ad98';

  g.strokeStyle = borderCol;
  g.globalAlpha = b.border ? 0.85 : 0.55;
  g.lineWidth = b.border ? 4 : 2;
  g.strokeRect(22, 22, 468, 852);
  g.globalAlpha = 1;

  g.textAlign = 'center';
  g.fillStyle = gold;
  g.font = '700 18px Helvetica, Arial, sans-serif';
  g.fillText(b.sub.toUpperCase(), 256, 72);

  if (b.hero) {
    const rg = g.createRadialGradient(256, 330, 20, 256, 330, 235);
    rg.addColorStop(0, b.halo[0]);
    rg.addColorStop(0.55, b.halo[1]);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 100, 512, 460);
    if (b.border) {
      g.strokeStyle = b.border;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(256, 340, 130, 0, Math.PI * 2);
      g.stroke();
    }
    drawIcon(g, b.icon, 256, 340, 68, '#fff2d6');
    g.fillStyle = ink;
    fitText(g, b.heroLines[0], 430, 50, '700', 'Georgia, serif');
    g.fillText(b.heroLines[0], 256, 596);
    fitText(g, b.heroLines[1], 430, 50, '700', 'Georgia, serif');
    g.fillText(b.heroLines[1], 256, 652);
    g.fillStyle = gold;
    g.font = '600 24px Helvetica, Arial, sans-serif';
    g.fillText(b.heroSub[0], 256, 710);
    g.fillText(b.heroSub[1], 256, 744);
    g.fillStyle = soft;
    g.font = '600 17px Helvetica, Arial, sans-serif';
    g.fillText(b.heroFoot, 256, 800);
  } else {
    drawIcon(g, b.icon, 256, 165, 40, gold);
    g.fillStyle = ink;
    const parts = b.titulo.split(' & ');
    const lines = parts.length === 2 ? [parts[0] + ' &', parts[1]] : [b.titulo];
    lines.forEach((l, i) => {
      fitText(g, l, 430, 40, '700', 'Georgia, serif');
      g.fillText(l, 256, (lines.length === 2 ? 280 : 300) + i * 46);
    });
    g.fillStyle = gold;
    g.fillRect(206, 352, 100, 3);
    g.textAlign = 'left';
    b.items.forEach((t, i) => {
      const y = 420 + i * 66;
      g.fillStyle = gold;
      g.beginPath();
      g.arc(70, y - 9, 5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink;
      fitText(g, t, 370, 27, '500', 'Helvetica, Arial, sans-serif');
      g.fillText(t, 92, y);
      g.fillStyle = soft;
      g.globalAlpha = 0.25;
      g.fillRect(92, y + 20, 350, 1);
      g.globalAlpha = 1;
    });
    g.textAlign = 'center';
  }
  g.fillStyle = soft;
  g.font = '600 14px Helvetica, Arial, sans-serif';
  g.fillText('PANTALLA ' + n + '/6 · ' + franjaShort, 256, 858);
}

export function buildMenuBoardsStarbucks(THREE) {
  const root = new THREE.Group();
  root.name = 'MenuBoardsStarbucks';
  const chassis = new THREE.MeshPhysicalMaterial({ color: 0x2a2c2e, roughness: 0.34, metalness: 0.85 });
  const bezel = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.72, metalness: 0.2 });
  const vesa = new THREE.MeshStandardMaterial({ color: 0x1a1b1c, roughness: 0.5, metalness: 0.7 });
  const led = new THREE.MeshStandardMaterial({ color: 0x1fd17a, emissive: 0x1fd17a, emissiveIntensity: 2.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.06, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.12, depthWrite: false });

  const entries = [];
  for (const meta of LAYOUT) {
    const cx = meta.x + W / 2;
    const g = new THREE.Group();
    g.name = 'MenuBoard-' + meta.n;
    g.position.set(cx, CY, WALL_Z);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.40, 0.05), vesa); mount.position.z = 0.025; g.add(mount);
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.045), chassis); body.position.z = 0.0725; body.castShadow = true; g.add(body);
    const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.012), bezel); front.position.z = 0.101; g.add(front);
    const sw = W - 0.024, sh = H - 0.024;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 896;
    const tex = new THREE.CanvasTexture(canvas);
    if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.94, roughness: 0.4, metalness: 0 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), screenMat);
    screen.position.z = 0.1075;
    g.add(screen);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), glass); gl.position.z = 0.110; g.add(gl);
    const pilot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.004), led); pilot.position.set(0, -H / 2 + 0.006, 0.108); g.add(pilot);

    g.userData.product = {
      sku: 'SBX021-MB-0' + meta.n,
      nombre: '',
      categoria: 'Señalización Digital · Menú Board',
      nivel: meta.grupo + ' · Pantalla ' + meta.n,
      zona: 'Pared Barra Trasera · Circuito Digital',
      posicion: meta.pos + ' · x ' + cx.toFixed(2) + ' u · y ' + CY.toFixed(2) + ' u',
      acabado: 'Panel IPS 55" vertical 700 nits · Bisel aluminio anodizado negro mate + cristal antirreflejo',
      dimensionesCm: '86 × 110 × 11 (escala planograma)',
      unidadesBloque: meta.n <= 3 ? 3 : meta.n === 4 ? 1 : 2,
      planograma: 'Planograma demo · alsea-sbux-021',
      franja: '',
    };
    entries.push({ meta, group: g, canvas, tex, screenMat });
    root.add(g);
  }

  function setFranja(mode = 'manana') {
    const f = FRANJAS[mode] || FRANJAS.manana;
    for (const e of entries) {
      const b = f.boards[e.meta.n];
      paintBoard(e.canvas, e.meta.n, b, f.short);
      e.tex.needsUpdate = true;
      e.screenMat.emissiveIntensity = f.emissive;
      e.group.userData.product.nombre = 'Menú Board ' + e.meta.n + ' · ' + b.titulo;
      e.group.userData.product.franja = f.label;
      e.group.userData.product.zona = 'Circuito Digital · ' + f.label;
    }
    return mode;
  }

  setFranja('manana');
  root.userData.setFranja = setFranja;
  return root;
}

export const MENU_BOARD_LAYOUT = LAYOUT.map(({ n, x }) => ({ n, x, cx: x + W / 2 }));
