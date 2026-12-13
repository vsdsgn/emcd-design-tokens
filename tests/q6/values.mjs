// E-495: inspect glyph geometry, including bdi descendants (not only leaf boxes).
import { chromium, firefox, webkit } from 'playwright';
import { serve } from './serve.mjs';
const engine = process.argv.find(a => a.startsWith('--browser='))?.split('=')[1] || 'chromium';
const engines = { chromium, firefox, webkit };
if (!engines[engine]) throw new Error(`Unknown browser: ${engine}`);
const server = await serve();
const browser = await engines[engine].launch();
const results = [];
try {
 const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
 await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);
 await page.waitForSelector('[data-q6=ready]');
 await page.evaluate(async () => {
  window.DS = await import('/packages/react/src/index.js');
  const el = document.createElement('div'); document.body.replaceChildren(el);
  window.testRoot = ReactDOM.createRoot(el);
 });
 for (const fit of [false, true]) for (const dir of ['ltr', 'rtl']) for (const width of [120, 280]) for (const scale of [1, 2]) {
  await page.evaluate(({fit, dir, width, scale}) => {
   document.documentElement.dir = dir;
   const h = React.createElement;
   const variants = [{}, {emphasis:'total'}, {emphasis:'muted'}, {leader:true}, {state:'stale'}];
   ReactDOM.flushSync(() => testRoot.render(h('dl', {className:`emcd-kv-list${fit?' emcd-fit':''}`, style:{width}},
    variants.map((props, i) => h(DS.KeyValueRow, {...props, key:i, label:dir==='rtl'?'المبلغ':'Amount', value:'12345678901234567890.12345678 BTC'})))));
   document.querySelectorAll('.emcd-kv__key,.emcd-kv__value').forEach(e => {
    e.style.fontSize = `${14*scale}px`; e.style.lineHeight = `${20*scale}px`;
   });
  }, {fit, dir, width, scale});
  const failures = await page.evaluate(() => {
   const failures = [];
   document.querySelectorAll('.emcd-kv').forEach((row, i) => {
    const value = row.querySelector('.emcd-kv__value');
    const rr = row.getBoundingClientRect(), vr = value.getBoundingClientRect();
    const cs = getComputedStyle(value);
    const bdi = value.querySelector('bdi');
    const t = bdi.firstChild;
    for (let n=0; n<t.length; n++) {
     if (/\s/.test(t.data[n])) continue;
     const range = document.createRange(); range.setStart(t,n); range.setEnd(t,n+1);
     const r = range.getBoundingClientRect();
     if (r.left < vr.left-1 || r.right > vr.right+1 || r.top < vr.top-1 || r.bottom > vr.bottom+1)
      failures.push(`variant ${i}: clipped glyph ${n}`);
    }
    if (cs.textOverflow === 'ellipsis' || value.scrollWidth > value.clientWidth+1)
     failures.push(`variant ${i}: value truncates`);
    if (vr.left < rr.left-1 || vr.right > rr.right+1 || row.scrollWidth > row.clientWidth+1)
     failures.push(`variant ${i}: row overflows`);
    const key = row.querySelector('.emcd-kv__key').getBoundingClientRect();
    if (key.width < 40) failures.push(`variant ${i}: label collapsed`);
   });
   return failures;
  });
  results.push({fit, dir, width, scale, variants:5, failures});
 }
 // Short values and loading/empty states retain the existing single-row height.
 for (const dir of ['ltr', 'rtl']) {
  await page.evaluate(dir => {
   document.documentElement.dir = dir;
   const h = React.createElement;
   ReactDOM.flushSync(() => testRoot.render(h('dl', {className:'emcd-kv-list', style:{width:280}},
    ['default','stale','skeleton','no-data'].map(state => h(DS.KeyValueRow, {key:state,state,label:'Amount',value:'0 BTC'})))));
  },dir);
  const failures = await page.locator('.emcd-kv').evaluateAll(rows => rows.flatMap((row,i) => {
   const r=row.getBoundingClientRect(), v=row.querySelector('.emcd-kv__value').getBoundingClientRect();
   return Math.abs(r.height-36)>1 || v.left<r.left-1 || v.right>r.right+1 ? [`state ${i}: unexpected height or overflow`] : [];
  }));
  results.push({dir,shortValues:true,variants:4,failures});
 }
 console.log(JSON.stringify({engine, version:browser.version(), checks:results.reduce((n,r)=>n+r.variants,0), results}, null, 2));
 process.exitCode = results.some(r=>r.failures.length) ? 1 : 0;
} finally { await browser.close(); server.close(); }
