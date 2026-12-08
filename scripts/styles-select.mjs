#!/usr/bin/env node
// E-638: emit ordered component CSS with dependencies from Vue composition.
// Both renderers share these styles. Include custom slot content in the request.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const order=JSON.parse(read('packages/styles/manifest.json'));
// Shared class families may be used without importing a component (Radio/Checkbox,
// Textarea/Input). Include the CSS owner, not only SFC imports.
const families=order.map(name=>[name,read(`packages/styles/components/${name}.css`).match(/^\.(emcd-[a-z0-9_-]+)/m)?.[1]]).filter(([,prefix])=>prefix);
const selected=new Set();const seen=new Set();
function add(name) {
 if(seen.has(name))return;seen.add(name);
 const vue=`packages/vue/src/Ds${name}.vue`;
 if(!order.includes(name)&&!fs.existsSync(path.join(root,vue)))throw new Error(`Unknown component: ${name}`);
 if(order.includes(name))selected.add(name);
 if(fs.existsSync(path.join(root,vue))) {
  const source=read(vue);
  for(const m of source.matchAll(/from ['"]\.\/Ds(\w+)\.vue['"]/g))add(m[1]);
  const classes=[...source.matchAll(/\bemcd-[a-z0-9_-]+/g)].map(m=>m[0]);
  for(const [owner,prefix] of families)if(classes.some(c=>c===prefix||c.startsWith(prefix+'__')||c.startsWith(prefix+'--')))add(owner);
 }

 // Internal subcomponents share a CSS source.
 const shared={RadioGroup:'Radio',MenuItem:'Menu',Tab:'Tabs',Segment:'Segmented',StepTextVertical:'StepperVertical',StepIndicator:'StepperVertical'};
 if(shared[name])add(shared[name]);
}
const args=process.argv.slice(2);
if(!args.length)throw new Error('Usage: node scripts/styles-select.mjs Table Status > app.css');
// Shared accessibility/data-age utilities, skeleton animation, and raw icon sizes.
for(const name of ['Status','Skeleton','Icon',...args.flatMap(x=>x.split(','))])add(name);
process.stdout.write(read('packages/styles/base.css')+'\n'+order.filter(n=>selected.has(n)).map(n=>read(`packages/styles/components/${n}.css`)).join('\n'));
