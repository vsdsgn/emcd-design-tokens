// E-496 (08.12, GOAL-7 Q2 ит. 2): Address Format=Full — адрес 106 знаков на ширине 280 виден целиком (вёрстка в настоящем браузере; jsdom стили не считает).
// Проверяется: блок не шире 280, текст не обрезан (scroll = client, нет «…»), все строки адреса внутри плашки, в строке не меньше 20 знаков; тултип — задержка 500 мс под emcd-fit (E-502).
// Запуск (один Chromium на VPS): flock /tmp/emcd-chromium.lock node tests/xbrowser/address-full.mjs [--root <копия репо>] [--shot <png>]
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ROOT = arg('--root') ? resolve(arg('--root')) : join(HERE, '../..');
const TOKENS = join(HERE, '../..', 'build/css/index.css'); // токены — из текущей сборки (в копии репо build может не быть)
const css = (f) => readFileSync(f, 'utf8');
const tokenDir = dirname(TOKENS);
const tokens = css(TOKENS).replace(/@import\s+(?:url\()?["']([^"')]+)["']\)?[^;]*;/g, (m, f) => (existsSync(join(tokenDir, f)) ? css(join(tokenDir, f)) : ''));
const LONG = ('addr1' + 'q9x8c7v6b5n4m3l2k1j0h9g8f7d6s5a4p3o2i1u0y9t8r7e6w5q4z3x2c1v0b9n8m7l6k5j4h3g2f1d0s9a8p7o6i5u4y3t2r1e0w9q8z').slice(0, 106);
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${tokens}</style><style>${css(join(ROOT, 'packages/styles/components.css'))}</style></head>
<body class="emcd" style="margin:0;padding:16px;background:var(--surface-level-0)">
<div id="box" style="width:280px"><div class="emcd-address emcd-address--full"><span class="emcd-address__label">Адрес получателя</span>
<div class="emcd-address__row"><span class="emcd-address__value">${LONG}</span><button type="button" class="emcd-icon-btn emcd-icon-btn--tertiary emcd-icon-btn--s emcd-address__copy" aria-label="Копировать адрес"></button></div></div></div>
<div id="tip" class="emcd-fit" style="margin-top:80px"><span class="emcd-tooltip-anchor"><button type="button">i</button><span role="tooltip" class="emcd-tooltip emcd-tooltip--top"><span class="emcd-tooltip__text">Подсказка</span></span></span></div>
<div id="tip0" style="margin-top:80px"><span class="emcd-tooltip-anchor"><button type="button">i</button><span role="tooltip" class="emcd-tooltip emcd-tooltip--top"><span class="emcd-tooltip__text">Подсказка</span></span></span></div>
</body></html>`;

const fails = []; const check = (name, ok, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fails.push(name); };
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  await page.setContent(html);
  const r = await page.evaluate(() => {
    const v = document.querySelector('.emcd-address__value'); const row = document.querySelector('.emcd-address__row'); const box = document.querySelector('.emcd-address');
    const cs = getComputedStyle(v); const range = document.createRange(); range.selectNodeContents(v);
    const rects = [...range.getClientRects()]; const rr = row.getBoundingClientRect(); const lines = new Set(rects.map((x) => Math.round(x.top))).size;
    return { width: box.getBoundingClientRect().width, text: v.textContent.length, clipped: v.scrollHeight > v.clientHeight + 1 || v.scrollWidth > v.clientWidth + 1, clamp: cs.webkitLineClamp, overflow: cs.overflow, ellipsis: cs.textOverflow,
      lines, lineHeight: parseFloat(cs.lineHeight), height: v.getBoundingClientRect().height, inside: rects.every((x) => x.top >= rr.top - 0.5 && x.bottom <= rr.bottom + 0.5 && x.left >= rr.left - 0.5 && x.right <= rr.right + 0.5) };
  });
  check('Address Full, 106 знаков, ширина 280: блок не шире 280', r.width <= 280.5, `${r.width}`);
  check('Address Full: текст не обрезан — нет предела строк, нет «…», содержимое не больше блока', r.text === 106 && !r.clipped && (r.clamp === 'none' || r.clamp === '') && r.ellipsis !== 'ellipsis', `знаков ${r.text}, clamp ${r.clamp}, overflow ${r.overflow}`);
  check('Address Full: строк больше трёх, высота = строки × интерлиньяж, все строки внутри плашки', r.lines > 3 && Math.abs(r.height - r.lines * r.lineHeight) < 1 && r.inside, `строк ${r.lines}, высота ${r.height}, интерлиньяж ${r.lineHeight}`);
  check('Address Full: в строке не меньше 20 знаков (строк не больше 6)', r.lines <= 6, `строк ${r.lines}`);
  // E-502: задержка показа — computed transition-delay при наведении
  const delay = async (id) => { await page.hover(`#${id} button`); const d = await page.evaluate((i) => getComputedStyle(document.querySelector(`#${i} .emcd-tooltip`)).transitionDelay, id); await page.mouse.move(0, 0); return d; };
  const d1 = await delay('tip'); const d0 = await delay('tip0');
  check('Tooltip под emcd-fit: задержка показа по наведению 500 мс; без emcd-fit — 0 (как было)', /^0\.5s/.test(d1) && /^0s/.test(d0), `emcd-fit «${d1}», без него «${d0}»`);
  await page.focus('#tip button');
  const df = await page.evaluate(() => getComputedStyle(document.querySelector('#tip .emcd-tooltip')).transitionDelay);
  check('Tooltip под emcd-fit: по фокусу — сразу', /^0s/.test(df), df);
  if (arg('--shot')) await page.locator('#box').screenshot({ path: arg('--shot') });
} finally { await browser.close(); }
console.log(fails.length ? `ПРОВАЛ (${fails.length})` : 'ОК: Address Full 106 знаков на 280 виден целиком; задержка Tooltip');
process.exit(fails.length ? 1 : 0);
