// node tools/check-reel.mjs dhoni   Checks a finished voiced reel: frames, black or frozen picture, loudness, lip sync
import fs from 'fs'; import { spawn } from 'child_process';
const ep = process.argv[2], f = `out/${ep}.mp4`, T = JSON.parse(fs.readFileSync(`episodes/${ep}.timeline.json`)), n = T.frames;
const run = (cmd, a) => new Promise((ok, bad) => { const p = spawn(cmd, a), o = []; let e = ''; p.stdout.on('data', (d) => o.push(d)); p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c ? bad(new Error(e)) : ok([Buffer.concat(o), e]))); });
const [[info], [, pic], [, vol], [raw]] = await Promise.all([
  run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,nb_frames', '-of', 'csv=p=0', f]),
  run('ffmpeg', ['-hide_banner', '-i', f, '-an', '-vf', 'scale=270:-1,blackdetect=d=0.03,freezedetect=n=0.0003:d=0.4', '-f', 'null', '-']),
  run('ffmpeg', ['-hide_banner', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']),
  run('ffmpeg', ['-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'])]);
const [w, h, got] = info.toString().trim().split(',').map(Number), bad = (pic.match(/(black_start|freeze_start)[:=] ?[\d.]+/g) || []);
const lufs = +vol.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/g).pop().match(/-?[\d.]+/)[0], L = raw.length >> 2, e = [], m = [];
for (let i = 0; i < n; i++) { let s = 0; for (let q = i * 1600; q < Math.min(L, (i + 1) * 1600); q++) s += raw.readFloatLE(q * 4) ** 2; e.push(Math.sqrt(s / 1600)); m.push(T.env.ankit[i] + T.env.kanak[i]); }
const cor = (k) => { const x = [], y = []; for (let i = 10; i < n - 10; i++) { x.push(m[i - k]); y.push(e[i]); } const av = (v) => v.reduce((a, b) => a + b) / v.length, X = av(x), Y = av(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - X) * (y[i] - Y); b += (v - X) ** 2; c += (y[i] - Y) ** 2; }); return a / Math.sqrt(b * c); };
const ks = [-3, -2, -1, 0, 1, 2, 3], cs = ks.map(cor), best = ks[cs.indexOf(Math.max(...cs))]; let fail = 0;
const say = (ok, t) => { console.log(ok ? 'ok  ' : 'FAIL', t); if (!ok) fail = 1; };
say(w === 1080 && h === 1920, `size ${w}x${h}`); say(got === n, `frames ${got} of ${n}`); say(!bad.length, `black or frozen parts: ${bad.join(', ') || 'none'}`);
say(lufs > -17 && lufs < -13, `loudness ${lufs} LUFS (aim for about -14)`); say(best === 0 && cs[3] > 0.8, `lip sync ${cs[3].toFixed(3)}, best at ${best} frames`);
process.exit(fail);
