// 6 menú boards digitales verticales Hiperreal PBR sobre sb-backbar (alsea-sbux-021).
// Colocación exacta de starbucks-room.js: x izq [3.3,4.22,6.25,9.05,9.97,10.89] para pantallas [6,5,4,3,2,1],
// ancho 0.86 u, alto 1.10 u. Numeración de calle 1,2,3 / 4 / 5,6. Sin logos oficiales ni precios.
const BOARDS = [
  { n: 1, x: 10.89, grupo: 'Grupo Izquierdo (3/3)', titulo: 'Espresso & Clásicos', sub: 'Tueste de la casa', items: ['Flat White','Cappuccino','Latte','Cortado','Americano','Doble Espresso'], bg: ['#0f3a2c','#062419'], icon: 'cup' },
  { n: 2, x: 9.97, grupo: 'Grupo Izquierdo (3/3)', titulo: 'Cold Brew & Iced', sub: 'Infusionado en frío', items: ['Cold Brew Nitro','Iced Latte','Iced Caramel','Matcha Frío','Refrescos Botánicos'], bg: ['#123f3a','#07211f'], icon: 'ice' },
  { n: 3, x: 9.05, grupo: 'Grupo Izquierdo (3/3)', titulo: 'Especialidades & Temporada', sub: 'Edición de temporada', items: ['Latte Vainilla','Chai Especiado','Mocha Oscuro','Bebidas Vegetales','Avena · Almendra'], bg: ['#3a2a1d','#1d130c'], icon: 'leaf' },
  { n: 4, x: 6.25, grupo: 'Grupo Central (1/1)', titulo: 'Destacado del Día', sub: 'Campaña Digital', items: [], bg: ['#24170f','#0b1f17'], icon: 'hero', hero: true },
  { n: 5, x: 4.22, grupo: 'Grupo Derecho (2/2)', titulo: 'Bollería & Horno', sub: 'Horneado cada mañana', items: ['Croissant Mantequilla','Napolitana Chocolate','Cinnamon Roll','Cheesecake Frutos Rojos','Carrot Cake'], bg: ['#efe3cc','#d9c6a3'], icon: 'croissant', light: true },
  { n: 6, x: 3.3, grupo: 'Grupo Derecho (2/2)', titulo: 'Desayunos, Salados & Zumos', sub: 'Para empezar el día', items: ['Focaccias','Paninis','Wraps','Parfait Yogur & Granola','Zumos Prensados en Frío'], bg: ['#16352a','#0a1c15'], icon: 'juice' },
];
const W = 0.86, H = 1.10, CY = 2.20, WALL_Z = 0.0;

function drawIcon(g, kind, cx, cy, s, col) {
  g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
  if (kind === 'cup' || kind === 'hero') { g.moveTo(cx - s, cy - s * .6); g.lineTo(cx - s * .8, cy + s * .7); g.lineTo(cx + s * .8, cy + s * .7); g.lineTo(cx + s, cy - s * .6); g.closePath(); g.moveTo(cx + s, cy - s * .2); g.arc(cx + s * 1.1, cy, s * .3, -Math.PI / 2, Math.PI / 2); g.moveTo(cx - s * .3, cy - s); g.quadraticCurveTo(cx - s * .1, cy - s * 1.4, cx - s * .3, cy - s * 1.8); g.moveTo(cx + s * .3, cy - s); g.quadraticCurveTo(cx + s * .5, cy - s * 1.4, cx + s * .3, cy - s * 1.8); }
  else if (kind === 'ice') { g.rect(cx - s * .7, cy - s, s * 1.4, s * 1.9); g.moveTo(cx - s * .4, cy - s * .3); g.lineTo(cx, cy - s * .6); g.moveTo(cx + s * .1, cy + s * .2); g.lineTo(cx + s * .4, cy - s * .1); g.moveTo(cx + s * .2, cy - s); g.lineTo(cx + s * .5, cy - s * 1.6); }
  else if (kind === 'leaf') { g.moveTo(cx, cy + s); g.quadraticCurveTo(cx - s * 1.2, cy, cx, cy - s); g.quadraticCurveTo(cx + s * 1.2, cy, cx, cy + s); g.lineTo(cx, cy - s * .7); }
  else if (kind === 'croissant') { g.arc(cx, cy + s * .4, s, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(cx - s * .3, cy - s * .55); g.lineTo(cx - s * .15, cy + s * .1); g.moveTo(cx + s * .3, cy - s * .55); g.lineTo(cx + s * .15, cy + s * .1); }
  else { g.rect(cx - s * .55, cy - s * .6, s * 1.1, s * 1.6); g.moveTo(cx - s * .55, cy - s * .1); g.lineTo(cx + s * .55, cy - s * .1); g.moveTo(cx + s * .2, cy - s * .6); g.lineTo(cx + s * .5, cy - s * 1.3); }
  g.stroke();
}

function fitText(g, t, max, size, weight, fam) { let s = size; do { g.font = weight + ' ' + s + 'px ' + fam; s -= 1; } while (g.measureText(t).width > max && s > 12); }

function drawBoard(THREE, b) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 896; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 896); grd.addColorStop(0, b.bg[0]); grd.addColorStop(1, b.bg[1]); g.fillStyle = grd; g.fillRect(0, 0, 512, 896);
  const ink = b.light ? '#2b1d12' : '#f4ead8', gold = b.light ? '#9a6b2c' : '#d9b46a', soft = b.light ? '#6a5440' : '#b9ad98';
  g.strokeStyle = gold; g.globalAlpha = .55; g.lineWidth = 2; g.strokeRect(22, 22, 468, 852); g.globalAlpha = 1;
  g.textAlign = 'center'; g.fillStyle = gold; g.font = '600 20px Helvetica, Arial, sans-serif'; g.fillText(('Menú · ' + b.sub).toUpperCase(), 256, 74);
  if (b.hero) {
    const rg = g.createRadialGradient(256, 330, 20, 256, 330, 230); rg.addColorStop(0, '#c98b45'); rg.addColorStop(.55, '#5a3520'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 100, 512, 460); drawIcon(g, 'hero', 256, 340, 70, '#f7e2b8');
    g.fillStyle = ink; g.font = '700 50px Georgia, serif'; g.fillText('Destacado', 256, 600); g.fillText('del Día', 256, 656);
    g.fillStyle = gold; g.font = '500 25px Helvetica, Arial, sans-serif'; g.fillText('Café de origen', 256, 712); g.fillText('& maridaje de mañana', 256, 746);
    g.fillStyle = soft; g.font = '500 18px Helvetica, Arial, sans-serif'; g.fillText('Admira Digital Signage · Demo', 256, 800);
  } else {
    drawIcon(g, b.icon, 256, 165, 40, gold);
    g.fillStyle = ink;
    const parts = b.titulo.split(' & ');
    const lines = parts.length === 2 ? [parts[0] + ' &', parts[1]] : [b.titulo];
    lines.forEach((l, i) => { fitText(g, l, 430, 40, '700', 'Georgia, serif'); g.fillText(l, 256, (lines.length === 2 ? 280 : 300) + i * 46); });
    g.fillStyle = gold; g.fillRect(206, 352, 100, 3);
    g.textAlign = 'left';
    b.items.forEach((t, i) => { const y = 420 + i * 66; g.fillStyle = gold; g.beginPath(); g.arc(70, y - 9, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = ink; fitText(g, t, 370, 27, '500', 'Helvetica, Arial, sans-serif'); g.fillText(t, 92, y); g.fillStyle = soft; g.globalAlpha = .25; g.fillRect(92, y + 20, 350, 1); g.globalAlpha = 1; });
    g.textAlign = 'center';
  }
  g.fillStyle = soft; g.font = '600 15px Helvetica, Arial, sans-serif'; g.fillText('PANTALLA ' + b.n + '/6 · PLANOGRAMA DEMO', 256, 858);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

export function buildMenuBoardsStarbucks(THREE) {
  const root = new THREE.Group(); root.name = 'MenuBoardsStarbucks';
  const chassis = new THREE.MeshPhysicalMaterial({ color: 0x2a2c2e, roughness: 0.34, metalness: 0.85 });
  const bezel = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.72, metalness: 0.2 });
  const vesa = new THREE.MeshStandardMaterial({ color: 0x1a1b1c, roughness: 0.5, metalness: 0.7 });
  const led = new THREE.MeshStandardMaterial({ color: 0x1fd17a, emissive: 0x1fd17a, emissiveIntensity: 2.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.06, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.12, depthWrite: false });
  const posMap = { 1: 'Pantalla 1 de 3 (lado calle)', 2: 'Pantalla 2 de 3', 3: 'Pantalla 3 de 3', 4: 'Pantalla única central', 5: 'Pantalla 1 de 2', 6: 'Pantalla 2 de 2 (fondo)' };
  for (const b of BOARDS) {
    const cx = b.x + W / 2;
    const g = new THREE.Group(); g.name = 'MenuBoard-' + b.n; g.position.set(cx, CY, WALL_Z);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.40, 0.05), vesa); mount.position.z = 0.025; g.add(mount);
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.045), chassis); body.position.z = 0.0725; body.castShadow = true; g.add(body);
    const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.012), bezel); front.position.z = 0.101; g.add(front);
    const sw = W - 0.024, sh = H - 0.024;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: drawBoard(THREE, b), emissiveIntensity: 0.92, roughness: 0.4, metalness: 0 }));
    screen.position.z = 0.1075; g.add(screen);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), glass); gl.position.z = 0.110; g.add(gl);
    const pilot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.004), led); pilot.position.set(0, -H / 2 + 0.006, 0.108); g.add(pilot);
    g.userData.product = {
      sku: 'SBX021-MB-0' + b.n, nombre: 'Menú Board ' + b.n + ' · ' + b.titulo,
      categoria: 'Señalización Digital · Menú Board', nivel: b.grupo + ' · Pantalla ' + b.n,
      zona: 'Pared Barra Trasera · Circuito Digital', posicion: posMap[b.n] + ' · x ' + cx.toFixed(2) + ' u · y ' + CY.toFixed(2) + ' u',
      acabado: 'Panel IPS 55" vertical 700 nits · Bisel aluminio anodizado negro mate + cristal antirreflejo',
      dimensionesCm: '86 × 110 × 11 (escala planograma)', unidadesBloque: b.n <= 3 ? 3 : b.n === 4 ? 1 : 2,
      planograma: 'Planograma demo · alsea-sbux-021',
    };
    root.add(g);
  }
  return root;
}
export const MENU_BOARD_LAYOUT = BOARDS.map(({ n, x }) => ({ n, x, cx: x + W / 2 }));
