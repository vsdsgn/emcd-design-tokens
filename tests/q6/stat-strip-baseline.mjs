// Capture immutable E-625 inputs before editing. Recreate with --ref=<recorded commit>.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const ref=process.argv.find(a=>a.startsWith('--ref='))?.slice(6)||'HEAD';
const commit=execFileSync('git',['rev-parse',ref],{cwd:root,encoding:'utf8'}).trim();
const dir=path.join(root,'tests/q6/out/stat-strip-baseline');
const hashes={};
function capture(file){
 if(hashes[file])return;
 const content=execFileSync('git',['show',`${commit}:${file}`],{cwd:root});
 hashes[file]=createHash('sha256').update(content).digest('hex');
 const destination=path.join(dir,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,content);
 if(file.startsWith('packages/vue/src/'))for(const m of content.toString().matchAll(/\b(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g))capture(path.posix.normalize(path.posix.join(path.posix.dirname(file),m[1])));
}
for(const file of ['packages/react/src/index.js','packages/styles/components.css','claude-ds/components/StatStrip/style.css','packages/vue/src/DsStatStrip.vue'])capture(file);
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({commit,sourceHashes:hashes},null,2)+'\n');
console.log(JSON.stringify({commit,files:Object.keys(hashes).length,directory:dir}));
