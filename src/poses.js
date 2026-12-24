// Hand positions are in torso space: x = character's left(+)/right(-), y = up from the hips, z = forward.
// aim = where fingers point, palm = where the palm faces, fingers = [thumb, index, middle, ring+pinky] 0 open..1 curled.
const RELAX = [0.35, 0.3, 0.35, 0.4], FIST = [0.85, 1, 1, 1], OPEN = [0, 0.05, 0.05, 0.08], POINT = [0.8, 0, 1, 1], GRIP = [0.5, 0.42, 0.42, 0.85];
const mir = (h) => ({ ...h, hand: [-h.hand[0], h.hand[1], h.hand[2]], aim: [-h.aim[0], h.aim[1], h.aim[2]], palm: [-h.palm[0], h.palm[1], h.palm[2]] });
const H = (hand, aim, palm, fingers, ball = 0, elbow = [0.7, -0.8, -0.5]) => ({ hand, aim, palm, fingers, ball, elbow });
const down = H([-0.52, -0.01, 0.09], [0, -1, 0.12], [1, 0, 0.15], RELAX);
// leg = [swing forward, spread, knee bend, ankle]; the ankle defaults to whatever keeps the shoe flat
const leg = (swing = 0, spread = 0.03, knee = 0, ankle = swing - knee) => [swing, spread, knee, ankle];
// root = [pitch, yaw, roll] of the whole body, lift = height off the floor, bat = 1 puts a bat in the right hand
const P = (o) => ({ head: [0, 0, 0], torso: [0, 0, 0], root: [0, 0, 0], lift: 0, sit: 0, eye: 1, wink: 0, bat: 0, brow: [0, 0], ...o, mouth: [...(o.mouth || []), 0, 0, 0, 0].slice(0, 4), legs: { R: leg(), L: leg(), ...o.legs }, R: o.R || down, L: mir(o.L || down) });
// The same pose, left and right swapped
const flip = (p) => ({ ...p, head: [p.head[0], -p.head[1], -p.head[2]], torso: [p.torso[0], -p.torso[1], -p.torso[2]], root: [p.root[0], -p.root[1], -p.root[2]], legs: { R: p.legs.L, L: p.legs.R }, R: mir(p.L), L: mir(p.R) });
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Two hands on a bat: `at` = right hand, `blade` = where the bat points, `palm` = where the right palm faces
function batHands(at, blade, palm) {
  const n = Math.hypot(...blade), b = blade.map((v) => v / n), top = at.map((v, i) => v - b[i] * 0.15), m = (v) => [-v[0], v[1], v[2]], back = palm.map((v) => -v);
  return { bat: 1, R: H(at, cross(palm, b), palm, [0.7, 0.8, 0.8, 0.8], 0, [0.8, -0.5, -0.3]), L: H(m(top), cross(m(back), m(b)), m(back), [0.7, 0.8, 0.8, 0.8], 0, [0.8, -0.5, -0.3]) };
}

export const POSES = {
  rest: P({ mouth: [0, 0.35, 0] }),
  apose: P({ R: H([-0.67, 0.07, 0.03], [-0.42, -0.9, 0], [0.5, -0.4, 0.6], OPEN), L: H([-0.67, 0.07, 0.03], [-0.42, -0.9, 0], [0.5, -0.4, 0.6], OPEN) }),
  ask: P({ head: [-0.04, 0, 0.1], brow: [0.7, 0.35], R: H([-0.68, 0.36, 0.42], [-0.45, 0.25, 0.85], [0.1, 1, -0.2], OPEN), L: H([-0.68, 0.36, 0.42], [-0.45, 0.25, 0.85], [0.1, 1, -0.2], OPEN) }),
  explain: P({ head: [0.02, 0, -0.06], brow: [0.3, 0], mouth: [0, 0.4, 0], R: H([-0.56, 0.5, 0.44], [-0.25, 0.75, 0.6], [0.45, 0.35, 0.8], OPEN) }),
  doubt: P({ head: [0.04, 0.1, -0.16], brow: [0.25, -0.6], eye: 0.75, R: H([-0.7, 0.3, 0.4], [-0.5, 0.15, 0.85], [0.1, 1, 0], RELAX) }),
  think: P({ head: [0.06, 0.12, 0.1], brow: [0.45, 0.2], eye: 0.85, R: H([-0.24, 0.52, 0.5], [0.25, 0.95, -0.05], [0.3, 0.1, -1], [0.1, 0.15, 1, 1]), L: H([0.1, 0.2, 0.34], [1, 0.05, 0.1], [0, 0.2, -1], RELAX) }),
  point: P({ head: [0, 0, -0.05], brow: [0.1, -0.3], R: H([-0.48, 0.62, 0.52], [-0.05, 0.12, 1], [1, 0, 0], POINT) }),
  yorker: P({ head: [-0.08, 0, 0.08], torso: [-0.08, 0.12, 0.1], brow: [0.2, -0.6], mouth: [0, 0.2, 0.5], R: H([-0.56, 1.17, 0.1], [0.05, 0.95, 0.25], [0.1, -0.25, 1], GRIP, 1, [1, 0, 0]), L: H([-0.6, 0.62, 0.46], [-0.2, 0.3, 1], [0.3, -0.6, 0.3], OPEN) }),
  slower: P({ head: [0.08, -0.12, -0.08], brow: [0.6, 0.1], mouth: [0, 1, 0], R: H([-0.42, 0.52, 0.5], [0.1, 0.96, 0.15], [0.15, 0, 1], GRIP, 1) }),
  proof: P({ head: [-0.02, 0, 0.05], brow: [0.6, 0], mouth: [0, 0.8, 0], R: H([-0.6, 0.68, 0.34], [0, 1, 0.1], [0.2, 0, 1], POINT) }),
  surprised: P({ head: [-0.1, 0, 0], torso: [-0.05, 0, 0], brow: [1, 0.3], eye: 1.18, mouth: [1, 0, 0], R: H([-0.66, 0.62, 0.36], [-0.15, 1, 0.1], [0.2, 0, 1], OPEN), L: H([-0.66, 0.62, 0.36], [-0.15, 1, 0.1], [0.2, 0, 1], OPEN) }),
  controlHold: P({ head: [0.05, 0, 0.04], brow: [0.1, -0.35], eye: 0.92, R: H([-0.4, 0.62, 0.48], [0.1, 0.96, 0.15], [0.15, 0, 1], GRIP, 1), L: H([-0.4, 0.3, 0.46], [0.45, 0.05, 0.9], [0, 1, 0], OPEN) }),
  controlPress: P({ head: [0.16, 0, 0.02], brow: [0, -0.5], eye: 0.85, R: H([-0.34, 0.4, 0.52], [0.15, 0.1, 1], [0, -1, 0.1], OPEN), L: H([-0.4, 0.4, 0.5], [0.15, 0.1, 1], [0, -1, 0.1], OPEN) }),
  controlSpot: P({ head: [0.1, 0, -0.03], brow: [0.35, -0.2], mouth: [0, 0.8, 0], R: H([-0.3, 0.5, 0.52], [0.12, -0.75, 0.65], [0.4, -0.5, -0.7], POINT), L: H([-0.42, 0.24, 0.48], [0.7, 0.05, 0.7], [0, 1, 0], OPEN) }),
  cheer: P({ head: [-0.08, 0, 0.05], torso: [-0.04, 0, 0], brow: [0.7, 0], mouth: [0, 1, 0.2], R: H([-0.62, 0.86, 0.32], [-0.1, 1, 0.1], [0.3, 0, 1], FIST), L: H([-0.62, 0.7, 0.36], [-0.1, 1, 0.1], [0.3, 0, 1], FIST) }),
  stop: P({ head: [0.02, 0, -0.06], brow: [0.6, -0.3], R: H([-0.5, 0.6, 0.5], [0, 1, 0.05], [0, 0, 1], OPEN) }),
  comment: P({ head: [0.12, 0, 0.05], brow: [0.6, 0.1], mouth: [0, 1, 0], R: H([-0.42, 0.42, 0.52], [0.05, -1, 0.25], [0.2, -0.2, -1], POINT), L: H([-0.42, 0.42, 0.52], [0.05, -1, 0.25], [0.2, -0.2, -1], POINT) }),
  grin: P({ mouth: [0, 0, 0, 1], brow: [0.4, 0] }),
  // ---- whole body
  walkA: P({ torso: [0.03, 0.1, 0], legs: { R: leg(0.5, 0.03, 0.08, 0.1), L: leg(-0.42, 0.03, 0.3, 0.35) }, R: H([-0.5, 0.03, -0.24], [0, -1, -0.3], [1, 0, 0], RELAX), L: H([-0.46, 0.1, 0.32], [0, -0.8, 0.6], [1, 0, 0], RELAX) }),
  walkB: P({ lift: 0, legs: { R: leg(0.02, 0.03, 0.05), L: leg(0.25, 0.03, 0.85, 0.2) } }),
  runA: P({ torso: [0.24, 0.16, 0], head: [-0.16, -0.12, 0], lift: 0.07, brow: [0, -0.2], legs: { R: leg(1.15, 0.03, 1.25, 0), L: leg(-0.6, 0.03, 0.75, 0.5) }, R: H([-0.56, 0.24, -0.26], [0.1, -0.6, 0.8], [1, 0, 0], FIST, 0, [0.4, -0.2, -1]), L: H([-0.36, 0.52, 0.42], [0.25, 0.8, 0.5], [1, 0, 0], FIST) }),
  runB: P({ torso: [0.2, 0, 0], head: [-0.14, 0, 0], legs: { R: leg(0.25, 0.03, 0.45), L: leg(0.1, 0.03, 1.6, 0.4) }, R: H([-0.5, 0.26, 0.2], [0.1, 0.1, 1], [1, 0, 0], FIST), L: H([-0.5, 0.26, 0.1], [0.1, 0, 1], [1, 0, 0], FIST) }),
  crouch: P({ torso: [0.5, 0, 0], head: [-0.3, 0, 0], legs: { R: leg(0.95, 0.1, 1.5), L: leg(0.95, 0.1, 1.5) }, R: H([-0.55, 0.1, -0.3], [0, -0.7, -0.7], [1, 0, 0], RELAX), L: H([-0.55, 0.1, -0.3], [0, -0.7, -0.7], [1, 0, 0], RELAX) }),
  jump: P({ head: [-0.12, 0, 0], lift: 0.5, brow: [0.9, 0], mouth: [0, 0, 0, 1], legs: { R: leg(0.5, 0.18, 1.1, 0.4), L: leg(0.2, 0.18, 0.8, 0.4) }, R: H([-0.68, 1.08, 0.12], [-0.3, 1, 0], [0, 0, 1], FIST, 0, [1, 0, 0]), L: H([-0.68, 1.08, 0.12], [-0.3, 1, 0], [0, 0, 1], FIST, 0, [1, 0, 0]) }),
  starJump: P({ lift: 0.42, mouth: [0, 0, 0, 1], brow: [0.8, 0], legs: { R: leg(0, 0.62, 0, 0.4), L: leg(0, 0.62, 0, 0.4) }, R: H([-0.9, 0.95, 0], [-0.8, 0.7, 0], [0, 0, 1], OPEN), L: H([-0.9, 0.95, 0], [-0.8, 0.7, 0], [0, 0, 1], OPEN) }),
  squat: P({ torso: [0.3, 0, 0], head: [-0.2, 0, 0], legs: { R: leg(1.35, 0.22, 1.75), L: leg(1.35, 0.22, 1.75) }, R: H([-0.32, 0.5, 0.56], [0.1, 0, 1], [0, -1, 0], OPEN), L: H([-0.32, 0.5, 0.56], [0.1, 0, 1], [0, -1, 0], OPEN) }),
  lunge: P({ legs: { R: leg(1.05, 0.03, 1.15), L: leg(-0.65, 0.03, 0.7, 0.95) }, R: H([-0.36, 0.08, 0.14], [0.6, -0.6, 0.4], [0.5, 0, -0.8], RELAX, 0, [1, 0, -0.2]), L: H([-0.36, 0.08, 0.14], [0.6, -0.6, 0.4], [0.5, 0, -0.8], RELAX, 0, [1, 0, -0.2]) }),
  kick: P({ torso: [-0.25, 0.1, 0], head: [0.2, 0, 0], brow: [0, -0.5], legs: { R: leg(1.4, 0.05, 0.12, 0.3), L: leg(-0.05, 0.05, 0.15) }, R: H([-0.7, 0.3, -0.2], [-0.5, -0.4, -0.6], [0, -1, 0], OPEN), L: H([-0.52, 0.56, 0.42], [-0.2, 0.2, 1], [0.3, -0.8, 0], OPEN) }),
  kneel: P({ legs: { R: leg(1.5, 0.05, 1.5), L: leg(0.05, 0.05, 1.62, 0.9) }, head: [0.05, 0, 0.05], mouth: [0, 0.8, 0], R: H([-0.24, 0.12, 0.42], [0.2, -0.3, 1], [0, -1, 0], RELAX) }),
  bow: P({ torso: [0.95, 0, 0], head: [0.25, 0, 0], eye: 0.1, R: H([-0.36, 0.02, 0.22], [0.1, -1, 0.1], [0.4, 0, -0.9], OPEN), L: H([-0.36, 0.02, 0.22], [0.1, -1, 0.1], [0.4, 0, -0.9], OPEN) }),
  toeTouch: P({ torso: [1.35, 0, 0], head: [0.3, 0, 0], legs: { R: leg(-0.18, 0.08, 0.05), L: leg(-0.18, 0.08, 0.05) }, R: H([-0.3, 0.95, 0.5], [0, 1, 0.5], [0, 0.3, -1], OPEN), L: H([-0.3, 0.95, 0.5], [0, 1, 0.5], [0, 0.3, -1], OPEN) }),
  sideBend: P({ torso: [0, 0, 0.42], head: [0, 0, 0.15], legs: { R: leg(0, 0.2), L: leg(0, 0.2) }, R: H([-0.36, 1.18, 0.1], [0.5, 1, 0], [0.8, -0.4, 0.3], OPEN, 0, [1, 0, 0]), L: H([-0.36, 0.08, 0.14], [0.6, -0.6, 0.4], [0.5, 0, -0.8], RELAX, 0, [1, 0, -0.2]) }),
  leanBack: P({ torso: [-0.4, 0, 0], head: [-0.25, 0, 0], legs: { R: leg(0.18, 0.1, 0.35), L: leg(0.18, 0.1, 0.35) }, R: H([-0.34, 0.06, -0.24], [0.5, -0.8, 0.1], [0, 0, 1], OPEN, 0, [1, 0, -0.5]), L: H([-0.34, 0.06, -0.24], [0.5, -0.8, 0.1], [0, 0, 1], OPEN, 0, [1, 0, -0.5]) }),
  twist: P({ torso: [0, 0.75, 0], head: [0, 0.35, 0], legs: { R: leg(0, 0.16), L: leg(0, 0.16) }, R: H([-0.42, 0.56, 0.52], [0.9, 0, 0.5], [0, -1, 0], FIST, 0, [1, 0, 0]), L: H([-0.42, 0.56, 0.52], [0.9, 0, 0.5], [0, -1, 0], FIST, 0, [1, 0, 0]) }),
  stretch: P({ torso: [-0.1, 0, 0], head: [-0.15, 0, 0], eye: 0.1, mouth: [0.5, 0, 0], legs: { R: leg(0, 0.05, 0, 0.35), L: leg(0, 0.05, 0, 0.35) }, R: H([-0.44, 1.19, 0.02], [0.1, 1, 0], [0.3, 0, 1], OPEN, 0, [1, 0, 0]), L: H([-0.44, 1.19, 0.02], [0.1, 1, 0], [0.3, 0, 1], OPEN, 0, [1, 0, 0]) }),
  tpose: P({ R: H([-1.02, 0.58, 0], [-1, 0, 0], [0, -1, 0], OPEN), L: H([-1.02, 0.58, 0], [-1, 0, 0], [0, -1, 0], OPEN) }),
  crossArms: P({ head: [-0.03, 0, 0.06], brow: [0.1, -0.35], mouth: [0, 0.6, 0], legs: { R: leg(0, 0.12), L: leg(0, 0.12) }, R: H([0.06, 0.36, 0.38], [1, 0.12, -0.15], [0, 0.1, -1], RELAX, 0, [0.9, -0.6, 0.3]), L: H([0.04, 0.27, 0.34], [1, 0.1, -0.2], [0, 0.1, -1], RELAX, 0, [0.9, -0.6, 0.3]) }),
  handsHips: P({ brow: [0.2, -0.2], mouth: [0, 0.6, 0], legs: { R: leg(0, 0.16), L: leg(0, 0.16) }, R: H([-0.42, 0.06, 0.12], [0.6, -0.5, 0.5], [0.8, 0.2, -0.5], RELAX, 0, [1, 0.1, -0.3]), L: H([-0.42, 0.06, 0.12], [0.6, -0.5, 0.5], [0.8, 0.2, -0.5], RELAX, 0, [1, 0.1, -0.3]) }),
  wave: P({ head: [0, 0, 0.12], brow: [0.6, 0], mouth: [0, 0, 0, 1], R: H([-0.78, 0.98, 0.2], [-0.25, 1, 0], [0, 0, 1], OPEN, 0, [1, -0.4, 0]) }),
  waveB: P({ head: [0, 0, 0.12], brow: [0.6, 0], mouth: [0, 0, 0, 1], R: H([-0.66, 1.0, 0.24], [0.35, 1, 0], [0, 0, 1], OPEN, 0, [1, -0.4, 0]) }),
  clap: P({ mouth: [0, 0, 0, 0.8], brow: [0.4, 0], R: H([-0.09, 0.46, 0.46], [0.08, 0.5, 0.9], [1, 0, 0], OPEN), L: H([-0.09, 0.46, 0.46], [0.08, 0.5, 0.9], [1, 0, 0], OPEN) }),
  clapB: P({ mouth: [0, 0, 0, 0.8], brow: [0.5, 0], R: H([-0.27, 0.46, 0.46], [-0.1, 0.5, 0.9], [1, 0, 0.1], OPEN), L: H([-0.27, 0.46, 0.46], [-0.1, 0.5, 0.9], [1, 0, 0.1], OPEN) }),
  namaste: P({ head: [0.16, 0, 0], torso: [0.08, 0, 0], eye: 0.5, mouth: [0, 0.8, 0], R: H([-0.055, 0.36, 0.42], [0.02, 1, 0.1], [1, 0, 0], OPEN, 0, [1, -0.5, 0]), L: H([-0.055, 0.36, 0.42], [0.02, 1, 0.1], [1, 0, 0], OPEN, 0, [1, -0.5, 0]) }),
  salute: P({ head: [-0.04, 0, 0], brow: [0, -0.2], R: H([-0.66, 1.0, 0.26], [0.55, 0.72, 0.2], [0.3, -0.5, -0.8], OPEN, 0, [1, 0, 0]) }),
  thumbsUp: P({ mouth: [0, 0, 0, 1], brow: [0.5, 0], R: H([-0.44, 0.5, 0.48], [0.1, 0.1, 1], [1, 0, 0], [-0.6, 1, 1, 1]) }),
  phone: P({ head: [0.02, 0, -0.1], mouth: [0.3, 0.3, 0], R: H([-0.72, 0.96, 0.14], [0.35, 1, 0], [1, -0.2, -0.1], [0.3, 0.6, 0.6, 0.6], 0, [1, -0.4, 0]), L: H([-0.36, 0.08, 0.14], [0.6, -0.6, 0.4], [0.5, 0, -0.8], RELAX, 0, [1, 0, -0.2]) }),
  facepalm: P({ head: [0.3, 0, 0.05], torso: [0.08, 0, 0], eye: 0.1, brow: [0, 0.4], mouth: [0, -0.6, 0], R: H([-0.3, 0.86, 0.56], [0.42, 0.9, 0.05], [0.1, 0.1, -1], OPEN, 0, [1, -0.5, 0.2]) }),
  shrug: P({ head: [0, 0, 0.16], brow: [1, 0.2], mouth: [0, -0.5, 0], R: H([-0.78, 0.42, 0.3], [-0.8, 0.2, 0.5], [0, 1, 0.1], OPEN), L: H([-0.78, 0.42, 0.3], [-0.8, 0.2, 0.5], [0, 1, 0.1], OPEN) }),
  flex: P({ brow: [0.2, -0.4], mouth: [0, 0, 0, 0.8], legs: { R: leg(0, 0.2), L: leg(0, 0.2) }, R: H([-0.68, 0.84, 0.1], [0.4, 0.9, 0], [0.8, -0.3, 0.2], FIST, 0, [1, -0.1, 0]), L: H([-0.68, 0.84, 0.1], [0.4, 0.9, 0], [0.8, -0.3, 0.2], FIST, 0, [1, -0.1, 0]) }),
  laugh: P({ torso: [0.28, 0, 0], head: [-0.22, 0, 0.1], eye: 0.1, mouth: [0.3, 0, 0, 1], brow: [0.6, 0.2], legs: { R: leg(0.15, 0.06, 0.3), L: leg(0.15, 0.06, 0.3) }, R: H([-0.12, 0.2, 0.36], [1, 0, 0.1], [0, 0, -1], RELAX), L: H([-0.2, 0.1, 0.36], [1, 0, 0.1], [0, 0, -1], RELAX) }),
  danceA: P({ torso: [0, 0.2, -0.22], head: [0, 0, 0.2], mouth: [0, 0, 0, 1], brow: [0.6, 0], legs: { R: leg(0.5, 0.3, 0.9), L: leg(0, 0.12, 0.15) }, R: H([-0.62, 1.05, 0.2], [0.1, 1, 0], [0, 0, 1], POINT, 0, [1, 0, 0]), L: H([-0.42, 0.06, 0.12], [0.6, -0.5, 0.5], [0.8, 0.2, -0.5], RELAX, 0, [1, 0.1, -0.3]) }),
  lie: P({ root: [-1.52, 0, 0], head: [0.1, 0, 0], eye: 0.1, mouth: [0, 0.8, 0], legs: { R: leg(0.9, 0.06, 1.5, 0.5), L: leg(0.05, 0.06, 0.05, 0) }, R: H([-0.62, 0.95, -0.08], [0.7, 0.7, 0], [0, 0, 1], RELAX, 0, [1, 0, 0]), L: H([-0.62, 0.95, -0.08], [0.7, 0.7, 0], [0, 0, 1], RELAX, 0, [1, 0, 0]) }),
  pushup: P({ root: [1.24, 0, 0], head: [-0.45, 0, 0], brow: [0, -0.5], legs: { R: leg(0, 0.05, 0, -0.15), L: leg(0, 0.05, 0, -0.15) }, R: H([-0.5, 0.52, 0.6], [0, 1, 0.32], [0, -0.32, 1], OPEN), L: H([-0.5, 0.52, 0.6], [0, 1, 0.32], [0, -0.32, 1], OPEN) }),
  pushupB: P({ root: [1.42, 0, 0], head: [-0.45, 0, 0], brow: [0, -0.7], legs: { R: leg(0, 0.05, 0, -0.1), L: leg(0, 0.05, 0, -0.1) }, R: H([-0.6, 0.5, 0.36], [0, 1, 0.15], [0, -0.15, 1], OPEN, 0, [1, 0.1, -0.5]), L: H([-0.6, 0.5, 0.36], [0, 1, 0.15], [0, -0.15, 1], OPEN, 0, [1, 0.1, -0.5]) }),
  // ---- cricket
  batStance: P({ root: [0, -1.0, 0], torso: [0.32, 0, 0], head: [-0.1, 0.85, 0], brow: [0, -0.4], legs: { R: leg(0.35, 0.16, 0.6), L: leg(0.35, 0.16, 0.6) }, ...batHands([-0.12, 0.08, 0.42], [-0.25, -1, 0.1], [1, -0.2, 0]) }),
  batLift: P({ root: [0, -1.0, 0], torso: [0.12, -0.25, 0], head: [0, 0.95, 0], brow: [0, -0.5], legs: { R: leg(0.25, 0.14, 0.45), L: leg(0.55, 0.28, 0.75) }, ...batHands([-0.3, 0.58, 0.38], [-0.55, 0.85, -0.1], [0.8, 0.55, 0.1]) }),
  drive: P({ root: [0, -0.75, 0], torso: [0.35, 0.3, 0.1], head: [0.05, 0.5, 0], brow: [0, -0.5], legs: { R: leg(-0.15, 0.4, 0.2, 0.2), L: leg(0.85, 0.45, 0.95) }, ...batHands([0.12, 0.3, 0.5], [0.55, -0.5, 0.65], [0.6, 0.75, 0.1]) }),
  bigHit: P({ root: [0, -0.6, 0], torso: [-0.12, 0.5, 0.1], head: [-0.2, 0.2, 0], mouth: [0, 0, 0, 1], legs: { R: leg(-0.1, 0.25, 0.3, 0.4), L: leg(0.25, 0.25, 0.1) }, ...batHands([0.06, 0.86, 0.44], [0.85, 0.55, -0.2], [0.5, -0.8, 0.1]) }),
  bowlRun: P({ torso: [0.24, 0.16, 0], head: [-0.16, -0.12, 0], lift: 0.06, brow: [0, -0.3], legs: { R: leg(-0.6, 0.03, 0.75, 0.5), L: leg(1.1, 0.03, 1.2, 0) }, R: H([-0.36, 0.5, 0.42], [0.25, 0.8, 0.5], [1, 0, 0], GRIP, 1), L: H([-0.56, 0.24, -0.26], [0.1, -0.6, 0.8], [1, 0, 0], RELAX, 0, [0.4, -0.2, -1]) }),
  bowlLoad: P({ root: [0, -0.7, 0], torso: [-0.16, 0, -0.12], head: [0, 0.55, 0], lift: 0.16, brow: [0, -0.5], legs: { R: leg(0.2, 0.08, 0.5, 0.3), L: leg(1.1, 0.2, 1.3, 0.2) }, R: H([-0.3, 0.6, 0.46], [0.1, 1, 0.1], [0.3, 0, -1], GRIP, 1), L: H([-0.46, 1.18, 0.14], [0, 1, 0.1], [0.5, 0, 1], OPEN, 0, [1, 0, 0]) }),
  bowlRelease: P({ torso: [0.14, 0.15, 0.2], head: [0, -0.1, -0.1], brow: [0, -0.7], mouth: [0.4, 0, 0.6], legs: { R: leg(-0.6, 0.06, 0.45, 0.9), L: leg(0.75, 0.05, 0.05, 0.3) }, R: H([-0.5, 1.2, 0.08], [0.05, 1, 0.2], [0, -0.2, 1], GRIP, 1, [1, 0, 0]), L: H([-0.5, 0.2, 0.3], [0, -0.7, 0.6], [1, 0, 0], RELAX) }),
  bowlFollow: P({ torso: [0.85, 0.4, 0], head: [-0.5, -0.2, 0], brow: [0, -0.4], legs: { R: leg(-0.7, 0.05, 0.9, 0.6), L: leg(0.5, 0.05, 0.6) }, R: H([0.12, 0.2, 0.42], [0.5, -0.7, 0.4], [0.4, 0.2, -0.9], RELAX), L: H([-0.62, 0.36, -0.42], [-0.2, 0, -1], [0.6, 0, 0], RELAX) }),
  catch: P({ torso: [0.15, 0, 0], head: [-0.2, 0, 0], brow: [0.7, 0], legs: { R: leg(0.6, 0.2, 0.95), L: leg(0.6, 0.2, 0.95) }, R: H([-0.12, 0.62, 0.52], [0.1, 0.8, 0.6], [0.2, 0.7, -0.4], [0.1, 0.25, 0.25, 0.3], 1), L: H([-0.12, 0.62, 0.52], [0.1, 0.8, 0.6], [0.2, 0.7, -0.4], [0.1, 0.25, 0.25, 0.3]) }),
  appeal: P({ torso: [-0.12, 0, 0], head: [-0.15, 0, 0], mouth: [1, 0, 0], brow: [0.8, -0.2], legs: { R: leg(0.8, 0.25, 1.35), L: leg(0.8, 0.25, 1.35) }, R: H([-0.72, 1.02, 0.24], [-0.1, 1, 0.2], [0.3, 0, 1], POINT, 0, [1, 0, 0]), L: H([-0.72, 1.02, 0.24], [-0.1, 1, 0.2], [0.3, 0, 1], POINT, 0, [1, 0, 0]) }),
  celebrate: P({ torso: [-0.12, 0, 0.08], head: [-0.15, 0, 0.1], lift: 0.28, mouth: [0, 0, 0, 1], brow: [0.8, 0], legs: { R: leg(0.7, 0.08, 1.4, 0.4), L: leg(0, 0.05, 0.35, 0.4) }, R: H([-0.56, 1.14, 0.14], [0, 1, 0.1], [0.3, 0, 1], FIST, 0, [1, 0, 0]), L: H([-0.6, 0.5, 0.36], [0.1, 0.8, 0.5], [0.6, 0, -0.6], FIST) }),
  sit: P({ sit: 1, mouth: [0, 0.35, 0], R: H([-0.42, 0.13, 0.4], [0.1, -0.35, 1], [0.2, -1, 0], RELAX), L: H([-0.42, 0.13, 0.4], [0.1, -0.35, 1], [0.2, -1, 0], RELAX) }),
};

for (const k of ['walkA', 'walkB', 'runA', 'runB', 'danceA', 'waveB']) POSES[k + 'Flip'] = flip(POSES[k]);

// Moves = poses on a timeline (seconds). BLEND is about 9 frames at 30 fps, as in the reference reel.
export const BLEND = 0.32;
export const MOVES = Object.fromEntries(Object.keys(POSES).filter((k) => !/^control|Flip$|[a-z][AB]$/.test(k)).map((k) => [k, [[0, k]]]));
MOVES.bowl = [[0, 'slower'], [0.8, 'yorker'], [1.35, 'point'], [2.2, 'rest']];
// Loops: evenly spaced poses, blended all the way round
const loop = (step, names) => Object.assign(names.map((n, i) => [i * step, n]), { loop: step * names.length, step });
MOVES.walk = loop(0.28, ['walkA', 'walkB', 'walkAFlip', 'walkBFlip']);
MOVES.run = loop(0.15, ['runA', 'runB', 'runAFlip', 'runBFlip']);
MOVES.dance = loop(0.36, ['danceA', 'crouch', 'danceAFlip', 'crouch']);
MOVES.wave = loop(0.24, ['wave', 'waveB']);
MOVES.clap = loop(0.17, ['clap', 'clapB']);
MOVES.pushup = loop(0.6, ['pushup', 'pushupB']);
MOVES.jump = [[0, 'crouch'], [0.35, 'jump'], [0.85, 'crouch'], [1.2, 'rest']];
MOVES.bat = [[0, 'batStance'], [0.9, 'batLift'], [1.35, 'drive'], [2.4, 'batStance']];
MOVES.six = [[0, 'batStance'], [0.7, 'batLift'], [1.15, 'bigHit'], [2.4, 'celebrate']];
MOVES.bowling = [[0, 'bowlRun'], [0.15, 'runA'], [0.45, 'bowlRun'], [0.75, 'bowlLoad'], [1.15, 'bowlRelease'], [1.5, 'bowlFollow'], [2.4, 'appeal']];
MOVES.control = [[0, 'controlHold'], [1.1, 'controlPress'], [2.0, 'controlSpot']];

// "Me" = Ankit. Claude's lines are given to Kanak for now: change `by` to recast.
export const SCRIPT = [
  { by: 'ankit', text: 'Claude, why does everyone fear Bumrah?', dur: 2.6, move: 'ask', other: 'rest' },
  { by: 'kanak', text: 'Short run-up, odd action, and serious pace. Batters get very little time.', dur: 5.0, move: 'explain', other: 'think' },
  { by: 'ankit', text: "Isn't it just speed?", dur: 1.9, move: 'doubt', other: 'rest' },
  { by: 'kanak', text: 'No. His yorker is deadly, and his slower ball fools people.', dur: 4.2, seq: [[0, 'point'], [0.8, 'yorker'], [2.3, 'slower']], other: 'surprised' },
  { by: 'ankit', text: 'Any proof?', dur: 1.4, move: 'ask', other: 'rest' },
  { by: 'kanak', text: "In 2024 he took 71 wickets in Tests, and the ICC named him Men's Cricketer of the Year.", dur: 6.0, move: 'proof', other: 'surprised' },
  { by: 'ankit', text: "So what's his secret?", dur: 1.8, move: 'think', other: 'rest' },
  { by: 'kanak', text: 'Control. He can bowl fast and still hit his spot.', dur: 4.0, move: 'control', other: 'rest' },
];

export const clone = (s) => JSON.parse(JSON.stringify(s));
export function mix(a, b, k) {
  if (typeof a === 'number') return a + ((b ?? a) - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], k));
  const o = {}; for (const key in a) o[key] = mix(a[key], b[key], k); return o;
}
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
// State at time t of a key list [[time, poseName], ...], starting from `from`
export function sample(keys, t, from = POSES[keys[0][1]]) {
  if (keys.loop) {
    const n = keys.length, u = (t % keys.loop) / keys.step, i = Math.floor(u) % n, k = u - Math.floor(u);
    return mix(from, mix(POSES[keys[i][1]], POSES[keys[(i + 1) % n][1]], k * k * (3 - 2 * k)), ease(t / BLEND));
  }
  let s = from;
  for (const [at, name] of keys) { if (t < at) break; s = mix(s, POSES[name], ease((t - at) / BLEND)); }
  return s;
}
// Whole-script timeline: deterministic, so any frame can be rendered on its own
export const SCRIPT_LEN = SCRIPT.reduce((n, l) => n + l.dur, 0);
export function scriptAt(t) {
  let start = 0, i = 0; while (i < SCRIPT.length - 1 && t >= start + SCRIPT[i].dur) start += SCRIPT[i++].dur;
  const line = SCRIPT[i], states = {};
  const keysFor = (id, l) => (l.by === id ? l.seq || MOVES[l.move] : MOVES[l.other]);
  for (const id of ['ankit', 'kanak']) {
    const prev = i ? sample(keysFor(id, SCRIPT[i - 1]), SCRIPT[i - 1].dur) : POSES.rest;
    states[id] = sample(keysFor(id, line), t - start, prev);
  }
  return { line, index: i, states, talking: t - start < line.dur - 0.35 ? line.by : null };
}
