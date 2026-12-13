import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../../',import.meta.url)).replace(/\/$/,'');
const extract=p=>fs.readFileSync(root+'/'+p,'utf8').split('// @chart-core:begin')[1].split('// @chart-core:end')[0];
const core=extract('packages/vue/src/chart.js');
assert.equal(core,extract('packages/react/src/index.js'));
const chartModel=Function('devWarn',core+'\nreturn chartModel;')(()=>{});
const rows=[];
for(const height of [24,200]) for(const type of ['bars','line-bars']) {
 const m=chartModel({type,height,series:[{data:[5,0,null,5]},{data:[5,0,null,5]}]});
 const bars=m.marks.filter(x=>x.cls.includes('__bar--zero'));
 assert.equal(bars.length,type==='bars'?2:1);
 assert(bars.every(x=>x.attrs.height===2));
 rows.push({type,height,zeroHeights:bars.map(x=>x.attrs.height)});
}
for(const height of [24,200]) for(const type of ['line','area','line-bars','multi-line','dual-area']) {
 const m=chartModel({type,height,series:[{data:[4,6,null,null,5,3]},{data:[3,5,null,null,2,4]}]});
 const paths=m.marks.filter(x=>x.cls.includes('__line')||x.cls.includes('__area'));
 const spans=paths.map(p=>[...p.attrs.d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map(x=>+x[1]));
 assert(spans.length>0);
 assert(spans.every(xs=>Math.max(...xs)<=250||Math.min(...xs)>=750));
 assert.equal(m.gaps.length,2);
 assert(Math.abs(m.gaps[0].x-1000/3)<0.001);
 rows.push({type,height,gaps:m.gaps,spans:spans.map(xs=>[Math.min(...xs),Math.max(...xs)])});
}
const stack=chartModel({type:'stacked-bars',series:[{data:[0,0]},{data:[0,0]}]});
assert.equal(stack.empty,false);assert.equal(stack.marks.length,0);
const paths=['packages/vue/src/chart.js','packages/react/src/index.js'];
const evidence={date:'2026-12-09',scope:'Existing shared chart geometry; no browser or Figma parity claim',sources:Object.fromEntries(paths.map(p=>[p,createHash('sha256').update(fs.readFileSync(root+'/'+p)).digest('hex')])),cases:rows,stackedZero:{empty:stack.empty,marks:stack.marks.length},failures:[]};
fs.writeFileSync(root+'/docs/review/e627-code-facts-2026-12-09.json',JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({cases:rows.length,stackedZero:evidence.stackedZero,failures:0}));
