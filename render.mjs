// node render.mjs goat                    -> out/goat.mp4, with audio/goat/voice.wav if it exists
// node render.mjs goat --frames 0,90,300  -> only those stills, in the frame folder
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, spawnSync } from 'child_process'; import esbuild from 'esbuild';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', N = 6, ep = process.argv[2];
const out = `out/${ep === 'bumrah' ? 'reel' : ep}.mp4`, wav = `audio/${ep}/voice.wav`, sound = fs.existsSync(wav);
const js = (await esbuild.build({ entryPoints: ['src/reel.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', alias: { episode: path.resolve(`episodes/${ep}.js`) } })).outputFiles[0].text;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), only = process.argv[3] === '--frames' ? process.argv[4] : null; let total = 0;
const run = (query, i) => new Promise((ok, bad) => {
  let p; const end = (e) => { clearTimeout(tm); srv.close(); p.kill(); e ? bad(new Error(e)) : ok(); };
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST') { const b = []; q.on('data', (d) => b.push(d)); q.on('end', () => { r.end('ok'); const n = path.basename(u.searchParams.get('name')), d = Buffer.concat(b); if (n === 'done') { total = +d.toString(); end(); } else if (n === 'error') end(d.toString()); else fs.writeFileSync(path.join(dir, n), d); }); }
    else if (u.pathname === '/reel.js') { r.setHeader('content-type', 'text/javascript'); r.end(js); }
    else { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><meta charset=utf-8><body><script src="/reel.js"></script>'); }
  });
  const tm = setTimeout(() => end('timed out, part ' + i), 400000);
  srv.listen(0, '127.0.0.1', () => { p = spawn(CHROME, ['--headless=new', '--no-first-run', '--user-data-dir=' + path.join(dir, 'chrome' + i), '--ignore-gpu-blocklist', `http://127.0.0.1:${srv.address().port}/?${query}`], { stdio: 'ignore' }); });
});
if (only) await run('frames=' + only, 0); else await Promise.all(Array.from({ length: N }, (_, i) => run(`i=${i}&n=${N}`, i)));
const got = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length; console.log('frames', got, 'of', total, dir);
if (!only) {
  if (got !== total) throw new Error('missing frames');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(dir, 'f_%04d.jpg'), ...(sound ? ['-i', wav, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: 'inherit' });
  if (r.status) throw new Error('ffmpeg failed'); console.log(out);
}
