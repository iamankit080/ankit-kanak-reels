// Renders sheets, layers and GLBs, and posts each file to build.mjs
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { createCharacter, CHARACTERS } from './characters.js';
import { createBackground, createLights } from './background.js';
import { POSES, MOVES, BLEND, SCRIPT, sample, clone, scriptAt } from './poses.js';

const jobs = new URLSearchParams(location.search).get('jobs').split(',');
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const save = (name, body) => fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body });
const png = (cv) => new Promise((r) => cv.toBlob(r, 'image/png'));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function stage(kind) { const s = new THREE.Scene(); s.add(createLights(kind)); return s; }
function shot(scene, cam, w, h) { R.setSize(w, h, false); R.setClearColor(0, 0); R.render(scene, cam); return R.domElement; }

function sheet(id) {
  const W = 4000, H = 3300, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const c = CHARACTERS[id], ch = createCharacter(id), scene = stage('sheet'); scene.add(ch.root);
  const ink = '#1c1e26', soft = '#6b6d78';
  x.fillStyle = '#eceae4'; x.fillRect(0, 0, W, H);
  const text = (s, px, py, size, col = ink, w = 500, al = 'left') => { x.font = `${w} ${size}px "Segoe UI", Arial`; x.fillStyle = col; x.textAlign = al; x.fillText(s, px, py); };
  text(c.name, 90, 150, 104, ink, 700); text('Character sheet', 90, 205, 38, soft);
  // palette
  const sw = [['Skin', c.skin], ['Hair', c.hair], ['Top', c.shirt], ['Accent', c.accent], ['Trousers', c.trousers], ['Shoes', c.shoes]];
  sw.forEach(([n, col], i) => { const px = W - 90 - (sw.length - i) * 215; x.fillStyle = col; x.beginPath(); x.roundRect(px, 80, 185, 76, 12); x.fill(); text(n, px, 192, 27, ink, 600); text(col, px, 224, 25, soft, 400); });

  const ortho = (cx, cy, w, h, yaw = 0, pitch = 0) => {
    const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 30), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    cam.position.set(cx + Math.sin(a) * Math.cos(p) * 8, cy + Math.sin(p) * 8, Math.cos(a) * Math.cos(p) * 8);
    if (pitch > 89) cam.up.set(0, 0, -1); cam.lookAt(cx, cy, 0); return cam;
  };
  // Turnaround: all eight sides at one scale on one ground line
  const tw = (W - 180) / 8, th = 800, ty = 270, unit = 2.86, vw = unit * tw / th;
  const topY = new THREE.Box3().setFromObject(ch.root).max.y;
  x.fillStyle = '#e0ddd5'; x.fillRect(60, ty, W - 120, th + 70);
  for (const [lab, y] of [['', topY], ['', 0]]) { const py = ty + th - 30 - (y / unit) * th; x.strokeStyle = '#b9b5aa'; x.lineWidth = 2; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(60, py); x.lineTo(W - 60, py); x.stroke(); } x.setLineDash([]);
  ch.apply(POSES.apose, 1, { idle: false });
  // camera yaw: 90 = camera at the character's left
  [['Front', 0], ['Front, his left', 45], ['Left side', 90], ['Back, his left', 135], ['Back', 180], ['Back, his right', 225], ['Right side', 270], ['Front, his right', 315]].forEach(([n, yaw], i) => {
    const im = shot(scene, ortho(0, unit / 2 - 30 / th * unit, vw * 1.16, unit, yaw), Math.round(tw * 1.16), th);
    x.drawImage(im, 90 + i * tw - tw * 0.08, ty); text(n, 90 + i * tw + tw / 2, ty + th + 42, 30, ink, 600, 'center');
  });
  // Expressions
  const ey = 1240, es = (W - 180) / 7; text('Expressions, and top view', 90, ey, 44, ink, 700);
  const face = (o) => ({ ...clone(POSES.rest), head: [0, 0, 0], ...o }), hy = (0.66 + 0.76 + 0.47) * c.scale;
  const ex = [['Neutral', { mouth: [0, 0, 0] }], ['Smile', { mouth: [0, 1, 0], brow: [0.3, 0] }], ['Talking', { mouth: [0.75, 0, 0], brow: [0.2, 0] }], ['Doubt', { brow: [0.1, -0.7], eye: 0.7, head: [0, 0, -0.1] }], ['Surprised', { mouth: [1, 0, 0], brow: [1, 0.35], eye: 1.2 }], ['Blink', { eye: 0.05 }]];
  ex.forEach(([n, o], i) => { ch.apply(face(o), 1, { idle: false }); x.drawImage(shot(scene, ortho(0, hy, 1.5, 1.4, i === 0 ? 0 : 18), Math.round(es), Math.round(es * 1.4 / 1.5)), 90 + i * es, ey + 20); text(n, 90 + (i + 0.5) * es, ey + 20 + es * 0.99, 30, ink, 600, 'center'); });
  ch.apply(POSES.apose, 1, { idle: false }); x.drawImage(shot(scene, ortho(0, 1.2, 2.1, 1.96, 0, 90), Math.round(es), Math.round(es * 1.4 / 1.5)), 90 + 6 * es, ey + 20); text('Top', 90 + 6.5 * es, ey + 20 + es * 0.99, 30, ink, 600, 'center');
  // Hand and body poses
  const py = 1905; text('Hand movement', 90, py, 44, ink, 700);
  const ps = [['Ask', 'ask'], ['Explain', 'explain'], ['Think', 'think'], ['Point', 'point'], ['Yorker', 'yorker'], ['Slower ball', 'slower'], ['Proof', 'proof'], ['Control: hold', 'controlHold'], ['Control: press', 'controlPress'], ['Control: spot', 'controlSpot']];
  const pw = (W - 180) / 5, ph = 560, pu = 2.15;
  ps.forEach(([n, k], i) => { ch.apply(POSES[k], 1, { idle: false }); const w = Math.round(pw), q = i % 5, yy = py + 40 + (i > 4 ? 670 : 0); x.drawImage(shot(scene, ortho(0, 1.72, pu * w / ph, pu, -20), w, ph), 90 + q * pw, yy); text(n, 90 + (q + 0.5) * pw, yy + ph + 44, 30, ink, 600, 'center'); });
  return cv;
}

function reel(withChars, withBg, t) {
  const W = 1080, H = 1920, scene = new THREE.Scene(); scene.add(createLights('reel')); if (withBg) scene.add(createBackground());
  const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 60); cam.position.set(0, 1.75, 9.4); cam.lookAt(0, 1.75, 0);
  if (withChars) { const s = scriptAt(t); [['ankit', -0.8, 0.42], ['kanak', 0.8, -0.42]].forEach(([id, px, ry]) => { const ch = createCharacter(id); ch.root.position.x = px; ch.root.rotation.y = ry; ch.apply(s.states[id], t, { talk: s.talking === id ? 1 : 0 }); scene.add(ch.root); }); }
  R.setSize(W, H, false); R.setClearColor(0x05060f, withBg ? 1 : 0); R.render(scene, cam); return R.domElement;
}

function glb(id) {
  const ch = createCharacter(id), nodes = []; ch.root.traverse((o) => { if (!o.isMesh) nodes.push(o); });
  const clips = Object.entries(MOVES).map(([name, keys]) => {
    const dur = Math.max(2, keys[keys.length - 1][0] + 1), n = Math.round(dur * 30), T = [], q = nodes.map(() => []), p = nodes.map(() => []), sc = nodes.map(() => []), mo = [];
    for (let f = 0; f <= n; f++) {
      const t = f / 30; T.push(t); ch.apply(sample(keys, t, POSES.rest), t, {});
      nodes.forEach((o, i) => { q[i].push(...o.quaternion.toArray()); p[i].push(...o.position.toArray()); sc[i].push(...o.scale.toArray()); }); mo.push(...ch.mouth.morphTargetInfluences);
    }
    const tr = [], moving = (a, k) => a.some((v, i) => Math.abs(v - a[i % k]) > 1e-5), start = (a, k, d) => a.slice(0, k).some((v, i) => Math.abs(v - d[i]) > 1e-5);
    nodes.forEach((o, i) => {
      if (o === ch.root) return;
      tr.push(new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', T, q[i]));
      if (moving(p[i], 3)) tr.push(new THREE.VectorKeyframeTrack(o.name + '.position', T, p[i]));
      if (moving(sc[i], 3) || start(sc[i], 3, [1, 1, 1])) tr.push(new THREE.VectorKeyframeTrack(o.name + '.scale', T, sc[i]));
    });
    tr.push(new THREE.NumberKeyframeTrack('mouth.morphTargetInfluences', T, mo));
    return new THREE.AnimationClip(name, -1, tr);
  });
  ch.apply(POSES.rest, 1, { idle: false }); ch.root.traverse((o) => { o.visible = true; });   // a hidden ball would be left out
  return new GLTFExporter().parseAsync(ch.root, { binary: true, animations: clips, onlyVisible: false });
}

(async () => {
  try {
    for (const j of jobs) {
      const [k, a, b] = j.split(':');
      if (k === 'sheet') await save(`${a}-character-sheet.png`, await png(sheet(a)));
      if (k === 'glb') await save(`${a}.glb`, await glb(a));
      if (k === 'bg') await save('background.png', await png(reel(false, true, 0)));
      if (k === 'layer') await save('characters-transparent.png', await png(reel(true, false, 1.2)));
      if (k === 'reel') await save(`preview-${a}.png`, await png(reel(true, true, +b)));
    }
    await save('done', 'ok');
  } catch (e) { await save('error', String(e.stack || e)); }
})();
window.addEventListener('error', (e) => save('error', e.message));
