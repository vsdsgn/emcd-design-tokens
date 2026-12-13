import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const vueModules = new Map();
const long = 'Северная площадка تعدين c резервным подключением NordicLane2026ExtendedIdentifier';
const emptyTitle = `${long} ${long}`;
const emptyDescription = `Чтобы увидеть операции по площадке ${long}, сбросьте фильтры и повторите поиск по точному названию ${long}`;

function fixture(framework, dir, mode) {
  const classProp = framework === 'vue' ? 'class' : 'className';
  const items = `
    const list = h(ListItem, { textDetails: mode, label: long, id: 'list' });
    const short = h(ListItem, { textDetails: mode, label: 'Пул', id: 'short' });
    const plain = h(ListItem, { label: long, id: 'plain' });
    const action = h(ListItem, { textDetails: mode, label: long, href: '#row', id: 'action' });
    const table = h(Table, { id: 'grid', columns: [{ key: 'name', label: 'Воркер', textDetails: mode }], rows: [{ name: long }] });
    const cell = h('table', { style: { width: '100%', tableLayout: 'fixed' } },
      h('tbody', null, h('tr', null, h(TableCell, { textDetails: mode, primary: long, secondary: 'Коротко', id: 'cell' }))));
    const metric = h(ChartMetric, { textDetails: mode, label: long, value: '4.5', unit: 'TH/s', id: 'metric' });
    const smallMetric = h(ChartMetric, { textDetails: mode, label: 'Хешрейт', value: '4.5', unit: 'TH/s', id: 'small-metric' });
    const busyMetric = h(ChartMetric, { textDetails: mode, label: long, skeleton: true, id: 'busy-metric' });
    const plainMetric = h(ChartMetric, { label: long, id: 'plain-metric' });
    const legend = h(LegendItem, { textDetails: mode, label: long, value: '4.5', showValue: true, id: 'legend' });
    const shortLegend = h(LegendItem, { textDetails: mode, label: 'Реджекты', id: 'short-legend' });
    const busyLegend = h(LegendItem, { textDetails: mode, label: long, skeleton: true, id: 'busy-legend' });
    const actionLegend = (selected, onClick) => h(LegendItem, { wrapLabel: true, label: long, value: '4.5', showValue: true, selected, ${framework === 'vue' ? 'interactive: true,' : ''} onClick, id: 'action-legend' });
    const compactLegend = h(LegendItem, { label: long, ${framework === 'vue' ? 'interactive: true,' : ''} onClick: () => {}, id: 'compact-legend' });
    const kv = h('dl', { ${classProp}: 'emcd-kv-list' }, h(KeyValueRow, { textDetails: mode, label: long, value: '0.00050000 BTC', id: 'kv' }));
    const fitKv = h('dl', { ${classProp}: 'emcd-kv-list emcd-fit' }, [
      h(KeyValueRow, { textDetails: mode, label: emptyDescription, value: '0.00050000 BTC', leader: true, id: 'fit-kv' }),
      h(KeyValueRow, { textDetails: mode, label: 'Сумма', value: '0 BTC', id: 'short-kv' }),
      h(KeyValueRow, { textDetails: mode, label: long, skeleton: true, id: 'skeleton-kv' })]);
    const sectionAction = () => h('button', { type: 'button', onClick: event => { event.currentTarget.dataset.activated = 'true'; } }, 'Настроить');
    const sectionProps = { [${JSON.stringify(classProp)}]: 'emcd-fit', title: long, caption: long, level: 2 };
    const plainSection = h(SectionHeader, { ...sectionProps, id: 'plain-section' });
    const pageTabs = () => h(Tabs, { label: 'Подразделы', items: [{ value: 'overview', label: 'Обзор' }, { value: 'history', label: 'История' }] });
    const pageProps = { ${classProp}: 'emcd-fit', size: mode === 'inline' ? 'compact' : 'large', title: long, subtitle: long };
    const plainPage = h(PageHeader, { ...pageProps, id: 'plain-page' });
    const tabPage = h(PageHeader, { ...pageProps, wrapText: true, content: 'tabs-only', id: 'tab-page' });
    const chartBox = card => h('div', { style: { inlineSize: '280px', marginInlineStart: 'calc((100% - 280px) / 2)' } }, card);
    const chartProps = { ${classProp}: 'emcd-fit', title: long, caption: long, value: '14 TH/s' };
    const chartPlot = () => h(ChartPlot, { label: 'Данные графика', type: 'line', height: 96, labels: ['08:00', '09:00'], series: [{ name: 'Хешрейт', data: [12, 14], unit: 'TH/s' }] });
    const plainChart = chartBox(h(ChartCard, { ...chartProps, id: 'plain-chart' }));
    const emptyWidth = mode === 'inline' ? 280 : 560;
    const emptyBox = node => h('div', { style: { inlineSize: emptyWidth + 'px', marginInlineStart: 'calc((100% - ' + emptyWidth + 'px) / 2)' } }, node);
    const emptyProps = { ${classProp}: 'emcd-fit', size: 'm', layout: mode === 'inline' ? 'vertical' : 'horizontal', title: emptyTitle, text: emptyDescription, titleLevel: 2 };
    const restore = () => h('button', { type: 'button', onClick: event => { event.currentTarget.dataset.activated = 'true'; } }, 'Сбросить фильтры');
    const plainEmpty = emptyBox(h(EmptyState, { ...emptyProps, showActions: false, id: 'plain-empty' }));
    const suggestProps = { ${classProp}: 'emcd-fit', tone: 'danger', layout: mode === 'inline' ? 'strip' : 'card', showLeading: true,
      title: 'Не удалось загрузить операции по площадке ' + long, description: 'Соединение прервалось во время загрузки операций по площадке ' + long + '. Проверьте подключение к сети и повторите запрос.',
      primaryLabel: 'Повторить', close: false };
    const retry = () => { document.querySelector('#full-suggest').dataset.activated = 'true'; };
    const fullSuggest = chartBox(h(Suggest, { ...suggestProps, wrapText: true, onPrimary: retry, id: 'full-suggest' }));
    const plainSuggest = chartBox(h(Suggest, { ...suggestProps, announce: false, primaryAction: false, id: 'plain-suggest' }));`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { ChartCard, ChartMetric, ChartPlot, EmptyState, KeyValueRow, LegendItem, ListItem, PageHeader, SectionHeader, Suggest, Table, TableCell, Tabs } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${items}
      const customMetric = h(ChartMetric, { textDetails: mode, label: h('em', null, 'Своя подпись'), id: 'custom-metric' });
      const fullSection = h(SectionHeader, { ...sectionProps, wrapText: true, trailing: sectionAction(), id: 'full-section' });
      const fullPage = h(PageHeader, { ...pageProps, wrapText: true, actions: sectionAction(), tabs: pageTabs(), id: 'full-page' });
      const fullChart = chartBox(h(ChartCard, { ...chartProps, wrapText: true, trailing: sectionAction(), id: 'full-chart' }, chartPlot()));
      const fullEmpty = emptyBox(h(EmptyState, { ...emptyProps, wrapText: true, actions: restore(), id: 'full-empty' }));
      function Fixture() {
        const [selected, setSelected] = React.useState(false);
        return h(React.Fragment, null, list, table, cell, metric, h('div', null, legend), kv, fitKv, short, plain, action, smallMetric, busyMetric, plainMetric, customMetric, shortLegend, busyLegend, compactLegend, actionLegend(selected, () => setSelected(previous => !previous)), fullSection, plainSection, fullPage, plainPage, tabPage, fullChart, plainChart, fullEmpty, plainEmpty, fullSuggest, plainSuggest);
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import ChartCard from '/packages/vue/src/DsChartCard.vue';
      import ChartMetric from '/packages/vue/src/DsChartMetric.vue';
      import ChartPlot from '/packages/vue/src/DsChartPlot.vue';
      import EmptyState from '/packages/vue/src/DsEmptyState.vue';
      import KeyValueRow from '/packages/vue/src/DsKeyValueRow.vue';
      import LegendItem from '/packages/vue/src/DsLegendItem.vue';
      import ListItem from '/packages/vue/src/DsListItem.vue';
      import PageHeader from '/packages/vue/src/DsPageHeader.vue';
      import SectionHeader from '/packages/vue/src/DsSectionHeader.vue';
      import Suggest from '/packages/vue/src/DsSuggest.vue';
      import Table from '/packages/vue/src/DsTable.vue';
      import TableCell from '/packages/vue/src/DsTableCell.vue';
      import Tabs from '/packages/vue/src/DsTabs.vue';
      ${items}
      const customMetric = h(ChartMetric, { textDetails: mode, label: long, id: 'custom-metric' }, { label: () => h('em', 'Своя подпись') });
      const fullSection = h(SectionHeader, { ...sectionProps, wrapText: true, id: 'full-section' }, { trailing: sectionAction });
      const fullPage = h(PageHeader, { ...pageProps, wrapText: true, id: 'full-page' }, { actions: sectionAction, tabs: pageTabs });
      const fullChart = chartBox(h(ChartCard, { ...chartProps, wrapText: true, id: 'full-chart' }, { trailing: sectionAction, default: chartPlot }));
      const fullEmpty = emptyBox(h(EmptyState, { ...emptyProps, wrapText: true, id: 'full-empty' }, { actions: restore }));
      const selected = ref(false);
      const toggleLegend = () => { selected.value = !selected.value; };
      createApp({ render: () => [list, table, cell, metric, h('div', null, legend), kv, fitKv, short, plain, action, smallMetric, busyMetric, plainMetric, customMetric, shortLegend, busyLegend, compactLegend, actionLegend(selected.value, toggleLegend), fullSection, plainSection, fullPage, plainPage, tabPage, fullChart, plainChart, fullEmpty, plainEmpty, fullSuggest, plainSuggest] }).mount('main');
    </script>`;
  return `<!doctype html><html dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>main { width: min(220px, 100%); margin: 160px auto 0; }</style><main></main>
    <script>const mode = ${JSON.stringify(mode)}; const long = ${JSON.stringify(long)};
    const emptyTitle = ${JSON.stringify(emptyTitle)}; const emptyDescription = ${JSON.stringify(emptyDescription)};</script>${loader}</html>`;
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) for (const mode of ['tooltip', 'inline']) {
    const touch = mode === 'inline';
    const viewport = { width: touch ? 320 : 1024, height: 800 };
    const page = await browser.newPage({ viewport, hasTouch: touch, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/text-details.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, mode) }));
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!vueModules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
    });
    await page.goto(`${base}/text-details.html`);
    for (const selector of ['#list', '#grid td', '#cell', '#metric', '#legend', '#kv', '#fit-kv']) {
      const scope = page.locator(selector);
      const label = selector === '#fit-kv' ? emptyDescription : long;
      const trigger = scope.getByRole(touch ? 'button' : 'group', { name: label, exact: true });
      assert.ok(await trigger.evaluate(node => node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight));
      if (selector === '#kv') {
        assert.ok(await trigger.evaluate(node => node.scrollHeight > node.clientHeight &&
          node.scrollWidth <= node.clientWidth &&
          node.clientHeight === 2 * parseFloat(getComputedStyle(node).lineHeight)));
      }
      if (selector === '#fit-kv') {
        assert.ok(await trigger.evaluate(node => node.clientHeight === parseFloat(getComputedStyle(node).lineHeight)));
      }
      if (touch) {
        await trigger.tap();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
        await panel.waitFor();
        assert.equal(await panel.textContent(), label);
        assert.ok(await panel.evaluate(node => node.scrollWidth <= node.clientWidth));
        if (selector === '#kv' || selector === '#fit-kv') {
          const value = scope.locator('dd');
          assert.equal(await value.textContent(), '0.00050000 BTC');
          assert.ok(await value.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight));
        }
        await trigger.press('Enter');
        await panel.waitFor({ state: 'hidden' });
      } else {
        await page.keyboard.press('Tab');
        assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
        const tip = page.getByRole('tooltip');
        await tip.waitFor({ state: 'visible' });
        assert.equal(await tip.textContent(), label);
        if (selector === '#fit-kv') {
          assert.ok(await tip.locator('.emcd-tooltip__text').evaluate(node => node.scrollHeight <= node.clientHeight + 1 &&
            node.clientHeight > 3 * parseFloat(getComputedStyle(node).lineHeight)), 'Full label is visible beyond three lines under emcd-fit');
        }
        assert.ok(await tip.evaluate(node => new Promise(resolve => {
          const observer = new IntersectionObserver(([entry]) => { observer.disconnect(); resolve(entry.intersectionRatio > 0.99); });
          observer.observe(node);
        })));
        await page.keyboard.press('Escape');
        await tip.waitFor({ state: 'hidden' });
        assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
      }
    }
    assert.equal(await page.locator('#short button, #short [tabindex], #action button, #cell .emcd-td__secondary[tabindex], #plain .emcd-text-details').count(), 0);
    assert.equal(await page.locator('#small-metric button, #small-metric [tabindex], #busy-metric .emcd-text-details, #plain-metric .emcd-text-details, #custom-metric .emcd-text-details').count(), 0);
    assert.equal(await page.locator('#plain-metric .emcd-chart-metric__label').getAttribute('title'), long);
    assert.equal(await page.locator('#custom-metric em').textContent(), 'Своя подпись');
    assert.equal(await page.locator('#metric').getAttribute('aria-label'), `${long}: 4.5 TH/s`);
    assert.equal(await page.locator('#busy-metric').getAttribute('aria-busy'), 'true');
    assert.equal(await page.locator('#short-legend button, #short-legend [tabindex], #busy-legend .emcd-text-details').count(), 0);
    assert.equal(await page.locator('#legend .emcd-legend-item__value').textContent(), '4.5');
    assert.equal(await page.locator('#short-kv button, #short-kv [tabindex], #skeleton-kv .emcd-text-details').count(), 0);
    for (const selector of ['#kv', '#fit-kv']) {
      const value = page.locator(`${selector} dd`);
      assert.equal(await value.textContent(), '0.00050000 BTC');
      assert.ok(await value.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight));
    }
    const actionLegend = page.getByRole('button', { name: `${long} 4.5`, exact: true }).and(page.locator('#action-legend'));
    assert.equal(await actionLegend.locator('button, [tabindex]').count(), 0);
    const fullLabel = actionLegend.locator('.emcd-legend-item__label');
    assert.equal(await fullLabel.evaluate(node => getComputedStyle(node).textOverflow), 'clip');
    assert.ok(await fullLabel.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight &&
      node.clientHeight > parseFloat(getComputedStyle(node).lineHeight)));
    assert.ok(await actionLegend.locator('.emcd-legend-item__value').evaluate(node => {
      const value = node.getBoundingClientRect();
      const button = node.closest('button').getBoundingClientRect();
      return value.left >= button.left && value.right <= button.right;
    }));
    assert.ok(await page.locator('#compact-legend .emcd-legend-item__label').evaluate(node => node.scrollWidth > node.clientWidth));
    assert.equal(await actionLegend.getAttribute('aria-pressed'), 'false');
    if (touch) await actionLegend.tap();
    else await actionLegend.press('Space');
    assert.equal(await actionLegend.getAttribute('aria-pressed'), 'true');
    await actionLegend.press('Enter');
    assert.equal(await actionLegend.getAttribute('aria-pressed'), 'false');
    const section = page.locator('#full-section');
    const heading = section.getByRole('heading', { name: long, exact: true, level: 2 });
    const caption = section.locator('p').filter({ hasText: long });
    for (const line of [heading, caption]) {
      assert.ok(await line.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight &&
        node.clientHeight > parseFloat(getComputedStyle(node).lineHeight)));
    }
    assert.equal(await section.locator('button, [tabindex]').count(), 1);
    const configure = section.getByRole('button', { name: 'Настроить' });
    const hBounds = await heading.boundingBox();
    const cBounds = await configure.boundingBox();
    assert.ok(dir === 'rtl' ? cBounds.x + cBounds.width <= hBounds.x : hBounds.x + hBounds.width <= cBounds.x);
    if (touch) await configure.tap();
    else {
      await page.keyboard.press('Tab');
      assert.ok(await configure.evaluate(node => node === document.activeElement));
      await configure.press('Enter');
    }
    assert.equal(await configure.getAttribute('data-activated'), 'true');
    assert.ok(await page.locator('#plain-section .emcd-section-header__title').evaluate(node => node.scrollWidth > node.clientWidth));
    const pageHeader = page.locator('#full-page');
    const pageHeading = pageHeader.getByRole('heading', { name: long, exact: true, level: 1 });
    const pageSubtitle = pageHeader.locator('p').filter({ hasText: long });
    for (const line of [pageHeading, pageSubtitle]) {
      const layout = await line.evaluate(node => ({
        tag: node.tagName, width: node.clientWidth, height: node.clientHeight, contentWidth: node.scrollWidth,
        contentHeight: node.scrollHeight, lineHeight: parseFloat(getComputedStyle(node).lineHeight),
        whiteSpace: getComputedStyle(node).whiteSpace, overflow: getComputedStyle(node).overflow
      }));
      assert.ok(layout.contentWidth <= layout.width && layout.contentHeight <= layout.height + 1 && layout.height > layout.lineHeight &&
        layout.whiteSpace === 'normal' && layout.overflow === 'visible',
        JSON.stringify(layout));
    }
    const pageAction = pageHeader.getByRole('button', { name: 'Настроить' });
    const overview = pageHeader.getByRole('tab', { name: 'Обзор' });
    const history = pageHeader.getByRole('tab', { name: 'История' });
    const titleBox = await pageHeading.boundingBox();
    const subtitleBox = await pageSubtitle.boundingBox();
    const actionBox = await pageAction.boundingBox();
    const tabBox = await overview.boundingBox();
    assert.ok(titleBox.y + titleBox.height <= subtitleBox.y);
    assert.ok(subtitleBox.y + subtitleBox.height <= actionBox.y || (dir === 'rtl'
      ? actionBox.x + actionBox.width <= subtitleBox.x : subtitleBox.x + subtitleBox.width <= actionBox.x));
    assert.ok(Math.max(actionBox.y + actionBox.height, subtitleBox.y + subtitleBox.height) <= tabBox.y);
    assert.equal(await overview.getAttribute('aria-selected'), 'true');
    if (touch) {
      await pageAction.tap();
      await history.tap();
    } else {
      await page.keyboard.press('Tab');
      assert.ok(await pageAction.evaluate(node => node === document.activeElement));
      await pageAction.press('Enter');
      await page.keyboard.press('Tab');
      assert.ok(await overview.evaluate(node => node === document.activeElement));
      await overview.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
      assert.ok(await history.evaluate(node => node === document.activeElement));
    }
    assert.equal(await pageAction.getAttribute('data-activated'), 'true');
    assert.equal(await history.getAttribute('aria-selected'), 'true');
    assert.ok(await page.locator('#plain-page h1').evaluate(node => node.scrollWidth > node.clientWidth));
    const tabsOnlyHeading = page.locator('#tab-page').getByRole('heading', { name: long, level: 1 });
    assert.equal((await tabsOnlyHeading.boundingBox()).width, 1);
    assert.equal((await tabsOnlyHeading.boundingBox()).height, 1);
    const chartCard = page.getByRole('group', { name: long, exact: true }).and(page.locator('#full-chart'));
    const cardTitle = chartCard.locator('.emcd-chart-card__title');
    const cardCaption = chartCard.locator('.emcd-chart-card__caption');
    for (const line of [cardTitle, cardCaption]) {
      assert.equal(await line.textContent(), long);
      assert.ok(await line.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight + 1 &&
        node.clientHeight > parseFloat(getComputedStyle(node).lineHeight)));
    }
    const chartValue = chartCard.locator('.emcd-chart-card__value');
    assert.equal(await chartValue.textContent(), '14 TH/s');
    assert.ok(await chartValue.evaluate(node => node.scrollWidth <= node.clientWidth));
    const chartAction = chartCard.getByRole('button', { name: 'Настроить' });
    const plot = chartCard.getByRole('group', { name: 'Данные графика' });
    const captionBounds = await cardCaption.boundingBox();
    const chartActionBounds = await chartAction.boundingBox();
    assert.ok(captionBounds.y + captionBounds.height <= chartActionBounds.y);
    assert.ok(chartActionBounds.y + chartActionBounds.height <= (await plot.boundingBox()).y);
    if (touch) {
      await chartAction.tap();
      await plot.locator('.emcd-chart-plot__area-box').tap({ position: { x: 12, y: 12 } });
    } else {
      await page.keyboard.press('Tab');
      assert.ok(await chartAction.evaluate(node => node === document.activeElement));
      await chartAction.press('Enter');
      await page.keyboard.press('Tab');
      assert.ok(await plot.evaluate(node => node === document.activeElement));
      await plot.press('Home');
    }
    assert.equal(await chartAction.getAttribute('data-activated'), 'true');
    assert.match(await plot.getByRole('status').textContent(), /08:00.*12\b/u);
    await plot.press('End');
    assert.match(await plot.getByRole('status').textContent(), /09:00.*14\b/u);
    await plot.press('Escape');
    assert.equal(await plot.getByRole('status').textContent(), '');
    assert.ok(await page.locator('#plain-chart .emcd-chart-card__title').evaluate(node => node.scrollWidth > node.clientWidth));
    const empty = page.locator('#full-empty');
    const emptyHeading = empty.getByRole('heading', { name: emptyTitle, exact: true, level: 2 });
    const emptyText = empty.getByText(emptyDescription, { exact: true });
    for (const [element, clamp] of [[emptyHeading, 2], [emptyText, 3]]) {
      assert.ok(await element.evaluate((node, limit) => node.scrollWidth <= node.clientWidth &&
        node.scrollHeight <= node.clientHeight + 1 && node.clientHeight > limit * parseFloat(getComputedStyle(node).lineHeight), clamp));
    }
    const recovery = empty.getByRole('button', { name: 'Сбросить фильтры' });
    const emptyTextBox = await emptyText.boundingBox();
    assert.ok(emptyTextBox.y + emptyTextBox.height <= (await recovery.boundingBox()).y);
    if (touch) await recovery.tap();
    else {
      await page.keyboard.press('Tab');
      assert.ok(await recovery.evaluate(node => node === document.activeElement));
      await recovery.press('Enter');
    }
    assert.equal(await recovery.getAttribute('data-activated'), 'true');
    assert.equal(await page.locator('#plain-empty .emcd-empty__title').evaluate(node => getComputedStyle(node).webkitLineClamp), '2');
    assert.equal(await page.locator('#plain-empty .emcd-empty__desc').evaluate(node => getComputedStyle(node).webkitLineClamp), '3');
    const suggest = page.locator('#full-suggest');
    const alert = suggest.getByRole('alert');
    const reason = alert.locator('.emcd-suggest__desc');
    assert.match(await alert.textContent(), /Проверьте подключение к сети и повторите запрос\./u);
    for (const [element, clamp] of [[alert.locator('.emcd-suggest__title'), 2], [reason, 3]]) {
      assert.ok(await element.evaluate((node, limit) => node.scrollWidth <= node.clientWidth &&
        node.scrollHeight <= node.clientHeight + 1 && node.clientHeight > limit * parseFloat(getComputedStyle(node).lineHeight), clamp));
    }
    const retry = suggest.getByRole('button', { name: 'Повторить', exact: true });
    assert.equal(await alert.getByRole('button').count(), 0);
    assert.equal(await suggest.getByRole('button').count(), 1);
    const reasonBox = await reason.boundingBox();
    const retryBox = await retry.boundingBox();
    assert.ok(reasonBox.y + reasonBox.height <= retryBox.y || (dir === 'rtl'
      ? retryBox.x + retryBox.width <= reasonBox.x : reasonBox.x + reasonBox.width <= retryBox.x));
    if (touch) await retry.tap();
    else {
      await page.keyboard.press('Tab');
      assert.ok(await retry.evaluate(node => node === document.activeElement));
      await retry.press('Enter');
      assert.ok(await retry.evaluate(node => node === document.activeElement));
    }
    assert.equal(await suggest.getAttribute('data-activated'), 'true');
    assert.equal(await page.locator('#plain-suggest').getByRole('alert').count(), 0);
    assert.equal(await page.locator('#plain-suggest .emcd-suggest__desc').evaluate(node => getComputedStyle(node).webkitLineClamp), '3');
    assert.equal(await page.getByRole('link', { name: long, exact: true }).getAttribute('href'), '#row');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width);
    if (!touch) {
      await page.locator('main').evaluate(node => { node.style.width = '100%'; });
      await page.locator('#list [tabindex]').waitFor({ state: 'detached' });
      await page.locator('#cell [tabindex]').waitFor({ state: 'detached' });
    }
    assert.deepEqual(errors, []);
    console.log(framework, dir, mode, '— OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
