// E-495: full numeric table values and exact bulk counts at narrow widths / 200% text.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serve } from './serve.mjs';
const engine=process.argv.find(a=>a.startsWith('--browser='))?.split('=')[1]||'chromium';
const engines={chromium,firefox,webkit};
if (!engines[engine]) throw new Error(`Unknown browser: ${engine}`);
const framework=process.argv.includes('--framework=vue')?'vue-ssr':'react';
const fixtures=framework==='vue-ssr'?JSON.parse(readFileSync(new URL('./out/vue-fixtures.json',import.meta.url),'utf8')):null;
if(fixtures)for(const [file,hash] of Object.entries(fixtures.sourceHashes)){if(createHash('sha256').update(readFileSync(new URL('../../'+file,import.meta.url))).digest('hex')!==hash)throw new Error(`Stale Vue fixture: ${file}; regenerate table-bulk-vue-fixture.mjs`);}
const server=await serve(); const browser=await engines[engine].launch(); const results=[];
try {
 const page=await browser.newPage({viewport:{width:900,height:900}});
 await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);
 await page.waitForSelector('[data-q6=ready]');
 if(process.argv.includes('--baseline-css'))await page.evaluate(()=>new Promise((resolve,reject)=>{const link=document.querySelector('link[href="/packages/styles/components.css"]');link.onload=resolve;link.onerror=reject;link.href='/tests/q6/out/table-bulk-baseline.css';}));
 await page.evaluate(async()=>{
  window.DS=await import('/packages/react/src/index.js');
  const el=document.createElement('div');document.body.replaceChildren(el);window.testRoot=ReactDOM.createRoot(el);
  window.glyphFailures=(element,bounds)=>{
   const failures=[], walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
   for(let text=walker.nextNode();text;text=walker.nextNode())for(let i=0;i<text.length;i++){
    if(/\s/.test(text.data[i]))continue;
    const range=document.createRange();range.setStart(text,i);range.setEnd(text,i+1);
    const r=range.getBoundingClientRect();
    if(r.left<bounds.left-1||r.right>bounds.right+1||r.top<bounds.top-1||r.bottom>bounds.bottom+1)failures.push(`glyph outside: ${text.data[i]}`);
   }
   return failures;
  };
 });
 for(const dir of ['ltr','rtl'])for(const scale of [1,2])for(const density of ['compact','regular'])for(const mode of ['primary','slot','columns']){
  await page.evaluate(({dir,scale,density,mode,html})=>{
   document.documentElement.dir=dir;const h=React.createElement;
   const value='12345678901234567890.12345678 BTC';
   const cell=mode==='slot'?h(DS.TableCell,{align:'end'},value):h(DS.TableCell,{align:'end',primary:value,secondary:'98765432109876543210.00 USD'});
   if(html)document.body.innerHTML=html;else ReactDOM.flushSync(()=>testRoot.render(mode==='columns'?h(DS.Table,{label:'Amounts',density,style:{width:280},columns:[{key:'name',label:'Name'},{key:'value',label:'Amount',align:'end'}],rows:[{name:'A very long textual label remains truncated',value}]}):h(DS.Table,{label:'Amounts',style:{width:280}},h(DS.TableRow,{density},h(DS.TableCell,{primary:'A very long textual label remains truncated'}),cell))));
   document.querySelectorAll('.emcd-td,.emcd-td__primary,.emcd-td__secondary').forEach(e=>{e.style.fontSize=`${14*scale}px`;e.style.lineHeight=`${20*scale}px`;});
  },{dir,scale,density,mode,html:fixtures?.fixtures[`table/${mode}/${density}`].html});
  const failures=await page.evaluate(()=>{
   const cell=document.querySelector('.emcd-td--end'),rect=cell.getBoundingClientRect();
   const failures=glyphFailures(cell,rect);
   if(!cell.querySelector('bdi'))failures.push('missing numeric bidi isolation');
   const table=document.querySelector('.emcd-table');if(table.scrollWidth>table.clientWidth+1)failures.push('table overflow');
   for(const e of cell.querySelectorAll('.emcd-td__primary,.emcd-td__secondary'))if(e.scrollWidth>e.clientWidth+1||getComputedStyle(e).textOverflow==='ellipsis')failures.push('numeric text truncates');
   const label=document.querySelector('.emcd-td:not(.emcd-td--end) .emcd-td__primary');
   if(label && getComputedStyle(label).textOverflow!=='ellipsis')failures.push('text column truncation changed');
   const textSlot=document.querySelector('.emcd-td:not(.emcd-td--end) .emcd-td__content > bdi');
   if(textSlot && getComputedStyle(textSlot).overflowWrap!=='normal')failures.push('Start slot wrapping changed');
   return failures;
  });
  results.push({kind:'table',dir,scale,density,mode,failures});
 }
 for(const dir of ['ltr','rtl'])for(const scale of [1,2])for(const width of [280,600])for(const labelMode of ['short','long','filtered']){
  await page.evaluate(({dir,scale,width,labelMode,html})=>{
   document.documentElement.dir=dir;const h=React.createElement;
   if(html)document.body.innerHTML=`<div style="width:${width}px">${html}</div>`;else ReactDOM.flushSync(()=>testRoot.render(h('div',{style:{width}},h(DS.BulkActionBar,{count:12345678,total:23456789,label:labelMode==='filtered'?'Выбраны все 12345678 по фильтру':undefined,actions:labelMode==='long'?[{label:'Überwachungsbenachrichtigungen deaktivieren'},{label:'Export selected mining devices'}]:[{label:'Изменить'},{label:'Экспорт'}],onMore:()=>{},onClear:()=>{}}))));
   document.querySelectorAll('.emcd-bulk-bar__count,.emcd-bulk-bar .emcd-btn').forEach(e=>{e.style.fontSize=`${14*scale}px`;e.style.lineHeight=`${20*scale}px`;});
  },{dir,scale,width,labelMode,html:fixtures?.fixtures[`bulk/${labelMode}`].html});
  const geometry=await page.evaluate(({expectedCount,expectedActions})=>{
   const bar=document.querySelector('.emcd-bulk-bar'),count=bar.querySelector('.emcd-bulk-bar__count'),rect=bar.getBoundingClientRect();
   const failures=glyphFailures(count,rect);
   if(count.textContent!==expectedCount)failures.push('count not exact');
   if(bar.scrollWidth>bar.clientWidth+1)failures.push('bar overflow');
   const buttons=[...bar.querySelectorAll('button')];let truncatedLabels=0;
   for(const button of buttons){const r=button.getBoundingClientRect();if(glyphFailures(button,r).length)truncatedLabels++;if(r.left<rect.left-1||r.right>rect.right+1)failures.push('action outside bar');if(!button.getAttribute('aria-label')&&!button.textContent.trim())failures.push('missing accessible action name');}
   expectedActions.forEach((name,i)=>{if((buttons[i]?.getAttribute('aria-label')||buttons[i]?.textContent.trim())!==name)failures.push('action name changed');});
   const boxes=[count,...buttons].map(e=>e.getBoundingClientRect());for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)failures.push('controls/count overlap');}
   return {failures,truncatedLabels};
  },{expectedCount:labelMode==='filtered'?'Выбраны все 12345678 по фильтру':'Выбрано 12345678 из 23456789',expectedActions:labelMode==='long'?['Überwachungsbenachrichtigungen deaktivieren','Export selected mining devices']:['Изменить','Экспорт']});
  results.push({kind:'bulk',dir,scale,width,labelMode,...geometry});
 }
 console.log(JSON.stringify({engine,framework,baselineCss:process.argv.includes('--baseline-css'),version:browser.version(),checks:results.length,failed:results.filter(r=>r.failures.length).length,results},null,2));
 process.exitCode=results.some(r=>r.failures.length)?1:0;
} finally {await browser.close();server.close();}
