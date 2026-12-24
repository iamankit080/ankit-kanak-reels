// node voice.mjs goat  -> audio/goat/voice.wav and episodes/goat.timeline.json
// To use real recordings: put a WAV over audio/<ep>/raw/<who>_<line>_<chunk>.wav and run with --keep.
import fs from 'fs'; import path from 'path'; import https from 'https'; import http from 'http'; import crypto from 'crypto'; import { spawn, execFileSync } from 'child_process'; import { pathToFileURL } from 'url';
const ep = process.argv[2], keep = process.argv.includes('--keep'), root = path.resolve('audio', ep), SR = 48000, FPS = 30;
const mod = await import(pathToFileURL(path.resolve(`episodes/${ep}.script.mjs`))), script = mod.default, sarvam = mod.engine === 'sarvam', kokoro = mod.engine === 'kokoro';
// Sarvam voices: change `speaker` to recast, then run again
const SARVAM = { ankit: { speaker: 'shubh', pace: 1.1 }, kanak: { speaker: 'manan', pace: 1.05 } };
// Kokoro runs offline from tts/. Voices: 33 = Omega, 34 = Psi (Hindi, male)
const KOKORO = { ankit: { sid: 34, speed: 1.12 }, kanak: { sid: 33, speed: 1.08 } };
const VOICE = kokoro ? { ankit: { pitch: 1.04 }, kanak: { pitch: 0.95 } } : sarvam ? { ankit: { pitch: 1 }, kanak: { pitch: 1 } } : { ankit: { voice: 'Ravi', rate: '+14%', pitch: 1.13 }, kanak: { voice: 'Ravi', rate: '+10%', pitch: 0.88 } };
fs.mkdirSync(root + '/raw', { recursive: true });
const sh = (cmd, a) => new Promise((ok, bad) => { const p = spawn(cmd, a), o = []; let e = ''; p.stdout.on('data', (d) => o.push(d)); p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c ? bad(new Error(e)) : ok(Buffer.concat(o)))); });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), jobs = [];
script.forEach((l, i) => l.c.forEach((c, j) => { for (const who of l.by === 'both' ? ['ankit', 'kanak'] : [l.by]) { const v = VOICE[who]; jobs.push({ who, i, j, text: c.s || c.t, file: `${root}/raw/${who}_${i}_${j}.wav`, voice: v.voice, ssml: `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-IN'><prosody rate='${l.by === 'both' ? '+12%' : v.rate}'>${esc(c.s || c.t)}</prosody></speak>` }); } }));
async function speak(k, key) {
  const v = SARVAM[k.who], body = JSON.stringify({ text: k.text, language_code: 'hi-IN', model: 'bulbul:v3', speaker: v.speaker, pace: v.pace, temperature: 0.7, speech_sample_rate: 48000, output_audio_codec: 'wav' });
  const tag = crypto.createHash('sha1').update(body).digest('hex');          // unchanged lines are reused, so they cost nothing
  if (fs.existsSync(k.file) && fs.existsSync(k.file + '.id') && fs.readFileSync(k.file + '.id', 'utf8') === tag) return 0;
  const url = process.env.SARVAM_URL || 'https://api.sarvam.ai/text-to-speech';
  for (let n = 0; ; n++) {
    const [code, txt] = await new Promise((ok, bad) => { const q = (url.startsWith('https') ? https : http).request(url, { method: 'POST', timeout: 60000, headers: { 'content-type': 'application/json', 'api-subscription-key': key } }, (s) => { const b = []; s.on('data', (d) => b.push(d)); s.on('end', () => ok([s.statusCode, Buffer.concat(b).toString()])); }); q.on('timeout', () => q.destroy(new Error('Sarvam timed out'))); q.on('error', bad); q.end(body); });
    if (code === 200) { fs.writeFileSync(k.file, Buffer.from(JSON.parse(txt).audios[0], 'base64')); fs.writeFileSync(k.file + '.id', tag); return k.text.length; }
    if ((code === 429 || code >= 500) && n < 4) { await new Promise((r) => setTimeout(r, 1500 * 2 ** n)); continue; }
    let msg = txt; try { msg = JSON.parse(txt).error.message; } catch {} throw new Error(`Sarvam ${code}: ${msg}`);
  }
}
if (sarvam && !keep) {
  const key = process.env.SARVAM_API_KEY || execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('SARVAM_API_KEY','User')"]).toString().trim();
  if (!key) { console.error('No SARVAM_API_KEY set.'); process.exit(1); }
  let chars = 0; const todo = [...jobs];
  try { await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const n = await speak(todo.shift(), key); chars += n; } })); } catch (e) { console.error(e.message); process.exit(1); }
  console.log('Sarvam characters used:', chars);
} else if (kokoro && !keep) {
  // relative paths: the Hindi engine fails on very long ones
  fs.writeFileSync(root + '/kokoro.json', JSON.stringify(jobs.map((k) => ({ file: path.relative('tts', k.file).replace(/\\/g, '/'), text: k.text, ...KOKORO[k.who] }))));
  const log = await new Promise((ok, bad) => { let o = ''; const p = spawn('python', ['-I', 'run/kokoro.py', 'lib1', 'model/kokoro-multi-lang-v1_0', `../audio/${ep}/kokoro.json`], { cwd: 'tts' }); p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (o += d)); p.on('close', (c) => (c || /skip|OOV|fail|error/i.test(o) ? bad(new Error('Kokoro: ' + o)) : ok(o))); });
  console.log(log.trim());
} else if (!keep) { fs.writeFileSync(root + '/list.json', JSON.stringify(jobs)); await sh('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'say.ps1', '-List', root + '/list.json']); }
const trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse';
await Promise.all(jobs.map(async (k) => {
  const b = await sh('ffmpeg', ['-v', 'error', '-i', k.file, '-af', `${trim},aresample=${SR},rubberband=pitch=${VOICE[k.who].pitch},highpass=f=75,equalizer=f=3200:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=90`, '-ac', '1', '-f', 'f32le', '-']);
  k.pcm = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length >> 2 << 2)));
  let s = 0, n = 0; for (const v of k.pcm) if (Math.abs(v) > 0.01) { s += v * v; n++; } const g = 0.13 / Math.sqrt(s / Math.max(1, n)); for (let q = 0; q < k.pcm.length; q++) k.pcm[q] *= g;
}));
// "Both" lines: stretch each voice to the shared average length so they land together
for (const k of jobs.filter((q) => script[q.i].by === 'both' && q.who === 'ankit')) {
  const o = jobs.find((q) => q.i === k.i && q.j === k.j && q.who === 'kanak'), avg = (k.pcm.length + o.pcm.length) / 2;
  for (const q of [k, o]) { const f = `${root}/fit_${q.who}.f32`; fs.writeFileSync(f, Buffer.from(q.pcm.buffer)); const b = await sh('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', f, '-af', `rubberband=tempo=${q.pcm.length / avg}`, '-f', 'f32le', '-']); q.pcm = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length >> 2 << 2))); fs.unlinkSync(f); }
}
let t = 0.35; const chunks = [], put = [];
script.forEach((l, i) => { l.c.forEach((c, j) => { const ks = jobs.filter((k) => k.i === i && k.j === j), d = Math.max(...ks.map((k) => k.pcm.length)) / SR; ks.forEach((k) => put.push([t, k])); chunks.push({ i, j, by: l.by, o: l.o, t: c.t, m: c.m, r: c.r, f: c.f, shot: c.shot, b: c.b, at: +t.toFixed(3), end: +(t + d).toFixed(3) }); t += d + (/[,]$/.test(c.t) ? 0.07 : 0.17); }); t += 0.14; });
const len = t + 0.9, mix = { ankit: new Float32Array(Math.ceil(len * SR)), kanak: new Float32Array(Math.ceil(len * SR)) };
for (const [at, k] of put) { const o = Math.round(at * SR); for (let q = 0; q < k.pcm.length; q++) mix[k.who][o + q] += k.pcm[q]; }
const frames = Math.round(len * FPS), env = {};
for (const who in mix) { env[who] = Array.from({ length: frames }, (_, f) => { const a = Math.round((f / FPS) * SR), b = Math.min(mix[who].length, a + SR / FPS); let s = 0; for (let q = a; q < b; q++) s += mix[who][q] ** 2; return +Math.min(1, Math.max(0, Math.sqrt(s / (SR / FPS)) - 0.015) / 0.2).toFixed(2); }); }
const out = new Float32Array(mix.ankit.length); for (let q = 0; q < out.length; q++) out[q] = mix.ankit[q] + mix.kanak[q];
fs.writeFileSync(root + '/voice.f32', Buffer.from(out.buffer));
// Voices over a quiet stadium murmur, levelled for social video
await sh('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', root + '/voice.f32', '-f', 'lavfi', '-i', `anoisesrc=color=pink:r=${SR}:d=${len}:seed=7,bandpass=f=520:w=600,tremolo=f=0.23:d=0.35,volume=0.05`, '-filter_complex', `[0][1]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=${SR}`, '-ac', '2', root + '/voice.wav']);
fs.writeFileSync(`episodes/${ep}.timeline.json`, JSON.stringify({ frames, chunks, env }));
console.log('length', len.toFixed(1), 's, chunks', chunks.length); for (const c of chunks) console.log(c.at.toFixed(2), (c.end - c.at).toFixed(2), c.by, c.t);
