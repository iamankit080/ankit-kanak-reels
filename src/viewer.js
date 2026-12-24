import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createCharacter } from './characters.js';
import { createBackground, createLights } from './background.js';
import { POSES, MOVES, SCRIPT_LEN, sample, scriptAt, clone } from './poses.js';

const $ = (i) => document.getElementById(i), cv = $('c'), view = $('view');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), bg = createBackground(); scene.add(createLights('reel'), bg);
const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60), orbit = new OrbitControls(cam, cv); orbit.enableDamping = true; orbit.maxDistance = 16; orbit.minDistance = 2;

const HOME = { ankit: [-0.8, 0.42], kanak: [0.8, -0.42] }, cast = {};
for (const id of ['ankit', 'kanak']) {
  const ch = createCharacter(id); scene.add(ch.root);
  cast[id] = { ch, state: clone(POSES.rest), from: clone(POSES.rest), keys: MOVES.rest, t0: 0, manual: false };
}
let who = 'both', active = 'ankit', side = 'R', playing = null, now = 0, yaw = 0;

// Hit areas for dragging hands
const grips = [];
for (const id in cast) for (const k of ['R', 'L']) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#ff8a2b' }));
  g.position.y = -0.1; g.userData = { id, k }; cast[id].ch.arms[k].hand.add(g); grips.push(g);
}
const buttons = (box, items, on, cur) => { $(box).innerHTML = ''; for (const [v, n] of items) { const b = document.createElement('button'); b.textContent = n; b.dataset.v = v; b.onclick = () => { on(v); mark(box, v); }; $(box).append(b); } mark(box, cur); };
const mark = (box, v) => { for (const b of $(box).children) b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); };

function layout() {
  for (const id in cast) { const r = cast[id].ch.root, solo = who !== 'both'; r.visible = !solo || who === id; r.position.x = solo ? 0 : HOME[id][0]; r.rotation.y = solo ? 0 : HOME[id][1]; }
  if (who !== 'both') active = who; aim(); sync();
}
function aim() {
  const both = who === 'both', a = cam.aspect, d = Math.max(both ? 5.2 / a : 3.6 / a, both ? 7 : 6), r = yaw * Math.PI / 180;
  orbit.target.set(0, 1.35, 0); cam.position.set(Math.sin(r) * d, 1.55, Math.cos(r) * d); orbit.update();
}
function play(name) {
  stop(); const ids = who === 'both' ? [active] : [who];
  for (const id of ids) { const c = cast[id]; c.from = clone(c.state); c.keys = MOVES[name]; c.t0 = now; c.manual = false; }
}
function stop() { if (playing === null) return; playing = null; $('cap').textContent = ''; $('play').textContent = 'Play the script'; for (const id in cast) { const c = cast[id]; c.from = clone(c.state); c.keys = MOVES.rest; c.t0 = now; c.manual = false; } }

const S = [['x', 'Left / right', -1.05, 1.05], ['y', 'Up / down', -0.1, 1.2], ['z', 'Forward', -0.3, 0.66], ['turn', 'Turn palm', -3.14, 3.14], ['thumb', 'Thumb', 0, 1], ['index', 'Index', 0, 1], ['middle', 'Middle', 0, 1], ['ring', 'Other two', 0, 1], ['ball', 'Ball', 0, 1]];
for (const [id, n, lo, hi] of S) { const l = document.createElement('label'); l.append(n); const i = Object.assign(document.createElement('input'), { type: 'range', id: 's-' + id, min: lo, max: hi, step: 0.01 }); i.oninput = () => set(id, +i.value); l.append(i); $('sliders').append(l); }
let turn0 = null;
function take(id) { stop(); active = id; const c = cast[id]; if (!c.manual) { c.manual = true; turn0 = null; } return c.state[side]; }
function set(k, v) {
  const h = take(active), a = { x: 0, y: 1, z: 2 }[k], f = ['thumb', 'index', 'middle', 'ring'].indexOf(k);
  if (a !== undefined) h.hand[a] = v; else if (f >= 0) h.fingers[f] = v; else if (k === 'ball') h.ball = v;
  else { turn0 = turn0 || [...h.palm]; h.palm = new THREE.Vector3(...turn0).applyAxisAngle(new THREE.Vector3(...h.aim).normalize(), v).toArray(); }
  mark('moves', ''); sync(k);
}
function sync(skip) {
  const h = cast[active].state[side], v = { x: h.hand[0], y: h.hand[1], z: h.hand[2], thumb: h.fingers[0], index: h.fingers[1], middle: h.fingers[2], ring: h.fingers[3], ball: h.ball };
  if (!turn0) v.turn = 0; for (const k in v) if (k !== skip) $('s-' + k).value = v[k];
  mark('side', active + side);
}
buttons('who', [['both', 'Both'], ['ankit', 'Ankit'], ['kanak', 'Kanak']], (v) => { who = v; layout(); }, who);
buttons('cam', [[0, 'Front'], [45, '3/4 left'], [90, 'Left'], [180, 'Back'], [270, 'Right'], [315, '3/4 right']], (v) => { yaw = +v; aim(); }, 0);
const GROUPS = { rest: 'Rest', walk: 'Walk', run: 'Run', jump: 'Jump', starJump: 'Star jump', dance: 'Dance', kick: 'Kick', squat: 'Squat', lunge: 'Lunge', kneel: 'Kneel', sit: 'Sit', lie: 'Lie down', pushup: 'Push-ups', stretch: 'Stretch', sideBend: 'Side bend', twist: 'Twist', leanBack: 'Lean back', bow: 'Bow', toeTouch: 'Bend forward',
  wave: 'Wave', clap: 'Clap', namaste: 'Namaste', salute: 'Salute', thumbsUp: 'Thumbs up', phone: 'Phone', facepalm: 'Facepalm', shrug: 'Shrug', flex: 'Flex', crossArms: 'Arms crossed', handsHips: 'Hands on hips', laugh: 'Laugh', cheer: 'Fists up', ask: 'Ask', explain: 'Explain', think: 'Think', point: 'Point', proof: 'Proof', surprised: 'Surprised', control: 'Control',
  bat: 'Drive', six: 'Hit a six', bowling: 'Bowl', catch: 'Catch', appeal: 'Appeal', celebrate: 'Celebrate' };
buttons('moves', [...Object.entries(GROUPS)], play, 'rest');
buttons('side', [['ankitR', 'Ankit right'], ['ankitL', 'Ankit left'], ['kanakR', 'Kanak right'], ['kanakL', 'Kanak left']], (v) => { active = v.slice(0, -1); side = v.slice(-1); turn0 = null; if (who !== 'both' && who !== active) { who = active; mark('who', who); layout(); } sync(); }, 'ankitR');
$('play').onclick = () => { if (playing !== null) return stop(); if (who !== 'both') { who = 'both'; mark('who', who); layout(); } playing = now; $('play').textContent = 'Stop'; };
$('bg').onclick = () => { bg.visible = !bg.visible; $('bg').setAttribute('aria-pressed', String(bg.visible)); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(cast[active].state)); $('msg').textContent = 'Pose copied. Paste it into POSES in src/poses.js.'; } catch { $('msg').textContent = 'The browser blocked copying.'; } };

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3(), off = new THREE.Vector3(); let drag = null;
const cast3 = (e) => { const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); };
const pick = (e) => { cast3(e); return ray.intersectObjects(grips.filter((g) => cast[g.userData.id].ch.root.visible))[0]; };
cv.addEventListener('pointerdown', (e) => {
  const h = pick(e); if (!h) return; const { id, k } = h.object.userData; orbit.enabled = false; cv.setPointerCapture(e.pointerId);
  turn0 = null; side = k; take(id); const w = cast[id].ch.arms[k].hand.getWorldPosition(new THREE.Vector3());
  plane.setFromNormalAndCoplanarPoint(cam.getWorldDirection(new THREE.Vector3()), w); ray.ray.intersectPlane(plane, hit); off.copy(w).sub(hit); drag = { id, k }; mark('moves', ''); sync();
}, true);
cv.addEventListener('pointermove', (e) => {
  if (!drag) { if (e.pointerType === 'mouse' && !e.buttons) { const h = pick(e); cv.style.cursor = h ? 'grab' : ''; for (const g of grips) g.material.opacity = h && h.object === g ? 0.28 : 0; } return; }
  cast3(e); if (!ray.ray.intersectPlane(plane, hit)) return;
  const ch = cast[drag.id].ch, p = ch.torso.worldToLocal(hit.add(off)), s = ch.arms[drag.k].sh.position, d = p.sub(s); if (d.length() > 0.636) d.setLength(0.636);
  cast[drag.id].state[drag.k].hand = d.add(s).toArray(); sync();
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; orbit.enabled = true; });

let seen = 0;
const size = () => { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); aim(); };
new ResizeObserver(size).observe(view); size(); layout();
R.setAnimationLoop((ms) => {
  now = ms / 1000; let talk = null;
  if (playing !== null) {
    const t = now - playing; if (t >= SCRIPT_LEN) stop(); else {
      const s = scriptAt(t); talk = s.talking; for (const id in cast) cast[id].state = clone(s.states[id]);
      if (seen !== s.line) { seen = s.line; const n = document.createElement('small'); n.textContent = cast[s.line.by].ch.config.name; $('cap').replaceChildren(n, s.line.text); }
    }
  } else seen = 0;
  for (const id in cast) { const c = cast[id]; if (playing === null && !c.manual) c.state = clone(sample(c.keys, now - c.t0, c.from)); c.ch.apply(c.state, now, { talk: talk === id ? 1 : 0 }); }
  if (playing === null && !cast[active].manual) sync();
  orbit.update(); R.render(scene, cam);
});
window.rig = { cast, scene, cam };
