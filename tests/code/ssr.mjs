#!/usr/bin/env node
// Стенд кода компонентов EMCD DS 2.0 (критерий K5): SSR React 18 и Vue 3.
//   React — каждый экспорт packages/react/src/index.js рендерится renderToString с представительными props в Light и Dark;
//           любая ошибка или предупреждение React (console.error / console.warn) — провал.
//   Vue   — каждый packages/vue/src/*.vue компилируется @vue/compiler-sfc и рендерится @vue/server-renderer; предупреждения Vue — провал.
//   Классы — каждый класс emcd-* из разметки обоих фреймворков должен быть в packages/styles/components.css (одни классы на React, Vue и HTML).
// Запуск: npm run test:code (из корня) или cd tests/code && npm ci && node ssr.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = path.join(HERE, '.out-' + process.pid); // свой каталог на процесс (E-577)
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const THEMES = ['light', 'dark'];
const failures = [];
const stats = { react: 0, vue: 0, reactComps: 0, vueComps: 0 };
const css = fs.readFileSync(path.join(ROOT, 'packages/styles/components.css'), 'utf8');
const cssClasses = new Set([...css.matchAll(/\.(emcd-[\w-]+)/g)].map((m) => m[1]));
// Классы-маркеры без своих стилей (состояние / обёртка для продукта) — допустимы.
const CLASS_OK = new Set(['emcd', 'emcd-amount--negative', 'emcd-list-item--description-first', 'emcd-tx--withdrawal', 'emcd-tx--deposit', 'emcd-tx--reward', 'emcd-tx--exchange', 'emcd-tx--completed', 'emcd-tx--pending', 'emcd-tx--failed']);
const missingClasses = new Map();
function checkClasses(html, where) {
  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    for (const c of m[1].split(/\s+/)) {
      if (c.startsWith('emcd') && !cssClasses.has(c) && !CLASS_OK.has(c)) missingClasses.set(c, where);
    }
  }
}

// 03.12: без вложенных интерактивных (Transaction Payout со ссылкой «В Explorer»): a / button / role link|button / tabindex внутри такого же — провал.
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'use', 'stop', 'ellipse']);
function nestedInteractive(html) {
  const stack = [];
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs, self] = m;
    if (close) { const i = stack.map((x) => x.tag).lastIndexOf(tag); if (i >= 0) stack.length = i; continue; }
    const inter = tag === 'a' || tag === 'button' || /\brole="(link|button)"/.test(attrs) || /\btabindex="\d+"/.test(attrs);
    if (inter && stack.some((x) => x.inter)) return `<${tag}${attrs.slice(0, 80)}> внутри интерактивного`;
    if (!self && !VOID.has(tag)) stack.push({ tag, inter });
  }
  return null;
}
const NESTING_CHECK = new Set(['Transaction', 'DsTransaction', 'Notification', 'DsNotification']);
const notificationCases = ['unread', 'read'].flatMap(status => ['none', 'action', 'close', 'both'].map(actions => ({
  label: 'Выплата отправлена', description: 'Баланс обновлён', time: '5 окт, 09:25', dateTime: '2026-10-05T09:25:00Z',
  actions, status, href: status === 'unread' ? '/activity' : undefined, onOpen: status === 'read' ? () => {} : undefined,
}))).concat({ label: 'Плановое обновление' });

// Перехват предупреждений: React пишет их в console.error / console.warn.
const captured = [];
const orig = { error: console.error, warn: console.warn };
// 08.12: предупреждения разработки [EMCD DS] — провал, кроме ожидаемых: Toast Danger с явным duration разрешён решением 6 (GOAL-7 Q1), но предупреждает
const DEV_WARN_OK = new Set(['Toast.duration']); const devWarnKeys = new Set();
console.error = (...a) => captured.push(a.map(String).join(' '));
// Предупреждения «следующий major» (docs/migration/next-major.md, L-081) — ожидаемы и не провал; ключи собираются и сверяются в конце.
const nextMajorKeys = new Set();
console.warn = (...a) => { const m = a.map(String).join(' '); const k = m.match(/^\[EMCD DS next-major\] ([\w.]+):/); const dw = m.match(/^\[EMCD DS\] ([\w.]+):/); if (k) nextMajorKeys.add(k[1]); else if (dw && DEV_WARN_OK.has(dw[1])) devWarnKeys.add(dw[1]); else captured.push(m); };
const restore = () => { console.error = orig.error; console.warn = orig.warn; };

// ───────────── React ─────────────
// Исходник копируется в .out, чтобы `react` разрешался из tests/code/node_modules.
fs.copyFileSync(path.join(ROOT, 'packages/react/src/index.js'), path.join(OUT, 'react-index.mjs'));
const React = (await import('react')).default;
const { renderToString } = await import('react-dom/server');
const R = await import(pathToFileURL(path.join(OUT, 'react-index.mjs')).href);
const h = React.createElement;
const ico = () => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { d: 'M12 5v14M5 12h14' }));

// Представительные props: каждое значение каждой оси хотя бы раз + новые свойства 17–19.11.
const RC = {
  Notification: notificationCases,
  Button: [{ label: 'Выгрузить', type: 'secondary', badge: 'Авто' }, { label: 'Выгрузить', badge: 'Авто' }, 
    ...['primary', 'secondary', 'tertiary', 'link'].map((type) => ({ type, label: 'Вывести' })), { type: 'secondary', tone: 'accent', label: 'Подключить' },
    ...['xs', 's', 'm', 'l'].map((size) => ({ size, label: 'Вывести', iconLeft: ico(), iconRight: ico() })),
    { type: 'secondary', tone: 'danger', label: 'Удалить' }, { type: 'link', tone: 'danger', label: 'Удалить' }, { loading: true, label: 'Вывести' }, { disabled: true, label: 'Вывести' }, { size: 'xl', label: 'XL — устарел' },
  ],
  IconButton: [
    ...['primary', 'secondary', 'tertiary', 'link'].map((type) => ({ type, label: 'Закрыть', icon: ico() })), { type: 'secondary', tone: 'accent', label: 'Обновить', icon: ico() },
    ...['xs', 's', 'm', 'l'].map((size) => ({ size, label: 'Закрыть', icon: ico() })),
    { type: 'link', tone: 'danger', label: 'Удалить', icon: ico() }, { loading: true, label: 'Обновить' },
  ],
  Badge: [{ content: 'number', size: 'xs', value: 12 }, { content: 'number', size: 's', tone: 'danger', value: 3 }, 
    ...['neutral', 'accent', 'success', 'warning', 'danger'].flatMap((tone) => ['subtle', 'solid'].map((style) => ({ tone, style, label: 'Активен' }))),
    ...['s', 'm', 'l'].map((size) => ({ size, label: 'Beta', icon: ico() })), { skeleton: true, label: 'x' },
  ],
  Chip: [
    { label: '360 дней' }, { size: 'm', label: '90 дней', metaText: '8 %' }, { selected: true, label: 'Все', metaText: '20' },
    ...['success', 'warning', 'danger', 'neutral'].map((statusTone) => ({ statusDot: true, statusTone, label: 'Онлайн', metaText: '128' })),
    { selected: true, label: 'BTC', onRemove: () => {} }, { icon: ico(), trailingIcon: ico(), label: 'Монета' }, { disabled: true, label: 'Нет' },
    { skeleton: true, label: '7 дней' }, { skeleton: true, size: 'm', selected: true, label: 'Все', metaText: '20' },
  ],
  Checkbox: [{ label: 'Согласен' }, { status: 'on', label: 'Да', description: 'Описание' }, { status: 'indeterminate', size: 's', label: 'Часть' }, { tone: 'danger', controlPosition: 'end', label: 'Ошибка' }],
  Radio: [{ label: 'Один', name: 'r', value: '1' }, { status: true, size: 's', label: 'Два', name: 'r', value: '2' }, { tone: 'danger', controlPosition: 'end', label: 'Три' }],
  RadioGroup: [{ legend: 'Сеть', children: h(R.Radio, { label: 'TRC-20', name: 'n', value: 't' }) }],
  Toggle: [{ label: 'На Coinhold', badge: '8% APR', description: 'Дополнительный доход с намайненного' }, { label: 'Уведомления' }, { status: true, size: 's', controlPosition: 'start', label: 'Вкл', description: 'Описание' }],
  Input: [
    { label: 'Сумма', placeholder: '0' }, { size: 'l', labelPosition: 'above', label: 'Адрес', hint: 'Подсказка', counter: '0/64' },
    ...['error', 'disabled', 'readonly', 'loading', 'skeleton'].map((state) => ({ state, label: 'Поле', defaultValue: 'abc' })),
    { label: 'Сумма', error: 'Мало', leading: ico(), trailing: ico(), suffix: 'USDT' },
  ],
  Textarea: [{ label: 'Комментарий' }, { size: 'l', label: 'Обращение', maxLength: 200, defaultValue: 'Текст' }, { state: 'error', error: 'Пусто' }, { state: 'readonly', defaultValue: 'x' }],
  Modal: [
    { title: 'Вывод', children: 'Текст', actions: h(R.Button, { size: 'l', label: 'Вывести' }) },
    { header: 'coin', title: 'Bitcoin', description: 'BTC', footer: 'horizontal', divider: true, width: 'sm', actions: [h(R.Button, { key: 1, size: 'l', type: 'tertiary', label: 'Отмена' }), h(R.Button, { key: 2, size: 'l', label: 'Ок' })] },
    { header: 'empty', footer: 'none', width: 'lg', scrim: false, title: 'Пусто' }, { open: false },
    { header: 'illustration', title: 'Готово', description: 'Длинное описание '.repeat(12), illustration: h('img', { src: 'i.png', alt: '' }), width: 'lg', actions: h(R.Button, { size: 'l', label: 'Понятно' }) },
  ],
  Counter: [{ value: 12 }, { size: 'm', tone: 'accent', value: 3 }, { tone: 'danger', value: 99 }],
  Status: ['success', 'warning', 'danger', 'info', 'neutral'].flatMap((tone) => [{ tone, label: 'Активен' }, { tone, size: 'm', label: 'Активен' }]).concat([{ showLabel: false, label: 'Онлайн' }]),
  Avatar: [{ name: 'Иван' }, { name: 'Иван Петров' }, { size: 'xs', name: 'Иван Петров' }, { initials: 'abc' }, { size: 's', initials: 'И', status: true }, { size: 'm', src: 'a.png', alt: 'Фото' }, { size: 'l', type: 'icon' }, { skeleton: true }],
  Divider: [{}, { label: true }, { orientation: 'vertical' }, { style: 'dotted' }],
  Spinner: [{}, { size: 'xs' }, { size: 's', label: 'Загружаем' }, { size: 'm' }, { size: 'l' }],
  Skeleton: [{}, { shape: 'title', width: 200 }, { shape: 'circle', width: 24, height: 24 }, { shape: 'rect', height: 80, style: { marginTop: 4 } }],
  BulkActionBar: [{ count: 2, total: 120, actions: [{ label: 'Перевести в ожидание' }, { label: 'Сменить площадку' }], onMore: () => {}, onClear: () => {} }, { label: 'Выбраны все 120', onClear: () => {} }],
  StatusBar: [{ caption: 'Статусы активных устройств', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'success', label: 'Норма', count: 16500 }, { tone: 'neutral', label: 'Выкл', count: 0, value: '—' }] }, { showCaption: false, showLegend: false, segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'success', label: 'Норма', count: 16500 }, { tone: 'neutral', label: 'Выкл', count: 0, value: '—' }] }],
  Progress: [{ label: 'Лимит', value: '6 000 / 10 000 USDT', percent: 60 }, ...['success', 'warning', 'danger'].map((tone) => ({ tone, size: 'm', percent: 90, label: 'x' })), { mode: 'indeterminate', label: 'Загрузка' }],
  Amount: [
    ...['s', 'm', 'l', 'xl'].flatMap((size) => ['none', 'positive', 'negative'].map((sign) => ({ size, sign, value: '0.12345678', ticker: 'BTC', fiat: '≈ $2,731.40' }))),
    { align: 'end', value: 12, ticker: 'USDT', showFiat: false },
    // Tone (19.11): цвет суммы без знака; со знаком не применяется
    ...['success', 'danger'].flatMap((tone) => [{ size: 'xl', tone, value: '≈ $352 665.84', showFiat: false }, { tone, sign: 'positive', value: 1, ticker: 'LTC' }]),
    // Skeleton (19.11): sign не применяется, фиат — при showFiat
    ...['s', 'm', 'l', 'xl'].map((size) => ({ size, sign: 'positive', skeleton: true })), { skeleton: true, align: 'end', showFiat: false, value: '1' },
  ],
  Card: [{ children: 'Контент' }, { level: 0, radius: 'surface', padding: 'l', children: 'x' }, { level: 2, radius: 'inner', padding: 'm', border: false, children: 'x' }, { level: 3, href: '#', children: 'x' }, { onClick: () => {}, children: 'x' }, { level: 2, padding: 'l', ambientLight: true, children: 'Coinhold' }],
  SectionHeader: [{ title: 'Переводить на Coinhold', caption: 'Ещё больше дохода с намайненных монет', trailing: h(R.Toggle, { status: true, label: 'до 9% годовых' }) },
    { size: 's', title: 'Сколько переводить?' }, { size: 's', level: 4, title: 'Прогноз доходности', caption: 'скрыта', showCaption: false },
    { level: 2, title: 'Типы уведомлений', children: h(R.Button, { type: 'link', size: 's', label: 'Отключить всё' }) }, { level: 5, title: 'x', trailing: 'y', showTrailing: false }],
  Sparkline: [{ data: [3, 5, 4, 7, 6, 9] }, { type: 'stacked-bars', series: [{ data: [1, 2, 3] }, { data: [2, 1, 2] }], width: 96, label: 'Доход за неделю' }, { type: 'area', data: [1, 3, 2], width: 'fill' }],
  Slider: [{ label: 'Плечо', min: 1, max: 5, steps: 5, labels: true, defaultValue: 3, format: (v) => v + 'x' }, { type: 'range', label: 'Pool fee', min: 0, max: 3, step: 0.1, defaultValue: [1.1, 1.5], format: (v) => v.toFixed(1) + ' %', description: 'Комиссия пула' }, { type: 'range', disabled: true, defaultValue: [10, 90] }],
  Breadcrumbs: [{ items: [{ label: 'Устройства', href: '#' }, { label: 'Активные', href: '#' }, { label: 'Bitmain Antminer Z15 Pro 840' }] }, { items: ['Главная', 'Мониторинг', 'Площадки', 'Кодинск', 'Устройства', 'rig-01'].map((l) => ({ label: l, href: '#' })) }],
  PageHeader: [{ title: 'Воркеры', subtitle: '12 активных из 14 · хешрейт 1.42 PH/s', actions: [h(R.Button, { key: 's', type: 'secondary', size: 'm', label: 'Экспорт' }), h(R.Button, { key: 'p', type: 'primary', size: 'm', label: 'Подключить' })] },
    { size: 'compact', title: 'Воркеры', subtitle: 'скрыт', showSubtitle: false, actions: h(R.Button, { type: 'primary', size: 'm', label: 'Подключить' }), showActions: false },
    { title: 'worker-1', level: 2, breadcrumbs: h('a', { href: '#' }, 'Воркеры'), tabs: h(R.Tabs, { size: 'l', label: 'Разделы', items: [{ value: 'a', label: 'Обзор' }, { value: 'b', label: 'История' }] }) },
    { size: 'compact', title: 'x', level: 7, tabs: 'табы', showTabs: false },
    { title: 'Alexandrewang', breadcrumbs: [{ label: 'Users', href: '#' }, { label: 'Alexandrewang' }] }],
  StatCard: [
    { label: 'Хешрейт · 24 ч', value: '124.5', unit: 'TH/s', infoText: 'Средний хешрейт', deltaValue: '+4.2%', deltaCaption: 'к вчера' },
    ...['neutral', 'danger', 'warning', 'success'].flatMap((tone) => ['start', 'center'].map((align) => ({ tone, align, link: true, label: 'Воркеры', value: '12', delta: false }))),
    { deltaTone: 'danger', deltaValue: '−1%', showFooter: true, footer: h('span', null, 'graph'), ambientLight: true, label: 'x', value: '1' }, { skeleton: true }, { skeleton: true, align: 'center', tone: 'success' }, { skeleton: true, align: 'center', delta: false, link: true }, { skeleton: true, showFooter: true, footer: h('span', null, 'graph') },
  ],
  Tooltip: [{ text: 'Подсказка' }, ...['bottom', 'start', 'end'].map((placement) => ({ placement, tone: 'accent', arrow: 'start', text: 'x' })), { text: 'x', children: h('button', null, 'i') }, { text: 'x', open: true, children: h('button', null, 'i') }],
  Toast: [{ title: 'Готово', description: 'Описание' }, ...['success', 'warning', 'danger', 'neutral'].map((tone) => ({ tone, title: 'x', actions: true, timer: true, duration: 5000 })), { layout: 'informer', title: 'Нет сети' }, { layout: 'snack', title: 'Вывод создан', actions: true, actionLabel: 'Отменить' }, { layout: 'snack', tone: 'success', title: 'Сохранено' }],
  Suggest: [
    ...['neutral', 'accent', 'success', 'warning', 'danger'].flatMap((tone) => ['card', 'strip'].map((layout) => ({ tone, layout, title: 'Кошелёк', description: 'Теперь отдельный адрес', secondaryAction: true }))),
    { layout: 'strip', leading: ico(), title: 'x', close: false }, { showLeading: false, primaryAction: false, title: 'x' },
  ],
  Tab: [
    ...['s', 'm', 'l', 'page'].map((size) => ({ size, label: 'Воркеры', counter: 12 })),
    ...['success', 'warning', 'danger', 'neutral'].map((statusTone) => ({ statusDot: true, statusTone, selected: true, label: 'Активные', counter: 3, counterTone: 'neutral' })),
    { icon: ico(), label: 'x', counterTone: 'danger', counter: 1 }, { disabled: true, label: 'x' }, { skeleton: true, label: 'x' },
  ],
  Tabs: [
    ...['s', 'm', 'l', 'page'].map((size) => ({ size, label: 'Разделы', items: [{ label: 'Начисления' }, { label: 'Выплаты', counter: 2 }, { label: 'Воркеры', statusDot: true, statusTone: 'danger' }] })),
    { defaultValue: 'b', children: [h(R.Tab, { key: 'a', value: 'a', label: 'A' }), h(R.Tab, { key: 'b', value: 'b', label: 'B' })] },
  ],
  Segment: [{ label: 'Список' }, { selected: true, tone: 'accent', label: 'x' }, { showLabel: false, label: 'Иконка', icon: ico() }, { disabled: true, label: 'x' }],
  Segmented: [
    ...['s', 'm', 'l'].map((size) => ({ size, label: 'Вид', items: [{ label: 'Список' }, { label: 'Группы' }] })),
    { tone: 'accent', block: true, items: [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }] },
    { defaultValue: 2, children: [h(R.Segment, { key: 1, value: 1, label: '24 ч' }), h(R.Segment, { key: 2, value: 2, label: '7 д' })] },
  ],
  ListItem: [
    ...['text-first', 'description-first', 'big-value', 'description-only'].flatMap((content) => ['l', 'm'].map((size) => ({ content, size, label: 'BTC', description: 'Bitcoin', value: '0.5', subvalue: 'BTC' }))),
    { label: 'Дневной доход', description: 'скрыто', showDescription: false, trailing: h(R.Amount, { value: 1, ticker: 'BTC', align: 'end' }) },
    { leading: ico(), href: '#', divider: true, label: 'x' }, { onClick: () => {}, disabled: true, label: 'x' },
    { size: 'm', inset: false, showDescription: false, divider: true, leading: h(R.Coin, { coin: 'ltc', size: 'm' }), label: '8.9012 LTC', trailing: '≈ $78.90' },
  ],
  Transaction: ['withdrawal', 'deposit', 'reward', 'exchange'].flatMap((type) => ['completed', 'pending', 'failed'].map((status) => ({ type, status, description: '19.11', value: '0.1', ticker: 'BTC', fiat: '≈ $9 512.40' })))
    .concat([{ status: 'completed', value: '0.1', ticker: 'BTC' }, { status: 'pending', statusLabel: 'Ждёт подтверждения', value: '0.1', ticker: 'BTC' }]),
  MenuItem: [{ label: 'Копировать' }, { size: 'l', leading: ico(), trailing: 'x', description: 'Описание', label: 'BTC' }, { tone: 'danger', label: 'Удалить' }, { showSelection: true, defaultSelected: true, label: 'x' }, { selected: true, label: 'x' }, { disabled: true, label: 'x' }],
  Menu: [{ items: [{ group: 'Группа' }, { label: 'A' }, { divider: true }, { label: 'B', tone: 'danger' }] }, { search: true, size: 'l', role: 'listbox', items: [{ label: 'A' }] }],
  Select: [
    { label: 'Монета', options: [{ value: 'btc', label: 'BTC' }, { value: 'eth', label: 'ETH', disabled: true }] },
    { label: 'Сеть', labelPosition: 'on-border', hint: 'Комиссия сети 1 USDT', defaultValue: 'trc', options: [{ value: 'trc', label: 'TRC-20 · Tron' }] },
    { size: 'l', defaultValue: 'btc', defaultOpen: true, options: [{ value: 'btc', label: 'BTC', leading: ico() }] },
    ...['error', 'disabled', 'loading', 'skeleton'].map((state) => ({ state, label: 'x', hint: 'Подсказка', options: [] })), { state: 'loading', open: true, options: [] },
  ],
  PasswordField: [{}, { showRequirements: false, size: 'l', labelPosition: 'above' }, { state: 'error', error: 'Неверный пароль', defaultValue: 'Abc1!' }, { state: 'disabled', defaultVisible: true }],
  // Пачка 3 — экраны майнинга
  Icon: [...['sm', 'md', 'lg', 'xl'].map((size) => ({ name: 'chart-bar', size })), { name: 'file-excel', label: 'Выгрузить' }, { name: 'нет-такой' }],
  Coin: [...['xs', 's', 'm', 'l', 'xl'].map((size) => ({ coin: 'kas', size })), ...['btc', 'ltc', 'doge', 'bitcoin-btc', 'eth'].map((coin) => ({ coin, size: 'm' })),
    { coin: 'usdt', size: 'l', network: true, networkCoin: 'trx' }, { coin: 'btc', size: 'xs', network: true }, { skeleton: true, size: 'm' }, { coin: 'kas', label: 'Kaspa' }],
  CoinStack: [...['s', 'm', 'l'].flatMap((size) => [2, 3, 4].map((count) => ({ size, count, coins: ['kas', 'btc', 'ltc', 'doge'] }))),
    { coins: ['ltc', 'eth', 'btc', 'doge', 'kas', 'bel', 'pep'], count: 2 }, { coins: ['kas', 'eth'], showMore: true, more: '+1', label: 'KAS и ETH' }],
  AvatarGroup: [...['xs', 's', 'm', 'l'].flatMap((size) => [2, 3, 4].map((count) => ({ size, count, people: [{ name: 'Анна' }, { name: 'Борис' }, { name: 'Вера' }, { name: 'Глеб' }, { name: 'Дина' }] }))),
    { people: [{ name: 'Анна' }, { name: 'Борис' }], label: 'Участники, 2' }, { people: [{ name: 'Анна', src: 'a.png' }], showMore: true, more: '+5' }],
  NavItem: [{ label: 'Майнинг', icon: 'mining-coin', href: '#', selected: true }, { label: 'P2P', icon: 'exchange', badge: true, badgeLabel: '0% Комиссия' },
    { label: 'Стейкинг', icon: 'percentage', badge: h(R.Badge, { size: 's', tone: 'accent', style: 'solid', label: 'Новое' }) }, { label: 'Воркеры', counter: 3 },
    { label: 'Дашборд', collapsed: true, counter: true }, { label: 'Активы', icon: ico(), collapsed: true, selected: true }, { label: 'OnLock', icon: 'lock', disabled: true, href: '#' }],
  KeyValueRow: ['default', 'total', 'muted'].flatMap((emphasis) => [false, true].map((leader) => ({ emphasis, leader, label: 'Комиссия сети', value: '0.00050000 BTC' })))
    .concat(['default', 'total'].map((emphasis) => ({ emphasis, leader: true, skeleton: true, label: 'Текущий хешрейт' }))),
  Search: [{}, { size: 's', text: 'Поиск воркеров' }, { defaultValue: 'worker-1' }, { value: 'x', onChange: () => {} }, { disabled: true, defaultValue: 'x' }],
  SelectCompact: [{ label: 'Монета', options: [{ value: 'kas', label: 'KAS', coin: 'kas' }, { value: 'btc', label: 'BTC', coin: 'btc', disabled: true }] },
    { label: 'Монета', defaultValue: 'btc', defaultOpen: true, options: [{ value: 'kas', label: 'KAS', coin: 'kas' }, { value: 'btc', label: 'BTC', coin: 'btc' }] },
    { text: 'TRC-20', showLeading: false, label: 'Сеть' }, { text: 'KAS + 1', leading: h(R.CoinStack, { coins: ['kas', 'eth'] }) }, { text: 'USDT', disabled: true, leading: h(R.Coin, { coin: 'usdt', size: 'm' }) }],
  DateRangeField: [{}, { from: '01.11.26', to: '19.11.26', hint: 'Выгрузить можно за 3 месяца' }, { state: 'error', error: 'Больше 3 месяцев', from: '01.01.26', to: '19.11.26' },
    { state: 'disabled' }, { state: 'skeleton' }, { labelPosition: 'above', label: 'Период выгрузки' },
    { panel: true, defaultValue: { from: '2026-11-01', to: '2026-11-19' } }, { panel: { today: '2026-11-19', presets: false }, defaultOpen: true, value: { from: '2026-11-01', to: '2026-11-19' }, onChange: () => {}, formatDate: (d) => d }],
  DateCell: [...['default', 'today', 'selected', 'range-start', 'range-middle', 'range-end', 'outside'].map((state) => ({ day: 14, state, label: '14 октября 2026' })), { day: 31, disabled: true }, { children: '1', onClick: () => {} }],
  Calendar: [{ today: '2026-11-19' }, { today: '2026-11-19', defaultValue: '2026-11-14', min: '2026-11-03', max: '2026-11-25' }, { mode: 'range', today: '2026-11-19', defaultValue: { from: '2026-11-03', to: '2026-11-10' } },
    { mode: 'range', today: '2026-11-19', value: { from: '2026-10-28', to: '2026-11-02' }, onChange: () => {}, month: '2026-10-01', onMonthChange: () => {}, isDateDisabled: (d) => d > '2026-11-19' },
    { locale: 'en-US', today: new Date(2026, 10, 19), plain: true, label: 'Дата', onEscape: () => {} }, { weekStart: 0, defaultMonth: '2027-02-10' }],
  DateRangePanel: [{ today: '2026-11-19' }, { today: '2026-11-19', defaultValue: { from: '2026-11-13', to: '2026-11-19' }, onApply: () => {}, onClose: () => {} },
    { presets: false, showReset: false, today: '2026-11-19', value: { from: '2026-11-01', to: null }, onChange: () => {} }, { preset: 'custom', onPresetChange: () => {}, presetItems: [{ value: 'w', label: 'Неделя', days: 7 }, { value: 'custom', label: 'Свой период' }], applyOnSelect: true }],
  PageIndicator: [2, 3, 4, 5].flatMap((count) => [1, count].map((selected) => ({ count, selected }))).concat([{ count: 3, selected: 2, onSelect: () => {} }]),
  LegendSwatch: ['bar', 'dot', 'line'].flatMap((marker) => [1, 2, 3, 4, 5, 6, 7, 8].map((series) => ({ marker, series }))),
  LegendItem: [{ label: 'Хешрейт, TH/s' }, { label: 'Реджекты, %', series: 4, selected: true, value: '1.2 %', showValue: true }, { label: 'Линия', marker: 'line', series: 5, onClick: () => {} }, { skeleton: true }],
  ChartMetric: [...['default', 'danger', 'warning', 'success'].map((tone) => ({ tone, label: 'Текущий хешрейт', value: '30.15', unit: 'TH/s', icon: true })), { label: 'Текущий хешрейт', skeleton: true, tone: 'danger', icon: true },
    { label: 'Реджекты за 1 день', value: '5.05', unit: '%' }, { label: 'x', value: '1', showUnit: false, unit: 'TH/s', icon: 'chart-bar' }, { label: 'x', value: '1', icon: ico() }],
  TableHeaderCell: [{ label: 'ID', sortable: false, selectAll: true, selectStatus: 'indeterminate' }, ...['start', 'end'].flatMap((align) => ['none', 'ascending', 'descending'].map((sort) => ({ align, sort, onSort: () => {}, label: 'Хешрейт' }))),
    { label: 'Имя и статус', defaultSort: 'descending' }, { label: 'Тип', sortable: false, showFilter: true, showInfo: true }, { skeleton: true, label: 'x' }, { align: 'end', skeleton: true }],
  TableCell: [{ primary: '12 окт 2025', secondary: '10:37' }, { align: 'end', children: h(R.Amount, { value: '10.45', ticker: 'TH/s', align: 'end' }) }, { skeleton: true }, { align: 'end', skeleton: true }, { disabled: true, primary: 'worker-4' }],
  TableRow: [{ children: h(R.TableCell, { primary: 'worker-1' }) }, { density: 'regular', selected: true, children: h(R.TableCell, { primary: 'x' }) }, { onClick: () => {}, children: h(R.TableCell, { primary: 'x' }) }],
  Table: [
    { label: 'Воркеры', columns: [{ key: 'name', label: 'Имя и статус', sortable: true }, { key: 'hr', label: 'Текущий хешрейт', align: 'end', sortable: true, width: 160 }, { key: 'act', label: '', align: 'end', render: () => h(R.IconButton, { size: 's', label: 'Ещё', icon: ico() }) }],
      rows: [{ id: 1, name: h(R.Status, { label: 'worker-1' }), hr: '10.45 TH/s' }, { id: 2, name: 'worker-2', hr: '8.00 TH/s', selected: true }], defaultSort: { key: 'name', dir: 'descending' }, onRowClick: () => {} },
    { density: 'regular', caption: 'История', columns: [{ key: 'd', label: 'Дата' }], rows: [], skeletonRows: 2 },
    { label: 'Свои строки', children: h(R.TableRow, null, h(R.TableCell, { primary: 'x' })) },
  ],
  PromoCard: [...['s', 'm', 'l'].flatMap((size) => ['neutral', 'accent'].map((tone) => ({ size, tone, title: 'Нет оборудования?', description: 'Получи каталог ASIC по выгодным ценам', showMedia: true }))),
    { align: 'center', tone: 'accent', size: 'm', showBadge: true, title: 'Мониторинг', description: 'Следи за площадками', actionLabel: 'Перейти к Мониторингу' },
    { showBadge: true, showClose: false, showAction: false, showDescription: false, title: 'x' }, { size: 'm', showMedia: true, media: 'promo.png', title: 'x', onClose: () => {}, onAction: () => {} }],
  Sidebar: [
    { logo: 'EMCD', language: 'RU', onCollapsedChange: () => {}, cta: h(R.Button, { size: 's', label: 'Подключить' }), account: { name: 'Alexandrewang' },
      items: [{ label: 'Активы', icon: 'wallet', href: '#' }, { label: 'Майнинг', icon: 'mining-coin', selected: true, href: '#' }, { divider: true }, { label: 'P2P', icon: 'exchange', badge: true, badgeLabel: '0% Комиссия' }],
      promo: h(R.PromoCard, { title: '14% ты получил бы', showMedia: true }) },
    { collapsed: true, onCollapsedChange: () => {}, account: { name: 'A' }, items: [{ label: 'Активы', icon: 'wallet' }, { label: 'Майнинг', icon: 'mining-coin', selected: true, counter: 2 }], promo: h('div') },
    { header: h('div', null, 'шапка'), nav: h(R.NavItem, { label: 'x' }), footer: h('div', null, 'низ'), promo: false },
  ],
  ChartCrosshair: [{}, { x: 60, points: [{ y: 40, series: 1 }, { y: 70, series: 4 }] }, ...[2, 3, 5, 6, 7, 8].map((series) => ({ points: [{ y: 50, series }] })), { target: 'bar', x: 30, band: 3 }],
  ChartTooltip: [{ date: '23.06.2026', time: '14:00', rows: [{ label: 'Хешрейт', value: '14.6 TH/s' }] },
    { date: '23.06', rows: [{ label: 'Хешрейт', value: '14.6 TH/s', series: 1 }, { label: 'Реджекты', value: '0.4 %', series: 4, tone: 'danger' }, { label: 'x', value: '1', marker: 'line', series: 5, tone: 'warning' }, { label: 'y', value: '2', series: 2 }] },
    { showDate: false, live: false, rows: Array.from({ length: 6 }, (_, i) => ({ label: 'Плата ' + (i + 1), value: i + ' °C', series: i + 1 })) }, { rows: [], moreLabel: 'ещё', date: 'x' }],
  ChartPlot: [
    ...['bars', 'line', 'area', 'multi-line', 'stacked-bars'].map((type) => ({ type, label: 'Хешрейт за сутки', labels: ['00:00', '04:00', '08:00', '12:00'], series: [{ name: 'A', data: [1, 3, 2, 4] }, { name: 'B', data: [2, 1, 2, 1] }] })),
    { type: 'line-bars', labels: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`), series: [{ name: 'Хешрейт', data: Array.from({ length: 24 }, (_, i) => 12 + (i % 5)) }, { name: 'Реджекты', data: Array.from({ length: 24 }, (_, i) => (i % 3) * 0.6) }] },
    { type: 'dual-area', yLeft: { ticks: [0, 10, 20] }, format: (v) => String(v), series: [{ data: [1, 2] }, { data: [3, 1] }] },
    { type: 'multi-line', series: Array.from({ length: 6 }, (_, i) => ({ data: [i, i + 1, i] })) },
    ...['skeleton', 'empty', 'disabled'].flatMap((state) => [{ type: 'bars', state, series: [{ data: [1, 2] }] }, { type: 'line', state, series: [{ data: [1, 2] }] }]),
    { type: 'line-bars', state: 'skeleton', label: 'Хешрейт и реджекты', labels: ['00:00', '04:00'], series: [{ data: [1, 2] }, { data: [0.5, 1] }] },
    // Hover: точка выбрана (перекрестие + тултип), столбцы — полоса; неинтерактивный — role=img
    { type: 'line-bars', defaultIndex: 1, labels: ['00:00', '04:00', '08:00'], dates: ['23.06', '23.06', '23.06'], times: ['00:00', '04:00', '08:00'],
      series: [{ name: 'Хешрейт', data: [1, 3, 2], unit: 'TH/s', marker: 'line' }, { name: 'Реджекты', data: [0.5, 1, 1.5], format: (v) => v + ' %' }] },
    { type: 'stacked-bars', index: 0, onIndexChange: () => {}, valueFormat: (v) => String(v), series: [{ name: 'A', data: [1, 2] }, { name: 'B', data: [2, 1] }] },
    { type: 'dual-area', index: 1, series: [{ data: [1, 2] }, { data: [3, 1] }] }, { type: 'line', interactive: false, defaultIndex: 0, series: [{ data: [1, 2] }] },
  ],
  ChartCard: [
    { label: 'Средний хешрейт', metrics: [{ label: 'Средний хешрейт площадок', value: '100', unit: 'TH/s' }], trailing: 'TH/s', legend: [{ label: 'Хешрейт', series: 1 }], showBottom: false },
    { label: 'Хешрейт', metrics: [{ label: 'Текущий хешрейт', value: '30.15', unit: 'TH/s', icon: true }, { label: 'Реджекты за 1 день', value: '5.05', unit: '%' }],
      periods: [{ value: '1d', label: '1 день' }, { value: '7d', label: '7 дней' }, { value: '30d', label: '30 дней' }], legend: [{ label: 'Хешрейт, TH/s' }, { label: 'Реджекты, %', series: 4 }], sum: 'Итого 24.47 TH/s',
      children: h(R.ChartPlot, { type: 'line-bars', series: [{ data: [1, 2] }, { data: [0.5, 1] }], defaultIndex: 0 }) },
    { periods: [{ value: 1, label: '1 д' }], periodSize: 'm', period: 1, onPeriodChange: () => {}, showBottom: false, legend: [{ label: 'x' }] },
    { top: h('div', null, 'верх'), bottom: h('div', null, 'низ'), content: 'график' },
  ],
  Sheet: [{ title: 'Выгрузить историю', children: 'тело', footer: h(R.Button, { label: 'Сформировать' }) }, { title: 'x', fullHeight: true, scrim: false, showGrabber: false, showClose: false }, { open: false }],
  TopBar: [{ level: 'inner', title: 'Калькулятор', onBack: () => {} }, { level: 'inner', platform: 'app', title: 'Настройки', action: h(R.IconButton, { type: 'link', label: 'Помощь', icon: h(R.Icon, { name: 'question' }) }) }, { account: 'Alexandrewang', balance: '$123 456', cents: '.78' }, { showBalance: false, account: 'x', logo: h('span', null, 'E') }, { onMenu: () => {}, onAccount: () => {}, onBalance: () => {}, balance: '$1' },
    { platform: 'app', account: 'Alexandrewang', coin: 'BTC', onAdd: () => {}, onAccount: () => {}, onCoin: () => {} },
    { platform: 'app', account: 'a', accountOptions: [{ value: 'a', label: 'Alexandrewang' }, { value: 'b', label: 'farm-2' }], coin: 'BTC', coins: ['btc', 'kas', 'ltc'],
      coinOptions: [{ value: 'btc', label: 'BTC', coin: 'btc' }, { value: 'kas', label: 'KAS', coin: 'kas' }], coinValue: 'btc', onCoinChange: () => {}, addLabel: 'Подключить' }],
  StatusSummary: [{ offline: 9, unstable: 1, active: 40 }, { skeleton: true }, { layout: 'row', skeleton: true }, { layout: 'row', offline: 9, unstable: 1, active: 40, onAllLink: () => {}, onItem: () => {} }, { layout: 'row', showAllLink: false, items: [{ tone: 'success', label: 'Все', value: 50 }] }],
  PromoCarousel: [{ slides: [h(R.PromoCard, { size: 'm', title: 'Забусти свой майнинг', showMedia: true }), h(R.PromoCard, { size: 'm', title: 'Каталог' }), h(R.PromoCard, { size: 'm', title: 'Рефералы' })] },
    { children: [h('div', { key: 1 }, 'a'), h('div', { key: 2 }, 'b')], index: 1, onIndexChange: () => {} }, { slides: [h('div', null, 'один')] }],
  ActionBar: [{ actions: [{ label: 'Подключить', iconLeft: 'plus' }] }, { actions: [{ label: 'Подключить', iconLeft: 'plus' }, { label: 'Создать группу' }] }, { children: h(R.Button, { label: 'x' }) },
    { badge: true, actions: [{ label: 'Фильтры', iconLeft: 'tuning' }, { label: 'Выгрузить', iconLeft: 'file-excel' }] }, { badge: true, badgeText: 'Авто', actions: [{ label: 'Выгрузить' }] }],
  // Пачка 5 (19.11) — App
  FloatingButton: [{ label: 'Добавить воркер' }, { layout: 'icon', size: 'm', type: 'secondary', label: 'Добавить' },
    ...['l', 'm'].flatMap((size) => ['primary', 'secondary'].map((type) => ({ layout: 'extended', size, type, label: 'Выгрузить', icon: 'file-excel' }))),
    { layout: 'extended', loading: true, label: 'Добавить воркер' }, { loading: true, label: 'x' }, { disabled: true, layout: 'extended', label: 'x', icon: ico() }],
  TabBarItem: [{ label: 'Дашборд' }, { selected: true, label: 'Майнинг', icon: 'mining-coin' }, { badgeDot: true, label: 'Кошелёк' }, { selected: true, badgeDot: true, badgeLabel: 'новое', label: 'x', href: '#' },
    { type: 'action', label: 'Быстрые действия', icon: h('span', null, 'E') }, { type: 'action', selected: true, label: 'x' }],
  TabBarDeprecated: [{ items: [{ label: 'Дашборд' }, { label: 'Майнинг', icon: 'mining-coin' }, { type: 'action', label: 'Быстрые действия', icon: h('span', null, 'E') }, { label: 'Кошелёк', badgeDot: true }, { label: 'Профиль', icon: 'user' }] },
    { items: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }], value: 'b', onChange: () => {}, onAction: () => {}, safeArea: false },
    { defaultValue: 'B', items: [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }, { label: 'E' }, { label: 'F' }] },
    { children: [h(R.TabBarItem, { key: 1, label: 'A', selected: true }), h(R.TabBarItem, { key: 2, label: 'B' })] }],
};
// Пачка 02.12 (структурные пункты синка 01.12): новые свойства и компоненты
RC.Transaction.push(...['completed', 'pending', 'failed'].map((status) => ({ layout: 'card', type: 'withdrawal', status, date: '03.07.2025 15:01:38', asset: 'Bitcoin', value: '0.005', ticker: 'BTC', label: 'Вывод BTC' })),
  { layout: 'card', type: 'deposit', status: 'completed', href: '#', value: '1', ticker: 'USDT', coin: 'usdt' }, { layout: 'card', type: 'exchange', value: '1', ticker: 'LTC', coin: 'ltc', asset: 'Litecoin' });
// 03.12: Content Accrual / Payout; Payout со ссылкой — без вложенных интерактивных (строка — контейнер, детали — название как Link, ссылка: href → <a>, только onExplorer → <button>)
const TXM = { content: 'payout', label: 'bc1q…9xk', description: '19.11', value: '0.0012', ticker: 'BTC' };
RC.Transaction.push({ content: 'accrual', value: '0.0001', ticker: 'BTC', fiat: '≈ $9.5' }, { content: 'accrual', href: '#', value: '1', ticker: 'BTC' }, { ...TXM, explorerHref: 'https://x', href: '#' },
  { ...TXM, onExplorer: () => {}, onClick: () => {} }, { ...TXM, explorerHref: 'https://x' }, { ...TXM, onExplorer: () => {} });
RC.Calendar.push({ mode: 'range', months: 2, today: '2026-11-19', defaultValue: { from: '2026-10-28', to: '2026-11-05' } }, { months: 2, today: '2026-11-19' });
RC.DateRangePanel.push({ months: 2, today: '2026-11-19', defaultValue: { from: '2026-10-20', to: '2026-11-19' } }, { showToday: false, today: '2026-11-19' }, { months: 2, presets: false, today: '2026-11-19', onToday: () => {} });
RC.LegendSwatch.push({}, ...[1, 4, 8].map((series) => ({ marker: 'bar', series })), ...['success', 'warning', 'danger', 'info', 'neutral'].map((tone) => ({ marker: 'bar', tone })), { marker: 'dot', tone: 'info' }, { size: 's' }, { size: 'l', series: 2 });
RC.LegendItem.push({ label: 'Сбой', tone: 'danger', value: '1 000', showValue: true }, { label: 'Хешрейт', marker: 'dot' });
RC.ChartTooltip.push({ date: '23.06.2025', time: '11:55:34', rows: [{ label: 'Плата 1', value: '32 °C', unit: 'Dollar, $', fiat: '≈ $1 268.22' }, { label: 'Плата 2', value: '30 °C', series: 4, unit: 'Dollar, $', fiat: '≈ $1 100.00' }], showMore: true, moreLabel: '+2' },
  { showFiat: false, showDate: false, rows: [{ label: 'x', value: '1', fiat: 'y' }] });
RC.ChartCard.push({ title: 'Чистая прибыль', value: '2.08792529 BTC', caption: 'Всего $1 268.22 · 24H', tabs: [{ value: 'a', label: 'Начисления' }, { value: 'b', label: 'Выплаты' }, { value: 'c', label: 'Воркеры', counter: 12 }], children: 'plot' },
  { title: 'Доход', value: '1 BTC', showBottom: false });
RC.TabBar = [{}, ...['mining', 'earn', 'assets'].map((selected) => ({ selected, onChange: () => {} })), { homeIndicator: true, onAction: () => {}, labels: { home: 'Главная' }, hrefs: { assets: '#' } }, { safeArea: false, defaultSelected: 'earn' }];
// 05.12 (внешний аудит): showAction (E-114), dismissible (E-111), Tabs с недоступной первой (E-115). Поведение — tests/code/dom.mjs.
RC.TabBar.push({ showAction: false }, { showAction: true, onAction: () => {} });
// 06.12 (E-131…E-133): Fleet summary layout=stack, Page header content=tabs-only (Large / Compact), Account widget — 4 действия по порядку §3.1. Поведение — tests/code/dom.mjs.
RC.PageHeader.push({ content: 'tabs-only', title: 'Воркеры', tabs: 'табы', actions: h(R.Button, { type: 'link', size: 'm', label: 'Подключить' }) }, { size: 'compact', content: 'tabs-only', title: 'Воркеры', tabs: 'табы', showActions: false });
RC.Modal.push({ title: 'Подтвердите вывод', dismissible: false, showClose: false, footer: 'horizontal', actions: h(R.Button, { size: 'l', label: 'Подтвердить' }) });
RC.Sheet.push({ title: 'x', dismissible: false, children: 'тело' });
RC.Tabs.push({ label: 'x', items: [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B', skeleton: true }, { value: 'c', label: 'C' }] });
RC.EmptyState = [{ title: 'Воркеров пока нет', text: 'Подключите первое устройство.', actions: [h(R.Button, { key: 1, size: 'm', label: 'Добавить' }), h(R.Button, { key: 2, size: 'm', type: 'secondary', label: 'Как подключить' })] },
  { size: 'm', layout: 'horizontal', title: 'x', text: 'y', illustration: h('img', { src: 'a.png', alt: '' }), dashed: true }, { size: 's', title: 'Ничего не найдено', actions: h(R.Button, { type: 'link', size: 's', label: 'Сбросить фильтры' }) },
  { layout: 'horizontal', title: 'x', showText: false, showIllustration: false, showActions: false, titleLevel: 2 }, { size: 'm', title: 'x' }];
RC.SidebarNavItem = [{ label: 'Кошелёк' }, { label: 'Майнинг', icon: 'nav-mining', selected: true }, { label: 'P2P', icon: 'nav-p2p', badge: '0% Комиссия' }, { label: 'Стейкинг', badge: 'Новое', badgeTone: 'accent', lock: true, href: '#' }];
RC.Sidebar.push({ layout: 'full', language: 'RU', onPlatform: () => {}, balance: { currency: '$', value: '123 456', cents: '.78' }, hotkeys: [{ icon: 'plus', label: 'Пополнить' }, { icon: 'exchange', label: 'Обменять' }, { icon: 'send', label: 'Отправить' }],
  items: [{ label: 'Активы', icon: 'nav-dashboard', selected: true }, { label: 'P2P', icon: 'nav-p2p', badge: '0% Комиссия' }], secondaryItems: [{ label: 'FAQ', icon: 'nav-faq' }], promo: h('div', null, 'promo'), account: { name: 'Alexandrewang' } }, { layout: 'full' });
RC.TextBlock = [{ title: 'Text', description: 'Description' }, { size: 's', order: 'description-first', title: 'x', description: 'y' }, { title: 'x', showDescription: false }];
RC.StepperVertical = [{ steps: [{ label: 'Шаг 1', state: 'success' }, { label: 'Шаг 2', state: 'active' }, { label: 'Шаг 3' }] }, ...['icon', 'bullet', 'checked'].map((type) => ({ type, steps: [{ label: 'Шаг 1', state: 'success' }, { label: 'Шаг 2', state: 'active' }, { label: 'Шаг 3' }], showLabels: true })), { steps: [{ label: 'Шаг 1', state: 'success' }, { label: 'Шаг 2', state: 'active' }, { label: 'Шаг 3' }], trail: 'dotted', spacing: true }];
RC.StepTextVertical = ['default', 'active', 'success'].flatMap((state) => ['numbered', 'icon', 'bullet', 'checked'].map((type) => ({ state, type, label: 'Text', index: 2 }))).concat([{ showLabel: false }]);
RC.PeriodGrid = [{ items: [{ value: 1, label: 'Янв' }, { value: 2, label: 'Фев' }, { value: 3, label: 'Мар' }, { value: 4, label: 'Апр' }, { value: 5, label: 'Май' }, { value: 6, label: 'Июн', disabled: true }], today: 3, defaultValue: 2 }, { items: [{ value: 1, label: 'Янв' }, { value: 2, label: 'Фев' }, { value: 3, label: 'Мар' }, { value: 4, label: 'Апр' }, { value: 5, label: 'Май' }, { value: 6, label: 'Июн', disabled: true }], mode: 'range', defaultValue: { from: 2, to: 5 }, size: 'mobile', columns: 3 }, { items: [{ value: 1, label: 'Янв' }, { value: 2, label: 'Фев' }, { value: 3, label: 'Мар' }, { value: 4, label: 'Апр' }, { value: 5, label: 'Май' }, { value: 6, label: 'Июн', disabled: true }], mode: 'range', defaultValue: { from: 4, to: 4 } }];
RC.TimePickerWheel = [{}, { hours: ['09', '10'], minutes: ['00', '30'], defaultValue: { h: '10', m: '30' }, onChange: () => {} }];
RC.StackedBarWidget = [{ title: 'Transactions', value: '3.08792529 BTC', caption: 'Total', segments: [{ label: 'Income', share: 1 }, { label: 'Payouts', share: 1 }, { label: 'Mining account', share: 1 }] }, { title: 'x', value: '1', segments: [] }];
RC.AccountWidget = [{ label: 'Основной счет', info: 'Пояснение', amount: '$ 0', decimals: '.00', rows: [{ label: 'Кошелек', value: '$ 0' }, { label: 'Coinhold', value: '$ 0', lock: true, badge: 'до 14%' }], pending: { label: 'На выводе', value: '$ 0' }, actions: [{ label: 'Пополнить' }, { label: 'Перевести' }, { label: 'Вывести' }] },
  { type: 'trading', label: 'Торговый счет', amount: '$ 0', decimals: '.00', changes: [{ caption: 'Изменение за день', value: '+ $ 2 897', decimals: '.59', tone: 'success' }, { caption: 'За все время', value: '– $ 32 462', decimals: '.23', tone: 'danger' }], onTransfer: () => {} },
  { type: 'mining', label: 'Майнинг счет', amount: '$ 0' }, { type: 'trading', label: 'x', amount: '1', showChanges: false }];
RC.CurrencyItem = [{ name: 'Bitcoin', value: '20 961.10' }, { coin: 'ltc', name: 'Litecoin', value: '72.4' }];
RC.ProfileBlock = [{ login: 'Alexandrewang', initials: 'R', lastLogin: 'Macbook Pro M2 Max • 1 янв 2023, 15:45:55', address: 'https://emcd.io/watcher/abc', onCopy: () => {} },
  { login: 'x', showSecurity: true, security: { tone: 'danger', label: 'Слабая' }, verification: { tone: 'success', label: 'Верифицирован' }, showAddress: false, showInfo: false }];
RC.AuthorizationWidget = [{}, { defaultType: 'registration', passwordProps: { defaultValue: 'Abc12345' } }, { type: 'reset-password', showResend: true, onTypeChange: () => {} },
  { type: 'sign-in', showExternalLogin: false, onTypeChange: () => {}, phoneProps: { state: 'error', error: 'Неверный номер' } }, { type: 'reset-password', description: null, onTypeChange: () => {} }];
RC.TableSummaryBar = [{ total: '120', maxStatuses: 2, statuses: [{ tone: 'danger', label: 'Сбой', value: '2' }, { tone: 'warning', label: 'Риск', value: '3' }, { tone: 'success', label: 'Норма' }] }, { total: '120', statuses: [{ tone: 'danger', label: 'Сбой', value: '2' }, { tone: 'warning', label: 'Риск', value: '3' }, { tone: 'success', label: 'Норма' }, { tone: 'neutral', label: 'Выкл', value: '12' }] }, { label: 'Всего площадок', total: 4, showStatuses: false }];
RC.StatStrip = [{ layout: 'stack', stats: [{ label: 'Добыто за 20.09', value: '0.0029123 KAS', caption: '≈ $ 0.00013' }, { label: 'Прогноз на сегодня', info: 'Оценка по текущему хешрейту', value: '0.0029124 KAS', caption: '≈ $ 0.00014' }, { label: 'Сумма к выплате', value: '0.0039123 KAS' }] }, { layout: 'hero', stats: [{ label: 'Текущий хешрейт', value: '71.3 TH/s' }, { label: 'x', value: '1', caption: 'нет', info: 'i' }, { label: 'y', value: '2' }] }, { label: 'Начисления', stats: [{ label: 'Время начислений', value: '10:00-12:00 (GMT+3)', caption: 'приходят ежедневно' }, { label: 'Уже добыто', value: '0.0624913 ETC', caption: '≈ $ 291.23' }, { label: 'Начислим за сегодня', value: '0.06 ETC', caption: '≈ $ 291.23' }, { label: 'Сумма к выплате', value: '42 592.58 ETC', caption: '≈ $ 191.23' }] },
  { stats: [{ label: 'a', value: '1' }, { label: 'b', value: '2', caption: 'c' }], showCaptions: false, showDivider: false }];
RC.FleetSummary = [{ type: 'hashrate', title: 'Хешрейт', metrics: [{ label: 'Средний хешрейт', value: '24.14', unit: 'TH/s' }, { label: 'Текущий хешрейт', value: '14.14', unit: 'TH/s' }, { label: 'Реджекты', value: '12', unit: '%' }], caption: 'Воркеры', segments: [{ tone: 'danger', label: 'Отключенные', count: 65, value: '65' }, { tone: 'warning', label: 'Нестабильные', count: 571, value: '571' }, { tone: 'success', label: 'Активные', count: 12271, value: '12 271' }] }, { metrics: [{ label: 'Всего устройств', value: '32 561' }, { label: 'Активные', value: '20 561' }, { label: 'Ожидание', value: '10 000' }], caption: 'Статусы активных устройств', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] },
  { type: 'capacity', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }, { label: 'Используемая', value: '69', unit: 'kW' }, { label: 'Остаток', value: '46', unit: 'kW' }], capacity: { used: 69, total: 115, usedInfo: 'Мощность работающих устройств' } }, { type: 'capacity', capacity: { used: 1, total: 0 } }];
RC.FleetSummary.push({ layout: 'stack', metrics: [{ label: 'Всего устройств', value: '32 561' }, { label: 'Активные', value: '20 561' }, { label: 'Ожидание', value: '10 000' }], caption: 'Статусы', segments: [{ tone: 'success', label: 'Норма', count: 1, value: '1' }] }); // E-131
RC.AccountWidget.push({ label: 'Основной счет', amount: '$ 0', actions: ['Пополнить', 'Обменять', 'Перевести', 'Вывести'].map((label) => ({ label })) }); // E-133
RC.ChartGauge = [{ segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }], value: '20 561', caption: 'Всего устройств' }, { state: 'empty', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] }, { segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }], value: '1', caption: 'x', showLegend: false, onSegment: () => {} }, { segments: [], value: '0' },
  { type: 'value', percent: 50, value: '20 561', badge: 'Низкий риск', scale: ['<50%', '>80%', '>90%', '>95%'] }, ...['warning', 'danger', 'neutral'].map((tone) => ({ type: 'value', tone, percent: 100, value: '1' })), { type: 'value', state: 'empty', scale: ['<50%', '>80%', '>90%', '>95%'] }];
RC.ChartAxis = [{ labels: ['20 TH/s', '15 TH/s', '10 TH/s', '0 TH/s'] }, { position: 'right', labels: ['2.0%', '1.5%', '1.0%', '0%'], height: 200 }, { position: 'bottom', labels: ['00:00', '06:00', '12:00', '18:00', '24:00'] }, { labels: ['x'] }];
RC.TooltipTour = [{ title: 'Подключи Watcher link', description: 'Дай доступ на просмотр статистики.', onNext: () => {}, onClose: () => {} }, { tone: 'accent', placement: 'bottom', title: 'x', step: 4, total: 4, showStep: true, showSkip: true, onSkip: () => {} },
  { title: 'x', step: 4, total: 4, showClose: false, showMedia: false, showProgress: false, media: h('img', { src: 'a.png', alt: '' }) }, { title: 'x', step: 2, total: 3, showSkip: true, media: h('img', { src: 'a.png', alt: '' }) }];
RC.Suggest.push({ tone: 'success', title: 'x', description: 'y' }, { layout: 'strip', tone: 'danger', title: 'x' });
RC.TableHeaderCell.push({ label: 'Сумма', showInfo: true, onInfo: () => {} }, { label: 'ID', sort: 'ascending', selectAll: true, showInfo: true }, { label: 'x', sortable: false, showInfo: true });

// Обёртки для элементов, которые по правилам HTML живут только внутри таблицы (иначе React предупреждает о вложенности)
const WRAP = {
  TableHeaderCell: (el) => h('table', null, h('thead', null, h('tr', null, el))),
  TableCell: (el) => h('table', null, h('tbody', null, h('tr', null, el))),
  TableRow: (el) => h('table', null, h('tbody', null, el)),
  KeyValueRow: (el) => h('dl', null, el),
};
// 08.12 (GOAL-7 Q2): состояния данных, перегрузка, графики со знаком и пропусками, ошибка / повтор, проверка сумм, адресов и дат
RC.ChartPlot.push({ type: 'line', series: [{ name: 'PnL', data: [5, -5, 0, null, 5], unit: 'USDT' }], labels: ['1', '2', '3', '4', '5'], index: 3, label: 'PnL' }, { type: 'bars', series: [{ data: [3, -2, 0, null] }], label: 'x' }, { type: 'area', series: [{ data: [1, null, null, 2, 3] }], label: 'x' },
  { type: 'stacked-bars', series: [{ data: [1, -2] }, { data: [3, null] }], label: 'x' }, { state: 'error', onRetry: () => {}, label: 'x' }, { state: 'error', label: 'x' }, { type: 'line', series: [{ data: [null, null] }], label: 'x' });
RC.Sparkline.push({ data: [1, -1, null, 2], label: 'Тренд' }, { type: 'bars', data: [0, -3, null, 2] });
RC.ChartTooltip.push({ date: '23.06.2026', rows: [{ label: 'Плата 1', noData: true }, { label: 'Плата 2', value: '0', series: 2 }] });
RC.ChartMetric.push({ label: 'Текущий хешрейт', unit: 'TH/s', state: 'no-data', tone: 'danger', icon: true }, { label: 'Текущий хешрейт', value: '89.94', unit: 'TH/s', state: 'stale', updated: '5 мин назад' }, { label: 'x', value: '0', unit: 'TH/s' }, { label: 'x', state: 'skeleton' });
RC.StatCard.push(...['s', 'm'].flatMap((size) => ['start', 'center'].flatMap((align) => [{ size, align, label: 'Хешрейт', unit: 'TH/s', state: 'no-data', tone: 'danger' }, { size, align, label: 'Хешрейт', value: '124.5', unit: 'TH/s', state: 'stale', updated: '5 мин назад' },
  { size, align, label: 'Хешрейт', state: 'error', onRetry: () => {} }])), { label: 'x', state: 'error' }, { label: 'x', state: 'skeleton' }, { label: 'x', value: '0', unit: 'TH/s' });
RC.KeyValueRow.push({ label: 'Комиссия сети', state: 'no-data' }, { label: 'Комиссия сети', value: '0.0005 BTC', state: 'stale' }, { label: 'x', state: 'skeleton' });
RC.TableCell.push({ state: 'no-data' }, { align: 'end', state: 'no-data' }, { primary: '14.6 TH/s', secondary: 'x', state: 'stale', updated: '5 мин назад' }, { align: 'end', children: 'x', state: 'stale', updated: '1 ч назад' }, { state: 'skeleton' }, { primary: 'x', state: 'disabled' });
RC.StatusBar.push({ caption: 'Статусы', state: 'no-data', segments: [{ tone: 'danger', label: 'Сбой' }] }, { caption: 'Статусы', state: 'stale', updated: '5 мин назад', segments: [{ tone: 'danger', label: 'Сбой', count: 0 }, { tone: 'success', label: 'Норма', count: 7 }, { tone: 'neutral', label: 'Выкл' }] });
RC.FleetSummary.push({ type: 'capacity', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }, { label: 'Используемая', value: '126', unit: 'kW' }, { label: 'Превышение', value: '+11', unit: 'kW' }], capacity: { used: 126, total: 115, unit: 'kW' } },
  { type: 'capacity', layout: 'stack', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }], capacity: { used: 20, total: 0 } }, { type: 'capacity', state: 'no-data', metrics: [{ label: 'Общая', unit: 'kW' }], capacity: {} },
  { type: 'capacity', state: 'stale', updated: '5 мин назад', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }], capacity: { used: 50, total: 115 } }, { state: 'no-data', metrics: [{ label: 'Всего' }], caption: 'Статусы', segments: [] }, { state: 'stale', updated: '5 мин назад', metrics: [{ label: 'Всего', value: '1' }], caption: 'Статусы', segments: [{ tone: 'success', label: 'Норма', count: 1 }] });
RC.StatStrip.push({ state: 'no-data', stats: [{ label: 'Добыто', caption: 'x' }, { label: 'К выплате' }] }, { state: 'stale', updated: 'Обновлено 5 мин назад', stats: [{ label: 'Добыто', value: '1 ETC', caption: 'x' }, { label: 'К выплате', value: '2 ETC' }] }, { layout: 'hero', state: 'no-data', stats: [{ label: 'a' }, { label: 'b' }, { label: 'c' }] });
RC.ChartGauge.push({ type: 'value', percent: 112, value: '20 561', scale: ['<50%', '>80%', '>90%', '>100%'] }, { type: 'value', state: 'overload', percent: 100, value: '1', badge: 'Перегрузка' }, { state: 'empty', segments: [{ tone: 'danger', count: 5 }, { tone: 'success' }], caption: 'x' }, { segments: [{ tone: 'danger', count: 0 }, { tone: 'success' }], value: '0', caption: 'x' });
RC.DateRangePanel.push({ today: '2026-10-31', min: '2026-10-28', max: '2026-10-31' }, { today: '2026-10-31', state: 'invalid', hint: 'Конец периода — не позже сегодня', value: { from: '2026-10-30', to: '2026-10-31' } }, { today: '2026-10-31', maxDays: 7, value: { from: '2026-10-01', to: '2026-10-31' }, hint: undefined }, { today: '2026-10-31', hint: 'Не больше 90 дней', presets: false });
RC.DateRangeField.push({ panel: true, value: { from: '2026-10-31', to: '2026-10-25' } });
RC.Modal.push({ header: 'empty', label: 'Подтверждение', children: 'x' });
RC.Status.push({ showLabel: false, 'aria-label': 'Онлайн' });
RC.Progress.push({ percent: 30, 'aria-label': 'Загрузка файла' }, { percent: 30, 'aria-labelledby': 'x' });
RC.Toast.push({ title: 'Нет сети', tone: 'danger' }, { title: 'x', duration: 0 }, { title: 'x', actions: true });
RC.Address = [{ label: 'Адрес BTC', address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa' }, { format: 'full', label: 'Адрес USDT · TRC20', address: 'THKxXEr9uPq2Lm7VbN4cWz8sDy3AfpUh5K', showQR: false },
  { state: 'copied', address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'x' }, { address: 'THKxXEr9uPq2Lm7VbN4cWz8sDy3AfpUh5K', network: 'ERC20', label: 'x' }, { format: 'full', address: '0x52908400098527886E0F7030069857D2E4169EE7', network: 'ERC20', verify: () => false, label: 'x' },
  { state: 'warning', message: 'Адрес из другой сети: TRC20, выбрана ERC20', address: 'x', label: 'x' }, { state: 'error', message: 'Контрольная сумма не сошлась', address: 'x' }];
RC.InputAmount = [{ label: 'Пополняю', description: 'От 1000 USDT', balance: '0.40004192', currency: 'USDT', coin: 'usdt' }, ...['focus', 'hover', 'filled', 'disabled', 'skeleton'].map((state) => ({ state, label: 'Вывожу', value: '1 250.00', balance: '1', currency: 'USDT', onChange: () => {} })),
  { state: 'error', label: 'x', value: '1', message: 'Недостаточно средств на балансе', onChange: () => {}, infoIcon: true, infoText: 'x', showCurrency: false }, { label: 'x', value: '1250', onChange: () => {}, showFee: true, fee: 'Комиссия сети 1 USDT', receive: 'К получению 1 249.00 USDT' },
  { label: 'x', value: '20000', onChange: () => {}, rules: { decimals: 2, max: '10000', ticker: 'USDT' }, showBalance: false }, { label: 'x', value: '100', onChange: () => {}, showFee: true, fee: 'Комиссия сети 1 USDT', rules: { decimals: 2, fee: 1, balance: 500, ticker: 'USDT' }, balance: '500' }];
// Помощники (экспорт списком) — функции, не компоненты
const HELPERS = ['dataNum', 'capacityState', 'amountParse', 'amountUnits', 'amountFromUnits', 'amountFormat', 'amountMax', 'amountCheck', 'addressShort', 'addressFamily', 'addressCheck', 'dateRangeCheck', 'dateRangeMessage', 'nestedAction',
  // 08.12 (ит. 2): тексты ядра, вложенные действия, повтор и офлайн, безопасность операции
  'dataText', 'nestedActionGuard', 'retryDelay', 'isOnline', 'watchOnline', 'createRetry', 'submitGuard', 'operationKey', 'operationNext', 'operationResult', 'createOperation'];
for (const k of HELPERS) if (typeof R[k] !== 'function') failures.push(`React: помощник ${k} не экспортирован`);
if (!R.DATA_TEXTS || typeof R.DATA_TEXTS !== 'object') failures.push('React: словарь DATA_TEXTS не экспортирован');
const exported = Object.keys(R).filter((k) => k !== 'components' && k !== 'DATA_TEXTS' && !HELPERS.includes(k));
for (const name of exported) {
  const cases = RC[name];
  if (!cases) { failures.push(`React ${name}: нет представительных props в tests/code/ssr.mjs`); continue; }
  stats.reactComps++;
  for (const theme of THEMES) {
    cases.forEach((props, i) => {
      captured.length = 0;
      try {
        const el = h(R[name], props);
        const html = renderToString(h('div', { 'data-theme': theme }, WRAP[name] ? WRAP[name](el) : el));
        if (NESTING_CHECK.has(name)) { const n = nestedInteractive(html); if (n) failures.push(`React ${name}#${i}: ${n}`); }
        stats.react++;
        checkClasses(html, `React ${name}#${i}`);
        if (captured.length) failures.push(`React ${name}#${i} (${theme}): предупреждение — ${captured[0].slice(0, 300)}`);
      } catch (e) { failures.push(`React ${name}#${i} (${theme}): ${e.message}`); }
    });
  }
}
for (const name of Object.keys(RC)) if (!exported.includes(name)) failures.push(`React ${name}: в тестах есть, в экспорте нет`);
// Avatar: до 2 инициалов (03.12), 2xs / xs — 1
for (const [props, want] of [[{ size: 'm', name: 'Иван Петров' }, 'ИП'], [{ name: 'Иван Петров' }, 'И'], [{ name: 'иван' }, 'И'], [{ size: 'm', initials: 'abc' }, 'AB'], [{ size: 'xs', name: 'Иван Петров' }, 'И'], [{ size: '2xs', initials: 'ИП' }, 'И']]) {
  const got = (renderToString(h(R.Avatar, props)).match(/emcd-avatar__circle"><span[^>]*>([^<]*)</) || [])[1];
  if (got !== want) failures.push(`React Avatar ${JSON.stringify(props)}: инициалы «${got}», нужно «${want}»`);
}
// Table summary bar: без переноса, лишние статусы — «+N» внутри списка
{ const html = renderToString(h(R.TableSummaryBar, { total: 1, maxStatuses: 1, statuses: [{ tone: 'danger', label: 'A', value: 1 }, { tone: 'success', label: 'B', value: 2 }, { tone: 'neutral', label: 'C' }] }));
  if (!/<ul class="emcd-tsb__statuses">.*<li class="emcd-tsb__more"[^>]*>\+2<\/li><\/ul>/.test(html)) failures.push('React TableSummaryBar: нет «+2» в конце списка'); }
// Modal Header=Illustration: hero, заголовок связан с aria-labelledby
{ const html = renderToString(h(R.Modal, { header: 'illustration', title: 'Готово', description: 'x', illustration: h('img', { src: 'i.png', alt: '' }) }));
  if (!/emcd-modal__hero/.test(html) || !/aria-labelledby="([^"]+)"[\s\S]*id="\1"/.test(html)) failures.push('React Modal illustration: нет hero или aria-labelledby'); }

// ───────────── Vue ─────────────
const { parse, compileScript } = await import('@vue/compiler-sfc');
const VUE_SRC = path.join(ROOT, 'packages/vue/src');
const vueFiles = fs.readdirSync(VUE_SRC).filter((f) => f.endsWith('.vue')).sort();
// Вспомогательные модули Vue (реестр иконок, геометрия графика) — рядом со скомпилированными компонентами
for (const f of fs.readdirSync(VUE_SRC).filter((x) => x.endsWith('.js') && x !== 'index.js')) fs.copyFileSync(path.join(VUE_SRC, f), path.join(OUT, f));
for (const f of vueFiles) {
  const src = fs.readFileSync(path.join(VUE_SRC, f), 'utf8');
  const { descriptor, errors } = parse(src, { filename: f });
  if (errors.length) { failures.push(`Vue ${f}: разбор — ${errors[0].message}`); continue; }
  try {
    const out = compileScript(descriptor, { id: f, inlineTemplate: true, isProd: false });
    const code = out.content.replace(/from '\.\/(\w+)\.vue'/g, "from './$1.mjs'");
    fs.writeFileSync(path.join(OUT, f.replace(/\.vue$/, '.mjs')), code);
  } catch (e) { failures.push(`Vue ${f}: компиляция — ${e.message}`); }
}
const vue = await import('vue');
const { renderToString: vueRender } = await import('@vue/server-renderer');
const vh = vue.h;
const vico = () => vh('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [vh('path', { d: 'M12 5v14M5 12h14' })]);

// Vue: [props, slots?]. Имена props — как в DsX.vue (Badge style → variant, Chip onRemove → removable).
const VC = {
  DsNotification: notificationCases.map(props => [props]),
  DsButton: [[{ label: 'Вывести' }], ...['xs', 's', 'l'].map((size) => [{ size, label: 'x' }, { iconLeft: vico, iconRight: vico }]), [{ type: 'link', tone: 'danger', label: 'x' }], [{ loading: true, label: 'x' }]],
  DsIconButton: [...['xs', 's', 'm', 'l'].map((size) => [{ size, label: 'Закрыть' }, { default: vico }]), [{ type: 'link', tone: 'danger', loading: true, label: 'x' }]],
  DsBadge: [[{ content: 'number', value: 12 }], [{ label: 'Активен' }], [{ size: 'l', tone: 'success', variant: 'solid', label: 'x' }, { icon: vico }], [{ size: 's', tone: 'accent' }], [{ skeleton: true, label: 'x' }]],
  DsChip: [[{ label: '360 дней' }], [{ selected: true, label: 'Все', metaText: 20 }], [{ statusDot: true, statusTone: 'danger', label: 'Офлайн', metaText: 4 }], [{ removable: true, selected: true, label: 'BTC', statusDot: true }], [{ size: 'm', disabled: true, label: 'x' }], [{ skeleton: true, label: '7 дней', metaText: 3 }]],
  DsCheckbox: [[{ label: 'Согласен' }], [{ status: 'indeterminate', size: 's', label: 'x', description: 'y' }], [{ status: 'on', tone: 'danger', controlPosition: 'end', label: 'x' }]],
  DsRadio: [[{ label: 'Один', name: 'r', value: '1' }], [{ status: true, size: 's', label: 'x', name: 'r', value: '2' }]],
  DsRadioGroup: [[{ legend: 'Сеть' }, { default: () => 'x' }]],
  DsToggle: [[{ label: 'На Coinhold', badge: '8% APR' }], [{ label: 'Уведомления' }], [{ status: true, controlPosition: 'start', size: 's', label: 'x' }]],
  DsInput: [[{ label: 'Сумма' }], [{ size: 'l', labelPosition: 'above', label: 'x', hint: 'y', counter: '0/64', suffix: 'USDT' }, { leading: vico, trailing: vico }],
    ...['error', 'disabled', 'readonly', 'loading', 'skeleton'].map((state) => [{ state, label: 'x' }])],
  DsTextarea: [[{ label: 'Комментарий' }], [{ size: 'l', label: 'x', maxlength: 200, modelValue: 'Текст' }], [{ state: 'error', error: 'Пусто' }]],
  DsModal: [[{ title: 'Вывод' }, { default: () => 'Текст', footer: () => 'кнопки' }], [{ header: 'illustration', title: 'Готово', description: 'Описание', width: 'lg' }, { illustration: () => 'img' }], [{ header: 'coin', footer: 'horizontal', title: 'x', description: 'y', divider: true, width: 'sm' }], [{ header: 'empty', footer: 'none', scrim: false, label: 'Окно' }], [{ open: false }]],
  DsCounter: [[{ value: 12 }], [{ size: 'm', tone: 'accent', value: 3 }], [{ tone: 'danger', value: 99 }]],
  DsStatus: ['success', 'warning', 'danger', 'info', 'neutral'].map((tone) => [{ tone, size: 'm', label: 'Активен' }]).concat([[{ showLabel: false, label: 'x' }]]),
  DsAvatar: [[{ name: 'Иван' }], [{ name: 'Иван Петров' }], [{ size: 'xs', name: 'Иван Петров' }], [{ size: 's', initials: 'И', status: true }], [{ size: 'm', src: 'a.png' }], [{ size: 'l', type: 'icon' }], [{ skeleton: true }]],
  DsDivider: [[{}], [{ label: true }], [{ orientation: 'vertical' }], [{ variant: 'dotted' }]],
  DsSpinner: [[{}], [{ size: 'xs', label: 'x' }], [{ size: 'm' }], [{ size: 'l' }]],
  DsSkeleton: [[{}], [{ shape: 'title', width: 200 }], [{ shape: 'circle', width: 24, height: 24 }], [{ shape: 'rect', height: '80px' }]],
  DsBulkActionBar: [[{ count: 2, total: 120, actions: [{ label: 'Перевести' }] }]],
  DsStatusBar: [[{ caption: 'Статусы', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'success', label: 'Норма', count: 16500 }, { tone: 'neutral', label: 'Выкл', count: 0, value: '—' }] }]],
  DsProgress: [[{ label: 'Лимит', value: '6 000 / 10 000', percent: 60 }], [{ tone: 'danger', size: 'm', percent: 100, label: 'x' }], [{ mode: 'indeterminate', label: 'x' }]],
  DsAmount: ['s', 'm', 'l', 'xl'].map((size) => [{ size, sign: 'positive', value: '0.1234', ticker: 'BTC', fiat: '≈ $2,731.40' }]).concat([[{ sign: 'negative', align: 'end', value: 5, ticker: 'USDT', showFiat: false }]])
    .concat(['s', 'm', 'l', 'xl'].map((size) => [{ size, skeleton: true, sign: 'positive' }]), [[{ skeleton: true, align: 'end', showFiat: false }]], [[{ size: 'xl', tone: 'success', value: '≈ $352 665.84' }], [{ tone: 'danger', value: '120.01', ticker: '$' }], [{ tone: 'success', sign: 'negative', value: 1 }]]),
  DsCard: [[{}, { default: () => 'x' }], [{ level: 0, radius: 'surface', padding: 'l' }, { default: () => 'x' }], [{ level: 2, href: '#' }, { default: () => 'x' }], [{ level: 2, ambientLight: true }, { default: () => 'x' }]],
  DsSectionHeader: [[{ title: 'Переводить на Coinhold', caption: 'Ещё больше дохода' }, { trailing: () => 'toggle' }], [{ size: 's', title: 'Сколько переводить?' }],
    [{ size: 's', level: 4, title: 'x', caption: 'скрыта', showCaption: false, trailing: 'y', showTrailing: false }], [{ level: 2, title: 'Типы уведомлений', trailing: 'Отключить всё' }], [{ title: 'x' }, { default: () => 'слот' }]],
  DsSparkline: [[{ data: [3, 5, 4, 7, 6, 9] }], [{ type: 'line-bars', series: [{ data: [1, 2, 3] }, { data: [2, 1, 2] }], label: 'Хешрейт и реджекты' }]],
  DsSlider: [[{ label: 'Плечо', min: 1, max: 5, steps: 5, labels: true, modelValue: 3 }], [{ type: 'range', label: 'Pool fee', min: 0, max: 3, step: 0.1, modelValue: [1.1, 1.5] }]],
  DsBreadcrumbs: [[{ items: [{ label: 'Users', href: '#' }, { label: 'Alexandrewang' }] }], [{ items: ['A', 'B', 'C', 'D', 'E'].map((l) => ({ label: l, href: '#' })) }]],
  DsPageHeader: [[{ title: 'Воркеры', subtitle: '12 активных из 14' }, { actions: () => 'кнопки' }], [{ size: 'compact', title: 'Воркеры', subtitle: 'скрыт', showSubtitle: false }, { actions: () => 'x', tabs: () => 'табы' }],
    [{ level: 2, title: 'worker-1', showActions: false, showTabs: false }, { breadcrumbs: () => 'Воркеры', actions: () => 'x', tabs: () => 'y' }], [{}, { title: () => 'слот' }]],
  DsStatCard: [[{ label: 'Хешрейт', value: '124.5', unit: 'TH/s', infoText: 'x', deltaValue: '+4%', deltaCaption: 'к вчера' }],
    ...['neutral', 'danger', 'warning', 'success'].flatMap((tone) => ['start', 'center'].map((align) => [{ tone, align, link: true, label: 'Воркеры', value: '12', delta: false }])),
    [{ showFooter: true, ambientLight: true, label: 'x', value: 1 }, { footer: () => 'graph' }], [{ skeleton: true, align: 'center' }], [{ skeleton: true, align: 'center', delta: false }], [{ skeleton: true, showFooter: true }, { footer: () => 'graph' }]],
  DsTooltip: [[{ text: 'Подсказка' }], [{ placement: 'end', tone: 'accent', arrow: 'start', text: 'x' }, { default: () => vh('button', null, 'i') }]],
  DsTextDetails: ['tooltip', 'inline'].map(mode => [{ text: 'Длинная подпись', mode, labelClass: 'emcd-list-item__label' }]),
  DsToast: [[{ title: 'Готово', description: 'x' }], [{ tone: 'danger', actions: true, timer: true, duration: 5000, title: 'x' }], [{ layout: 'informer', tone: 'neutral', title: 'x' }], [{ layout: 'snack', tone: 'warning', title: 'x', actions: true }]],
  DsSuggest: ['neutral', 'accent', 'success', 'warning', 'danger'].flatMap((tone) => ['card', 'strip'].map((layout) => [{ tone, layout, title: 'Кошелёк', description: 'x', secondaryAction: true }]))
    .concat([[{ layout: 'strip', title: 'x' }, { leading: vico }], [{ showLeading: false, primaryAction: false, close: false, title: 'x' }]]),
  DsTab: ['s', 'm', 'l', 'page'].map((size) => [{ size, label: 'Воркеры', counter: 12 }]).concat([[{ statusDot: true, statusTone: 'warning', selected: true, label: 'Нестабильные', counter: 2 }], [{ skeleton: true, label: 'x' }]]),
  DsTabs: ['s', 'm', 'l', 'page'].map((size) => [{ size, label: 'Разделы', items: [{ label: 'A' }, { label: 'B', counter: 2, statusDot: true, statusTone: 'danger' }] }]),
  DsSegment: [[{ label: 'Список' }], [{ selected: true, tone: 'accent', label: 'x' }], [{ showLabel: false, label: 'x' }, { icon: vico }]],
  DsSegmented: ['s', 'm', 'l'].map((size) => [{ size, label: 'Вид', items: [{ label: 'Список' }, { label: 'Группы' }] }]).concat([[{ block: true, tone: 'accent', items: [{ label: '1' }, { label: '2' }] }]]),
  DsListItem: ['text-first', 'description-first', 'big-value', 'description-only'].map((content) => [{ content, label: 'BTC', description: 'Bitcoin', value: '0.5', subvalue: 'BTC' }])
    .concat([[{ size: 'm', label: 'Дневной доход', description: 'скрыто', showDescription: false }, { trailing: () => 'x' }], [{ size: 'm', inset: false, divider: true, label: '8.9012 LTC', showDescription: false }, { trailing: () => '≈ $78.90' }], [{ href: '#', divider: true, label: 'x' }, { leading: vico }], [{ interactive: true, disabled: true, label: 'x' }]]),
  DsTransaction: ['withdrawal', 'deposit', 'reward', 'exchange'].map((type, i) => [{ type, status: ['completed', 'pending', 'failed', 'completed'][i], value: '0.1', ticker: 'BTC', fiat: '≈ $9 512.40', description: '19.11' }])
    .concat([[{ status: 'completed', value: '0.1', ticker: 'BTC' }]]),
  DsMenuItem: [[{ label: 'Копировать' }], [{ size: 'l', tone: 'danger', label: 'x', description: 'y' }, { leading: vico, trailing: () => 'x' }], [{ showSelection: true, selected: true, label: 'x' }], [{ disabled: true, label: 'x' }]],
  DsMenu: [[{ items: [{ group: 'Группа' }, { label: 'A' }, { divider: true }, { label: 'B', tone: 'danger' }] }], [{ search: true, size: 'l', role: 'listbox', items: [{ label: 'A' }] }]],
  DsSelect: [[{ label: 'Монета', options: [{ value: 'btc', label: 'BTC' }] }], [{ label: 'Сеть', labelPosition: 'on-border', options: [{ value: 'btc', label: 'BTC' }] }], [{ size: 'l', modelValue: 'btc', open: true, options: [{ value: 'btc', label: 'BTC' }, { value: 'x', label: 'X', disabled: true }] }],
    ...['error', 'disabled', 'loading', 'skeleton'].map((state) => [{ state, label: 'x', hint: 'y' }])],
  DsPasswordField: [[{}], [{ showRequirements: false, size: 'l', labelPosition: 'above' }], [{ state: 'error', error: 'Неверный', modelValue: 'Abc1!' }], [{ state: 'disabled', visible: true }]],
  // Пачка 3 — экраны майнинга
  DsIcon: ['sm', 'md', 'lg', 'xl'].map((size) => [{ name: 'chart-bar', size }]).concat([[{ name: 'file-excel', label: 'Выгрузить' }], [{ name: 'нет-такой' }]]),
  DsCoin: ['xs', 's', 'm', 'l', 'xl'].map((size) => [{ coin: 'kas', size }]).concat([[{ coin: 'eth', size: 'm' }], [{ coin: 'usdt', size: 'l', network: true, networkCoin: 'trx' }], [{ skeleton: true }], [{ coin: 'btc', label: 'Bitcoin' }]]),
  DsCoinStack: ['s', 'm', 'l'].map((size) => [{ size, coins: ['kas', 'btc', 'ltc', 'doge'] }]).concat([[{ coins: ['ltc', 'eth', 'btc', 'doge', 'kas'], count: 2 }], [{ coins: ['kas', 'eth'], showMore: true, more: '+1', label: 'x' }]]),
  DsAvatarGroup: ['xs', 's', 'm', 'l'].map((size) => [{ size, people: [{ name: 'Анна' }, { name: 'Борис' }, { name: 'Вера' }, { name: 'Глеб' }, { name: 'Дина' }] }]).concat([[{ people: [{ name: 'Анна' }, { name: 'Борис' }], count: 2, label: 'Участники, 2' }]]),
  DsNavItem: [[{ label: 'Майнинг', icon: 'mining-coin', href: '#', selected: true }], [{ label: 'P2P', icon: 'exchange', badge: true, badgeLabel: '0% Комиссия' }], [{ label: 'x', counter: 3 }],
    [{ label: 'Дашборд', collapsed: true, counter: true }], [{ label: 'x', disabled: true, href: '#' }], [{ label: 'x' }, { icon: vico, badge: () => 'бейдж' }]],
  DsKeyValueRow: ['default', 'total', 'muted'].map((emphasis, i) => [{ emphasis, leader: i === 1, label: 'Комиссия сети', value: '0.00050000 BTC' }])
    .concat([[{ leader: true, skeleton: true, label: 'Текущий хешрейт' }], [{ emphasis: 'total', skeleton: true, label: 'Итого' }]]),
  DsSearch: [[{}], [{ size: 's', text: 'Поиск воркеров' }], [{ modelValue: 'worker-1' }], [{ disabled: true, modelValue: 'x' }]],
  DsSelectCompact: [[{ label: 'Монета', options: [{ value: 'kas', label: 'KAS', coin: 'kas' }, { value: 'btc', label: 'BTC', coin: 'btc', disabled: true }] }],
    [{ label: 'Монета', modelValue: 'btc', open: true, options: [{ value: 'kas', label: 'KAS', coin: 'kas' }, { value: 'btc', label: 'BTC', coin: 'btc' }] }],
    [{ text: 'TRC-20', showLeading: false }], [{ text: 'KAS + 1' }, { leading: () => 'стопка' }], [{ text: 'USDT', disabled: true }]],
  DsDateRangeField: [[{}], [{ from: '01.11.26', to: '19.11.26', hint: 'x' }], [{ state: 'error', error: 'x' }], [{ state: 'disabled' }], [{ state: 'skeleton' }],
    [{ panel: true, modelValue: { from: '2026-11-01', to: '2026-11-19' } }], [{ panel: { today: '2026-11-19', presets: false }, open: true, formatDate: (d) => d }]],
  DsDateCell: ['default', 'today', 'selected', 'range-start', 'range-middle', 'range-end', 'outside'].map((state) => [{ day: 14, state, label: '14 октября 2026' }]).concat([[{ day: 31, disabled: true }], [{}, { default: () => '1' }]]),
  DsCalendar: [[{ today: '2026-11-19' }], [{ today: '2026-11-19', modelValue: '2026-11-14', min: '2026-11-03', max: '2026-11-25' }], [{ mode: 'range', today: '2026-11-19', modelValue: { from: '2026-11-03', to: '2026-11-10' } }],
    [{ mode: 'range', today: '2026-11-19', modelValue: { from: '2026-10-28', to: '2026-11-02' }, month: '2026-10-01', isDateDisabled: (d) => d > '2026-11-19' }], [{ locale: 'en-US', plain: true, label: 'Дата' }], [{ weekStart: 0 }]],
  DsDateRangePanel: [[{ today: '2026-11-19' }], [{ today: '2026-11-19', modelValue: { from: '2026-11-13', to: '2026-11-19' } }], [{ presets: false, showReset: false, today: '2026-11-19', modelValue: { from: '2026-11-01', to: null } }],
    [{ preset: 'custom', presetItems: [{ value: 'w', label: 'Неделя', days: 7 }, { value: 'custom', label: 'Свой период' }], applyOnSelect: true }]],
  DsPageIndicator: [2, 3, 4, 5].map((count) => [{ count, selected: count }]).concat([[{ count: 3, selected: 2, interactive: true }]]),
  DsLegendSwatch: ['bar', 'dot', 'line'].flatMap((marker) => [1, 4, 5, 8].map((series) => [{ marker, series }])),
  DsLegendItem: [[{ label: 'Хешрейт, TH/s' }], [{ label: 'Реджекты, %', series: 4, selected: true, value: '1.2 %', showValue: true }], [{ label: 'x', marker: 'line', series: 6, interactive: true }], [{ skeleton: true }]],
  DsChartMetric: ['default', 'danger', 'warning', 'success'].map((tone) => [{ tone, label: 'Текущий хешрейт', value: '30.15', unit: 'TH/s', icon: true }])
    .concat([[{ label: 'x', value: 1, showUnit: false, icon: 'chart-bar' }], [{ label: 'x', value: 1 }, { icon: vico }], [{ label: 'Текущий хешрейт', skeleton: true, tone: 'danger' }]]),
  DsTableHeaderCell: [[{ label: 'ID', sortable: false, selectAll: true, selectStatus: 'indeterminate' }], ...['start', 'end'].flatMap((align) => ['none', 'ascending', 'descending'].map((sort) => [{ align, sort, label: 'Хешрейт' }]))]
    .concat([[{ label: 'Тип', sortable: false, showFilter: true, showInfo: true }], [{ skeleton: true }]]),
  DsTableCell: [[{ primary: '12 окт 2025', secondary: '10:37' }], [{ align: 'end' }, { default: () => '10.45 TH/s' }], [{ skeleton: true }], [{ disabled: true, primary: 'x' }]],
  DsTableRow: [[{}, { default: () => vh('td', null, 'x') }], [{ density: 'regular', selected: true, interactive: true }, { default: () => vh('td', null, 'x') }]],
  DsTable: [[{ label: 'Воркеры', interactive: true, columns: [{ key: 'name', label: 'Имя', sortable: true }, { key: 'hr', label: 'Хешрейт', align: 'end', sortable: true, width: 160 }],
    rows: [{ id: 1, name: 'worker-1', hr: '10.45 TH/s' }, { id: 2, name: 'worker-2', hr: '8.00 TH/s', selected: true }], sort: { key: 'name', dir: 'descending' } }, { 'cell-name': ({ row }) => `★ ${row.name}` }],
    [{ density: 'regular', caption: 'История', columns: [{ key: 'd', label: 'Дата' }], skeletonRows: 2 }], [{ label: 'x' }, { default: () => vh('tr', null, [vh('td', null, 'x')]) }]],
  DsPromoCard: ['s', 'm', 'l'].flatMap((size) => ['neutral', 'accent'].map((tone) => [{ size, tone, title: 'Нет оборудования?', description: 'Получи каталог', showMedia: true }]))
    .concat([[{ align: 'center', tone: 'accent', size: 'm', showBadge: true, title: 'Мониторинг', description: 'x' }], [{ showBadge: true, showClose: false, showAction: false, title: 'x', media: 'p.png', showMedia: true }]]),
  DsSidebar: [[{ language: 'RU', collapsible: true, account: { name: 'Alexandrewang' }, items: [{ label: 'Активы', icon: 'wallet' }, { label: 'Майнинг', icon: 'mining-coin', selected: true }, { divider: true }, { label: 'P2P', badge: true, badgeLabel: '0%' }] },
    { cta: () => 'cta', promo: () => 'promo', footer: () => 'низ' }],
    [{ collapsed: true, collapsible: true, account: { name: 'A' }, items: [{ label: 'Активы', icon: 'wallet', counter: 2 }] }], [{ promo: false }, { header: () => 'шапка', nav: () => 'nav' }]],
  DsChartFillPattern: [[{ id: 'chart-fill-4', series: 4 }], [{ id: 'chart-fill-6', series: 6, transform: 'scale(2)' }]],
  DsChartPlot: ['bars', 'line', 'area', 'line-bars', 'multi-line', 'dual-area', 'stacked-bars'].map((type) => [{ type, label: 'x', labels: ['00:00', '04:00', '08:00'], series: [{ data: [1, 3, 2] }, { data: [0.5, 1, 1.5] }] }])
    .concat(['skeleton', 'empty', 'disabled'].flatMap((state) => [[{ type: 'bars', state, series: [{ data: [1, 2] }] }], [{ type: 'line', state, series: [{ data: [1, 2] }] }]]))
    .concat([[{ type: 'line-bars', state: 'skeleton', label: 'x', labels: ['00:00', '04:00'], series: [{ data: [1, 2] }, { data: [0.5, 1] }] }]])
    .concat([[{ type: 'line-bars', index: 1, labels: ['00:00', '04:00', '08:00'], dates: ['23.06', '23.06', '23.06'], times: ['00:00', '04:00', '08:00'],
      series: [{ name: 'Хешрейт', data: [1, 3, 2], unit: 'TH/s', marker: 'line' }, { name: 'Реджекты', data: [0.5, 1, 1.5], format: (v) => v + ' %' }] }],
    [{ type: 'stacked-bars', index: 0, valueFormat: (v) => String(v), series: [{ name: 'A', data: [1, 2] }, { name: 'B', data: [2, 1] }] }], [{ type: 'line', interactive: false, index: 0, series: [{ data: [1, 2] }] }]]),
  DsChartCrosshair: [[{}], [{ x: 60, points: [{ y: 40, series: 1 }, { y: 70, series: 4 }] }], ...[2, 3, 5, 6, 7, 8].map((series) => [{ points: [{ y: 50, series }] }]), [{ target: 'bar', x: 30, band: 3 }]],
  DsChartTooltip: [[{ date: '23.06.2026', time: '14:00', rows: [{ label: 'Хешрейт', value: '14.6 TH/s' }] }],
    [{ date: '23.06', rows: [{ label: 'Хешрейт', value: '14.6 TH/s', series: 1 }, { label: 'Реджекты', value: '0.4 %', series: 4, tone: 'danger' }, { label: 'x', value: '1', marker: 'line', series: 5, tone: 'warning' }] }],
    [{ showDate: false, live: false, rows: Array.from({ length: 6 }, (_, i) => ({ label: 'Плата ' + (i + 1), value: i + ' °C', series: i + 1 })) }]],
  DsChartCard: [[{ label: 'Хешрейт', metrics: [{ label: 'Текущий хешрейт', value: '30.15', unit: 'TH/s', icon: true }], periods: [{ value: '1d', label: '1 день' }, { value: '7d', label: '7 дней' }],
    legend: [{ label: 'Хешрейт, TH/s' }, { label: 'Реджекты, %', series: 4 }], sum: 'Итого' }, { default: () => 'график' }], [{ periods: [{ value: 1, label: '1 д' }], periodSize: 'm', period: 1, showBottom: false }],
    [{}, { top: () => 'верх', bottom: () => 'низ', default: () => 'x' }]],
  DsSheet: [[{ title: 'Выгрузить историю' }, { default: () => 'тело', footer: () => 'кнопка' }], [{ title: 'x', fullHeight: true, scrim: false, showGrabber: false, showClose: false }], [{ open: false }]],
  DsTopBar: [[{ level: 'inner', title: 'Калькулятор' }], [{ level: 'inner', platform: 'app', title: 'Настройки' }, { action: () => 'a' }], [{ account: 'Alexandrewang', balance: '$123 456', cents: '.78' }], [{ showBalance: false, account: 'x' }, { logo: () => 'E' }],
    [{ platform: 'app', account: 'Alexandrewang', coin: 'BTC' }], [{ platform: 'app', account: 'a', accountOptions: [{ value: 'a', label: 'Alexandrewang' }], accountValue: 'a', coin: 'BTC', coins: ['btc', 'kas'], coinOptions: [{ value: 'btc', label: 'BTC', coin: 'btc' }] }]],
  DsStatusSummary: [[{ offline: 9, unstable: 1, active: 40 }], [{ skeleton: true }], [{ layout: 'row', skeleton: true }], [{ layout: 'row', offline: 9, unstable: 1, active: 40 }], [{ layout: 'row', showAllLink: false, items: [{ tone: 'success', label: 'Все', value: 50 }] }]],
  DsPromoCarousel: [[{}, { default: () => [vh('div', null, 'a'), vh('div', null, 'b'), vh('div', null, 'c')] }], [{ index: 1, label: 'Анонсы' }, { default: () => [vh('div', null, 'a'), vh('div', null, 'b')] }], [{}, { default: () => vh('div', null, 'один') }]],
  DsActionBar: [[{ actions: [{ label: 'Подключить' }] }], [{ actions: [{ label: 'Подключить' }, { label: 'Создать группу' }] }], [{}, { default: () => 'кнопки' }],
    [{ badge: true, actions: [{ label: 'Фильтры' }, { label: 'Выгрузить' }] }], [{ badge: true, badgeText: 'Авто', actions: [{ label: 'Выгрузить' }] }]],
  // Пачка 5 (19.11) — App
  DsFloatingButton: [[{ label: 'Добавить воркер' }], [{ size: 'm', type: 'secondary', label: 'Добавить' }],
    ...['l', 'm'].flatMap((size) => ['primary', 'secondary'].map((type) => [{ layout: 'extended', size, type, label: 'Выгрузить', icon: 'file-excel' }])),
    [{ layout: 'extended', loading: true, label: 'x' }], [{ disabled: true, layout: 'extended', label: 'x' }, { icon: vico }]],
  DsTabBarItem: [[{ label: 'Дашборд' }], [{ selected: true, label: 'Майнинг', icon: 'mining-coin' }], [{ badgeDot: true, label: 'Кошелёк', href: '#' }],
    [{ type: 'action', label: 'Быстрые действия' }, { icon: () => vh('span', null, 'E') }], [{ type: 'action', selected: true, label: 'x' }]],
  DsTabBarDeprecated: [[{ items: [{ label: 'Дашборд' }, { label: 'Майнинг', icon: 'mining-coin' }, { type: 'action', label: 'Быстрые действия' }, { label: 'Кошелёк', badgeDot: true }, { label: 'Профиль', icon: 'user' }] }],
    [{ modelValue: 'b', safeArea: false, items: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }] }], [{}, { default: () => 'пункты' }]],
};
// Пачка 02.12 (структурные пункты синка 01.12): новые свойства и компоненты
VC.DsTransaction.push([{ content: 'accrual', value: '0.0001', ticker: 'BTC', fiat: '≈ $9.5' }], [{ ...TXM, explorerHref: 'https://x', href: '#' }], [{ ...TXM, onExplorer: () => {}, onClick: () => {} }], [{ ...TXM, explorerHref: 'https://x' }], [{ ...TXM, onExplorer: () => {} }]);
VC.DsTransaction.push([{ layout: 'card', type: 'withdrawal', status: 'completed', date: '03.07.2025 15:01:38', asset: 'Bitcoin', value: '0.005', ticker: 'BTC', label: 'Вывод BTC' }], [{ layout: 'card', type: 'deposit', status: 'pending', href: '#', value: '1', ticker: 'USDT', coin: 'usdt' }]);
VC.DsCalendar.push([{ mode: 'range', months: 2, today: '2026-11-19', modelValue: { from: '2026-10-28', to: '2026-11-05' } }]);
VC.DsDateRangePanel.push([{ months: 2, today: '2026-11-19', modelValue: { from: '2026-10-20', to: '2026-11-19' } }], [{ showToday: false, today: '2026-11-19' }]);
VC.DsLegendSwatch.push([{}], [{ marker: 'bar', tone: 'danger' }], [{ marker: 'dot', tone: 'info' }]);
VC.DsChartTooltip.push([{ date: '23.06.2025', time: '11:55:34', rows: [{ label: 'Плата 1', value: '32 °C', unit: 'Dollar, $', fiat: '≈ $1 268.22' }, { label: 'Плата 2', value: '30 °C', series: 4 }], showMore: true, moreLabel: '+2' }], [{ showFiat: false, showDate: false, rows: [{ label: 'x', value: '1', fiat: 'y' }] }]);
VC.DsChartCard.push([{ title: 'Чистая прибыль', value: '2.08792529 BTC', caption: 'Всего $1 268.22 · 24H', tabs: [{ value: 'a', label: 'Начисления' }, { value: 'b', label: 'Выплаты' }, { value: 'c', label: 'Воркеры', counter: 12 }] }]);
VC.DsTabBar = [[{}], [{ modelValue: 'mining' }], [{ homeIndicator: true, labels: { home: 'Главная' }, hrefs: { assets: '#' } }], [{ safeArea: false }]];
VC.DsTabBar.push([{ showAction: false }], [{ showAction: true }]);
VC.DsPageHeader.push([{ content: 'tabs-only', title: 'Воркеры' }, { tabs: () => 'табы', actions: () => 'x' }], [{ size: 'compact', content: 'tabs-only', title: 'Воркеры' }, { tabs: () => 'табы' }]);
VC.DsModal.push([{ title: 'Подтвердите вывод', dismissible: false, showClose: false }]);
VC.DsSheet.push([{ title: 'x', dismissible: false }, { default: () => 'тело' }]);
VC.DsTabs.push([{ label: 'x', items: [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B', skeleton: true }, { value: 'c', label: 'C' }] }]);
VC.DsEmptyState = [[{ title: 'Воркеров пока нет', text: 'x' }, { actions: () => 'кнопки', illustration: () => vh('img', { src: 'a.png', alt: '' }) }], [{ size: 'm', layout: 'horizontal', title: 'x', text: 'y', dashed: true }], [{ size: 's', title: 'x', showText: false }]];
VC.DsSidebarNavItem = [[{ label: 'Кошелёк' }], [{ label: 'Майнинг', icon: 'nav-mining', selected: true }], [{ label: 'x', badge: 'Новое', badgeTone: 'accent', lock: true, href: '#' }]];
VC.DsSidebar.push([{ layout: 'full', language: 'RU', showPlatform: true, balance: { currency: '$', value: '123 456', cents: '.78' }, hotkeys: [{ icon: 'plus', label: 'Пополнить' }], items: [{ label: 'Активы', icon: 'nav-dashboard', selected: true }], secondaryItems: [{ label: 'FAQ', icon: 'nav-faq' }], account: { name: 'A' } }, { promo: () => 'promo' }]);
VC.DsTextBlock = [[{ title: 'Text', description: 'Description' }], [{ size: 's', order: 'description-first', title: 'x', description: 'y' }]];
VC.DsStepperVertical = [[{ steps: [{ label: 'Шаг 1', state: 'success' }, { label: 'Шаг 2', state: 'active' }, { label: 'Шаг 3' }] }], [{ type: 'checked', steps: [{ label: 'Шаг 1', state: 'success' }, { label: 'Шаг 2', state: 'active' }, { label: 'Шаг 3' }], showLabels: true, trail: 'dotted', spacing: true }]];
VC.DsStepTextVertical = ['numbered', 'icon', 'bullet', 'checked'].map((type) => [{ type, state: 'active', label: 'Text' }]);
VC.DsPeriodGrid = [[{ items: [{ value: 1, label: 'Янв' }, { value: 2, label: 'Фев' }, { value: 3, label: 'Мар' }, { value: 4, label: 'Апр' }, { value: 5, label: 'Май' }, { value: 6, label: 'Июн', disabled: true }], today: 3, modelValue: 2 }], [{ items: [{ value: 1, label: 'Янв' }, { value: 2, label: 'Фев' }, { value: 3, label: 'Мар' }, { value: 4, label: 'Апр' }, { value: 5, label: 'Май' }, { value: 6, label: 'Июн', disabled: true }], mode: 'range', modelValue: { from: 2, to: 5 }, size: 'mobile', columns: 3 }]];
VC.DsTimePickerWheel = [[{}], [{ hours: ['09'], minutes: ['00'], modelValue: { h: '09', m: '00' } }]];
VC.DsStackedBarWidget = [[{ title: 'Transactions', value: '3 BTC', caption: 'Total', segments: [{ label: 'Income', share: 1 }, { label: 'Payouts', share: 2 }] }]];
VC.DsAccountWidget = [[{ label: 'Основной счет', info: 'x', amount: '$ 0', decimals: '.00', rows: [{ label: 'Кошелек', value: '$ 0', lock: true, badge: 'x' }], pending: { label: 'На выводе', value: '$ 0' }, actions: [{ label: 'Пополнить' }, { label: 'Перевести' }] }],
  [{ type: 'trading', label: 'x', amount: '$ 0', changes: [{ caption: 'x', value: '+1', decimals: '.5', tone: 'success' }] }], [{ type: 'mining', label: 'x', amount: '1' }]];
VC.DsCurrencyItem = [[{ name: 'Bitcoin', value: '20 961.10' }]];
VC.DsProfileBlock = [[{ login: 'Alexandrewang', lastLogin: 'x', address: 'https://emcd.io' }], [{ login: 'x', showSecurity: true, security: { label: 'Слабая' }, showAddress: false }]];
VC.DsAuthorizationWidget = [[{}], [{ defaultType: 'registration', password: 'Abc12345' }], [{ type: 'reset-password', showResend: true }], [{ type: 'sign-in', showExternalLogin: false }]];
VC.DsTableSummaryBar = [[{ total: '120', maxStatuses: 1, statuses: [{ tone: 'danger', label: 'Сбой', value: '2' }, { tone: 'success', label: 'Норма' }] }], [{ total: '120', statuses: [{ tone: 'danger', label: 'Сбой', value: '2' }, { tone: 'success', label: 'Норма' }] }], [{ total: 4, showStatuses: false }]];
VC.DsStatStrip = [[{ layout: 'stack', stats: [{ label: 'Добыто за 20.09', value: '0.0029123 KAS', caption: '≈ $ 0.00013' }, { label: 'Прогноз на сегодня', info: 'Оценка по текущему хешрейту', value: '0.0029124 KAS', caption: '≈ $ 0.00014' }, { label: 'Сумма к выплате', value: '0.0039123 KAS' }] }], [{ layout: 'hero', stats: [{ label: 'Текущий хешрейт', value: '71.3 TH/s' }, { label: 'x', value: '1', caption: 'нет', info: 'i' }, { label: 'y', value: '2' }] }], [{ stats: [{ label: 'a', value: '1', caption: 'x' }, { label: 'b', value: '2' }, { label: 'c', value: '3', caption: 'y' }] }], [{ stats: [{ label: 'a', value: '1' }], showDivider: false, showCaptions: false }]];
VC.DsFleetSummary = [[{ type: 'hashrate', title: 'Хешрейт', metrics: [{ label: 'Средний хешрейт', value: '24.14', unit: 'TH/s' }], caption: 'Воркеры', segments: [{ tone: 'success', label: 'Активные', count: 12271, value: '12 271' }] }], [{ metrics: [{ label: 'Всего', value: '32 561' }], caption: 'Статусы', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] }], [{ type: 'capacity', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }], capacity: { used: 69, total: 115 } }]];
VC.DsFleetSummary.push([{ layout: 'stack', metrics: [{ label: 'Всего', value: '32 561' }, { label: 'Активные', value: '20 561' }], caption: 'Статусы', segments: [] }]); // E-131
VC.DsAccountWidget.push([{ label: 'x', amount: '$ 0', actions: ['Пополнить', 'Обменять', 'Перевести', 'Вывести'].map((label) => ({ label })) }]); // E-133
VC.DsChartGauge = [[{ segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }], value: '20 561', caption: 'Всего устройств' }], [{ state: 'empty', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] }], [{ segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }], interactive: true }], [{ type: 'value', percent: 50, value: '20 561', badge: 'Низкий риск', scale: ['<50%', '>80%', '>90%', '>95%'] }], [{ type: 'value', state: 'empty', tone: 'danger' }]];
VC.DsChartAxis = [[{ labels: ['20 TH/s', '0 TH/s'] }], [{ position: 'right', labels: ['2.0%', '0%'], height: '200px' }], [{ position: 'bottom', labels: ['00:00', '24:00'] }]];
VC.DsTooltipTour = [[{ title: 'Подключи Watcher link', description: 'x' }, { media: () => vh('img', { src: 'a.png', alt: '' }) }], [{ tone: 'accent', placement: 'bottom', title: 'x', step: 4, total: 4, showStep: true, showSkip: true }], [{ title: 'x', step: 4, total: 4, showClose: false, showMedia: false, showProgress: false }]]; // 08.12 (E-497): без крестика и «Пропустить» — только последний шаг
VC.DsTableHeaderCell.push([{ label: 'Сумма', showInfo: true }], [{ label: 'ID', sort: 'ascending', selectAll: true, showInfo: true }]);

// 08.12 (GOAL-7 Q2): те же состояния на Vue
VC.DsChartPlot.push([{ type: 'line', series: [{ name: 'PnL', data: [5, -5, 0, null, 5], unit: 'USDT' }], labels: ['1', '2', '3', '4', '5'], index: 3, label: 'PnL' }], [{ type: 'bars', series: [{ data: [3, -2, 0, null] }], label: 'x' }], [{ type: 'area', series: [{ data: [1, null, null, 2, 3] }], label: 'x' }],
  [{ type: 'stacked-bars', series: [{ data: [1, -2] }, { data: [3, null] }], label: 'x' }], [{ state: 'error', label: 'x' }], [{ state: 'error', showRetry: false, label: 'x' }]);
VC.DsSparkline.push([{ data: [1, -1, null, 2], label: 'Тренд' }], [{ type: 'bars', data: [0, -3, null, 2] }]);
VC.DsChartTooltip.push([{ date: '23.06.2026', rows: [{ label: 'Плата 1', noData: true }, { label: 'Плата 2', value: '0', series: 2 }] }]);
VC.DsChartMetric.push([{ label: 'Текущий хешрейт', unit: 'TH/s', state: 'no-data', tone: 'danger', icon: true }], [{ label: 'Текущий хешрейт', value: '89.94', unit: 'TH/s', state: 'stale', updated: '5 мин назад' }], [{ label: 'x', state: 'skeleton' }]);
VC.DsStatCard.push(...['s', 'm'].flatMap((size) => ['start', 'center'].flatMap((align) => [[{ size, align, label: 'Хешрейт', unit: 'TH/s', state: 'no-data', tone: 'danger' }], [{ size, align, label: 'Хешрейт', value: '124.5', unit: 'TH/s', state: 'stale', updated: '5 мин назад' }],
  [{ size, align, label: 'Хешрейт', state: 'error' }]])), [{ label: 'x', state: 'error', showRetry: false }], [{ label: 'x', state: 'skeleton' }]);
VC.DsKeyValueRow.push([{ label: 'Комиссия сети', state: 'no-data' }], [{ label: 'Комиссия сети', value: '0.0005 BTC', state: 'stale' }], [{ label: 'x', state: 'skeleton' }]);
VC.DsTableCell.push([{ state: 'no-data' }], [{ align: 'end', state: 'no-data' }], [{ primary: '14.6 TH/s', secondary: 'x', state: 'stale', updated: '5 мин назад' }], [{ align: 'end', state: 'stale', updated: '1 ч назад' }, { default: () => 'x' }], [{ state: 'skeleton' }], [{ primary: 'x', state: 'disabled' }]);
VC.DsStatusBar.push([{ caption: 'Статусы', state: 'no-data', segments: [{ tone: 'danger', label: 'Сбой' }] }], [{ caption: 'Статусы', state: 'stale', updated: '5 мин назад', segments: [{ tone: 'danger', label: 'Сбой', count: 0 }, { tone: 'success', label: 'Норма', count: 7 }, { tone: 'neutral', label: 'Выкл' }] }]);
VC.DsFleetSummary.push([{ type: 'capacity', metrics: [{ label: 'Общая', value: '115', unit: 'kW' }], capacity: { used: 126, total: 115, unit: 'kW' } }], [{ type: 'capacity', layout: 'stack', metrics: [], capacity: { used: 20, total: 0 } }], [{ type: 'capacity', state: 'no-data', metrics: [{ label: 'Общая', unit: 'kW' }] }],
  [{ type: 'capacity', state: 'stale', updated: '5 мин назад', metrics: [], capacity: { used: 50, total: 115 } }], [{ state: 'no-data', metrics: [{ label: 'Всего' }], caption: 'Статусы' }], [{ state: 'stale', updated: '5 мин назад', metrics: [], caption: 'Статусы', segments: [{ tone: 'success', label: 'Норма', count: 1 }] }]);
VC.DsStatStrip.push([{ state: 'no-data', stats: [{ label: 'Добыто', caption: 'x' }, { label: 'К выплате' }] }], [{ state: 'stale', updated: 'Обновлено 5 мин назад', stats: [{ label: 'Добыто', value: '1 ETC', caption: 'x' }, { label: 'К выплате', value: '2 ETC' }] }], [{ layout: 'hero', state: 'no-data', stats: [{ label: 'a' }, { label: 'b' }, { label: 'c' }] }]);
VC.DsChartGauge.push([{ type: 'value', percent: 112, value: '20 561' }], [{ type: 'value', state: 'overload', percent: 100, value: '1', badge: 'Перегрузка' }], [{ state: 'empty', segments: [{ tone: 'danger', count: 5 }, { tone: 'success' }], caption: 'x' }], [{ segments: [{ tone: 'danger', count: 0 }, { tone: 'success' }], value: '0', caption: 'x' }]);
VC.DsDateRangePanel.push([{ today: '2026-10-31', min: '2026-10-28', max: '2026-10-31' }], [{ today: '2026-10-31', state: 'invalid', hint: 'Конец периода — не позже сегодня', modelValue: { from: '2026-10-30', to: '2026-10-31' } }], [{ today: '2026-10-31', maxDays: 7, modelValue: { from: '2026-10-01', to: '2026-10-31' } }], [{ today: '2026-10-31', hint: 'Не больше 90 дней', presets: false }]);
VC.DsDateRangeField.push([{ panel: true, modelValue: { from: '2026-10-31', to: '2026-10-25' } }]);
VC.DsModal.push([{ header: 'empty', label: 'Подтверждение' }]);
VC.DsStatus.push([{ showLabel: false, 'aria-label': 'Онлайн' }]);
VC.DsProgress.push([{ percent: 30, 'aria-label': 'Загрузка файла' }], [{ percent: 30, 'aria-labelledby': 'x' }]);
VC.DsToast.push([{ title: 'Нет сети', tone: 'danger' }], [{ title: 'x', duration: 0 }], [{ title: 'x', actions: true }]);
VC.DsAddress = [[{ label: 'Адрес BTC', address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa' }], [{ format: 'full', label: 'Адрес USDT · TRC20', address: 'THKxXEr9uPq2Lm7VbN4cWz8sDy3AfpUh5K', showQR: false }], [{ state: 'copied', address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'x' }],
  [{ address: 'THKxXEr9uPq2Lm7VbN4cWz8sDy3AfpUh5K', network: 'ERC20', label: 'x' }], [{ format: 'full', address: '0x52908400098527886E0F7030069857D2E4169EE7', network: 'ERC20', verify: () => false, label: 'x' }], [{ state: 'warning', message: 'Адрес из другой сети: TRC20, выбрана ERC20', address: 'x', label: 'x' }], [{ state: 'error', message: 'x', address: 'x' }]];
VC.DsInputAmount = [[{ label: 'Пополняю', description: 'От 1000 USDT', balance: '0.40004192', currency: 'USDT', coin: 'usdt' }], ...['focus', 'hover', 'filled', 'disabled', 'skeleton'].map((state) => [{ state, label: 'Вывожу', modelValue: '1 250.00', balance: '1', currency: 'USDT' }]),
  [{ state: 'error', label: 'x', modelValue: '1', message: 'Недостаточно средств на балансе', infoIcon: true, infoText: 'x', showCurrency: false }], [{ label: 'x', modelValue: '1250', showFee: true, fee: 'Комиссия сети 1 USDT', receive: 'К получению 1 249.00 USDT' }],
  [{ label: 'x', modelValue: '20000', rules: { decimals: 2, max: '10000', ticker: 'USDT' }, showBalance: false }], [{ label: 'x', modelValue: '100', showFee: true, fee: 'Комиссия сети 1 USDT', rules: { decimals: 2, fee: 1, balance: 500, ticker: 'USDT' }, balance: '500' }]];

const VWRAP = {
  DsTableHeaderCell: (n) => vh('table', null, [vh('thead', null, [vh('tr', null, [n])])]),
  DsTableCell: (n) => vh('table', null, [vh('tbody', null, [vh('tr', null, [n])])]),
  DsTableRow: (n) => vh('table', null, [vh('tbody', null, [n])]),
  DsKeyValueRow: (n) => vh('dl', null, [n]),
};
for (const f of vueFiles) {
  const name = f.replace(/\.vue$/, '');
  const cases = VC[name];
  if (!cases) { failures.push(`Vue ${name}: нет представительных props в tests/code/ssr.mjs`); continue; }
  const file = path.join(OUT, name + '.mjs');
  if (!fs.existsSync(file)) continue;
  let Comp;
  try { Comp = (await import(pathToFileURL(file).href)).default; } catch (e) { failures.push(`Vue ${name}: импорт — ${e.message}`); continue; }
  stats.vueComps++;
  for (const theme of THEMES) {
    for (const [i, [props, slots]] of cases.entries()) {
      const warns = [];
      const node = vh(Comp, props, slots);
      const app = vue.createSSRApp({ render: () => vh('div', { 'data-theme': theme }, [VWRAP[name] ? VWRAP[name](node) : node]) });
      app.config.warnHandler = (msg) => warns.push(msg);
      app.config.errorHandler = (err) => { throw err; };
      captured.length = 0;
      try {
        const html = await vueRender(app);
        stats.vue++;
        checkClasses(html, `Vue ${name}#${i}`);
        if (NESTING_CHECK.has(name)) { const n = nestedInteractive(html); if (n) failures.push(`Vue ${name}#${i}: ${n}`); }
        const w = warns[0] || captured[0];
        if (w) failures.push(`Vue ${name}#${i} (${theme}): предупреждение — ${String(w).slice(0, 300)}`);
      } catch (e) { failures.push(`Vue ${name}#${i} (${theme}): ${e.message}`); }
    }
  }
}
for (const name of Object.keys(VC)) if (!vueFiles.includes(name + '.vue')) failures.push(`Vue ${name}: в тестах есть, файла нет`);
if (!nestedInteractive('<div><a href="#"><span><button type="button">x</button></span></a></div>') || nestedInteractive('<div><a href="#">x</a><button>y</button></div>')) failures.push('nestedInteractive: самопроверка не прошла');
// React ↔ Vue: Payout со ссылкой — одинаковые теги цели деталей и ссылки
{ const tags = (html) => [(html.match(/<(a|button)[^>]*emcd-tx__details/) || [])[1] || '-', (html.match(/<(a|button)[^>]*emcd-tx__explorer/) || [])[1] || '-', /emcd-list-item[^"]*"[^>]*role=|<(a|button)[^>]*class="emcd-list-item/.test(html) ? 'row-interactive' : 'row-static'].join('/');
  for (const [i, p] of [[0, { ...TXM, explorerHref: 'https://x', href: '#' }], [1, { ...TXM, onExplorer: () => {}, onClick: () => {} }], [2, { ...TXM, explorerHref: 'https://x' }], [3, { ...TXM, onExplorer: () => {} }]]) {
    const r = tags(renderToString(h(R.Transaction, p)));
    const Comp = (await import(pathToFileURL(path.join(OUT, 'DsTransaction.mjs')).href)).default;
    const v = tags(await vueRender(vue.createSSRApp({ render: () => vh(Comp, p) })));
    if (r !== v) failures.push(`Transaction Payout #${i}: React ${r} ≠ Vue ${v}`);
  } }

// Предупреждения следующего major срабатывают (модули React и Vue держат свой «один раз», ключи общие): хотя бы эти — из представительных props без свойства.
for (const k of ['Button.size', 'Chip.size', 'Status.size', 'IconButton.type', 'LegendSwatch.marker', 'Spinner.size']) if (!nextMajorKeys.has(k)) failures.push(`next-major: нет предупреждения ${k} (свойство не передано — должно быть)`);
console.log(`next-major: предупреждений ${nextMajorKeys.size} — ${[...nextMajorKeys].sort().join(', ')}`);

for (const [c, where] of missingClasses) failures.push(`Класс ${c} (${where}) — нет в packages/styles/components.css`);

restore();
fs.rmSync(OUT, { recursive: true, force: true });
console.log(`test:code — React: компонентов ${stats.reactComps}/${exported.length}, рендеров ${stats.react} (Light + Dark); Vue: компонентов ${stats.vueComps}/${vueFiles.length}, рендеров ${stats.vue} (Light + Dark); классов emcd-* в CSS: ${cssClasses.size}`);
if (failures.length) {
  console.log(`ПРОВАЛ: ${failures.length}`);
  for (const f of failures.slice(0, 80)) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('ОК: ошибок и предупреждений нет');
