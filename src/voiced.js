// Animation for any voiced episode. T is the timeline written by voice.mjs
import { POSES, sample, ease } from './poses.js';
export function voiced(T) {
const keys = { ankit: [[-9, 'rest']], kanak: [[-9, 'rest']] }, shots = [], boards = []; let line = -1;
for (const c of T.chunks) {
  const lead = Math.max(0, c.at - 0.12);                       // the hand starts just before the word
  for (const id in keys) { if (c.by === id || c.by === 'both') keys[id].push([lead, c.m]); else if (c.r) keys[id].push([lead + 0.2, c.r]); else if (c.i !== line) keys[id].push([lead + 0.15, c.o]); }
  line = c.i; if (c.shot) shots.push([Math.max(0, c.at - 0.06), c.shot]); if (c.b) boards.push([Math.max(0, c.at - 0.06), c.b]);
}
const last = (list, t) => list.reduce((a, b) => (t >= b[0] ? b : a));
const both = T.chunks.find((c) => c.by === 'both' || c.f).at;
function at(t) {
  const f = Math.min(T.frames - 1, Math.round(t * 30)), c = T.chunks.reduce((a, b) => (t >= b.at - 0.06 ? b : a)), [sa, shot] = last(shots, t);
  const talk = (k) => { const e = T.env[k], v = (e[f] + 0.5 * ((e[f - 1] || 0) + (e[f + 1] || 0))) / 2; return { talk: v, open: v }; };
  return {
    states: { ankit: sample(keys.ankit, t, POSES.rest), kanak: sample(keys.kanak, t, POSES.rest) }, talk: { ankit: talk('ankit'), kanak: talk('kanak') },
    shot, push: t - sa, board: shot === 'wide' ? last(boards, t)[1] : null, text: c.t, age: t - c.at + 0.06, capY: shot === 'wide' ? 1590 : 470,
    face: ease((t - both + 0.2) / 0.5),                        // 1 = both turned to the viewer
  };
}
return { at, FRAMES: T.frames };
}
