// T18 / E-648: выбор страницы и фильтра, массовая операция и фиксированная область повтора.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/web-workers.html?bulk=1`;
async function visible(locator) {
  await locator.waitFor({ state: 'visible', timeout: 4000 });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    for (const width of [1440, 1024]) for (const theme of ['light','dark']) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      await page.goto(url);
      const list = page.getByRole('table', { name: 'Воркеры по фильтру' });
      const header = page.getByRole('checkbox', { name:'Выбрать строки страницы' });
      const scope = page.getByRole('toolbar', { name:'Действия с выбранными' });
      const total = page.getByRole('group', { name:'Воркеров по фильтру' }).locator('.emcd-tsb__value');
      const names = () => list.locator('tbody a').allTextContents();
      assert.deepEqual(await names(), ['worker-1','worker-2','worker-3','worker-4']);
      assert.equal(await total.textContent(), '6');
      await visible(list.getByText('0.00', { exact:true }));
      await visible(list.locator('tbody tr').filter({hasText:'worker-4'}).getByLabel('Нет данных'));
      await visible(list.getByText('2.00', { exact:true }));
      await list.getByRole('button', { name:'Реджекты · 24 ч' }).press('Enter');
      assert.deepEqual(await names(), ['worker-6','worker-2','worker-5','worker-1']);
      assert.equal(await list.locator('th[aria-sort="descending"]').count(), 1);
      await list.getByRole('button', { name:'Реджекты · 24 ч' }).press('Enter');
      assert.deepEqual(await names(), ['worker-3','worker-1','worker-5','worker-2']);
      await page.reload();
      assert.deepEqual(await names(), ['worker-1','worker-2','worker-3','worker-4']);
      await header.press('Space');
      await visible(scope.getByText('Выбрано 4 из 6'));
      await scope.getByRole('button', { name:'Выбрать все 6 по фильтру' }).press('Enter');
      await visible(scope.getByText('Выбраны все 6 по фильтру'));
      await page.getByRole('button', {name:'Следующая страница'}).press('Enter');
      assert.deepEqual(await names(), ['worker-5','worker-6']);
      assert.equal(await total.textContent(), '6');
      assert.equal(await list.locator('tbody input:checked').count(), 2);
      await visible(list.getByText('Только просмотр'));
      await scope.getByRole('button', {name:'Активировать для 5 из 6'}).press('Enter');
      const modal = page.getByRole('dialog', {name:'Активировать воркеры?'});
      await visible(modal.getByText(/Будет обработано: 5 из 6/));
      await page.keyboard.press('Escape');
      assert.equal(await modal.count(), 0);
      await scope.getByRole('button', {name:'Активировать для 5 из 6'}).press('Enter');
      await modal.getByRole('button', {name:'Активировать 5'}).press('Enter');
      const meter = page.getByRole('progressbar', {name:'Активация воркеров'});
      await visible(meter);
      await page.waitForFunction(() => { const bar = document.querySelector(".demo-bulk__progress [role=progressbar]"); return bar?.getAttribute("aria-valuenow") === "20" && bar.closest("section").textContent.includes("1 из 5"); }, null, { timeout: 4000 });
      await visible(page.getByRole('alert').getByText('Активировано 4 из 5'));
      assert.deepEqual(await names(), ['worker-1','worker-2','worker-3','worker-4']);
      assert.equal(await list.locator('tbody input:checked').count(), 1);
      assert.equal(await list.locator('tbody input:checked').getAttribute('aria-label'), 'Выбрать worker-4');
      assert.equal(await page.locator(':focus').getAttribute('aria-label'), 'Итог массового действия');
      await page.getByRole('checkbox', {name:'Выбрать worker-1'}).press('Space');
      await page.getByRole('button', {name:'Повторить для 1'}).press('Enter');
      await visible(modal.getByText(/Будет обработано: 1 из 1/));
      await modal.getByRole('button', {name:'Активировать 1'}).press('Enter');
      await visible(page.getByText('Активировано 1 из 1'));
      assert.equal(await list.locator('tbody input:checked').count(), 0);
      await header.press('Space');
      await page.getByRole('searchbox').fill('Юг');
      assert.equal(await scope.count(), 0);
      assert.deepEqual(await names(), ['worker-7','worker-8']);
      assert.equal(await total.textContent(), '2');
      await list.getByRole('link', {name:'worker-7'}).press('Enter');
      await visible(page.getByRole('dialog',{name:'worker-7'}).getByText('Юг'));
      assert.equal(await list.locator('tbody input:checked').count(), 0);
      assert.deepEqual(errors, []);
      console.log(width, theme, 'страница, фильтр, формат, сортировка, подтверждение, прогресс, частичный результат, повтор — OK');
      await page.close();
    }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
