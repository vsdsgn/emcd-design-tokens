// E2E for the film v2 player (concept J). Run: npm run build && npx vite preview --port 4173 & node tests/e2e/film-v2.e2e.cjs [24|60]
// Covers reveal → loop → morph, Back (reverse morph), missing morph fallback, non-adjacent jump, rapid taps,
// reduced motion, layout on mobile web / app / desktop / desktop modal, long localized copy, playback quality and memory.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173/';
const VARIANT = process.argv[2] || '60';
const OUT = process.env.OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const VIEWS = [
  { name: 'iphone-393x852', w: 393, h: 852, mobile: true },
  { name: 'android-412x915', w: 412, h: 915, mobile: true },
  { name: 'desktop-1440x900', w: 1440, h: 900 },
  { name: 'desktop-modal-1040x680', w: 1440, h: 900, modal: { w: 1040, h: 680 } },
];
const fails = []; const log = (...a) => console.log(...a);
const check = (ok, msg) => { if (!ok) fails.push(msg); log((ok ? '  ok   ' : '  FAIL ') + msg); };

async function open(b, v, extra = {}) {
  const ctx = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1, isMobile: !!v.mobile, hasTouch: !!v.mobile, ...extra });
  const page = await ctx.newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  const films = []; page.on('request', r => { if (r.url().includes('film-v2/')) films.push(r.url().split('film-v2/')[1]); });
  await page.goto(`${BASE}?preset=builtin-film&film=${VARIANT}#play`);
  if (v.modal) await page.addStyleTag({ content: `.usermode{inset:auto;left:50%;top:50%;width:${v.modal.w}px;height:${v.modal.h}px;transform:translate(-50%,-50%);border-radius:16px;overflow:hidden}` });
  await page.getByRole('button', { name: /Open my 2026|Resume|Watch again/ }).click();
  await page.waitForFunction(() => window.__film && window.__film.state.phase !== 'idle');
  return { ctx, page, errors, films };
}
const st = p => p.evaluate(() => ({ ...window.__film.state, log: [...window.__film.state.log] }));
// the phase the last show() started with (a fade onto a warm clip can finish within one frame)
const started = async (p, n0) => { const s = await st(p); const e = s.log.slice(n0).find(x => !x.includes(':loop:')) || s.log[s.log.length - 1]; const [place, phase, clip] = e.split(':'); return { place, phase, clip }; };
const waitPhase = (p, place, phase, t = 15000) => p.waitForFunction(([pl, ph]) => window.__film && window.__film.state.place === pl && window.__film.state.phase === ph, [place, phase], { timeout: t });
const scenes = p => p.$$eval('.player__progress .seg', s => s.length);

/** Measure presented frames of the visible video for `ms` (requestVideoFrameCallback), plus dropped frames. */
const measure = (p, ms) => p.evaluate(ms => new Promise(res => {
  const all = [...document.querySelectorAll('.film__v')]; const top = all.filter(v => v.style.opacity === '1' && !v.paused).pop(); const vids = top ? [top] : []; let n = 0; const t0 = performance.now(); const q0 = vids.map(v => v.getVideoPlaybackQuality());
  const on = v => { const cb = () => { n++; if (performance.now() - t0 < ms) v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); };
  vids.forEach(on);
  setTimeout(() => { const q1 = vids.map(v => v.getVideoPlaybackQuality());
    const dropped = q1.reduce((s, q, i) => s + q.droppedVideoFrames - q0[i].droppedVideoFrames, 0);
    const total = q1.reduce((s, q, i) => s + q.totalVideoFrames - q0[i].totalVideoFrames, 0);
    res({ fps: n / (ms / 1000), dropped, total }); }, ms);
}), ms);

async function layout(page, v) {
  const r = await page.evaluate(() => {
    const box = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const art = document.querySelector('.film__art'), pl = document.querySelector('.player'), copy = document.querySelector('.scene__copy');
    const vid = [...document.querySelectorAll('.film__v')].find(x => x.style.opacity === '1');
    return { art: box(art), player: box(pl), copy: copy ? box(copy) : null, vid: vid ? { w: vid.videoWidth, h: vid.videoHeight } : null,
      fit: vid ? getComputedStyle(vid).objectFit : null, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  const P = r.player, A = r.art; const land = P.w / P.h >= 1.25;
  check(Math.abs(A.w - A.h) < 1.5, `${v.name}: art is square (${A.w.toFixed(0)}×${A.h.toFixed(0)})`);
  check(r.vid && r.vid.w === r.vid.h, `${v.name}: video is square ${r.vid && r.vid.w}`);
  if (land) {
    check(A.x + A.w <= P.x + P.w + 1 && A.x > P.x + P.w * 0.2, `${v.name}: landscape art sits on the right`);
    check(A.h <= P.h + 1, `${v.name}: art fits height`);
    if (r.copy) check(r.copy.x + r.copy.w <= A.x + A.w * 0.35, `${v.name}: copy stays left of the art's solid part`);
  } else {
    check(A.y <= P.y + 1, `${v.name}: portrait art on top`);
    if (r.copy) check(r.copy.y >= A.y + A.h * 0.62, `${v.name}: copy below the art's solid part (copy y ${r.copy.y.toFixed(0)}, art bottom ${(A.y + A.h).toFixed(0)})`);
  }
  if (r.copy) check(r.copy.y + r.copy.h <= P.y + P.h && r.copy.x >= P.x - 1, `${v.name}: copy inside the frame`);
  // buttons (docs/LESSONS.md#l-063): DS classes only, size by platform, one aligned action zone, contrast ≥ 4.5
  const btn = await page.evaluate(() => {
    const vis = e => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
    const legacy = [...document.querySelectorAll('.player .icon, .player .btn, .player .link, .player .navcount, .player .info')].filter(vis).map(e => e.className);
    const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, b] = m.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return { L: 0.2126 * r + 0.7152 * g + 0.0722 * b, a: m[3] ?? 1, rgb: m.slice(0, 3) }; };
    const over = (fg, bg) => fg.rgb.map((x, i) => x * fg.a + bg[i] * (1 - fg.a));
    const L = rgb => { const [r, g, b] = rgb.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const all = [...document.querySelectorAll('.player .emcd-btn')].filter(vis).map(b => {
      const s = getComputedStyle(b), r = b.getBoundingClientRect(); const bg = over(lum(s.backgroundColor), [0, 0, 0]); const fg = over(lum(s.color), bg);
      const c = (Math.max(L(fg), L(bg)) + 0.05) / (Math.min(L(fg), L(bg)) + 0.05);
      return { cls: b.className, label: (b.textContent || '').trim() || b.getAttribute('aria-label'), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), top: !!b.closest('.player__top'), nav: !!b.closest('.player__nav'), text: !!(b.textContent || '').trim(), c };
    });
    const copy = document.querySelector('.scene__copy'); return { legacy, all, copyX: copy ? Math.round(copy.getBoundingClientRect().x) : null };
  });
  const H = land ? 40 : 48;
  check(btn.legacy.length === 0, `${v.name}: no legacy button classes ${btn.legacy.join(',')}`);
  for (const b of btn.all) {
    if (b.top) check(b.h === 40, `${v.name}: header icon "${b.label}" is M 40 (${b.h})`);
    else check(b.h === H, `${v.name}: "${b.label}" height ${H} (${b.h})`);
    if (b.text) check(b.c >= 4.5, `${v.name}: "${b.label}" contrast ${b.c.toFixed(1)} ≥ 4.5`);
  }
  const zone = btn.all.filter(b => !b.top); const rows = [...new Set(zone.map(b => b.y))];
  check(rows.length <= 1, `${v.name}: one action row (${rows.length}: ${zone.map(b => b.label).join(' | ')})`);
  if (zone.length && btn.copyX != null) check(Math.abs(Math.min(...zone.map(b => b.x)) - btn.copyX) <= 1, `${v.name}: actions start at the copy column`);
  check(!r.overflowX, `${v.name}: no horizontal scroll`);
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const v of VIEWS) {
    log(`\n== ${v.name} (${VARIANT} fps)`);
    const { ctx, page, errors, films } = await open(b, v);
    // 1. reveal → loop
    const s0 = await st(page);
    check(s0.place === 'genesis' && (s0.phase === 'reveal' || s0.clip === 'genesis_reveal.mp4' || s0.phase === 'loop'), `reveal starts on genesis (${s0.phase} ${s0.clip})`);
    check(s0.variant === VARIANT, `variant ${s0.variant}`);
    await waitPhase(page, 'genesis', 'loop');
    const early = [...films]; check(early.filter(f => f.endsWith('.mp4')).length <= 4, `startup loads only current/next clips: ${early.join(', ')}`);
    await page.waitForTimeout(400);
    await layout(page, v);
    await page.screenshot({ path: path.join(OUT, `${v.name}-genesis.png`) });
    if (v.name.startsWith('iphone')) { const q = await measure(page, 2500); log(`  loop playback ${q.fps.toFixed(1)} fps, dropped ${q.dropped}/${q.total}`); check(q.fps > (VARIANT === '60' ? 45 : 20), `loop presents ~${VARIANT} fps`); }
    // 2. forward through the whole film (genesis autoplay may already have advanced)
    const n = await scenes(page); const seen = [];
    for (let i = 0; i < n + 2; i++) {
      if (await page.locator('.navbtn--next:visible').count() === 0) break;
      await page.waitForFunction(() => window.__film.state.phase === 'loop', null, { timeout: 15000 }); await page.waitForTimeout(350);
      const before = await st(page);
      await page.locator('.navbtn--next').click();
      const t0 = Date.now(); await page.waitForFunction(p => window.__film.state.place !== p || window.__film.state.phase === 'morph', before.place, { timeout: 8000 }).catch(() => {});
      const mid = await st(page); seen.push(`${before.place}→${mid.place}:${mid.phase}`);
      if (mid.phase === 'morph' && v.name.startsWith('desktop-1440')) { const q = await measure(page, 2000); log(`  morph ${mid.clip} ${q.fps.toFixed(1)} fps, dropped ${q.dropped}/${q.total}`); check(q.fps > (VARIANT === '60' ? 45 : 20), `morph ${mid.clip} presents ~${VARIANT} fps`); }
      await waitPhase(page, mid.place, 'loop', 15000).catch(() => check(false, `${mid.place} reached loop`));
      await page.waitForTimeout(900); await layout(page, { ...v, name: `${v.name}/${mid.place}` });
      // morph end → loop: the loop shows frame ~0 of the next place
      if (mid.phase === 'morph') { const ct = await page.evaluate(() => { const v = [...document.querySelectorAll('.film__v')].find(x => x.style.opacity === '1'); return v ? v.currentTime : -1; }); check(ct >= 0 && ct < 1.2, `${mid.clip} → loop starts near t=0 (${ct.toFixed(2)})`); }
      if (Date.now() - t0 > 12000) check(false, `step ${i} slow`);
    }
    log('  path ' + seen.join(' | '));
    check(seen.some(s => s.includes('genesis→journey:morph') || s.includes('journey→rewards:morph')), 'forward morphs play');
    check(!seen.some(s => s.startsWith('poster→next:morph')), 'poster→next has no morph yet: crossfade');
    if (v.name.startsWith('desktop-modal')) await page.screenshot({ path: path.join(OUT, `${v.name}-last.png`) });
    // 3. Back → reverse morph
    await page.waitForTimeout(350); const end = await st(page); let n0 = end.log.length; await page.locator('.navbtn').first().click();
    await page.waitForTimeout(120); const bk = await started(page, n0);
    log(`  back from ${end.place}: ${bk.phase} ${bk.clip}`);
    if (end.place === 'next') check(bk.phase === 'fade', 'next→poster crossfades (no reverse morph yet)');
    await waitPhase(page, bk.place, 'loop');
    await page.waitForTimeout(350); n0 = (await st(page)).log.length; await page.locator('.navbtn').first().click(); await page.waitForTimeout(120); const bk2 = await started(page, n0);
    check(bk2.phase === 'morph' && bk2.clip.includes('__'), `reverse morph plays on Back (${bk2.clip})`);
    await waitPhase(page, bk2.place, 'loop');
    // 4. rapid taps: three clicks within 100 ms advance once
    await page.waitForTimeout(350); const i0 = await page.$eval('.player__progress', e => e.getAttribute('aria-valuenow')); for (let k = 0; k < 3; k++) await page.locator('.navbtn--next').click({ delay: 0 });
    await page.waitForTimeout(150); const i1 = await page.$eval('.player__progress', e => e.getAttribute('aria-valuenow'));
    check(parseInt(i1) === parseInt(i0) + 1, `rapid taps advance once (${i0} → ${i1})`);
    // 5. interrupt a morph: next tap during a morph → crossfade, never a second misleading morph
    await waitPhase(page, (await st(page)).place, 'loop'); await page.waitForTimeout(350); await page.locator('.navbtn').first().click(); await page.waitForTimeout(400); n0 = (await st(page)).log.length; await page.locator('.navbtn').first().click();
    await page.waitForTimeout(100); const ir = await started(page, n0); check(ir.phase === 'fade', `tap during a morph crossfades (${ir.phase})`);
    await waitPhase(page, ir.place, 'loop');
    // 6. non-adjacent jump (progress segment) → crossfade
    await page.waitForTimeout(350); n0 = (await st(page)).log.length; await page.locator('.player__progress .seg').nth(1).click(); await page.waitForTimeout(100);
    const j = await started(page, n0); check(j.phase === 'fade', `jump via progress (${j.phase})`); await waitPhase(page, j.place, 'loop');
    // 7. memory + DOM
    const mem = await page.evaluate(() => ({ heap: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0, videos: document.querySelectorAll('video').length }));
    log(`  heap ${mem.heap.toFixed(1)} MB, video elements ${mem.videos}`); check(mem.videos === 3, 'exactly 3 video elements'); check(mem.heap < 120, 'JS heap < 120 MB');
    check(errors.length === 0, `no console errors ${errors.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  // 8. reduced motion → stills only
  { log('\n== reduced motion'); const { ctx, page } = await open(b, VIEWS[0], { reducedMotion: 'reduce' });
    await page.waitForFunction(() => window.__film.state.phase === 'still', null, { timeout: 8000 }).catch(() => {});
    const s = await st(page); check(s.phase === 'still', `reduced motion shows the still (${s.phase})`);
    const playing = await page.evaluate(() => [...document.querySelectorAll('.film__v')].some(v => !v.paused)); check(!playing, 'no video playing in reduced motion');
    await page.screenshot({ path: path.join(OUT, 'reduced-iphone.png') }); await ctx.close(); }
  // 9. long localized copy (ru) on the smallest screen
  { log('\n== long copy'); const { ctx, page } = await open(b, VIEWS[0]); await waitPhase(page, 'genesis', 'loop'); await page.waitForTimeout(300);
    await page.evaluate(() => { document.querySelectorAll('.scene__copy h2').forEach(h => { h.firstChild.textContent = 'Ваш майнинг-год в цифрах: каждый день, каждый хеш и каждая награда, собранные в одну длинную историю'; }); });
    await layout(page, { name: 'iphone-long-ru' }); await page.screenshot({ path: path.join(OUT, 'iphone-long-copy.png') }); await ctx.close(); }
  await b.close();
  log(`\n${fails.length ? 'FAILED ' + fails.length : 'ALL PASSED'}`); fs.writeFileSync(path.join(OUT, `result-${VARIANT}.txt`), fails.join('\n') || 'ALL PASSED');
  process.exit(fails.length ? 1 : 0);
})();
