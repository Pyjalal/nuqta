import fs from 'fs';import path from 'path';
const root=process.argv[2];
function walk(d,o=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p,o);else o.push(p)}return o}
const files=walk(root);
const css=files.filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const defined=new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m=>m[1]));
const used=new Map();
for(const f of files.filter(f=>f.endsWith('.tsx'))){const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/class(?:Name)?=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\}|\{'([^']*)'\})/g)){
  const t=(m[1]||m[2]||m[3]||m[4]).replace(/\$\{[^}]*\}/g,' ');
  for(const c of t.split(/\s+/)){if(c&&/^[a-zA-Z_-][\w-]*$/.test(c)&&!defined.has(c)){(used.get(c)||used.set(c,new Set()).get(c)).add(path.relative(root,f))}}}}
console.log(used.size);for(const [c,f] of used)console.log(c,[...f].join(','));
