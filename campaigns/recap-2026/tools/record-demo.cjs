// Record a demo of the film player: node tools/record-demo.cjs <out.mp4> <mobile|desktop|modal> [variant]
// CDP screencast (jpeg q90, DPR 2 on mobile) → frames with timestamps → ffmpeg CFR 30 fps H.264.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [OUTF, KIND = 'mobile', VAR = '60'] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://localhost:4173/';
const K = { mobile: { w: 393, h: 852, dpr: 2, mob: true }, desktop: { w: 1440, h: 900, dpr: 1 }, modal: { w: 1440, h: 900, dpr: 1, modal: true } }[KIND];
const TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'demo-'));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: K.w, height: K.h }, deviceScaleFactor: K.dpr, isMobile: !!K.mob, hasTouch: !!K.mob });
  const p = await ctx.newPage();
  await p.goto(`${BASE}?film=${VAR}#play`);
  if (K.modal) await p.addStyleTag({ content: 'body{background:#0b0b0c}.usermode{inset:auto;left:50%;top:50%;width:1040px;height:680px;transform:translate(-50%,-50%);border-radius:16px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)} .usermode__dash{display:none}' });
  await p.waitForTimeout(800);
  const cdp = await ctx.newCDPSession(p); const frames = [];
  cdp.on('Page.screencastFrame', async f => { const i = frames.length; fs.writeFileSync(path.join(TMP, `${String(i).padStart(6, '0')}.jpg`), Buffer.from(f.data, 'base64')); frames.push(f.metadata.timestamp); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: K.w * K.dpr, maxHeight: K.h * K.dpr, everyNthFrame: 1 });
  if (K.modal) await p.evaluate(() => { const d = document.querySelector('.usermode__dash'); if (d) d.style.display = ''; });
  await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /Open my 2026|Resume|Watch again/ }).click();
  const loop = s => p.waitForFunction(x => window.__film && window.__film.state.place === x && window.__film.state.phase === 'loop', s, { timeout: 20000 }).catch(() => {});
  await loop('journey'); await p.waitForTimeout(3200);            // reveal → genesis loop → autoplay morph into journey
  const order = ['rewards', 'scale', 'consistency', 'best', 'efficiency', 'dna', 'poster', 'next'];
  for (const s of order) { await p.locator('.navbtn--next').click(); await loop(s); await p.waitForTimeout(s === 'next' ? 3500 : 2800); }
  await p.locator('.navbtn').first().click(); await loop('poster'); await p.waitForTimeout(1500);   // Back
  await p.locator('.navbtn').first().click(); await loop('dna'); await p.waitForTimeout(2500);     // Back: reverse morph
  await cdp.send('Page.stopScreencast'); await b.close();
  // CFR 30: concat demuxer with real durations
  const lines = []; for (let i = 0; i < frames.length; i++) { const d = i + 1 < frames.length ? frames[i + 1] - frames[i] : 1 / 30; lines.push(`file '${path.join(TMP, String(i).padStart(6, '0') + '.jpg')}'`, `duration ${Math.max(d, 0.001).toFixed(4)}`); }
  fs.writeFileSync(path.join(TMP, 'list.txt'), lines.join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'list.txt'), '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', OUTF]);
  console.log(OUTF, frames.length, 'frames', ((frames.at(-1) - frames[0]) || 0).toFixed(1), 's');
  fs.rmSync(TMP, { recursive: true, force: true });
})();
