// E-638: selected CSS has identical computed styles to the aggregate on Q6 compositions.
import { chromium, firefox, webkit } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { serve, ROOT } from './serve.mjs';
const engine = process.argv.find(a => a.startsWith('--browser='))?.split('=')[1] || 'chromium';
const engines = { chromium, firefox, webkit };
if (!engines[engine]) throw new Error(`Unknown browser: ${engine}`);
console.log('Engine:', engine);
const server=await serve();const browser=await engines[engine].launch();let failed=0;
const common=['Sidebar','PageHeader','Button'];
const pages=[
 ['b2c',[...common,'StatStrip','FleetSummary','ChartCard','ChartPlot','StatCard','Table','Status']],
 ['workers',[...common,'Search','Table','Checkbox','Status']],
 ['withdraw',[...common,'StatStrip','KeyValueRow','Modal','Input','InputAmount']],
 ['monitoring',[...common,'ChartCard','ChartPlot']],
 ['mobile',['TopBar','IconButton','Icon','StatStrip','Segmented','ListItem','TabBar','Sheet','Button','Checkbox']]
];
const original=readFileSync(ROOT+'/packages/styles/components.css','utf8');
try {
 for(const [name,components] of pages) {
  const css=execFileSync(process.execPath,[ROOT+'/scripts/styles-select.mjs',...components],{encoding:'utf8'});
  for(const theme of ['light','dark']) {
   const snapshots=[];
   for(const subset of [false,true]) {
    const page=await browser.newPage({viewport:{width:name==='mobile'?375:900,height:900},reducedMotion:'reduce'});
    if(subset)await page.route('**/packages/styles/components.css',route=>route.fulfill({contentType:'text/css',body:css}));
    await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=${name}&n=100&fit=1&theme=${theme}`);
    await page.waitForSelector('[data-q6=ready]');
    if(name==='withdraw')await page.click('#open-withdraw');
    if(name==='mobile')await page.click('#open-sheet');
    await page.waitForTimeout(500);
    snapshots.push(await page.evaluate(()=>[...document.querySelectorAll('#root *')].map(e=>{const c=getComputedStyle(e);return [e.tagName,e.className.baseVal??e.className,...['display','position','color','backgroundColor','font','width','height','padding','margin','border','borderRadius','gap','textAlign','whiteSpace','overflow','boxShadow'].map(p=>c[p])];})));
    await page.close();
   }
   const differences=snapshots[0].map((s,i)=>JSON.stringify(s)===JSON.stringify(snapshots[1][i])?null:{full:s,subset:snapshots[1][i]}).filter(Boolean);
   if(differences.length)failed++;
   console.log(`${differences.length?'✗':'✓'} ${name} ${theme}: differences=${differences.length}; gzip=${gzipSync(css).length}/${gzipSync(original).length}`);
   if(differences.length)console.log(JSON.stringify(differences.slice(0,2)));
  }
 }
}finally{await browser.close();server.close();}
process.exitCode=failed?1:0;
