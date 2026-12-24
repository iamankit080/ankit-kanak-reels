import fs from 'fs';
for (const f of ['ankit','kanak']) { const b=fs.readFileSync(`out/${f}.glb`); const n=b.readUInt32LE(12); const j=JSON.parse(b.slice(20,20+n));
 console.log(f, b.toString('latin1',0,4), 'size ok', b.readUInt32LE(8)===b.length, 'nodes',j.nodes.length,'meshes',j.meshes.length,'morph',j.meshes.some(m=>m.primitives[0].targets), 'balls', j.nodes.filter(x=>/^ball[RL]$/.test(x.name)).length, 'clips', j.animations.map(a=>a.name).join(',')); }
