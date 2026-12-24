// Background only, no characters. Kept separate so it can be swapped or rendered as its own layer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function createLights(kind = 'reel') {
  const g = new THREE.Group(); g.name = 'lights-' + kind;
  const dir = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); g.add(l, l.target); return l; };
  if (kind === 'reel') {
    g.add(new THREE.HemisphereLight('#8f8cc8', '#1b1830', 1.15));
    const key = dir('#ffcfa3', 2.5, -3.2, 3.6, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -1, far: 14 });
    dir('#7a4dff', 1.9, 3.5, 2, 2); dir('#3c6bff', 2.4, 1, 3, -4);
  } else {                                    // neutral light: sheet colours read true
    g.add(new THREE.HemisphereLight('#ffffff', '#b9b4ac', 1.7));
    dir('#fff6ec', 1.9, -2, 3, 4); dir('#dfe6ff', 0.7, 3, 2, -3);
  }
  return g;
}

export function createBackground() {
  const g = new THREE.Group(); g.name = 'background';
  // Keyboard deck the characters stand on (tops at y = 0)
  const key = new RoundedBoxGeometry(0.66, 0.2, 0.66, 3, 0.05), cols = 23, rows = 9;
  const keys = new THREE.InstancedMesh(key, new THREE.MeshStandardMaterial({ color: '#1b2250', roughness: 0.55 }), cols * rows);
  const m = new THREE.Matrix4(), c = new THREE.Color(); let i = 0;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    m.makeTranslation((q - (cols - 1) / 2) * 0.74 + (r % 2) * 0.2, -0.1, 2.3 - r * 0.74); keys.setMatrixAt(i, m);
    keys.setColorAt(i++, c.set('#ffffff').multiplyScalar(0.8 + 0.35 * Math.abs(Math.sin(q * 12.9 + r * 78.2))));
  }
  keys.receiveShadow = true; g.add(keys);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 16), new THREE.MeshStandardMaterial({ color: '#07081a', roughness: 0.7 })); deck.position.set(0, -0.27, -2); g.add(deck);

  // Big screen: bowling line drawn as chalk
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const x = cv.getContext('2d');
  x.fillStyle = '#090a16'; x.fillRect(0, 0, 1024, 1024); x.lineCap = 'round'; x.lineJoin = 'round';
  const line = (pts, col, w, dash = []) => { x.strokeStyle = col; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); pts.forEach((p, n) => (n ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  line([[330, 960], [430, 330], [594, 330], [694, 960], [330, 960]], '#8f93b8', 5);
  line([[404, 500], [620, 500]], '#8f93b8', 3); line([[358, 800], [666, 800]], '#8f93b8', 3);
  for (const s of [-26, 0, 26]) line([[512 + s, 330], [512 + s, 225]], '#d9dcf5', 7);
  line([[484, 222], [540, 222]], '#d9dcf5', 6);
  x.strokeStyle = '#ff8a4c'; x.lineWidth = 7; x.setLineDash([22, 16]); x.beginPath(); x.moveTo(640, 900); x.quadraticCurveTo(655, 480, 516, 352); x.stroke();
  x.setLineDash([]); x.beginPath(); x.ellipse(516, 354, 40, 14, 0, 0, 7); x.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 3.9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.set(0, 2.55, -4.6); g.add(screen);
  // setBoard([small, big, label]) shows a stat on the screen; setBoard(null) leaves it blank
  g.userData.setBoard = (b) => {
    x.setLineDash([]); x.fillStyle = '#090a16'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (b) {
      const fit = (s, px, w, col, y) => { x.font = `${w} ${px}px "Segoe UI", Arial`; const k = Math.min(1, 930 / x.measureText(s).width); x.font = `${w} ${px * k}px "Segoe UI", Arial`; x.fillStyle = col; x.fillText(s, 512, y); };
      fit(b[0], 66, 600, '#c9cdf2', 88); fit(b[1], 160, 800, '#ff9a52', 206); fit(b[2], 62, 600, '#ffffff', 318);
    }
    tex.needsUpdate = true;
  };
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(4.1, 4.1, 0.2, 3, 0.09), new THREE.MeshStandardMaterial({ color: '#11132a', roughness: 0.4 })); bezel.position.set(0, 2.55, -4.75); g.add(bezel);

  // Sky glow and out-of-focus floodlights
  const sky = document.createElement('canvas'); sky.width = 16; sky.height = 512; const k = sky.getContext('2d'), gr = k.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#07061a'); gr.addColorStop(0.55, '#1d1470'); gr.addColorStop(0.8, '#2a1fa0'); gr.addColorStop(1, '#05050f'); k.fillStyle = gr; k.fillRect(0, 0, 16, 512);
  const st = new THREE.CanvasTexture(sky); st.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); back.position.set(0, 6, -11); g.add(back);
  const dot = document.createElement('canvas'); dot.width = dot.height = 128; const d = dot.getContext('2d'), rg = d.createRadialGradient(64, 64, 0, 64, 64, 62);
  rg.addColorStop(0, 'rgba(255,255,255,.85)'); rg.addColorStop(0.75, 'rgba(255,255,255,.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = rg; d.fillRect(0, 0, 128, 128);
  const dt = new THREE.CanvasTexture(dot);
  const bokeh = (px, py, s, col, o) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, color: col, opacity: o, transparent: true, depthWrite: false, blending: px * px < 9 && py > 6 ? THREE.NormalBlending : THREE.AdditiveBlending })); p.position.set(px, py, -9.5); p.scale.setScalar(s); g.add(p); };
  for (const sx of [-1, 1]) for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) bokeh(sx * (1.05 + a * 0.54), 6.15 + b * 0.52, 0.6, '#ffedc9', 0.85);
  for (let n = 0; n < 90; n++) { const h = (s) => { const v = Math.sin(n * s) * 43758.5; return v - Math.floor(v); }; bokeh((h(12.9) - 0.5) * 24, 1.2 + h(78.2) * 2.6, 0.18 + h(3.7) * 0.3, ['#ffc266', '#7f8cff', '#ff8a4c'][n % 3], 0.35); }
  return g;
}
