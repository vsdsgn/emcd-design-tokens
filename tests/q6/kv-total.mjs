// E-626: actual React DOM and Vue SSR geometry; no Vue hydration/event claim.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serve } from './serve.mjs';
import { cases } from './kv-total-cases.mjs';
const option=(name,fallback)=>process.argv.find(a=>a.startsWith(`--${name}=`))?.slice(name.length+3)??fallback;
const engine=option('browser','chromium'), framework=option('framework','react');
if(!['react','vue'].includes(framework)||!{chromium,firefox,webkit}[engine])throw Error('Invalid engine/framework');
const baseline=process.argv.includes('--baseline-css');
const hash=p=>createHash('sha256').update(readFileSync(new URL('../../'+p,import.meta.url))).digest('hex');
const paths=['packages/react/src/index.js','packages/styles/components.css','claude-ds/components/KeyValueRow/style.css','tests/q6/kv-total.mjs','tests/q6/kv-total-cases.mjs'];
const sourceHashes=Object.fromEntries(paths.map(p=>[p,hash(p)]));
const vue=framework==='vue'?JSON.parse(readFileSync(new URL('./out/kv-total-vue-fixtures.json',import.meta.url))):null;
if(vue){
 if(vue.framework!=='vue-ssr'||!vue.sourceHashes['packages/vue/src/DsKeyValueRow.vue'])throw Error('Invalid fixtures');
 for(const [p,h] of Object.entries(vue.sourceHashes)){if(hash(p)!==h)throw Error('Stale fixture: '+p);sourceHashes[p]=h;}
}
if(baseline)sourceHashes['tests/q6/out/kv-total-baseline.css']=hash('tests/q6/out/kv-total-baseline.css');
const server=await serve();let browser;
try{
 browser=await {chromium,firefox,webkit}[engine].launch();
 const page=await browser.newPage({viewport:{width:1000,height:800}});const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);
 await page.waitForSelector('[data-q6=ready]');
 if(baseline)await page.evaluate(()=>new Promise((resolve,reject)=>{const l=document.querySelector('link[href="/packages/styles/components.css"]');l.onload=resolve;l.onerror=reject;l.href='/tests/q6/out/kv-total-baseline.css';}));
 await page.evaluate(async ({cases,html})=>{
  const DS=await import('/packages/react/src/index.js');
  document.documentElement.classList.remove('emcd-fit');
  document.body.className='';document.body.style.margin='0';document.body.replaceChildren();
  const host=document.createElement('main');document.body.append(host);
  const h=React.createElement;
  const style=c=>({width:c.width,margin:'16px',boxSizing:'border-box','--type-label-md-size':`${14*c.scale}px`,'--type-label-md-line-height':`${20*c.scale}px`,'--type-body-md-size':`${14*c.scale}px`,'--type-body-md-line-height':`${20*c.scale}px`});
  if(html){
   for(const c of cases){const section=document.createElement('section');section.dataset.case=c.id;section.dir=c.dir;section.className=c.fit?'emcd-fit':'';for(const [k,v]of Object.entries(style(c)))if(k.startsWith('--'))section.style.setProperty(k,v);else section.style[k]=typeof v==='number'?`${v}px`:v;section.innerHTML=html[c.key].html;host.append(section);}
  }else{
   const root=ReactDOM.createRoot(host);ReactDOM.flushSync(()=>root.render(h(React.Fragment,null,...cases.map(c=>h('section',{key:c.id,'data-case':c.id,dir:c.dir,className:c.fit?'emcd-fit':'',style:style(c)},h('dl',{className:'emcd-kv-list'},h(DS.KeyValueRow,c.props)))))));
  }
  await document.fonts.ready;
 },{cases,html:vue?.fixtures});
 const results=await page.evaluate(cases=>cases.map(c=>{
  const section=[...document.querySelectorAll('[data-case]')].find(n=>n.dataset.case===c.id);
  const row=section.querySelector('.emcd-kv'),value=row.querySelector('.emcd-kv__value'),key=row.querySelector('.emcd-kv__key');
  const r=row.getBoundingClientRect(),v=value.getBoundingClientRect(),k=key.getBoundingClientRect(),css=getComputedStyle(row),vcss=getComputedStyle(value),failures=[];
  const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
  const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  const line=20*c.scale,expected=line+(c.emphasis==='total'?(c.fit?25:20):16);
  if(c.content==='short'&&Math.abs(r.height-expected)>0.6)failures.push(`height ${r.height} expected ${expected}`);
  if(Math.abs(r.width-c.width)>0.6||!inside(v,r)||!inside(k,r))failures.push('element overflow');
  if(overlap(v,k))failures.push('key/value overlap');
  if(c.emphasis==='total'&&c.fit&&(parseFloat(css.borderTopWidth)!==1||css.boxShadow!=='none'||css.paddingTop!=='12px'||css.paddingBottom!=='12px'))failures.push('fit border/padding');
  if(!c.fit&&c.emphasis==='total'&&(parseFloat(css.borderTopWidth)!==0||css.paddingBottom!=='8px'))failures.push('legacy geometry changed');
  const bdi=value.querySelector('bdi');
  if(['default','stale'].includes(c.state)){
   if(!bdi||bdi.textContent!==c.props.value)failures.push('numeric value changed');
   if(vcss.textOverflow==='ellipsis'||vcss.whiteSpace==='nowrap')failures.push('numeric truncation policy');
   const walker=document.createTreeWalker(bdi,NodeFilter.SHOW_TEXT);
   let n;while((n=walker.nextNode()))for(let i=0;i<n.length;i++){const range=document.createRange();range.setStart(n,i);range.setEnd(n,i+1);for(const rect of range.getClientRects())if(rect.width>0&&!inside(rect,v)){failures.push('numeric glyph overflow');break;}}
   const clock=value.querySelector('.emcd-kv__stale');if(clock&&overlap(clock.getBoundingClientRect(),bdi.getBoundingClientRect()))failures.push('clock/value overlap');
   if(c.content==='long'&&r.height<=expected)failures.push('long value did not grow');
  }
  if(c.state==='no-data'&&!value.textContent.includes('—'))failures.push('no-data missing');
  if(c.state==='skeleton'&&row.getAttribute('aria-busy')!=='true')failures.push('skeleton busy missing');
  return {id:c.id,height:r.height,expectedShortHeight:expected,paddingTop:css.paddingTop,paddingBottom:css.paddingBottom,borderTop:css.borderTopWidth,failures:[...new Set(failures)]};
 }),cases);
 const failed=results.filter(r=>r.failures.length).length;
 console.log(JSON.stringify({engine,framework:framework==='vue'?'vue-ssr':'react-dom',scope:'Geometry and numeric visibility; Vue hydration/events not exercised',baselineCss:baseline,version:browser.version(),sourceHashes,checks:results.length,failed,pageErrors:errors,results},null,2));
 if(failed||errors.length)process.exitCode=1;
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
