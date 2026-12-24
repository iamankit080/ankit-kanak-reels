// node sync.mjs <new episode> <script episode>: uses one finished recording of the whole script.
// Needs audio/<new>/source.mp3 and audio/<new>/cuts.json = [[start, end], ...], one per caption, in script order.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { pathToFileURL } from 'url';
const [, , ep, from] = process.argv, root = `audio/${ep}`, SR = 48000, FPS = 30, LEAD = 0.3, TAIL = 0.9;
const script = (await import(pathToFileURL(path.resolve(`episodes/${from}.script.mjs`)))).default, cuts = JSON.parse(fs.readFileSync(`${root}/cuts.json`));
const flat = script.flatMap((l, i) => l.c.map((c, j) => ({ l, i, j, c }))); if (flat.length !== cuts.length) throw new Error(`${flat.length} captions but ${cuts.length} cuts`);
const chunks = flat.map(({ l, i, j, c }, n) => ({ i, j, by: l.by, o: l.o, t: c.t, m: c.m, r: c.r, f: c.f, shot: c.shot, b: c.b, at: +(cuts[n][0] + LEAD).toFixed(3), end: +(cuts[n][1] + LEAD).toFixed(3) }));
// The recording itself is unchanged apart from volume; a quiet stadium murmur sits underneath
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${root}/source.mp3`, '-af', `aresample=${SR},adelay=${LEAD * 1000},apad=pad_dur=${TAIL}`, '-ac', '1', '-f', 'f32le', `${root}/voice.f32`]);
const b = fs.readFileSync(`${root}/voice.f32`), pcm = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length >> 2 << 2))), len = pcm.length / SR, frames = Math.round(len * FPS);
// Optional audio/<new>/pitch.json, e.g. {"kanak": 0.85}: below 1 is deeper. Timing does not change
const pitch = fs.existsSync(`${root}/pitch.json`) ? JSON.parse(fs.readFileSync(`${root}/pitch.json`)) : {}, PAD = 0.12;
const turns = []; for (const c of chunks) { const l = turns[turns.length - 1]; if (l && l.i === c.i) l.end = c.end; else turns.push({ ...c }); }
for (const c of turns.filter((q) => pitch[q.by])) {
  const a = Math.round((c.at - PAD) * SR), z = Math.min(pcm.length, Math.round((c.end + PAD) * SR)), seg = pcm.slice(a, z), pad = new Float32Array(seg.length + SR); pad.set(seg);
  const o = execFileSync('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', '-', '-af', `rubberband=pitch=${pitch[c.by]}`, '-f', 'f32le', '-'], { input: Buffer.from(pad.buffer), maxBuffer: 1e9 });
  const q = new Float32Array(o.buffer.slice(o.byteOffset, o.byteOffset + (o.length >> 2 << 2))), F = 0.02 * SR;
  for (let k = 0; k < seg.length; k++) { const w = Math.min(1, k / F, (seg.length - k) / F); pcm[a + k] = pcm[a + k] * (1 - w) + (q[k] || 0) * w; }
}
fs.writeFileSync(`${root}/voice.f32`, Buffer.from(pcm.buffer));
let s = 0, n = 0; for (const v of pcm) if (Math.abs(v) > 0.004) { s += v * v; n++; } const g = 0.13 / Math.sqrt(s / n), env = { ankit: Array(frames).fill(0), kanak: Array(frames).fill(0) };
for (let f = 0; f < frames; f++) {
  const t = f / FPS, c = chunks.find((q) => t >= q.at - 0.05 && t <= q.end + 0.05); if (!c) continue;
  let e = 0; for (let q = f * 1600; q < Math.min(pcm.length, (f + 1) * 1600); q++) e += (pcm[q] * g) ** 2;
  const v = +Math.min(1, Math.max(0, Math.sqrt(e / 1600) - 0.015) / 0.2).toFixed(2); for (const w of c.by === 'both' ? ['ankit', 'kanak'] : [c.by]) env[w][f] = v;
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', `${root}/voice.f32`, '-f', 'lavfi', '-i', `anoisesrc=color=pink:r=${SR}:d=${len}:seed=7,bandpass=f=520:w=600,tremolo=f=0.23:d=0.35,volume=0.05`, '-filter_complex', `[0]volume=${g}[v];[v][1]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=${SR}`, '-ac', '2', `${root}/voice.wav`]);
fs.writeFileSync(`episodes/${ep}.timeline.json`, JSON.stringify({ frames, chunks, env })); console.log('frames', frames, 'length', len.toFixed(1), 'gain', g.toFixed(2));
