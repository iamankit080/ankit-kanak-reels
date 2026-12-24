// node build.mjs            -> viewer.html, sheets, layers and GLBs in out/
// node build.mjs viewer     -> viewer.html only
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn } from 'child_process'; import esbuild from 'esbuild';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const bundle = async (f) => (await esbuild.build({ entryPoints: [f], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020' })).outputFiles[0].text;
if (fs.existsSync('src/viewer.js')) {
  const js = (await bundle('src/viewer.js')).replace(/<\/script/gi, '<\\/script');
  fs.writeFileSync('viewer.html', fs.readFileSync('src/viewer.template.html', 'utf8').replace('/*BUNDLE*/', () => js)); console.log('viewer.html');
}
if (process.argv[2] === 'viewer') process.exit(0);
const js = await bundle('src/sheet.js'); fs.mkdirSync('out', { recursive: true });
const groups = process.argv[2] ? process.argv.slice(2) : ['sheet:ankit', 'sheet:kanak', 'motion:ankit', 'motion:kanak', 'glb:ankit,glb:kanak', 'bg,layer,reel:1:1.2,reel:2:11.2,reel:3:25.9'];
const run = (jobs) => new Promise((ok, bad) => {      // one headless Chrome per group, side by side
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')); let p;
  const end = (e) => { clearTimeout(tm); srv.close(); p.kill(); e ? bad(new Error(e)) : ok(); };
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST') { const b = []; q.on('data', (d) => b.push(d)); q.on('end', () => { r.end('ok'); const n = path.basename(u.searchParams.get('name')), d = Buffer.concat(b); if (n === 'done') end(); else if (n === 'error') end(d.toString()); else { fs.writeFileSync('out/' + n, d); console.log('out/' + n, (d.length / 1024 | 0) + ' KB'); } }); }
    else if (u.pathname === '/sheet.js') { r.setHeader('content-type', 'text/javascript'); r.end(js); }
    else { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><meta charset=utf-8><body><script src="/sheet.js"></script>'); }
  });
  const tm = setTimeout(() => end('timed out: ' + jobs), 90000);
  srv.listen(0, '127.0.0.1', () => { p = spawn(CHROME, ['--headless=new', '--no-first-run', '--user-data-dir=' + tmp, '--ignore-gpu-blocklist', `http://127.0.0.1:${srv.address().port}/?jobs=${encodeURIComponent(jobs)}`], { stdio: 'ignore' }); });
});
await Promise.all(groups.map(run));
