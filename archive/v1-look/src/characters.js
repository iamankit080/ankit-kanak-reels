// Low-poly characters for the reel. Edit CHARACTERS to change a look; every shot,
// sheet and GLB is built from this one file, so the character cannot drift.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const CHARACTERS = {
  ankit: {
    name: 'Ankit', scale: 1, skin: '#d99a6c', skinDark: '#c07f55', hair: '#1d1512', hairStyle: 'quiff',
    beard: false, glasses: false, top: 'tee', shirt: '#1f5fbf', accent: '#ff8a2b', trousers: '#d9d2c3',
    shoes: '#f2f2ee', sole: '#ff8a2b', browTilt: 0.04,
  },
  kanak: {
    name: 'Kanak', scale: 1.05, skin: '#c98a5e', skinDark: '#ae7049', hair: '#2a1a12', hairStyle: 'curls',
    beard: true, glasses: true, top: 'hoodie', shirt: '#2f7a5b', accent: '#f3e3c0', trousers: '#2c3140',
    shoes: '#c8503c', sole: '#f2f2ee', browTilt: -0.05,
  },
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });

// Baked flat normals: facets survive GLB export (a flatShading flag would not).
function facet(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals(); return g;
}
function warp(geo, fn) {
  const p = geo.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  return facet(geo);
}
function mesh(geo, material, name, parent, pos) {
  const m = new THREE.Mesh(geo, material); m.name = name; m.castShadow = m.receiveShadow = true;
  if (pos) m.position.set(...pos); parent.add(m); return m;
}
function group(name, parent, pos) { const g = new THREE.Group(); g.name = name; if (pos) g.position.set(...pos); parent.add(g); return g; }
const limb = (r, len) => new THREE.CapsuleGeometry(r, Math.max(0.001, len - r * 1.1), 6, 18).translate(0, -len / 2, 0);

// Band that follows the torso's rounded corners
function hoop(w, h, d) {
  const g = new RoundedBoxGeometry(w, 0.3, d, 5, 0.12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(-h / 2, Math.min(h / 2, p.getY(i))));
  return facet(g);
}

// Head surface: unit direction -> point on the skull
function skull(d, k = 1) {
  const v = d.clone(), low = Math.max(0, -v.y);
  const taper = 1 - 0.34 * Math.pow(low, 1.7);
  return V(v.x * 0.5 * taper, v.y * 0.52 * (v.y > 0 ? 0.95 : 1.02), v.z * 0.47 * (1 - 0.2 * Math.pow(low, 2))).multiplyScalar(k);
}
const hairline = (d) => {            // lowest hair height for a direction: high in front, low behind
  if (d.z > 0.35) return 0.44 - 0.05 * Math.abs(d.x);
  if (d.z > 0.0) return THREE.MathUtils.lerp(-0.12, 0.40, smooth(0.0, 0.35, d.z));
  return THREE.MathUtils.lerp(-0.12, -0.5, smooth(0, -0.6, d.z) || smooth(0, 0.6, -d.z));
};
function shell(detail, inside, thickness) {
  return warp(new THREE.IcosahedronGeometry(1, detail), (v) => {
    const d = v.clone().normalize();
    const n = hash(Math.round(d.x * 50), Math.round(d.y * 50), Math.round(d.z * 50));
    v.copy(skull(d, inside(d) ? thickness(d) + n * 0.035 : 0.9));
  });
}

function buildHead(c, M, parent) {
  const head = group('head', parent);
  const skullMesh = mesh(warp(new THREE.IcosahedronGeometry(1, 3), (v) => {
    const d = v.clone().normalize();
    v.copy(skull(d, 1 + (hash(Math.round(d.x * 40), Math.round(d.y * 40), Math.round(d.z * 40)) - 0.5) * 0.028));
  }), M.skin, 'skull', head);
  skullMesh.updateMatrixWorld(true);

  const ray = new THREE.Raycaster();
  const front = (x, y) => { ray.set(V(x, y, 2), V(0, 0, -1)); const h = ray.intersectObject(skullMesh)[0]; return h ? h.point.z : 0.4; };
  // tilt = average slope, so features lie on the face instead of on one facet
  const place = (o, x, y, lift) => { o.position.set(x, y, front(x, y) + lift); o.rotation.set(-y * 0.5, x * 1.35, 0); };

  for (const s of [-1, 1]) {
    const ear = mesh(warp(new THREE.IcosahedronGeometry(0.085, 1), (v) => { v.x *= 0.5; v.y *= 1.15; }), M.skinDark, s < 0 ? 'earR' : 'earL', head, [s * 0.495, -0.04, -0.01]);
    ear.rotation.y = s * 0.35;
  }
  const nose = mesh(facet(new THREE.ConeGeometry(0.05, 0.1, 4)), M.skinDark, 'nose', head);
  place(nose, 0, -0.045, 0.012); nose.rotation.x = 0.35;

  // Eyes
  const eyes = {}, brows = {};
  for (const [k, s] of [['R', -1], ['L', 1]]) {
    const e = group('eye' + k, head); place(e, s * 0.165, 0.055, 0.004);
    mesh(new THREE.SphereGeometry(0.05, 20, 14).scale(0.86, 1.22, 0.3), M.eye, 'pupil' + k, e);
    mesh(new THREE.SphereGeometry(0.013, 10, 8).scale(1, 1.2, 0.5), M.white, 'glint' + k, e, [0.014, 0.026, 0.014]);
    eyes[k] = e;
    const b = group('brow' + k, head); place(b, s * 0.17, 0.165, 0.014);
    mesh(new THREE.BoxGeometry(0.125, 0.03, 0.026), M.hair, 'browMesh' + k, b);
    brows[k] = b; b.userData.y = b.position.y; b.userData.s = s; b.userData.ry = b.rotation.y;
  }

  // Mouth: thin line with morph targets, so it also animates in a GLB
  const shape = (w, h, bend) => {
    const g = new THREE.CircleGeometry(1, 28), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i) * h + bend * (x * x) / 0.01; p.setXYZ(i, x, y, -x * x * 1.1); }
    return g;
  };
  const mg = shape(0.075, 0.011, 0);
  mg.morphAttributes.position = [shape(0.062, 0.068, 0), shape(0.1, 0.014, 0.035), shape(0.095, 0.034, 0)].map((g) => g.attributes.position);
  const mouth = mesh(mg, M.mouth, 'mouth', head);
  mouth.morphTargetDictionary = { open: 0, smile: 1, wide: 2 }; mouth.morphTargetInfluences = [0, 0, 0];
  place(mouth, 0, -0.205, 0.012); mouth.rotation.x = 0.36; mouth.castShadow = false;

  // Hair
  if (c.hairStyle === 'quiff') {
    mesh(shell(6, (d) => d.y > hairline(d), (d) => 1.07 + 0.07 * smooth(0.3, 1, d.y)), M.hair, 'hair', head);
    const lump = (x, y, z, sx, sy, sz, rz, rx = 0) => {
      const m = mesh(warp(new THREE.IcosahedronGeometry(1, 1), (v) => { v.multiplyScalar(0.92 + 0.16 * hash(v.x, v.y, v.z)); v.set(v.x * sx, v.y * sy, v.z * sz); }), M.hair, 'quiff', head, [x, y, z]);
      m.rotation.set(rx, 0, rz);
    };
    lump(-0.16, 0.46, 0.27, 0.2, 0.12, 0.19, 0.25, -0.2);
    lump(0.05, 0.5, 0.27, 0.23, 0.14, 0.2, 0.08, -0.25);
    lump(0.24, 0.44, 0.22, 0.17, 0.11, 0.19, -0.4, -0.1);
    lump(0.02, 0.5, 0.02, 0.3, 0.13, 0.27, 0);
  } else {
    mesh(shell(5, (d) => d.y > hairline(d), () => 1.05), M.hair, 'hair', head);
    const N = 92;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996;
      const d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.y < hairline(d) + 0.05) continue;
      const s = 0.088 + 0.035 * hash(i, 1, 2) + 0.025 * Math.max(0, y);
      const m = mesh(facet(new THREE.IcosahedronGeometry(s, 0)), M.hair, 'curl', head, skull(d, 1.1).toArray());
      m.rotation.set(i, i * 1.7, i * 0.6);
    }
  }
  if (c.beard) {
    const inBeard = (d) => {
      if (d.z < -0.16) return false;
      const ax = Math.abs(d.x);
      return d.y < THREE.MathUtils.lerp(-0.56, -0.02, smooth(0.3, 0.88, ax));
    };
    mesh(shell(8, inBeard, () => 1.015), M.hair, 'beard', head);
    const mo = mesh(new THREE.BoxGeometry(0.17, 0.026, 0.025), M.hair, 'moustache', head); place(mo, 0, -0.145, 0.002); mo.rotation.x = 0.26;
  }
  if (c.glasses) {
    const g = group('glasses', head);
    const z = front(0.165, 0.055) + 0.045;
    for (const s of [-1, 1]) {
      const ring = mesh(new THREE.TorusGeometry(0.108, 0.0115, 8, 28), M.frame, 'rim', g, [s * 0.165, 0.045, z]); ring.rotation.y = s * 0.2;
      const pts = [[0.265, z - 0.02], [0.45, 0.34], [0.535, 0]];          // hinge, cheek, ear
      for (let i = 0; i < 2; i++) {
        const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1];
        const arm = mesh(new THREE.BoxGeometry(0.014, 0.02, Math.hypot(dx, dz) + 0.01), M.frame, 'temple', g, [s * (a[0] + b[0]) / 2, 0.06, (a[1] + b[1]) / 2]); arm.rotation.y = Math.atan2(s * dx, dz);
      }
    }
    mesh(new THREE.BoxGeometry(0.12, 0.014, 0.014), M.frame, 'bridge', g, [0, 0.06, z + 0.02]);
  }
  return { head, eyes, brows, mouth };
}

// Hand space: fingers point down -Y, palm faces +Z, thumb on side `t`.
function buildHand(k, M, parent, len) {
  const t = k === 'R' ? -1 : 1;
  const hand = group('hand' + k, parent, [0, -len, 0]);
  mesh(new RoundedBoxGeometry(0.17, 0.16, 0.095, 4, 0.045), M.skin, 'palm' + k, hand, [0, -0.075, 0]);
  const fingers = {};
  ['index', 'middle', 'ring', 'pinky'].forEach((n, i) => {
    const L = [0.074, 0.08, 0.075, 0.06][i], r = 0.0255;
    const a = group(n + k + '1', hand, [t * (0.062 - i * 0.0415), -0.14, 0]); a.rotation.z = t * (0.1 - i * 0.065);
    mesh(limb(r, L), M.skin, n + k + 'a', a);
    const b = group(n + k + '2', a, [0, -L * 0.88, 0]); mesh(limb(r * 0.96, L * 0.85), M.skin, n + k + 'b', b);
    fingers[n] = [a, b];
  });
  const th = group('thumb' + k + '1', hand, [t * 0.075, -0.045, 0.012]);
  mesh(limb(0.031, 0.075), M.skin, 'thumb' + k + 'a', th);
  const th2 = group('thumb' + k + '2', th, [0, -0.064, 0]); mesh(limb(0.029, 0.062), M.skin, 'thumb' + k + 'b', th2);
  fingers.thumb = [th, th2];
  const ball = group('ball' + k, hand, [0, -0.17, 0.092]);
  mesh(new THREE.SphereGeometry(0.075, 24, 18), M.ball, 'ballMesh' + k, ball);
  for (const o of [-0.007, 0.007]) mesh(new THREE.TorusGeometry(0.0745, 0.0032, 6, 36), M.seam, 'seam' + k, ball, [o, 0, 0]).rotation.y = Math.PI / 2;
  return { hand, fingers, ball, t };
}

export const ARM = { upper: 0.33, fore: 0.31, shoulder: [0.4, 0.58, 0] };
const LEG = { hip: 0.66, thigh: 0.29, shin: 0.27 };

export function createCharacter(id) {
  const c = CHARACTERS[id];
  const M = {
    skin: mat(c.skin), skinDark: mat(c.skinDark), hair: mat(c.hair, { roughness: 0.7 }), shirt: mat(c.shirt), accent: mat(c.accent),
    trousers: mat(c.trousers), shoes: mat(c.shoes), sole: mat(c.sole), eye: mat('#08070c', { roughness: 0.25 }),
    white: new THREE.MeshBasicMaterial({ color: '#ffffff' }), mouth: mat('#4a0f18', { roughness: 0.6, side: THREE.DoubleSide }),
    frame: mat('#14141a', { roughness: 0.35 }), ball: mat('#a3161c', { roughness: 0.35 }), seam: mat('#f4ead6'),
  };
  for (const k in M) M[k].name = k;
  const root = new THREE.Group(); root.name = c.name; root.scale.setScalar(c.scale);
  const hips = group('hips', root, [0, LEG.hip, 0]);
  mesh(new RoundedBoxGeometry(0.52, 0.2, 0.34, 4, 0.08), M.trousers, 'pelvis', hips, [0, 0, 0]);
  const torso = group('torso', hips);
  const box = new RoundedBoxGeometry(0.66, 0.7, 0.4, 5, 0.12), bp = box.attributes.position;
  for (let i = 0; i < bp.count; i++) { const f = 0.9 + 0.1 * smooth(-0.35, 0.25, bp.getY(i)); bp.setX(i, bp.getX(i) * f); }
  box.computeVertexNormals();
  mesh(box, M.shirt, 'shirt', torso, [0, 0.36, 0]);
  mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 16), M.skin, 'neck', torso, [0, 0.74, 0]);
  if (c.top === 'tee') {
    mesh(hoop(0.654, 0.075, 0.41), M.accent, 'chestBand', torso, [0, 0.4, 0]);
    mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 24), M.accent, 'collar', torso, [0, 0.705, 0]).rotation.x = Math.PI / 2;
  } else {
    const hood = mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 20), M.shirt, 'hood', torso, [0, 0.7, -0.05]); hood.rotation.x = Math.PI / 2 - 0.25; hood.scale.set(1.12, 1, 0.9);
    mesh(new RoundedBoxGeometry(0.36, 0.17, 0.05, 4, 0.024), M.shirt, 'pocket', torso, [0, 0.19, 0.198]);
    for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.0095, 0.13, 4, 8), M.accent, 'cord', torso, [s * 0.065, 0.5, 0.206]);
    mesh(hoop(0.612, 0.07, 0.4), M.shirt, 'hem', torso, [0, 0.04, 0]);
  }
  const neck = group('neckJoint', torso, [0, 0.76, 0]);
  const H = buildHead(c, M, neck); H.head.position.y = 0.45;

  const arms = {}, legs = {};
  for (const [k, s] of [['R', -1], ['L', 1]]) {
    const sh = group('upperArm' + k, torso, [s * ARM.shoulder[0], ARM.shoulder[1], 0]);
    mesh(limb(0.082, ARM.upper), M.skin, 'upper' + k, sh);
    const sl = c.top === 'tee' ? 0.21 : ARM.upper;
    mesh(limb(0.105, sl + 0.05).translate(0, 0.05, 0), M.shirt, 'sleeve' + k, sh);
    if (c.top === 'tee') mesh(new THREE.CylinderGeometry(0.108, 0.109, 0.035, 20), M.accent, 'sleeveTrim' + k, sh, [0, -0.145, 0]);
    const el = group('foreArm' + k, sh, [0, -ARM.upper, 0]);
    mesh(limb(0.078, ARM.fore), M.skin, 'fore' + k, el);
    if (c.top === 'hoodie') { mesh(limb(0.098, ARM.fore - 0.03), M.shirt, 'sleeveLow' + k, el); mesh(new THREE.CylinderGeometry(0.086, 0.082, 0.05, 20), M.accent, 'cuff' + k, el, [0, -ARM.fore + 0.03, 0]); }
    arms[k] = { s, sh, el, ...buildHand(k, M, el, ARM.fore) };

    const th = group('thigh' + k, hips, [s * 0.15, -0.03, 0]); mesh(limb(0.115, LEG.thigh + 0.04), M.trousers, 'thighMesh' + k, th);
    const kn = group('shin' + k, th, [0, -LEG.thigh, 0]); mesh(limb(0.1, LEG.shin), M.trousers, 'shinMesh' + k, kn);
    const ft = group('foot' + k, kn, [0, -LEG.shin, 0]);
    mesh(new RoundedBoxGeometry(0.19, 0.13, 0.33, 4, 0.055), M.shoes, 'shoe' + k, ft, [0, -0.005, 0.06]);
    mesh(new RoundedBoxGeometry(0.2, 0.035, 0.34, 3, 0.016), M.sole, 'sole' + k, ft, [0, -0.055, 0.06]);
    legs[k] = { th, kn, ft, s };
  }
  const char = { id, config: c, root, hips, torso, neck, arms, legs, materials: M, ...H };
  char.apply = (state, t = 0, opts) => applyState(char, state, t, opts);
  return char;
}

// ---------------------------------------------------------------- animation
const DOWN = V(0, -1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), m4 = new THREE.Matrix4();
function handQuat(aim, palm) {              // aim = finger direction, palm = palm normal, in torso space
  const y = V(...aim).normalize().negate(), z = V(...palm);
  z.addScaledVector(y, -z.dot(y)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1); z.normalize();
  return new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(V().crossVectors(y, z), y, z));
}
function solveArm(a, st) {
  const S = a.sh.position, T = V(...st.hand), d = T.clone().sub(S);
  const max = ARM.upper + ARM.fore - 0.004, len = Math.min(max, Math.max(0.16, d.length())); d.normalize();
  const along = (ARM.upper ** 2 - ARM.fore ** 2 + len ** 2) / (2 * len), out = Math.sqrt(Math.max(0, ARM.upper ** 2 - along ** 2));
  const pole = V(a.s * (st.elbow?.[0] ?? 0.7), st.elbow?.[1] ?? -0.8, st.elbow?.[2] ?? -0.5); pole.addScaledVector(d, -pole.dot(d)).normalize();
  const E = d.clone().multiplyScalar(along).addScaledVector(pole, out);     // elbow, from the shoulder
  a.sh.quaternion.setFromUnitVectors(DOWN, E.clone().normalize());
  const f = d.clone().multiplyScalar(len).sub(E).normalize();
  qa.setFromUnitVectors(DOWN, f);                                          // forearm in torso space
  a.el.quaternion.copy(qb.copy(a.sh.quaternion).invert().multiply(qa));
  a.hand.quaternion.copy(qa.invert().multiply(handQuat(st.aim, st.palm)));
}
function applyState(ch, s, t, { idle = true, talk = 0, open: voice = null } = {}) {
  const br = idle ? Math.sin(t * 2.1 + (ch.id === 'kanak' ? 1.3 : 0)) : 0;
  const sit = s.sit || 0;
  ch.hips.position.y = LEG.hip - sit * 0.5 + br * 0.004;
  ch.torso.rotation.set(s.torso[0], s.torso[1], s.torso[2]);
  ch.torso.scale.set(1, 1 + br * 0.006, 1);
  ch.neck.rotation.set(s.head[0] + br * 0.012 + talk * Math.sin(t * 9) * 0.03, s.head[1], s.head[2]);
  for (const k of ['L', 'R']) {
    const a = ch.arms[k], st = s[k]; solveArm(a, st);
    const F = st.fingers;                                                  // [thumb, index, middle, ring+pinky], 0 open .. 1 curled
    [['index', 1], ['middle', 2], ['ring', 3], ['pinky', 3]].forEach(([n, i]) => { a.fingers[n][0].rotation.x = -1.45 * F[i]; a.fingers[n][1].rotation.x = -1.6 * F[i]; });
    a.fingers.thumb[0].rotation.set(-0.35 - 0.55 * F[0], 0, a.t * (0.85 - 0.75 * F[0])); a.fingers.thumb[1].rotation.set(-0.15, 0, -a.t * 0.9 * F[0]);
    a.ball.scale.setScalar(Math.max(0.0001, st.ball || 0)); a.ball.visible = (st.ball || 0) > 0.02;
    const l = ch.legs[k]; l.th.rotation.set(-1.45 * sit, l.s * 0.06, l.s * (0.03 + 0.12 * sit)); l.kn.rotation.x = 1.25 * sit; l.ft.rotation.x = 0.2 * sit;
  }
  // blink: 3 frames shut-ish at 30 fps, as measured in the reference
  const phase = (t + (ch.id === 'kanak' ? 1.7 : 0)) % 3.4, blink = idle && phase < 0.13 ? Math.sin((phase / 0.13) * Math.PI) : 0;
  const open = Math.max(0.06, (s.eye ?? 1) * (1 - blink));
  for (const k of ['L', 'R']) { ch.eyes[k].scale.y = open; const b = ch.brows[k]; b.position.y = b.userData.y + s.brow[0] * 0.05 - blink * 0.008; b.rotation.z = b.userData.s * (s.brow[1] * 0.4 + ch.config.browTilt); }
  const yap = voice !== null ? voice * 0.95 : talk * (0.5 + 0.5 * Math.sin(t * 19)) * (0.65 + 0.35 * Math.sin(t * 7.3)), m = ch.mouth.morphTargetInfluences;
  m[0] = Math.min(1, s.mouth[0] + yap * 0.9); m[1] = s.mouth[1] * (1 - 0.6 * m[0]); m[2] = s.mouth[2];
}
