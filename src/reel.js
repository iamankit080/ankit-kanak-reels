// Reel renderer: 1080x1920, 30 fps. The episode (timing, cuts, captions) is chosen by render.mjs.
// Every frame depends only on its time, so ranges can render in parallel.
import * as THREE from 'three';
import { createCharacter } from './characters.js';
import { createBackground, createLights } from './background.js';
import { at, FRAMES } from 'episode';

const FPS = 30;
const W = 1080, H = 1920, X = { ankit: -0.9, kanak: 0.9 };
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), bg = createBackground(), cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 60); scene.add(createLights('reel'), bg);
const cast = {}; for (const id in X) { const ch = cast[id] = createCharacter(id); ch.root.position.x = X[id]; ch.root.rotation.y = id === 'ankit' ? 0.42 : -0.42; scene.add(ch.root); }
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
const lo = document.createElement('canvas'); lo.width = W / 4; lo.height = H / 4; const lx = lo.getContext('2d'); let board = '';

function caption(text, age, cy) {
  x.font = '700 62px "Segoe UI", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const lines = []; let l = ''; for (const w of text.split(' ')) { if (l && x.measureText(l + ' ' + w).width > 830) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l);
  x.globalAlpha = Math.min(1, 0.35 + age / 0.12); x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 18; x.fillStyle = '#fff';
  lines.forEach((s, i) => x.fillText(s, W / 2, cy + (cy > H / 2 ? i : i - (lines.length - 1) / 2) * 76)); x.globalAlpha = 1; x.shadowBlur = 0;
}
function frame(f) {
  const t = f / FPS, s = at(t), { shot, push } = s, wide = shot === 'wide', id = shot.replace('Tight', '');
  if (s.board !== undefined && board !== JSON.stringify(s.board)) { board = JSON.stringify(s.board); bg.userData.setBoard(s.board); }
  for (const k in cast) { const r = cast[k].root; r.rotation.y = (k === 'ankit' ? 0.42 : -0.42) * (1 - 0.8 * (s.face || 0)); cast[k].apply(s.states[k], t, s.talk[k]); r.visible = wide || k === id; }
  if (wide) { const d = 10 - push * 0.1; cam.position.set(0, 1.75, d); cam.lookAt(0, 1.75, 0); }
  else { const tight = shot.endsWith('Tight'), d = (tight ? 4.8 : 5.25) - push * 0.06, y = id === 'kanak' ? 2.24 : 2.14, px = X[id] - (id === 'kanak' ? 0.13 : 0); cam.position.set(px * 0.82, y, d); cam.lookAt(px, y, 0); }
  x.fillStyle = '#05060f'; x.fillRect(0, 0, W, H);
  if (wide) { bg.visible = true; R.render(scene, cam); x.drawImage(R.domElement, 0, 0); }
  else {                                            // close-up: blurred background layer, sharp character on top
    const on = cast[id].root; on.visible = false; bg.visible = true; R.render(scene, cam); lx.filter = 'blur(2.3px) brightness(.72)'; lx.drawImage(R.domElement, -5, -5, W / 4 + 10, H / 4 + 10); x.drawImage(lo, 0, 0, W, H);   // blur at quarter size: same look, much faster
    on.visible = true; bg.visible = false; R.render(scene, cam); x.drawImage(R.domElement, 0, 0);
  }
  caption(s.text, s.age, s.capY);
}
(async () => {
  const q = new URLSearchParams(location.search), post = (n, b) => fetch('/save?name=' + n, { method: 'POST', body: b });
  try {
    const list = q.get('frames') ? q.get('frames').split(',').map(Number) : Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i >= Math.floor(FRAMES * q.get('i') / q.get('n')) && i < Math.floor(FRAMES * (+q.get('i') + 1) / q.get('n')));
    for (const f of list) { frame(f); await post(`f_${String(f).padStart(4, '0')}.jpg`, await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.95))); }
    await post('done', String(FRAMES));
  } catch (e) { await post('error', String(e.stack || e)); }
})();
