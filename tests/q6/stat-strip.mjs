// E-625 geometry: actual React DOM / compiled Vue SSR, not hydration or screen-reader acceptance.
import {chromium,firefox,webkit} from 'playwright';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {serve} from './serve.mjs';
import {cases} from './stat-strip-cases.mjs';
const option=(n,f)=>process.argv.find(a=>a.startsWith(`--${n}=`))?.slice(n.length+3)??f;
const engine=option('browser','chromium'),framework=option('framework','react');
const baseline=process.argv.includes('--baseline'),referencePath=option('reference',null),output=option('output',null);
if(!{chromium,firefox,webkit}[engine]||!['react','vue'].includes(framework))throw Error('Invalid browser/framework');
if(!baseline&&!referencePath)throw Error('Current run requires --reference=<same-browser/framework baseline JSON>');
const reference=referencePath?JSON.parse(readFileSync(referencePath,'utf8')):null;
if(reference&&(!reference.baseline||reference.engine!==engine||reference.framework!==framework))throw Error('Invalid reference');
const prefix=baseline?'tests/q6/out/stat-strip-baseline/':'';
const hash=p=>createHash('sha256').update(readFileSync(new URL('../../'+p,import.meta.url))).digest('hex');
const sourceHashes={};
for(const p of ['packages/react/src/index.js','packages/styles/components.css','claude-ds/components/StatStrip/style.css'])sourceHashes[prefix+p]=hash(prefix+p);
for(const p of ['tests/q6/stat-strip.mjs','tests/q6/stat-strip-cases.mjs','build/css/ds.min.css'])sourceHashes[p]=hash(p);
if(reference)for(const p of ['tests/q6/stat-strip.mjs','tests/q6/stat-strip-cases.mjs','build/css/ds.min.css'])if(reference.sourceHashes[p]!==sourceHashes[p])throw Error('Reference uses different harness/cases/tokens: '+p);
const snapshot=JSON.parse(readFileSync(new URL('./out/stat-strip-baseline/manifest.json',import.meta.url),'utf8'));
if(reference&&reference.baselineCommit!==snapshot.commit)throw Error('Reference uses a different baseline commit');
if(baseline)for(const [p,h]of Object.entries(snapshot.sourceHashes))if(hash(prefix+p)!==h)throw Error('Baseline source changed: '+p);
const vue=framework==='vue'?JSON.parse(readFileSync(new URL(`./out/stat-strip-vue-${baseline?'baseline':'current'}.json`,import.meta.url),'utf8')):null;
if(vue){if(vue.framework!=='vue-ssr'||vue.baseline!==baseline)throw Error('Invalid SSR fixture');for(const [p,h]of Object.entries(vue.sourceHashes)){if(hash(p)!==h)throw Error('Stale fixture '+p);sourceHashes[p]=h;}}
const server=await serve();let browser;const results=[],pageErrors=[];
try{
 browser=await {chromium,firefox,webkit}[engine].launch();
 for(const viewport of [...new Set(cases.map(c=>c.viewport))]){
  const page=await browser.newPage({viewport:{width:viewport,height:900}});page.on('pageerror',e=>pageErrors.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);await page.waitForSelector('[data-q6=ready]');
  if(baseline)await page.evaluate(()=>new Promise((resolve,reject)=>{const l=document.querySelector('link[href="/packages/styles/components.css"]');l.onload=resolve;l.onerror=reject;l.href='/tests/q6/out/stat-strip-baseline/packages/styles/components.css';}));
  const subset=cases.filter(c=>c.viewport===viewport);
  await page.evaluate(async({cases,html,module})=>{
   const DS=await import(module);document.documentElement.classList.remove('emcd-fit');document.body.className='';document.body.replaceChildren();
   const host=document.createElement('main');document.body.append(host);const h=React.createElement;
   const styles=c=>({width:c.width,margin:'16px',boxSizing:'border-box','--type-heading-lg-size':`${20*c.scale}px`,'--type-heading-lg-line-height':`${28*c.scale}px`,'--type-label-lg-size':`${16*c.scale}px`,'--type-label-lg-line-height':`${24*c.scale}px`,'--type-label-md-size':`${14*c.scale}px`,'--type-label-md-line-height':`${20*c.scale}px`,'--type-label-sm-size':`${12*c.scale}px`,'--type-label-sm-line-height':`${16*c.scale}px`,'--type-display-md-size':`${28*c.scale}px`,'--type-display-md-line-height':`${36*c.scale}px`,'--type-heading-md-size':`${18*c.scale}px`,'--type-heading-md-line-height':`${24*c.scale}px`});
   if(html)for(const c of cases){const section=document.createElement('section');section.dataset.case=c.id;section.dir=c.dir;section.className=c.fit?'emcd-fit':'';for(const[k,v]of Object.entries(styles(c)))if(k.startsWith('--'))section.style.setProperty(k,v);else section.style[k]=typeof v==='number'?v+'px':v;section.innerHTML=html[c.fixture];host.append(section);}
   else{const root=ReactDOM.createRoot(host);ReactDOM.flushSync(()=>root.render(h(React.Fragment,null,...cases.map(c=>h('section',{key:c.id,'data-case':c.id,dir:c.dir,className:c.fit?'emcd-fit':'',style:styles(c)},h(DS.StatStrip,c.props))))));}
   await document.fonts.ready;
  },{cases:subset,html:vue?.fixtures,module:'/'+prefix+'packages/react/src/index.js'});
  results.push(...await page.evaluate(cases=>{
   const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
   const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
   const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   function glyphs(e,bounds){const errors=[];const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode())for(let i=0;i<n.length;i++){if(/\s/.test(n.data[i]))continue;const range=document.createRange();range.setStart(n,i);range.setEnd(n,i+1);for(const r of range.getClientRects())if(r.width>0&&!inside(r,bounds))errors.push(n.data[i]);}return errors;}
   function firstGlyph(e,character){const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){const i=n.data.indexOf(character);if(i<0)continue;const range=document.createRange();range.setStart(n,i);range.setEnd(n,i+1);return [...range.getClientRects()].find(r=>r.width>0)||null;}return null;}
   return cases.map(c=>{
    const host=[...document.querySelectorAll('[data-case]')].find(n=>n.dataset.case===c.id),root=host.querySelector('.emcd-stat-strip'),r=root.getBoundingClientRect();
    const stats=[...root.querySelectorAll('.emcd-stat-strip__stat')],values=[...root.querySelectorAll('.emcd-stat-strip__value,.emcd-stat-strip__hero-value')];
    const ages=[...root.querySelectorAll('.emcd-stat-strip__age')].filter(visible),ageTexts=ages.map(a=>a.querySelector('.emcd-data-age__text'));
    const failures=[],observations=[];const target=c.fit&&c.layout==='row';
    const expectedAge=c.state==='stale'&&c.updated!=null&&c.updated!==''?1:0;
    if(ages.length!==expectedAge)failures.push(`visible ages ${ages.length} expected ${expectedAge}`);
    if(root.querySelectorAll('.emcd-stat-strip__age').length!==expectedAge)failures.push('raw age count changed');
    if(values.length!==c.count)failures.push('numeric cell count changed');
    if(Math.abs(r.width-c.width)>0.6)failures.push('root width changed');
    values.forEach((v,i)=>{const b=v.querySelector('bdi'),expected=c.state==='no-data'?'—':c.props.stats[i].value;
     if(v.textContent!==expected||(!b&&c.state!=='no-data'))failures.push('numeric content/isolation changed');
     const bounds=v.getBoundingClientRect();if(!inside(bounds,r)||glyphs(b||v,bounds).length)failures.push('numeric glyph overflow');
     if(getComputedStyle(v).textOverflow==='ellipsis'||getComputedStyle(v).whiteSpace==='nowrap')failures.push('numeric truncation');
    });
    for(const [i,a]of ages.entries()){
     const text=ageTexts[i],bounds=a.getBoundingClientRect();
     if(!text||text.textContent!==String(c.updated))failures.push('timestamp text changed');
     if(target&&text){
      if(getComputedStyle(text).unicodeBidi!=='plaintext')failures.push('timestamp bidi isolation missing');
      if(c.updated==='5 мин назад'){
       const five=firstGlyph(text,'5'),em=firstGlyph(text,'м');
       if(!five||!em||five.left>=em.left)failures.push('timestamp visual order changed: 5 must precede мин');
      }
     }
     if(text&&(!inside(bounds,r)||!inside(text.getBoundingClientRect(),bounds)||glyphs(text,text.getBoundingClientRect()).length||glyphs(text,bounds).length)) (target?failures:observations).push('timestamp glyph overflow');
     for(const other of [...values,...root.querySelectorAll('.emcd-stat-strip__label,.emcd-stat-strip__info,.emcd-stat-strip__caption,.emcd-stat-strip__title')].filter(visible))if(overlap(bounds,other.getBoundingClientRect()))(target?failures:observations).push('timestamp overlaps content');
     const clock=a.querySelector('svg');if(clock&&text&&overlap(clock.getBoundingClientRect(),text.getBoundingClientRect()))(target?failures:observations).push('clock overlaps timestamp');
     if(target&&clock&&!inside(clock.getBoundingClientRect(),bounds))failures.push('clock outside timestamp row');
     if(target&&stats.length&&bounds.bottom>Math.min(...stats.map(s=>s.getBoundingClientRect().top))+1)failures.push('timestamp is not above stats');
    }
    const box=e=>{const b=e.getBoundingClientRect();return [b.left-r.left,b.top-r.top,b.width,b.height].map(v=>Math.round(v*1000)/1000);};
    return {id:c.id,pair:c.pair,fit:c.fit,state:c.state,layout:c.layout,width:c.width,viewport:c.viewport,count:c.count,scale:c.scale,shortAge:c.updated==='5 мин назад',longNumber:!!c.longNumber,geometry:{root:[r.width,r.height],stats:stats.map(box),values:values.map(box),ages:ages.map(box),ageText:ageTexts.filter(Boolean).map(box),labels:[...root.querySelectorAll('.emcd-stat-strip__label,.emcd-stat-strip__hero-label')].filter(visible).map(box)},visibleAges:ages.length,failures:[...new Set(failures)],observations:[...new Set(observations)]};
   });
  },subset));await page.close();
 }
 const byId=new Map(results.map(r=>[r.id,r]));let legacyCompared=0;
 const refById=new Map(reference?.results.map(r=>[r.id,r])||[]);
 const near=(a,b)=>{if(typeof a==='number')return typeof b==='number'&&Math.abs(a-b)<=0.6;if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>near(x,b[i]));return a&&b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>near(a[k],b[k]));};
 for(const c of cases){const r=byId.get(c.id);if(!r)throw Error('Missing case '+c.id);
  if(c.fit&&c.layout==='row'&&c.state==='stale'){
   const d=byId.get(c.pair+'/default');if(!d)throw Error('Missing Default pair');
   if(!near(r.geometry.values.map(b=>b[2]),d.geometry.values.map(b=>b[2])))r.failures.push('stale numeric widths differ from Default');
   // NM-30 deliberately adds a readable metadata row; equality of total height
   // with Default is no longer a requirement. Numeric cell widths still match.
  }
  if(reference&&(!c.fit||c.layout!=='row'||c.state!=='stale')){
   const before=refById.get(c.id);if(!before)throw Error('Missing reference '+c.id);legacyCompared++;
   if(!near(r.geometry,before.geometry)||r.visibleAges!==before.visibleAges)r.failures.push('legacy/control geometry changed');
  }
  // Preserve raw failures. Only the observed unchanged legacy numeric overflow
  // can be classified as pre-existing, never a new/fit failure or another kind
  // of error. Exact geometry plus the same failure in this browser's baseline
  // is required, beyond the looser tolerance used by layout regression checks.
  const before=refById.get(c.id);
  r.knownBaselineFailures=reference&&!c.fit&&before&&JSON.stringify(r.geometry)===JSON.stringify(before.geometry)&&r.visibleAges===before.visibleAges
   ?r.failures.filter(f=>f==='numeric glyph overflow'&&before.failures.includes(f)):[];
  r.newOrScopedFailures=r.failures.filter(f=>!r.knownBaselineFailures.includes(f));
 }
 const result={engine,framework,baseline,baselineCommit:snapshot.commit,scope:'Paired geometry and visible text; Vue SSR only, no hydration or screen-reader claim. Raw unchanged legacy numeric overflows remain recorded; failed counts new/scoped failures.',version:browser.version(),sourceHashes,checks:results.length,failed:results.filter(r=>r.newOrScopedFailures.length).length,observedFailed:results.filter(r=>r.failures.length).length,knownBaselineFailed:results.filter(r=>r.knownBaselineFailures.length).length,legacyCompared,pageErrors,results};
 const json=JSON.stringify(result,null,2)+'\n';if(output){writeFileSync(output,json);console.log(JSON.stringify({output,checks:result.checks,failed:result.failed,observedFailed:result.observedFailed,knownBaselineFailed:result.knownBaselineFailed,legacyCompared,pageErrors}));}else console.log(json);
 if(result.failed||pageErrors.length)process.exitCode=1;
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
