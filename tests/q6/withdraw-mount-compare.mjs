import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { serve, ROOT } from './serve.mjs';

const revision = process.argv[2];
if (!revision) throw new Error('Usage: node tests/q6/withdraw-mount-compare.mjs <baseline revision>');
const previous = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', revision + '^{commit}'], { cwd: ROOT, encoding: 'utf8' }).trim();
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
const assets = new Map([
  ['tests/q6/index.html', 'text/html; charset=utf-8'], ['tests/q6/app.js', 'text/javascript; charset=utf-8'],
  ['packages/react/src/index.js', 'text/javascript; charset=utf-8'], ['packages/styles/components.css', 'text/css; charset=utf-8']
]);
const files = new Map([...assets].map(([path, type]) => [path, { type,
  previous: execFileSync('git', ['show', `${previous}:${path}`], { cwd: ROOT }),
  current: readFileSync(`${ROOT}/${path}`)
}]));
const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=withdraw&fit=1`;
const samples = { previous: [], current: [] };
const pairs = 8;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  console.log('Chromium', browser.version(), 'previous', previous, 'current', head);
  for (let pair = 0; pair <= pairs; pair++) {
    for (const version of pair % 2 ? ['current', 'previous'] : ['previous', 'current']) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route(/\/(tests\/q6\/(index\.html|app\.js)|packages\/react\/src\/index\.js|packages\/styles\/components\.css)(?:\?.*)?$/, route => {
        const asset = files.get(new URL(route.request().url()).pathname.slice(1));
        return route.fulfill({ body: asset[version], contentType: asset.type, headers: { 'cache-control': 'no-store' } });
      });
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Performance.enable');
      await page.goto(url);
      await page.locator('[data-q6=ready]').waitFor();
      const measured = await page.evaluate(() => ({ ...window.__q6.mount, nodes: window.__q6.nodes() }));
      const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(item => [item.name, item.value]));
      const result = { ...measured, postSync: Math.round((measured.total - measured.sync) * 10) / 10,
        layout: Math.round(metrics.LayoutDuration * 1000), style: Math.round(metrics.RecalcStyleDuration * 1000),
        script: Math.round(metrics.ScriptDuration * 1000) };
      await page.getByRole('button', { name: 'Вывести', exact: true }).click();
      await page.getByRole('dialog', { name: 'Вывод BTC' }).waitFor();
      assert.deepEqual(errors, []);
      if (pair > 0) samples[version].push(result);
      console.log(pair === 0 ? 'warmup' : pair, version, JSON.stringify(result));
      await ctx.close();
    }
  }
  const baseline = JSON.parse(readFileSync(`${ROOT}/tests/q6/baseline.json`, 'utf8'));
  const limit = baseline.budgets.withdraw.mount * 3 + 50;
  const median = values => +((values[values.length / 2 - 1] + values[values.length / 2]) / 2).toFixed(2);
  for (const version of Object.keys(samples)) {
    const stats = Object.fromEntries(Object.keys(samples[version][0]).map(key => {
      const values = samples[version].map(row => row[key]).sort((a, b) => a - b);
      return [key, { min: values[0], median: median(values), max: values.at(-1) }];
    }));
    console.log(version, JSON.stringify(stats), `over ${limit} ms`, samples[version].filter(row => row.total > limit).length);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
