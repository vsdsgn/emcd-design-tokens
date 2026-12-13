// E-634/636/637/639: behavioural and geometry regressions on real Chromium.
import { chromium, firefox, webkit } from 'playwright';
import { serve } from './serve.mjs';
const engine = process.argv.find(a => a.startsWith('--browser='))?.split('=')[1] || 'chromium';
const engines = { chromium, firefox, webkit };
if (!engines[engine]) throw new Error(`Unknown browser: ${engine}`);
console.log('Engine:', engine);
const server = await serve();
const browser = await engines[engine].launch(engine === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? '✓' : '✗'} ${name} ${detail}`); if (!ok) failed++; };
try {
 const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
 await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);
 await page.waitForSelector('[data-q6=ready]');
 await page.evaluate(async () => {
  window.DS = await import('/packages/react/src/index.js');
  const el = document.createElement('div'); document.body.replaceChildren(el);
  window.testRoot = ReactDOM.createRoot(el);
 });
 for (const dir of ['ltr', 'rtl']) {
  await page.evaluate((dir) => {
   document.documentElement.dir = dir;
   const h = React.createElement; const D = window.DS;
   ReactDOM.flushSync(() => testRoot.render(h('div', {style:{width:600}},
    h(D.StatStrip,{stats:[{label:'عدد',value:'38 / 40',caption:'≈ 6 520 $'},{label:'عربي',value:'مرحبا'}]}),
    h(D.ChartCard,{label:'Хешрейт',value:'412,5 TH/s'}),
    h(D.StatCard,{label:'عدد',value:'38 / 40',info:false,delta:false}),
    h('dl',null,h(D.KeyValueRow,{label:'عدد',value:'38 / 40'})),
    h(D.ListItem,{content:'big-value',value:'38 / 40',trailing:'≈ 6 520 $'}),
    h(D.Table,{label:'عدد',columns:[{key:'value',label:'عدد',align:'end'}],rows:[{value:'38 / 40'}]}))));
  },dir);
  const result = await page.evaluate(() => {
   const leaves = [...document.querySelectorAll('body *')].filter(e=>!e.children.length && /38 \/ 40|≈ 6 520 \$/.test(e.textContent));
   const bad = leaves.filter(e=>{ const t=e.firstChild; const s=t.data; const a=s.search(/\d/), b=s.lastIndexOf(s.match(/\d/g).at(-1)); const rect=i=>{const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+1);return r.getBoundingClientRect();};return rect(a).left>rect(b).left; });
   const arabic = [...document.querySelectorAll('body *')].find(e=>!e.children.length && e.textContent==='مرحبا');
   const v=document.querySelector('.emcd-stat-strip__value').getBoundingClientRect(); const label=document.querySelector('.emcd-stat-strip__label').getBoundingClientRect();
   const compound=document.querySelector('.emcd-chart-card__value');
   const node=[...compound.childNodes].find(n=>n.nodeType===3)||compound.querySelector('bdi')?.firstChild;
   const pos=i=>{const r=document.createRange();r.setStart(node,i);r.setEnd(node,i+1);return r.getBoundingClientRect().left;};
   const unitAfterValue=pos(0)<pos(node.data.indexOf('TH/s'));
   return {unitAfterValue,count:leaves.length,bad:bad.length,arabic:arabic&&getComputedStyle(arabic).direction,aligned:Math.abs(v.right-label.right)<1};
  });
  check(`${dir} all value slots preserve number order`,result.count>=7 && result.bad===0,JSON.stringify(result));
  check(`${dir} Arabic text keeps RTL`,result.arabic==='rtl');
  check(`${dir} number precedes its Latin unit`,result.unitAfterValue);
  if(dir==='rtl') check('RTL alignment retained',result.aligned);
 }
 await page.evaluate(()=>{
  document.documentElement.dir='ltr';const h=React.createElement;
  window.testRows=Array.from({length:10000},(_,id)=>({id,value:`row-${id}`}));
  window.drawTable=(rows=testRows,page=undefined)=>ReactDOM.flushSync(()=>testRoot.render(h(DS.Table,{label:'Workers',pageSize:100,page,minWidth:600,columns:[{key:'value',label:'Worker'}],rows,style:{width:300}})));
  drawTable();
 });
 check('10000 rows render a bounded page',await page.locator('tbody tr').count()===100);
 if(await page.getByRole('button',{name:'Следующая страница',exact:true}).count()) {
  await page.getByRole('button',{name:'Следующая страница',exact:true}).click();
  check('next page starts at row 100',(await page.locator('tbody tr').first().innerText()).includes('row-100'));
  await page.evaluate(()=>drawTable(testRows.slice(0,3)));
  check('filter clamps page to existing rows',await page.locator('tbody tr').count()===3);
  await page.evaluate(()=>drawTable(testRows,100));
  check('controlled last page',(await page.locator('tbody tr').first().innerText()).includes('row-9900'));
 } else check('pagination controls available',false);
 const scroll=await page.locator('.emcd-table-scroll').evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,tab:e.tabIndex}));
 check('narrow table scrolls and is keyboard reachable',scroll.scroll>scroll.w&&scroll.tab===0,JSON.stringify(scroll));
 // E-640: the scroll region must use the neutral DS focus token, not the brand accent.
 await page.keyboard.press('Tab');
 await page.locator('.emcd-table-scroll').focus();
 const focus=await page.locator('.emcd-table-scroll').evaluate(e=>{
  const probe=document.createElement('span');probe.style.color='var(--border-focus-ring)';e.appendChild(probe);
  const expected=getComputedStyle(probe).color;probe.remove();const c=getComputedStyle(e);
  return {color:c.outlineColor,expected,style:c.outlineStyle,width:c.outlineWidth};
 });
 check('table focus uses neutral DS ring',focus.style==='solid'&&parseFloat(focus.width)>=2&&focus.color===focus.expected,JSON.stringify(focus));
 for(const width of [230,600]) {
  await page.evaluate(width=>{const h=React.createElement;ReactDOM.flushSync(()=>testRoot.render(h('div',{style:{width}},h(DS.ChartPlot,{label:'chart',labels:Array.from({length:24},(_,i)=>`12:${String(i).padStart(2,'0')}`),series:[{data:Array.from({length:24},(_,i)=>i)}],xTicks:6}))));},width);
  await page.waitForTimeout(100);
  const ticks=await page.locator('.emcd-chart-plot__x').evaluateAll(es=>es.filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right};}));
  check(`chart ${width}px labels do not overlap`,ticks.length>0&&ticks.every((r,i)=>!i||r.left>=ticks[i-1].right+3),JSON.stringify(ticks));
 }
 await page.setViewportSize({ width: 620, height: 480 });
 for (const dir of ['ltr', 'rtl']) {
  for (const edge of ['top', 'bottom']) {
   await page.evaluate(({ dir, edge }) => {
    document.documentElement.dir = dir;
    const h = React.createElement;
    const style = { position: 'fixed', width: 180, left: 220, [edge]: 16 };
    ReactDOM.flushSync(() => testRoot.render(h('div', { key: dir + edge, style }, h(DS.DateRangeField, { panel: true }))));
   }, { dir, edge });
   const field = page.getByRole('textbox', { name: 'Период' });
   await field.press('Enter');
   const panel = page.getByRole('dialog');
   const bounds = await panel.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const anchor = node.closest('.emcd-date-range').getBoundingClientRect();
    return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, anchorTop: anchor.top, anchorBottom: anchor.bottom, width: innerWidth, height: innerHeight };
   });
   check(`${dir} date popover fits and opens away from ${edge}`,
    bounds.left >= 7 && bounds.right <= bounds.width - 7 && bounds.top >= 7 && bounds.bottom <= bounds.height - 7 &&
    (edge === 'top' ? bounds.top > bounds.anchorBottom : bounds.bottom < bounds.anchorTop), JSON.stringify(bounds));
   if (edge === 'bottom') {
    await page.setViewportSize({ width: 520, height: 330 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const clipped = await panel.locator('..').evaluate(node => {
     const rect = node.getBoundingClientRect();
     return { width: rect.width, right: rect.right, top: rect.top, bottom: rect.bottom, scrolls: node.scrollHeight > node.clientHeight };
    });
    check(`${dir} date popover recomputes bounds after resize and scrolls`,
     clipped.width > 0 && clipped.right <= 513 && clipped.top >= 7 && clipped.bottom <= 323 && clipped.scrolls,
     JSON.stringify(clipped));
    await page.setViewportSize({ width: 620, height: 480 });
   }
   await page.keyboard.press('Escape');
   check(`${dir} date popover returns focus after Escape at ${edge}`,
    await panel.count() === 0 && await field.evaluate(node => document.activeElement === node));
  }
 }
 await page.setViewportSize({ width: 360, height: 400 });
 for (const dir of ['ltr', 'rtl']) {
  await page.evaluate((dir) => {
   document.documentElement.dir = dir;
   const h = React.createElement;
   const series = Array.from({ length: 4 }, (_, i) => ({
    name: `Длинное название линии измерений ${i}`, data: [i + 1, i + 4], unit: 'TH/s',
   }));
   const style = { position: 'fixed', right: 0, bottom: -80, width: 280 };
   ReactDOM.flushSync(() => testRoot.render(h('div', { key: dir, style },
    h(DS.ChartPlot, { label: 'График нагрузки', labels: ['10:00', '11:00'], series, height: 180 }))));
  }, dir);
  const chart = page.getByRole('group', { name: 'График нагрузки' });
  for (const key of ['Home', 'End']) {
   await chart.press(key);
   const tip = chart.locator('.emcd-chart-plot__tooltip');
   const bounds = await tip.evaluate(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, series: node.querySelectorAll('.emcd-chart-tooltip__row').length };
   });
   check(`${dir} chart tooltip ${key} fits at the bottom and side of the viewport`,
    bounds.left >= 7 && bounds.right <= 353 && bounds.top >= 7 && bounds.bottom <= 393 && bounds.series === 4,
    JSON.stringify(bounds));
  }
  await chart.press('Escape');
  check(`${dir} chart tooltip clears after Escape`,
   await chart.locator('.emcd-chart-plot__tooltip').count() === 0 && await chart.evaluate(node => document.activeElement === node));
 }
} finally {await browser.close();server.close();}
process.exitCode=failed?1:0;
