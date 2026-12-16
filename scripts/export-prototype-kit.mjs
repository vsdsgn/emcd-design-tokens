// Export a reproducible, tracked-only design-system context pack.
// Run in an approved checkout. Review the exported data before distributing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';

const git = (...args) => execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 });
const root = git('rev-parse','--show-toplevel').toString().trim();
process.chdir(root);
const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/export-prototype-kit.mjs <new-output-directory>');
const dest = resolve(output);
if (existsSync(dest)) throw new Error('Output must not exist');
const sha = git('rev-parse','HEAD').toString().trim();
const exact = new Set(['AGENTS.md','README.md','design.md','llms.txt','package.json','package-lock.json','docs/api.md','docs/ds-manifest.json','docs/rules.json','docs/RULES.md','docs/BUILD-RULES.md','docs/patterns.md','docs/constructions.md','docs/motion.md','docs/platforms.md','docs/sizing.md','docs/rtl.md','docs/typography-l10n.md','docs/a11y-contrast-standard.md','docs/claude-ds.md','docs/handover/START-HERE.md','docs/handover/STATUS.md','docs/handover/ROADMAP.md','docs/handover/AI-PLAYBOOK.md','docs/handover/PROTOTYPE-KIT.md','claude-ds/registry.json','claude-ds/sections/transfer-spec.md','packages/README.md','tests/code/package.json','tests/code/package-lock.json','tests/q6/index.html','tests/q6/app.js','tests/q6/react-shim.js']);
const prefixes = ['docs/contracts/','docs/components/','tokens/','build/','packages/react/','packages/vue/','packages/styles/','claude-ds/components/','claude-ds/bundle/'];
const required = ['docs/handover/START-HERE.md','docs/handover/STATUS.md','docs/handover/ROADMAP.md','AGENTS.md','llms.txt','design.md','docs/ds-manifest.json','docs/rules.json','build/css/index.css','packages/styles/components.css','packages/react/src/index.js','packages/vue/src/index.js','claude-ds/sections/transfer-spec.md','tests/code/package.json','tests/code/package-lock.json','tests/q6/index.html','tests/q6/app.js','tests/q6/react-shim.js'];
const entries = git('ls-tree','-r','-z',sha).toString().split('\0').filter(Boolean).map(row => {
  const i = row.indexOf('\t'); const [mode,type,oid] = row.slice(0,i).split(' ');
  return {mode,type,oid,path:row.slice(i+1)};
}).filter(e => e.type==='blob' && ['100644','100755'].includes(e.mode) && (exact.has(e.path)||prefixes.some(p=>e.path.startsWith(p))) && !e.path.split('/').some(p=>p.startsWith('.')||p==='node_modules'||p==='private'));
const files=new Set(entries.map(e=>e.path));
for(const name of required) if(!files.has(name))throw new Error('Missing required tracked source: '+name);
const scratch=mkdtempSync(join(tmpdir(),'ds-kit-'));
try {
  const result=[];
  for(const entry of entries.sort((a,b)=>a.path.localeCompare(b.path,'en'))) {
    const data=git('cat-file','blob',entry.oid);
    if(data.subarray(0,100).toString().startsWith('version https://git-lfs.github.com/spec/v1'))throw new Error('Unresolved LFS pointer: '+entry.path);
    const target=join(scratch,entry.path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,data);
    result.push({path:entry.path,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
  }
  writeFileSync(join(scratch,'KIT-MANIFEST.json'),JSON.stringify({schema:1,sourceCommit:sha,kind:'tracked-context-and-runtime-source',files:result},null,2)+'\n');
  mkdirSync(dest);
  // Copy only generated files; no workspace metadata, secrets or untracked files.
  for(const name of [...result.map(e=>e.path),'KIT-MANIFEST.json']){
    const target=join(dest,name);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,readFileSync(join(scratch,name)));
  }
  console.log('Exported '+result.length+' tracked files from '+sha+' into '+dest);
} finally {rmSync(scratch,{recursive:true,force:true});}
