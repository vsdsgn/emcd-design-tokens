import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=workers&n=1200&fit=1`;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(url);
      await page.locator('[data-q6=ready]').waitFor();
      await page.evaluate(value => { document.documentElement.dir = value; }, dir);
      const table = page.getByRole('table', { name: 'Воркеры' });
      const header = table.locator('thead input[type=checkbox]');
      const selected = table.locator('tbody input:checked');
      const next = page.getByRole('button', { name: 'Следующая страница' });
      const previous = page.getByRole('button', { name: 'Предыдущая страница' });
      const search = page.getByRole('searchbox');
      const toolbar = page.getByRole('toolbar', { name: 'Действия с выбранными' });
      const scope = toolbar.locator('.emcd-bulk-bar__count');
      const total = page.getByRole('group', { name: 'Воркеров по фильтру' }).locator('.emcd-tsb__value');
      const pageStatus = page.getByRole('navigation', { name: 'Страницы таблицы' }).getByRole('status');

      await header.press('Space');
      assert.equal(await selected.count(), 100);
      await next.press('Enter');
      assert.equal(await selected.count(), 0, 'header selection stays on the first page');
      assert.equal(await header.isChecked(), false);
      assert.equal(await scope.textContent(), 'Выбрано 100 из 1200');
      assert.equal(await total.textContent(), '1200');
      await header.press('Space');
      assert.equal(await scope.textContent(), 'Выбрано 200 из 1200');
      await header.press('Space');
      assert.equal(await scope.textContent(), 'Выбрано 100 из 1200');
      await previous.press('Enter');
      assert.equal(await selected.count(), 100);

      await search.fill('worker-00');
      assert.equal(await toolbar.count(), 0);
      assert.equal(await pageStatus.textContent(), '1 / 10');
      assert.equal(await total.textContent(), '1000');
      await header.press('Space');
      await toolbar.getByRole('button', { name: 'Выбрать все 1000 по фильтру' }).press('Enter');
      assert.equal(await scope.textContent(), 'Выбраны все 1000 по фильтру');
      assert.ok(await toolbar.evaluate(node => document.activeElement === node));
      await next.press('Enter');
      assert.equal(await selected.count(), 100);
      assert.equal(await total.textContent(), '1000');
      await header.press('Space');
      assert.equal(await scope.textContent(), 'Выбрано 900 из 1000');
      await previous.press('Enter');
      assert.equal(await selected.count(), 100);

      await next.press('Enter');
      await search.fill('worker-010');
      assert.equal(await toolbar.count(), 0);
      assert.equal(await selected.count(), 0);
      assert.equal(await pageStatus.textContent(), '1 / 1');
      assert.equal(await total.textContent(), '100');
      await header.press('Space');
      assert.equal(await scope.textContent(), 'Выбрано 100 из 100');
      assert.equal(await toolbar.getByRole('button', { name: /по фильтру/ }).count(), 0);
      await toolbar.getByRole('button', { name: 'Снять выбор' }).press('Enter');
      assert.equal(await selected.count(), 0);
      assert.ok(await header.evaluate(node => document.activeElement === node));
      await search.fill('нет совпадений');
      assert.equal(await total.textContent(), '0');
      assert.equal(await table.locator('tbody tr').count(), 0);
      assert.equal(await header.count(), 0);
      assert.equal(await toolbar.count(), 0);
      assert.deepEqual(errors, []);
      console.log(dir, 'страница, весь фильтр, точный итог и фокус — OK');
    } finally {
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
