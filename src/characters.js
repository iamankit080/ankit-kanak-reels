// Low-poly characters for the reel. Edit CHARACTERS to change a look; every shot,
// sheet and GLB is built from this one file, so the character cannot drift.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const CHARACTERS = {
  // Looks are stylised from one front photo; shoes and the back of the clothes are guesses.
  ankit: {
    name: 'Ankit', scale: 1, skin: '#c98f66', skinDark: '#b0764f', hair: '#15110f', fade: '#4d382c', stubble: '#6b4a37',
    face: { w: 1.0, taper: 0.25, h: 1.0 }, hairStyle: 'sweep', goatee: true, brow: [0.12, 0.028], nose: 1,
    frame: '#0d0e14', rim: [0.134, 0.0165, 1.03, 0.96], outfit: 'denim', shirt: '#1d2a44', inner: '#101116', accent: '#b98a55', metal: '#b9bcc4',
    collar: '#12141c', open: [0.035, 0.12], trousers: '#1b1e29', shoes: '#5d5a50', sole: '#e8e4d8', browTilt: 0.02,
  },
  kanak: {
    name: 'Kanak', scale: 1.03, skin: '#c08457', skinDark: '#a56c44', hair: '#17110e', fade: '#3a281f', stubble: '#3d2a20',
    face: { w: 0.94, taper: 0.27, h: 1.05 }, hairStyle: 'waves', goatee: false, brow: [0.135, 0.042], nose: 1.15,
    frame: '#3b3632', rim: [0.132, 0.0085, 1.05, 0.93], outfit: 'overshirt', shirt: '#e6d8bd', inner: '#0f0f12', accent: '#c9a552', metal: '#cdbb95',
    collar: '#e6d8bd', open: [0.13, 0.17], trousers: '#76859a', shoes: '#eeeeea', sole: '#c9c6bd', browTilt: -0.02, watch: true,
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

// Head surface: unit direction -> point on the skull. SH is the face shape of the character being built.
let SH = { w: 1, taper: 0.34, h: 1 };
function skull(d, k = 1) {
  const v = d.clone(), low = Math.max(0, -v.y);
  const taper = 1 - SH.taper * Math.pow(low, 1.9);
  return V(v.x * 0.5 * SH.w * taper, v.y * 0.52 * SH.h * (v.y > 0 ? 0.95 : 1.02), v.z * 0.47 * (1 - 0.18 * Math.pow(low, 2))).multiplyScalar(k);
}
// Lowest hair height for a direction. `front` = forehead line, `side` = at the temple
const lineAt = (front, side, back) => (d) => {
  if (d.z > 0.42) return front;
  if (d.z > -0.05) return THREE.MathUtils.lerp(side, front, smooth(-0.05, 0.42, d.z));
  return THREE.MathUtils.lerp(side, back, smooth(0.05, 0.65, -d.z));
};
const both = (a, b) => (d) => a(d) && b(d);
function shell(detail, inside, thickness) {
  return warp(new THREE.IcosahedronGeometry(1, detail), (v) => {
    const d = v.clone().normalize();
    const n = hash(Math.round(d.x * 50), Math.round(d.y * 50), Math.round(d.z * 50));
    v.copy(skull(d, inside(d) ? thickness(d) + n * 0.035 : 0.9));
  });
}

function buildHead(c, M, parent) {
  SH = c.face;
  const head = group('head', parent);
  const skullMesh = mesh(warp(new THREE.IcosahedronGeometry(1, 4), (v) => {
    const d = v.clone().normalize();
    v.copy(skull(d, 1 + (hash(Math.round(d.x * 40), Math.round(d.y * 40), Math.round(d.z * 40)) - 0.5) * 0.02));
  }), M.skin, 'skull', head);
  skullMesh.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const front = (x, y) => { ray.set(V(x, y, 2), V(0, 0, -1)); const h = ray.intersectObject(skullMesh)[0]; return h ? h.point.z : 0.4; };
  const place = (o, x, y, lift) => { o.position.set(x, y, front(x, y) + lift); o.rotation.set(-y * 0.5, x * 1.35, 0); };

  for (const s of [-1, 1]) {
    const ear = mesh(warp(new THREE.IcosahedronGeometry(0.1, 1), (v) => { v.x *= 0.45; v.y *= 1.2; v.z *= 0.8; }), M.skinDark, s < 0 ? 'earR' : 'earL', head, [s * 0.505 * c.face.w, -0.02, -0.02]);
    ear.rotation.y = s * 0.45;
  }
  const n = c.nose, nose = mesh(warp(new THREE.ConeGeometry(0.062 * n, 0.17, 5), (v) => { if (v.y < 0) v.z += 0.02; v.z *= 0.95; }), M.skinDark, 'nose', head);
  place(nose, 0, -0.045, 0.004); nose.rotation.x = 0.16;

  // Eyes and brows
  const eyes = {}, brows = {};
  for (const [k, s] of [['R', -1], ['L', 1]]) {
    const e = group('eye' + k, head); place(e, s * 0.172, 0.055, 0.004);
    mesh(new THREE.SphereGeometry(0.044, 20, 14).scale(0.9, 1.15, 0.3), M.eye, 'pupil' + k, e);
    mesh(new THREE.SphereGeometry(0.0125, 10, 8).scale(1, 1.2, 0.5), M.white, 'glint' + k, e, [0.013, 0.022, 0.013]);
    eyes[k] = e;
    const b = group('brow' + k, head); place(b, s * 0.178, 0.212, 0.012);
    mesh(warp(new THREE.BoxGeometry(c.brow[0], c.brow[1], 0.026, 3, 1, 1), (v) => { const u = (v.x * s) / c.brow[0] + 0.5; v.y = v.y * (1 - 0.45 * u) + 0.012 * Math.sin(u * 3); }), M.hair, 'browMesh' + k, b);
    brows[k] = b; b.userData.y = b.position.y; b.userData.s = s;
  }

  // Mouth: morph targets, so it also animates in a GLB. grin = open crescent with teeth
  const shape = (w, top, low, bend) => {
    const g = new THREE.CircleGeometry(1, 32), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i); p.setXYZ(i, x, y * (y > 0 ? top : low) + bend * (x * x) / 0.01, -x * x * 1.1); }
    return g;
  };
  const morph = (base, list, name, m, lift) => {
    base.morphAttributes.position = list.map((g) => g.attributes.position);
    const o = mesh(base, m, name, head); o.morphTargetDictionary = { open: 0, smile: 1, wide: 2, grin: 3 }; o.morphTargetInfluences = [0, 0, 0, 0];
    place(o, 0, -0.215, lift); o.rotation.x = 0.34; o.castShadow = false; return o;
  };
  const mouth = morph(shape(0.078, 0.011, 0.011, 0), [shape(0.062, 0.05, 0.06, 0), shape(0.1, 0.012, 0.014, 0.03), shape(0.095, 0.034, 0.034, 0), shape(0.125, 0.012, 0.075, 0.02)], 'mouth', M.mouth, 0.013);
  const nil = () => shape(0.001, 0.0001, 0.0001, 0);
  const teeth = morph(nil(), [nil(), nil(), nil(), shape(0.105, 0.004, 0.034, 0.021)], 'teeth', M.teeth, 0.0175);

  // Hair: a faded lower layer, a fuller top layer, then loose locks
  const lock = (name, x, y, z, sx, sy, sz, rx, ry, rz) => {
    const m = mesh(warp(new THREE.IcosahedronGeometry(1, 1), (v) => { v.multiplyScalar(0.9 + 0.2 * hash(v.x + x, v.y, v.z + z)); v.set(v.x * sx, v.y * sy, v.z * sz); }), M.hair, name, head, [x, y, z]);
    m.rotation.set(rx, ry, rz); return m;
  };
  if (c.hairStyle === 'sweep') {
    const low = lineAt(0.6, -0.02, -0.42), high = lineAt(0.6, 0.3, 0.0);
    mesh(shell(7, (d) => d.y > low(d), () => 1.012), M.fade, 'hairFade', head);
    mesh(shell(6, (d) => d.y > high(d), (d) => 1.03 + 0.07 * smooth(0.3, 0.8, d.y)), M.hair, 'hair', head);
    // short locks combed across towards his left
    for (let i = 0; i < 7; i++) { const u = i / 6; lock('lock', -0.24 + u * 0.5, 0.43 + 0.055 * Math.sin(u * 2.6) + u * 0.015, 0.25 - 0.09 * Math.abs(u - 0.45), 0.105, 0.05 + 0.018 * u, 0.13, -0.35, -0.35, 0.28 - u * 0.35); }
    for (let i = 0; i < 5; i++) lock('lock', -0.2 + i * 0.1, 0.51, 0.06, 0.12, 0.05, 0.16, 0, -0.3, 0.2 - i * 0.1);
    lock('lock', 0.29, 0.43, 0.2, 0.07, 0.05, 0.1, -0.3, 0.3, 0.5);
  } else {
    const low = lineAt(0.5, -0.06, -0.48), high = lineAt(0.5, 0.2, -0.1);
    mesh(shell(7, (d) => d.y > low(d), () => 1.02), M.fade, 'hairFade', head);
    mesh(shell(6, (d) => d.y > high(d), (d) => 1.05 + 0.07 * smooth(0.2, 0.8, d.y)), M.hair, 'hair', head);
    // wavy top with volume, spilling a little over his right temple
    for (let i = 0; i < 46; i++) {
      const y = 1 - (i / 45) * 0.6, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = V(Math.cos(a) * q, y, Math.sin(a) * q);
      if (d.y < high(d) + 0.06) continue;
      const p = skull(d, 1.105), z = 0.088 + 0.025 * hash(i, 3, 1), m = lock('wave', p.x, p.y, p.z, z * 1.6, z * 0.6, z * 0.85, 0, 0, 0);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.5 + 0.5 * Math.sin(i * 1.7)));   // lie flat, combed one way
    }
    for (const [x, y, z, w] of [[-0.29, 0.3, 0.3, 0.068], [-0.35, 0.245, 0.23, 0.05], [-0.19, 0.345, 0.38, 0.075], [-0.06, 0.375, 0.41, 0.075], [0.08, 0.385, 0.4, 0.075], [0.21, 0.36, 0.36, 0.07]]) lock('wave', x * c.face.w, y, z, w * 1.3, w * 0.75, w * 0.8, 0.3, x, x * -1.2 + 0.2);
  }

  // Beard: jaw layer up to the sideburns, then moustache (and Ankit's darker chin)
  const jaw = (d) => d.z > -0.12 && d.y < THREE.MathUtils.lerp(-0.66, 0.02, smooth(c.goatee ? 0.5 : 0.42, 0.95, Math.abs(d.x)));
  mesh(shell(10, jaw, () => 1.014), M.stubble, 'beard', head);
  if (c.goatee) mesh(shell(12, (d) => d.z > 0.2 && d.y < -0.6 && Math.abs(d.x) < 0.4, () => 1.045), M.hair, 'chinBeard', head);
  else mesh(shell(12, (d) => d.z > 0 && d.y < -0.68 && Math.abs(d.x) < 0.5, () => 1.045), M.hair, 'chinBeard', head);
  for (const s of [-1, 1]) {
    const a = mesh(warp(new THREE.BoxGeometry(0.1, c.goatee ? 0.024 : 0.031, 0.026, 3, 1, 1), (v) => { v.y -= 1.6 * v.x * v.x * (v.x * s > 0 ? 1 : 0.2); }), M.hair, 'moustache', head);
    place(a, s * 0.054, -0.152, 0.004); a.rotation.x = 0.26; a.rotation.z = -s * 0.16;
    const e = mesh(new THREE.BoxGeometry(0.02, c.goatee ? 0.05 : 0.042, 0.018), M.hair, 'moustacheEnd', head); place(e, s * 0.112, -0.182, 0.001); e.rotation.x = 0.3; e.rotation.z = s * 0.5;
  }

  // Glasses
  const [R0, tube, gx, gy] = c.rim, g = group('glasses', head), z = front(0.172, 0.055) + 0.055;
  for (const s of [-1, 1]) {
    const ring = mesh(new THREE.TorusGeometry(R0, tube, 8, 30).scale(gx, gy, 1), M.frame, 'rim', g, [s * 0.172, 0.045, z]); ring.rotation.y = s * 0.2;
    const pts = [[0.302, z - 0.03], [0.465 * c.face.w, 0.32], [0.535 * c.face.w, 0]];
    for (let i = 0; i < 2; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = mesh(new THREE.BoxGeometry(tube * 1.4, tube * 2, Math.hypot(dx, dz) + 0.01), M.frame, 'temple', g, [s * (a[0] + b[0]) / 2, 0.075, (a[1] + b[1]) / 2]); t.rotation.y = Math.atan2(s * dx, dz); }
  }
  mesh(new THREE.BoxGeometry(0.085, tube * 1.7, tube * 1.7), M.frame, 'bridge', g, [0, 0.075, z + 0.022]);
  return { head, eyes, brows, mouth, teeth };
}

// Open jacket: a rounded box whose front is parted to `open` = half gap [bottom, top]
function jacketShell(w, h, d, rad, open) {
  const src = new THREE.BoxGeometry(w, h, d, 16, 14, 10).toNonIndexed(), p = src.attributes.position, out = [];
  const hw = w / 2, hh = h / 2, hd = d / 2, v = V(), q = V();
  for (let i = 0; i < p.count; i += 3) {
    let cx = 0, front = true; for (let k = 0; k < 3; k++) { cx += p.getX(i + k); front = front && p.getZ(i + k) > hd - 1e-4; }
    for (let k = 0; k < 3; k++) {
      v.fromBufferAttribute(p, i + k);
      if (front) { const s = Math.sign(cx), u = Math.abs(v.x) / hw, o = open[0] + (open[1] - open[0]) * smooth(-hh * 0.4, hh, v.y); v.x = s * (o + u * (hw - o)); }
      q.set(Math.max(-hw + rad, Math.min(hw - rad, v.x)), Math.max(-hh + rad * 0.35, Math.min(hh - rad, v.y)), Math.max(-hd + rad, Math.min(hd - rad, v.z)));
      const n = v.clone().sub(q); if (n.lengthSq() > 1e-9) v.copy(q).add(n.multiplyScalar(Math.min(1, rad / n.length())));
      v.x *= 0.9 + 0.1 * smooth(-0.35, 0.25, v.y); out.push(v.x, v.y, v.z);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((out.length / 3) * 2), 2));
  const m = mergeVertices((g.deleteAttribute('uv'), g), 1e-4); m.computeVertexNormals(); return m;
}
function buildOutfit(c, M, torso) {
  const D = 0.445, W = 0.715, zf = D / 2 + 0.004, denim = c.outfit === 'denim';
  mesh(jacketShell(W, 0.74, D, 0.13, c.open), M.shirt, 'jacket', torso, [0, 0.355, 0]);
  const gap = (y) => c.open[0] + (c.open[1] - c.open[0]) * smooth(-0.148, 0.37, y - 0.355);
  const strip = (w, h, m, name, x, y, rz = 0, z = zf) => { const o = mesh(new THREE.BoxGeometry(w, h, 0.01), m, name, torso, [x, y, z]); o.rotation.z = rz; return o; };
  // collar: stand at the back, two folded leaves in front
  mesh(new THREE.CylinderGeometry(0.2, 0.235, 0.12, 20, 1, true, 0.95, Math.PI * 2 - 1.9), M.collar, 'collarBack', torso, [0, 0.735, -0.01]);
  for (const s of [-1, 1]) {
    const leaf = mesh(warp(new THREE.BoxGeometry(0.15, denim ? 0.13 : 0.17, 0.028, 2, 2, 1), (v) => { if (v.y < 0) v.x += s * 0.035; else v.x *= 0.8; }), M.collar, 'collarLeaf', torso, [s * 0.2, denim ? 0.685 : 0.675, 0.185]);
    leaf.rotation.set(-0.42, s * 0.42, s * 0.5);
    for (let i = 0; i < 6; i++) { const y = 0.05 + i * 0.09; strip(denim ? 0.006 : 0.005, 0.095, denim ? M.accent : M.metal, 'placketStitch', s * (gap(y) * 0.95 + 0.045), y); }
    const px = s * 0.225;                                                  // chest pockets
    if (denim) { strip(0.14, 0.05, M.shirt, 'pocketFlap', px, 0.475, 0, zf + 0.006); for (const [w, h, x, y] of [[0.14, 0.006, 0, 0.45], [0.14, 0.006, 0, 0.5], [0.006, 0.17, -0.066, 0.365], [0.006, 0.17, 0.066, 0.365]]) strip(w, h, M.accent, 'stitch', px + x * (y < 0.4 ? 0.7 : 1), y, y < 0.4 ? Math.sign(x) * -0.12 : 0, zf + 0.012); strip(0.2, 0.007, M.accent, 'yoke', s * 0.215, 0.545); }
    else { strip(0.13, 0.13, M.shirt, 'pocket', px + s * 0.01, 0.4, 0, zf + 0.005); strip(0.13, 0.006, M.metal, 'stitch', px + s * 0.01, 0.462, 0, zf + 0.012); }
    const pb = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.metal, 'pocketButton', torso, [px + (denim ? 0 : s * 0.01), denim ? 0.468 : 0.44, zf + 0.016]); pb.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 4; i++) { const y = 0.09 + i * 0.125, b = mesh(new THREE.CylinderGeometry(denim ? 0.0165 : 0.012, denim ? 0.0165 : 0.012, 0.014, 14), M.metal, 'button', torso, [gap(y) * 0.95 + 0.022, y, zf + 0.004]); b.rotation.x = Math.PI / 2; }
  // back seams
  strip(denim ? 0.5 : 0.52, 0.007, denim ? M.accent : M.metal, 'backYoke', 0, 0.52, 0, -zf);
  if (denim) for (const s of [-1, 1]) strip(0.006, 0.42, M.accent, 'backSeam', s * 0.13, 0.3, s * 0.12, -zf);
  if (denim) for (const [y, z] of [[0.045, zf], [0.045, -zf]]) for (const s of z > 0 ? [-1, 1] : [0]) strip(s ? 0.23 : 0.5, 0.007, M.accent, 'hemStitch', s * 0.18, y, 0, z);
  if (!denim) {                                                            // gold leaf print on the tee
    mesh(new THREE.BoxGeometry(0.19, 0.105, 0.01), M.accent, 'print', torso, [0, 0.42, 0.2]);
    for (let i = 0; i < 6; i++) { const l = mesh(new THREE.SphereGeometry(0.022, 8, 6).scale(1.2, 0.62, 0.2), M.inner, 'printLeaf', torso, [-0.062 + (i % 3) * 0.062, 0.398 + (i > 2 ? 0.046 : 0), 0.206]); l.rotation.z = i % 2 ? 0.7 : -0.6; }
  }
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
  let bat = null;
  if (k === 'R') {                       // blade runs out past the thumb, as in a real grip
    bat = group('bat', hand, [0, -0.115, 0.06]);
    mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.36, 12), M.grip, 'batHandle', bat, [0.03, 0, 0]).rotation.z = Math.PI / 2;
    mesh(new RoundedBoxGeometry(0.56, 0.135, 0.05, 3, 0.02), M.wood, 'batBlade', bat, [-0.42, 0, 0]);
  }
  return { hand, fingers, ball, bat, t };
}

export const ARM = { upper: 0.33, fore: 0.31, shoulder: [0.4, 0.58, 0] };
const LEG = { hip: 0.66, thigh: 0.29, shin: 0.27 };

export function createCharacter(id) {
  const c = CHARACTERS[id];
  const M = {
    skin: mat(c.skin), skinDark: mat(c.skinDark), hair: mat(c.hair, { roughness: 0.7 }), shirt: mat(c.shirt, { side: THREE.DoubleSide }), collar: mat(c.collar, { side: THREE.DoubleSide }), inner: mat(c.inner), fade: mat(c.fade), stubble: mat(c.stubble), metal: mat(c.metal, { roughness: 0.4 }), wood: mat('#d9b27a'), grip: mat('#20242e'), accent: mat(c.accent),
    trousers: mat(c.trousers), shoes: mat(c.shoes), sole: mat(c.sole), eye: mat('#08070c', { roughness: 0.25 }),
    white: new THREE.MeshBasicMaterial({ color: '#ffffff' }), mouth: mat('#4a0f18', { roughness: 0.6, side: THREE.DoubleSide }),
    teeth: mat('#f4efe6', { roughness: 0.4, side: THREE.DoubleSide }), frame: mat(c.frame, { roughness: 0.35 }), ball: mat('#a3161c', { roughness: 0.35 }), seam: mat('#f4ead6'),
  };
  for (const k in M) M[k].name = k;
  const root = new THREE.Group(); root.name = c.name; root.scale.setScalar(c.scale);
  const hips = group('hips', root, [0, LEG.hip, 0]);
  mesh(new RoundedBoxGeometry(0.52, 0.2, 0.34, 4, 0.08), M.trousers, 'pelvis', hips, [0, 0, 0]);
  const torso = group('torso', hips);
  const box = new RoundedBoxGeometry(0.66, 0.7, 0.4, 5, 0.12), bp = box.attributes.position;
  for (let i = 0; i < bp.count; i++) { const f = 0.9 + 0.1 * smooth(-0.35, 0.25, bp.getY(i)); bp.setX(i, bp.getX(i) * f); }
  box.computeVertexNormals();
  mesh(box, M.inner, 'tee', torso, [0, 0.36, 0]);
  mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 16), M.skin, 'neck', torso, [0, 0.74, 0]);
  buildOutfit(c, M, torso);
  const neck = group('neckJoint', torso, [0, 0.76, 0]);
  const H = buildHead(c, M, neck); H.head.position.y = 0.45;

  const arms = {}, legs = {};
  for (const [k, s] of [['R', -1], ['L', 1]]) {
    const sh = group('upperArm' + k, torso, [s * ARM.shoulder[0], ARM.shoulder[1], 0]);
    mesh(limb(0.082, ARM.upper), M.skin, 'upper' + k, sh);
    mesh(limb(0.108, ARM.upper + 0.05).translate(0, 0.05, 0), M.shirt, 'sleeve' + k, sh);
    const el = group('foreArm' + k, sh, [0, -ARM.upper, 0]), denim = c.outfit === 'denim', end = denim ? ARM.fore - 0.02 : 0.17;
    mesh(limb(0.074, ARM.fore), M.skin, 'fore' + k, el);
    mesh(limb(0.1, end + 0.03), M.shirt, 'sleeveLow' + k, el);
    mesh(new THREE.CylinderGeometry(denim ? 0.098 : 0.106, denim ? 0.093 : 0.106, denim ? 0.07 : 0.075, 22), M.shirt, 'cuff' + k, el, [0, -end + 0.01, 0]);
    if (denim) { for (const y of [0.04, -0.018]) mesh(new THREE.TorusGeometry(0.0965, 0.003, 5, 26), M.accent, 'cuffStitch' + k, el, [0, -end + y, 0]).rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.014, 10, 8), M.metal, 'cuffButton' + k, el, [s * 0.094, -end + 0.012, 0.02]); mesh(new THREE.TorusGeometry(0.109, 0.003, 5, 26), M.accent, 'armSeam' + k, sh, [0, -0.06, 0]).rotation.x = Math.PI / 2; }
    if (c.watch && k === 'L') { mesh(new THREE.CylinderGeometry(0.082, 0.08, 0.034, 22), M.frame, 'watchStrap', el, [0, -ARM.fore + 0.035, 0]); const f = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 18), M.eye, 'watchFace', el, [0.082, -ARM.fore + 0.035, 0]); f.rotation.z = Math.PI / 2; }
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
// Puts the lowest part of the body on the floor, whatever the pose; lift raises it from there
const FOOT = [[-0.09, -0.0725, 0.22], [0.09, -0.0725, 0.22], [-0.09, -0.0725, -0.1], [0.09, -0.0725, -0.1]].map((p) => V(...p));
const SEAT = [[-0.24, -0.1, -0.15], [0.24, -0.1, -0.15], [0, -0.1, 0.15]].map((p) => V(...p)), PALM = [V(0, -0.27, 0), V(0, -0.08, 0.05), V(0, 0, -0.07)], ELBOW = [V(0, 0, -0.1)];
const HEAD = [V(0, 0.6, 0), V(0, 0, -0.5), V(0, 0, 0.5), V(0.5, 0, 0), V(-0.5, 0, 0)], BACK = [V(-0.3, 0.55, -0.22), V(0.3, 0.55, -0.22), V(0, 0.1, -0.22), V(0, 0.55, 0.22)], pt = new THREE.Vector3();
function ground(ch, lift) {
  ch.hips.position.y = 0; ch.root.updateWorldMatrix(true, true);
  let low = Infinity; const see = (o, list) => { for (const p of list) low = Math.min(low, pt.copy(p).applyMatrix4(o.matrixWorld).y); };
  see(ch.hips, SEAT); see(ch.head, HEAD); see(ch.torso, BACK);
  for (const k of ['L', 'R']) { see(ch.legs[k].ft, FOOT); see(ch.arms[k].hand, PALM); see(ch.arms[k].el, ELBOW); }
  ch.hips.position.y = (ch.root.getWorldPosition(pt).y - low) / ch.root.scale.y + lift;
}
function applyState(ch, s, t, { idle = true, talk = 0, open: voice = null } = {}) {
  const br = idle ? Math.sin(t * 2.1 + (ch.id === 'kanak' ? 1.3 : 0)) : 0;
  const sit = s.sit || 0, root = s.root || [0, 0, 0];
  ch.hips.rotation.set(root[0], root[1], root[2], 'YXZ');
  ch.torso.rotation.set(s.torso[0], s.torso[1], s.torso[2]);
  ch.torso.scale.set(1, 1 + br * 0.006, 1);
  ch.neck.rotation.set(s.head[0] + br * 0.012 + talk * Math.sin(t * 9) * 0.03, s.head[1], s.head[2]);
  for (const k of ['L', 'R']) {
    const a = ch.arms[k], st = s[k]; solveArm(a, st);
    const F = st.fingers;                                                  // [thumb, index, middle, ring+pinky], 0 open .. 1 curled
    [['index', 1], ['middle', 2], ['ring', 3], ['pinky', 3]].forEach(([n, i]) => { a.fingers[n][0].rotation.x = -1.45 * F[i]; a.fingers[n][1].rotation.x = -1.6 * F[i]; });
    a.fingers.thumb[0].rotation.set(-0.35 - 0.55 * F[0], 0, a.t * (0.85 - 0.75 * F[0])); a.fingers.thumb[1].rotation.set(-0.15, 0, -a.t * 0.9 * F[0]);
    a.ball.scale.setScalar(Math.max(0.0001, st.ball || 0)); a.ball.visible = (st.ball || 0) > 0.02;
    if (a.bat) { a.bat.scale.setScalar(Math.max(0.0001, s.bat || 0)); a.bat.visible = (s.bat || 0) > 0.02; }
    // legs: [swing forward, spread, knee bend, ankle]
    const l = ch.legs[k], g = s.legs ? s.legs[k] : [0, 0.03, 0, 0];
    l.th.rotation.set(-g[0] - 1.45 * sit, l.s * 0.06, l.s * (g[1] + 0.12 * sit)); l.kn.rotation.x = g[2] + 1.25 * sit; l.ft.rotation.x = g[3] + 0.2 * sit;
  }
  ground(ch, (s.lift || 0) + br * 0.004);
  // blink: 3 frames shut-ish at 30 fps, as measured in the reference
  const phase = (t + (ch.id === 'kanak' ? 1.7 : 0)) % 3.4, blink = idle && phase < 0.13 ? Math.sin((phase / 0.13) * Math.PI) : 0;
  const open = Math.max(0.06, (s.eye ?? 1) * (1 - blink));
  for (const k of ['L', 'R']) { ch.eyes[k].scale.y = k === 'L' ? Math.max(0.06, open * (1 - (s.wink || 0))) : open; const b = ch.brows[k]; b.position.y = b.userData.y + s.brow[0] * 0.05 - blink * 0.008; b.rotation.z = b.userData.s * (-s.brow[1] * 0.4 + ch.config.browTilt); }
  const yap = voice !== null ? voice * 0.95 : talk * (0.5 + 0.5 * Math.sin(t * 19)) * (0.65 + 0.35 * Math.sin(t * 7.3)), m = ch.mouth.morphTargetInfluences;
  m[0] = Math.min(1, s.mouth[0] + yap * 0.9); m[1] = s.mouth[1] * (1 - 0.6 * m[0]); m[2] = s.mouth[2];
  const grin = s.mouth[3] || 0; m[3] = grin; if (grin) { m[0] *= 1 - 0.6 * grin; m[1] *= 1 - grin; } ch.teeth.morphTargetInfluences[3] = grin;
}
