// Hand positions are in torso space: x = character's left(+)/right(-), y = up from the hips, z = forward.
// aim = where fingers point, palm = where the palm faces, fingers = [thumb, index, middle, ring+pinky] 0 open..1 curled.
const RELAX = [0.35, 0.3, 0.35, 0.4], FIST = [0.85, 1, 1, 1], OPEN = [0, 0.05, 0.05, 0.08], POINT = [0.8, 0, 1, 1], GRIP = [0.5, 0.42, 0.42, 0.85];
const mir = (h) => ({ ...h, hand: [-h.hand[0], h.hand[1], h.hand[2]], aim: [-h.aim[0], h.aim[1], h.aim[2]], palm: [-h.palm[0], h.palm[1], h.palm[2]] });
const H = (hand, aim, palm, fingers, ball = 0, elbow = [0.7, -0.8, -0.5]) => ({ hand, aim, palm, fingers, ball, elbow });
const down = H([-0.52, -0.01, 0.09], [0, -1, 0.12], [1, 0, 0.15], RELAX);
const P = (o) => ({ head: [0, 0, 0], torso: [0, 0, 0], sit: 0, eye: 1, brow: [0, 0], mouth: [0, 0, 0], ...o, R: o.R || down, L: mir(o.L || down) });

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
  sit: P({ sit: 1, mouth: [0, 0.35, 0], R: H([-0.42, 0.13, 0.4], [0.1, -0.35, 1], [0.2, -1, 0], RELAX), L: H([-0.42, 0.13, 0.4], [0.1, -0.35, 1], [0.2, -1, 0], RELAX) }),
};

// Moves = poses on a timeline (seconds). BLEND is about 9 frames at 30 fps, as in the reference reel.
export const BLEND = 0.32;
export const MOVES = Object.fromEntries(Object.keys(POSES).filter((k) => !k.startsWith('control')).map((k) => [k, [[0, k]]]));
MOVES.bowl = [[0, 'slower'], [0.8, 'yorker'], [1.35, 'point'], [2.2, 'rest']];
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
