// E2E for theme digital-v1 (MotionStage + archetypes v1). Run: npm run build && npx vite preview --port 4173 & node tests/e2e/digital-v1.e2e.cjs
// Placeholder media are expected (manifest.placeholder = true). Real-device checks (iOS / Android / WebView) are manual: docs/DIGITAL-V1.md §Acceptance.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const ARCH = ['explorer', 'builder', 'keeper', 'optimizer', 'titan'];
const fails = []; const log = (...a) => console.log(...a);
const check = (ok, msg) => { if (!ok) fails.push(msg); log((ok ? '  ok   ' : '  FAIL ') + msg); };

async function open(b, q, view = { w: 393, h: 852, mobile: true }, extra = {}, setup) {
  const ctx = await b.newContext({ viewport: { width: view.w, height: view.h }, deviceScaleFactor: 1, isMobile: !!view.mobile, hasTouch: !!view.mobile, ...extra });
  const page = await ctx.newPage(); const errors = []; const media = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('request', r => { if (r.url().includes('/themes/digital-v1/') && /\.(mp4|webp)$/.test(r.url())) media.push(r.url().split('/themes/digital-v1/')[1]); });
  if (setup) await setup(page);
  await page.goto(`${BASE}?preset=builtin-digital&${q}#play`);
  if (view.modal) await page.addStyleTag({ content: `.usermode{inset:auto;left:50%;top:50%;width:${view.modal.w}px;height:${view.modal.h}px;transform:translate(-50%,-50%)}` });
  await page.getByRole('button', { name: /Open my 2026|Resume|Watch again/ }).click();
  await page.waitForFunction(() => window.__motion && window.__motion.state.phase !== 'idle', null, { timeout: 10000 });
  return { ctx, page, errors, media };
}
const st = p => p.evaluate(() => ({ ...window.__motion.state, log: [...window.__motion.state.log] }));
const loopOf = (p, scene, t = 12000) => p.waitForFunction(s => window.__motion.state.scene === s && window.__motion.state.phase === 'loop', scene, { timeout: t });
const decoders = p => p.evaluate(() => [...document.querySelectorAll('.motion video')].filter(v => v.getAttribute('src')).length);
const next = async p => { await p.waitForTimeout(320); await p.locator('.navbtn--next').click(); };
const back = async p => { await p.waitForTimeout(320); await p.locator('.navbtn--back').click(); };
const goTo = async (p, scene) => { for (let i = 0; i < 14; i++) { const s = await st(p); if (s.scene === scene) return true; if (await p.locator('.navbtn--next:visible').count() === 0) return false; await next(p); await p.waitForFunction(() => ['loop', 'still'].includes(window.__motion.state.phase), null, { timeout: 12000 }).catch(() => {}); } return false; };

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  // 1. five archetypes: reveal → loop, archetype media on DNA, never another archetype's folder, decoders ≤ 2
  for (const a of ARCH) {
    log(`\n== archetype ${a}`);
    const { ctx, page, errors, media } = await open(b, `archetype=${a}&persona=growing`);
    const s0 = await st(page); check(s0.phase === 'reveal' && /genesis\.reveal/.test(s0.clip), `${a}: opens with the genesis reveal (${s0.phase} ${s0.clip})`);
    check(await page.locator('.motion__badge').isVisible(), `${a}: placeholder badge visible`);
    await loopOf(page, 'genesis');
    let maxDec = 0; const sample = setInterval(async () => { try { maxDec = Math.max(maxDec, await decoders(page)); } catch {} }, 150);
    const reached = await goTo(page, 'dna'); clearInterval(sample);
    check(reached, `${a}: reached dna`);
    await loopOf(page, 'dna').catch(() => {});
    const s = await st(page);
    check(s.clip === `${a}/dna.loop.mp4`, `${a}: dna plays its own folder (${s.clip})`);
    const foreign = s.log.concat(media).filter(x => ARCH.some(o => o !== a && x.includes(`${o}/`)));
    check(foreign.length === 0, `${a}: no media of other archetypes ${foreign.slice(0, 2).join(',')}`);
    check(maxDec <= 2, `${a}: ≤ 2 active decoders (max ${maxDec})`);
    const dnaText = await page.$eval('.scene__copy h2', e => e.textContent);
    check(new RegExp(a, 'i').test(dnaText), `${a}: DNA headline names the archetype (${dnaText})`);
    check(errors.length === 0, `${a}: no page errors ${errors.slice(0, 2).join(' | ')}`);
    await ctx.close();
  }
  // 2. data-assigned (no override): growing → builder; no archetype (never mined) → shared media only
  { log('\n== data-assigned'); const { ctx, page } = await open(b, 'persona=growing');
    const arch = await page.evaluate(() => document.querySelector('.player') && window.__motion && window.__motion['archetype']);
    check(arch === 'builder', `growing persona → builder (${arch})`); await ctx.close(); }
  { const { ctx, page, media } = await open(b, 'persona=never');
    await page.waitForTimeout(2500); const arch = await page.evaluate(() => window.__motion['archetype']);
    check(arch === null, 'never-mined → no archetype'); check(media.every(m => m.startsWith('shared/')), `never-mined uses shared media only (${[...new Set(media.map(m => m.split('/')[0]))]})`); await ctx.close(); }
  // 3. navigation: back (reverse transition), skipped scene (crossfade), interrupted (crossfade), rapid taps, re-entry, stop, hidden tab
  { log('\n== navigation'); const { ctx, page } = await open(b, 'archetype=keeper&persona=growing');
    await loopOf(page, 'genesis'); await next(page); await loopOf(page, 'journey');
    let n0 = (await st(page)).log.length; await back(page); await page.waitForTimeout(150);
    let s = await st(page); check(s.log.slice(n0).some(x => x === 'genesis:transition:shared/journey__genesis.mp4'), 'Back plays the reverse transition');
    await loopOf(page, 'genesis');
    // direction change mid-transition → crossfade, never a chained morph
    await next(page); await page.waitForTimeout(500); n0 = (await st(page)).log.length; await back(page); await page.waitForTimeout(120);
    s = await st(page); check(s.log.slice(n0)[0]?.includes(':fade:'), `direction change mid-transition crossfades (${s.log.slice(n0)[0]})`);
    await loopOf(page, 'genesis');
    // rapid taps advance one story
    const i0 = await page.$eval('.player__progress', e => +e.getAttribute('aria-valuenow')); await page.waitForTimeout(320);
    for (let k = 0; k < 3; k++) await page.locator('.navbtn--next').click({ delay: 0 });
    await page.waitForTimeout(150); const i1 = await page.$eval('.player__progress', e => +e.getAttribute('aria-valuenow')); check(i1 === i0 + 1, `rapid taps advance once (${i0}→${i1})`);
    await loopOf(page, 'journey');
    // skipped optional scenes: jump via progress to a non-adjacent scene → crossfade
    const segs = await page.locator('.player__progress .seg').count(); n0 = (await st(page)).log.length;
    await page.waitForTimeout(320); await page.locator('.player__progress .seg').nth(segs - 3).click(); await page.waitForTimeout(120);
    s = await st(page); check(s.log.slice(n0)[0]?.includes(':fade:'), `non-adjacent jump crossfades (${s.log.slice(n0)[0]})`);
    // stop: pause → no video plays; hidden tab → decoding stops; visible again → resumes
    await page.waitForTimeout(1500); await page.getByRole('button', { name: 'Pause' }).click(); await page.waitForTimeout(200);
    check(await page.evaluate(() => [...document.querySelectorAll('.motion video')].every(v => v.paused)), 'pause stops all video');
    await page.getByRole('button', { name: 'Play' }).click(); await page.waitForTimeout(300);
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(200); check(await page.evaluate(() => [...document.querySelectorAll('.motion video')].every(v => v.paused)), 'hidden tab stops decoding');
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(300); check(await page.evaluate(() => [...document.querySelectorAll('.motion video')].some(v => !v.paused)), 'visible again resumes');
    // re-entry: close and resume → no second reveal in this session
    await page.getByRole('button', { name: /Close/ }).click(); await page.getByRole('button', { name: /Resume|Watch again|Open my 2026/ }).click();
    await page.waitForFunction(() => window.__motion && window.__motion.state.phase !== 'idle'); await page.waitForTimeout(300);
    s = await st(page); check(!s.log.some(x => x.startsWith('genesis:reveal')), `re-entry does not replay a reveal already seen (${s.log[0]})`);
    await ctx.close(); }
  // 4. degraded media: missing transition (404) → crossfade; slow transition → timeout fallback; missing loop → still
  { log('\n== degraded media');
    const { ctx, page } = await open(b, 'archetype=keeper', undefined, {}, p => p.route('**/shared/genesis__journey.mp4', r => r.fulfill({ status: 404 })));
    await loopOf(page, 'genesis'); await next(page); await loopOf(page, 'journey', 8000).then(() => check(true, 'missing transition → reaches the loop'), () => check(false, 'missing transition → reaches the loop'));
    await ctx.close(); }
  { const { ctx, page } = await open(b, 'archetype=keeper', undefined, {}, p => p.route('**/shared/genesis__journey.mp4', async r => { await new Promise(x => setTimeout(x, 4000)); r.continue().catch(() => {}); }));
    await loopOf(page, 'genesis'); const t0 = Date.now(); await next(page); await loopOf(page, 'journey', 8000).catch(() => {});
    const dt = Date.now() - t0; const s = await st(page); check(s.phase === 'loop' && dt < 3500, `slow network: transition skipped by timeout (${dt} ms)`); await ctx.close(); }
  { const { ctx, page } = await open(b, 'archetype=keeper', undefined, {}, p => p.route('**/shared/journey.loop.mp4', r => r.fulfill({ status: 404 })));
    await loopOf(page, 'genesis'); await next(page); await page.waitForFunction(() => window.__motion.state.scene === 'journey' && window.__motion.state.phase === 'still', null, { timeout: 8000 }).then(() => check(true, 'missing loop → static fallback'), () => check(false, 'missing loop → static fallback'));
    await ctx.close(); }
  // 5. reduced motion → stills only
  { log('\n== reduced motion'); const { ctx, page } = await open(b, 'archetype=titan', undefined, { reducedMotion: 'reduce' });
    await page.waitForTimeout(800); const s = await st(page); check(s.phase === 'still' && /genesis\.webp$/.test(s.clip), `reduced motion → still (${s.phase} ${s.clip})`);
    check(await page.evaluate(() => [...document.querySelectorAll('.motion video')].every(v => v.paused)), 'reduced motion: no video plays'); await ctx.close(); }
  // 6. layout: square art, desktop right / mobile top, long localisation
  for (const v of [{ name: 'mobile', w: 393, h: 852, mobile: true }, { name: 'desktop', w: 1440, h: 900 }, { name: 'modal', w: 1440, h: 900, modal: { w: 1040, h: 680 } }]) {
    log(`\n== layout ${v.name}`); const { ctx, page } = await open(b, 'archetype=optimizer', v);
    await loopOf(page, 'genesis');
    await page.evaluate(() => document.querySelectorAll('.scene__copy h2').forEach(h => { h.firstChild.textContent = 'Ваш майнинг-год в цифрах: каждый день, каждый хеш и каждая награда, собранные в одну длинную историю'; }));
    const r = await page.evaluate(() => { const b = e => e.getBoundingClientRect(); const A = b(document.querySelector('.motion .film__art')), P = b(document.querySelector('.player')), C = b(document.querySelector('.scene__copy')); return { A: { x: A.x, y: A.y, w: A.width, h: A.height }, P: { x: P.x, y: P.y, w: P.width, h: P.height }, C: { x: C.x, y: C.y, w: C.width, h: C.height }, ox: document.documentElement.scrollWidth > innerWidth }; });
    check(Math.abs(r.A.w - r.A.h) < 1.5, `${v.name}: square art`);
    if (r.P.w / r.P.h >= 1.25) check(r.A.x > r.P.x + r.P.w * 0.2, `${v.name}: art on the right`); else check(r.A.y <= r.P.y + 1, `${v.name}: art on top`);
    check(r.C.y + r.C.h <= r.P.y + r.P.h && !r.ox, `${v.name}: long copy fits, no horizontal scroll`);
    await page.screenshot({ path: path.join(OUT, `digital-${v.name}.png`) }); await ctx.close();
  }
  await b.close();
  log(`\n${fails.length ? 'FAILED ' + fails.length : 'ALL PASSED'}`); fs.writeFileSync(path.join(OUT, 'result-digital.txt'), fails.join('\n') || 'ALL PASSED');
  process.exit(fails.length ? 1 : 0);
})();
