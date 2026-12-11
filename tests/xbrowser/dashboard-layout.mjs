import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/web-dashboard.html?layout=reference`;
const cases = [
  { width: 768, height: 1024, columns: 8, sidebar: 72, margin: 24, gutter: 12, content: 636, rowCards: 2, cardWidth: 312 },
  { width: 1024, height: 768, columns: 12, sidebar: 252, margin: 32, gutter: 16, content: 696, rowCards: 2, cardWidth: 340 }
];

async function layout(page) {
  return page.locator('.demo-web--reference').evaluate(root => {
    const side = root.querySelector('.demo-web__sidebar');
    const main = root.querySelector('main');
    const header = root.querySelector('.demo-web__header');
    const tabs = header.querySelector('[role=tablist]');
    const action = header.querySelector('.demo-web__action');
    const content = root.querySelector('.demo-layout-reference');
    const chart = content.querySelector('.emcd-chart-card');
    const grid = content.querySelector('.demo-layout-reference__cards');
    const cards = [...grid.children].map(node => node.getBoundingClientRect());
    const rect = n => n.getBoundingClientRect();
    const computed = getComputedStyle(main);
    return {
      columns: Number(computed.getPropertyValue('--layout-columns').trim()),
      sidebar: rect(side).width, sidebarTop: rect(side).top, headerTop: rect(header).top,
      collapsed: side.classList.contains('emcd-sidebar--collapsed'),
      margin: parseFloat(computed.paddingInlineEnd), gutter: parseFloat(getComputedStyle(grid).columnGap),
      content: rect(content).width, headerHeight: rect(header).height, headerWidth: rect(header).width,
      headerGap: rect(content).top - rect(header).bottom,
      chartWidth: rect(chart).width,
      rowCards: cards.filter(card => card.top === cards[0].top).length,
      cardWidths: cards.map(card => card.width),
      minimumCard: Math.min(...cards.map(card => card.width)),
      gapBelowCards: rect(chart).top - rect(grid).bottom,
      actionClear: rect(action).left >= rect(tabs).right && rect(action).right <= rect(header).right,
      noOverflow: main.scrollWidth === main.clientWidth && document.documentElement.scrollWidth === innerWidth
    };
  });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 768, height: 1024 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
    }), theme);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const c of cases) {
      await page.setViewportSize({ width: c.width, height: c.height });
      await page.goto(url);
      await page.getByRole('region', { name: 'Дашборд майнинга' }).waitFor();
      const data = await layout(page);
      for (const key of ['columns', 'sidebar', 'margin', 'gutter', 'content', 'rowCards']) {
        assert.equal(data[key], c[key], `${c.width} ${theme} ${key}`);
      }
      assert.equal(data.headerTop, data.sidebarTop);
      assert.equal(data.headerHeight, 80);
      assert.equal(data.headerGap, c.gutter);
      assert.equal(data.gapBelowCards, c.gutter);
      assert.equal(data.chartWidth, c.content);
      assert.equal(data.headerWidth, c.content);
      assert.deepEqual(data.cardWidths, [c.cardWidth, c.cardWidth, c.cardWidth]);
      assert.ok(data.minimumCard >= 280 && data.actionClear && data.noOverflow);
      assert.equal(data.collapsed, c.width === 768);
      await page.getByRole('link', { name: 'Майнинг', exact: true }).waitFor();
      const tabs = page.getByRole('tablist', { name: 'Разделы майнинга' });
      await tabs.getByRole('tab', { name: 'Дашборд', exact: true }).press('End');
      const end = tabs.getByRole('tab', { name: 'Watcher-link', exact: true });
      assert.ok(await end.evaluate(node => {
        const item = node.getBoundingClientRect();
        const strip = node.parentElement.getBoundingClientRect();
        return node === document.activeElement && item.left >= strip.left - 1 && item.right <= strip.right + 1;
      }));
      assert.ok(await page.getByRole('button', { name: 'Подключить', exact: true }).isEnabled());
      console.log(c.width, theme, data.columns, data.sidebar, data.content, 'колонки / Sidebar / контент — OK');
    }
    for (const [width, isCollapsed, expectedCards] of [[839, true, 2], [840, false, 1], [600, true, 1], [1440, false, 3]]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction(expected => document.querySelector('.demo-web__sidebar')
        ?.classList.contains('emcd-sidebar--collapsed') === expected, isCollapsed);
      const data = await layout(page);
      assert.equal(data.rowCards, expectedCards);
      assert.ok(data.minimumCard >= 280 && data.actionClear && data.noOverflow);
      console.log(width, theme, 'переход без перезагрузки · карточек в первом ряду', expectedCards, '— OK');
    }
    await page.getByRole('button', { name: 'Подключить', exact: true }).press('Enter');
    await page.waitForURL('**?connect=long');
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
