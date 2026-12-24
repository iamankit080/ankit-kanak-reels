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

const INK = '#1c1e26', SOFT = '#6b6d78';
function page(W, H, id, sub) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), c = CHARACTERS[id];
  const ch = createCharacter(id), scene = stage('sheet'); scene.add(ch.root); x.fillStyle = '#eceae4'; x.fillRect(0, 0, W, H);
  const text = (s, px, py, size, col = INK, w = 500, al = 'left') => { x.font = `${w} ${size}px "Segoe UI", Arial`; x.fillStyle = col; x.textAlign = al; x.fillText(s, px, py); };
  text(c.name, 90, 150, 104, INK, 700); text(sub, 90, 208, 40, SOFT);
  const ortho = (cx, cy, w, h, yaw = 0, pitch = 0, tx = 0, tz = 0) => {
    const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 30), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    cam.position.set(tx + cx + Math.sin(a) * Math.cos(p) * 8, cy + Math.sin(p) * 8, tz + Math.cos(a) * Math.cos(p) * 8);
    if (pitch > 89) cam.up.set(0, 0, -1); cam.lookAt(tx + cx, cy, tz); return cam;
  };
  const pose = (p) => ch.apply(p, 1, { idle: false });
  return { cv, x, c, ch, scene, text, ortho, pose };
}
// Page 1: every side, expressions, hands, outfit details
function sheet(id) {
  const W = 4000, H = 3560, { cv, x, c, ch, scene, text, ortho, pose } = page(W, H, id, 'Character sheet');
  const sw = [['Skin', c.skin], ['Hair', c.hair], ['Jacket', c.shirt], ['Inner', c.inner], ['Accent', c.accent], ['Jeans', c.trousers], ['Shoes', c.shoes]];
  sw.forEach(([n, col], i) => { const px = W - 90 - (sw.length - i) * 215; x.fillStyle = col; x.beginPath(); x.roundRect(px, 80, 185, 76, 12); x.fill(); text(n, px, 192, 27, INK, 600); text(col, px, 224, 25, SOFT, 400); });
  const tw = (W - 180) / 8, th = 860, ty = 270, unit = 2.86, vw = unit * tw / th; pose(POSES.apose); ch.root.updateMatrixWorld(true);
  const topY = new THREE.Box3().setFromObject(ch.head).max.y;
  x.fillStyle = '#e0ddd5'; x.fillRect(60, ty, W - 120, th + 70);
  for (const y of [topY, 0]) { const py = ty + th - 30 - (y / unit) * th; x.strokeStyle = '#b9b5aa'; x.lineWidth = 2; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(60, py); x.lineTo(W - 60, py); x.stroke(); } x.setLineDash([]);
  [['Front', 0], ['Front, his left', 45], ['Left side', 90], ['Back, his left', 135], ['Back', 180], ['Back, his right', 225], ['Right side', 270], ['Front, his right', 315]].forEach(([n, yaw], i) => { const w = tw * 1.16; x.drawImage(shot(scene, ortho(0, unit / 2 - 30 / th * unit, vw * 1.16, unit, yaw), Math.round(w), th), 90 + i * tw - tw * 0.08, ty); text(n, 90 + (i + 0.5) * tw, ty + th + 42, 32, INK, 600, 'center'); });
  // Expressions
  const face = (o) => ({ ...clone(POSES.rest), ...o, mouth: [...(o.mouth || [0, 0, 0, 0]), 0, 0].slice(0, 4) }), ex = [['Neutral', { }], ['Smile', { mouth: [0, 1, 0, 0], brow: [0.3, 0] }], ['Big grin', { mouth: [0, 0, 0, 1], brow: [0.5, 0] }], ['Laughing', { mouth: [0, 0, 0, 1], eye: 0.1, brow: [0.8, 0.2], head: [-0.12, 0, 0.1] }], ['Talking', { mouth: [0.75, 0, 0, 0], brow: [0.2, 0] }], ['Wink', { mouth: [0, 1, 0, 0], wink: 1, brow: [0.3, 0] }],
    ['Doubt', { brow: [0.1, -0.7], eye: 0.7, head: [0, 0, -0.1] }], ['Angry', { brow: [-0.5, -1.1], eye: 0.75, mouth: [0, -0.8, 0, 0], head: [0.08, 0, 0] }], ['Sad', { brow: [0.3, 1], eye: 0.7, mouth: [0, -1, 0, 0], head: [0.12, 0, 0.06] }], ['Surprised', { mouth: [1, 0, 0, 0], brow: [1, 0.35], eye: 1.2 }], ['Thinking', { head: [-0.08, 0.25, 0.1], brow: [0.6, 0.2], eye: 0.85 }], ['Eyes closed', { eye: 0.05, mouth: [0, 0.6, 0, 0] }]];
  const hy = (0.66 + 0.76 + 0.45) * c.scale, ey = 1330, es = (W - 180) / 6, eh = 540; text('Expressions', 90, ey, 48, INK, 700);
  ex.forEach(([n, o], i) => { const q = i % 6, yy = ey + 20 + (i > 5 ? eh + 50 : 0); pose(face(o)); x.drawImage(shot(scene, ortho(0, hy, 1.42 * es / eh, 1.42, i === 0 ? 0 : 16), Math.round(es), eh), 90 + q * es, yy); text(n, 90 + (q + 0.5) * es, yy + eh + 32, 32, INK, 600, 'center'); });
  // Hands, seen from the palm side
  const gy = 2590; text('Hands, top view and back of head', 90, gy, 48, INK, 700);
  const hands = [['Open', [0, 0, 0, 0]], ['Relaxed', [0.35, 0.3, 0.35, 0.4]], ['Fist', [0.85, 1, 1, 1]], ['Point', [0.8, 0, 1, 1]], ['Thumbs up', [-0.6, 1, 1, 1]], ['Two', [0.9, 0, 0, 1]], ['Pinch', [0.75, 0.62, 0.2, 0.15]], ['Ball grip', [0.5, 0.42, 0.42, 0.85], 1]], hw = (W - 180) / 10;
  hands.forEach(([n, f, ball], i) => {
    const p = clone(POSES.rest); p.R = { ...p.R, hand: [-0.8, 0.62, 0.3], aim: [0, 1, 0], palm: n === 'Thumbs up' ? [1, 0, 0] : [0, 0, 1], fingers: f, ball: ball || 0, elbow: [0.4, -1, 0] }; if (n === 'Thumbs up') p.R.aim = [-0.9, 0, 0.45], p.R.palm = [0.45, 0, 0.9];
    pose(p); ch.root.updateMatrixWorld(true); const at = ch.arms.R.hand.getWorldPosition(new THREE.Vector3()), v = 0.62, th = n === 'Thumbs up';
    const keep = []; for (const o of [ch.head, ch.arms.L.sh, ch.legs.L.th, ch.legs.R.th]) { keep.push([o, o.visible]); o.visible = false; }
    x.drawImage(shot(scene, ortho(0, at.y + (th ? 0 : 0.1), v, v * 1.35, 0, 0, at.x + (th ? -0.06 : 0), at.z), Math.round(hw), Math.round(hw * 1.35)), 90 + i * hw, gy + 20); for (const [o, v0] of keep) o.visible = v0;
    text(n, 90 + (i + 0.5) * hw, gy + 20 + hw * 1.35 + 44, 32, INK, 600, 'center');
  });
  pose(POSES.rest); x.drawImage(shot(scene, ortho(0, 1.2, 1.5, 1.5 * 1.35, 0, 90), Math.round(hw), Math.round(hw * 1.35)), 90 + 8 * hw, gy + 20); text('Top', 90 + 8.5 * hw, gy + 20 + hw * 1.35 + 44, 32, INK, 600, 'center');
  x.drawImage(shot(scene, ortho(0, hy, 1.35, 1.35 * 1.35, 180), Math.round(hw), Math.round(hw * 1.35)), 90 + 9 * hw, gy + 20); text('Back', 90 + 9.5 * hw, gy + 20 + hw * 1.35 + 44, 32, INK, 600, 'center');
  text('Built from one front photo. Shoes and the back view are guesses.', 90, H - 60, 30, SOFT, 400);
  const out = document.createElement('canvas'); out.width = W; out.height = 3300; out.getContext('2d').drawImage(cv, 0, 0); const o = out.getContext('2d'); o.fillStyle = '#eceae4'; o.fillRect(0, 3190, W, 110); o.font = '400 30px "Segoe UI", Arial'; o.fillStyle = SOFT; o.fillText('Built from one front photo. Shoes and the back view are guesses.', 90, 3250);
  return out;
}
// Page 2: the whole body in motion
const BODY = [
  ['Moving', [['Stand', 'rest', -25], ['Walk 1', 'walkA', -60], ['Walk 2', 'walkBFlip', -60], ['Run 1', 'runA', -60], ['Run 2', 'runB', -60], ['Crouch', 'crouch', -45], ['Jump', 'jump', -20], ['Star jump', 'starJump', 0], ['Kick', 'kick', -60], ['Lunge', 'lunge', -60], ['Squat', 'squat', -40], ['Kneel', 'kneel', -35], ['Sit', 'sit', -35], ['Lie down', 'lie', -75]]],
  ['Bending and exercise', [['T-pose', 'tpose', 0], ['Stretch up', 'stretch', -20], ['Side bend', 'sideBend', 0], ['Twist', 'twist', 0], ['Lean back', 'leanBack', -75], ['Bow', 'bow', -60], ['Bend forward', 'toeTouch', -75], ['Push-up, up', 'pushup', -80], ['Push-up, down', 'pushupB', -80], ['Flex', 'flex', 0], ['Dance 1', 'danceA', 0], ['Dance 2', 'danceAFlip', 0], ['Fists up', 'cheer', -15], ['Stop', 'stop', -20]]],
  ['Gestures', [['Wave', 'wave', -10], ['Clap', 'clap', -30], ['Namaste', 'namaste', -25], ['Salute', 'salute', -15], ['Thumbs up', 'thumbsUp', -30], ['Point', 'point', -35], ['Phone call', 'phone', -20], ['Facepalm', 'facepalm', -25], ['Shrug', 'shrug', 0], ['Arms crossed', 'crossArms', -15], ['Hands on hips', 'handsHips', -10], ['Explain', 'explain', -20], ['Think', 'think', -20], ['Laugh', 'laugh', -30]]],
  ['Cricket', [['Batting stance', 'batStance', -20], ['Backlift', 'batLift', -20], ['Drive', 'drive', -20], ['Big hit', 'bigHit', -10], ['Run-up', 'bowlRun', -55], ['Gather', 'bowlLoad', -25], ['Release', 'bowlRelease', -50], ['Follow-through', 'bowlFollow', -50], ['Catch', 'catch', -30], ['Appeal', 'appeal', -20], ['Celebrate', 'celebrate', -15], ['Control: hold', 'controlHold', -20], ['Control: press', 'controlPress', -20], ['Control: spot', 'controlSpot', -20]]],
];
function motion(id) {
  const W = 4000, H = 5880, { cv, x, ch, scene, text, ortho, pose } = page(W, H, id, 'Movement sheet'), n = 7, cw = (W - 120) / n, chh = 600, u = 3.25; let y = 300;
  for (const [title, list] of BODY) {
    text(title, 90, y + 20, 48, INK, 700); y += 45;
    list.forEach(([name, key, yaw], i) => {
      const q = i % n, yy = y + Math.floor(i / n) * (chh + 62), floor = yy + chh - 26, fly = (POSES[key].lift || 0) > 0.05, w = Math.round(cw * 1.12);
      x.fillStyle = '#dcd9d0'; x.beginPath(); x.ellipse(60 + (q + 0.5) * cw, floor, cw * (fly ? 0.2 : 0.29), 16, 0, 0, 7); x.fill();
      pose(POSES[key]); ch.root.updateMatrixWorld(true); const mid = new THREE.Box3().setFromObject(ch.root).getCenter(new THREE.Vector3());
      x.drawImage(shot(scene, ortho(0, u / 2 - 26 / chh * u, u * w / chh, u, yaw, 0, mid.x, mid.z), w, chh), 60 + q * cw - cw * 0.06, yy); text(name, 60 + (q + 0.5) * cw, yy + chh + 34, 32, INK, 600, 'center');
    });
    y += Math.ceil(list.length / n) * (chh + 62) + 50;
  }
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
    const skip = keys.loop ? keys.loop * Math.ceil(1 / keys.loop) : 0, dur = keys.loop || Math.max(2, keys[keys.length - 1][0] + 1), n = Math.round(dur * 30), T = [], q = nodes.map(() => []), p = nodes.map(() => []), sc = nodes.map(() => []), mo = [];
    for (let f = 0; f <= n; f++) {
      const t = f / 30; T.push(t); ch.apply(sample(keys, t + skip, POSES.rest), t, { idle: !skip });
      nodes.forEach((o, i) => { q[i].push(...o.quaternion.toArray()); p[i].push(...o.position.toArray()); sc[i].push(...o.scale.toArray()); }); mo.push(...ch.mouth.morphTargetInfluences);
    }
    const tr = [], moving = (a, k) => a.some((v, i) => Math.abs(v - a[i % k]) > 1e-5), start = (a, k, d) => a.slice(0, k).some((v, i) => Math.abs(v - d[i]) > 1e-5);
    nodes.forEach((o, i) => {
      if (o === ch.root) return;
      tr.push(new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', T, q[i]));
      if (moving(p[i], 3)) tr.push(new THREE.VectorKeyframeTrack(o.name + '.position', T, p[i]));
      if (moving(sc[i], 3) || start(sc[i], 3, [1, 1, 1])) tr.push(new THREE.VectorKeyframeTrack(o.name + '.scale', T, sc[i]));
    });
    tr.push(new THREE.NumberKeyframeTrack('mouth.morphTargetInfluences', T, mo), new THREE.NumberKeyframeTrack('teeth.morphTargetInfluences', T, mo));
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
      if (k === 'motion') await save(`${a}-movement-sheet.png`, await png(motion(a)));
      if (k === 'glb') await save(`${a}.glb`, await glb(a));
      if (k === 'bg') await save('background.png', await png(reel(false, true, 0)));
      if (k === 'layer') await save('characters-transparent.png', await png(reel(true, false, 1.2)));
      if (k === 'reel') await save(`preview-${a}.png`, await png(reel(true, true, +b)));
    }
    await save('done', 'ok');
  } catch (e) { await save('error', String(e.stack || e)); }
})();
window.addEventListener('error', (e) => save('error', e.message));
