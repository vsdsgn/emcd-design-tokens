// Q6 (GOAL-7): страницы-нагрузки из пакета React — реальные сценарии, не витрина компонентов.
//   ?s=b2c | workers&n=1000 | withdraw | monitoring&charts=12&points=1000 | mobile
// Каркас страницы (сетка, поля) — продуктовая вёрстка стенда; всё остальное — компоненты DS как есть.
// window.__q6: { mountMs, nodes(), update() → мс одного обновления, ready }
import * as DS from '/packages/react/src/index.js';

const R = window.React; const h = R.createElement; const { useState, useMemo, useRef } = R;
const q = new URLSearchParams(location.search);
const S = q.get('s') || 'b2c';
const N = +(q.get('n') || 1000);
const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const XT = +(q.get('xt') || (innerWidth < 700 ? 3 : 6)); // подписей оси X: Web 6, Compact 3 (контракт Chart plot) — сам график число не подбирает
const NAV = [['Главная', 'nav-dashboard'], ['Майнинг', 'nav-mining', true], ['Кошелёк', 'nav-wallet'], ['Обмен', 'nav-exchange'], ['Рефералы', 'nav-referrals'], ['Помощь', 'nav-faq']];

function Shell({ title, subtitle, actions, children }) {
  return h('div', { className: 'q6-shell' },
    h(DS.Sidebar, { label: 'Разделы', items: NAV.map(([label, icon, selected]) => ({ label, icon, href: '#' + icon, selected: !!selected })) }),
    h('main', { className: 'q6-main' }, h(DS.PageHeader, { title, subtitle, actions, showTabs: false }), children));
}

const series = (n, seed, base = 100, amp = 20) => { const r = rnd(seed); let v = base; return Array.from({ length: n }, () => (v = Math.max(0, v + (r() - 0.5) * amp))); };
const labels = (n) => Array.from({ length: n }, (_, i) => `${String(Math.floor(i / 60) % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`);

// ───────────── 1. Статистика B2C ─────────────
function B2C() {
  const [period, setPeriod] = useState('7d');
  const pts = period === '24h' ? 24 : period === '7d' ? 84 : 120;
  const rows = useMemo(() => Array.from({ length: 20 }, (_, i) => ({ id: i, date: `0${(i % 9) + 1}.12.2026`, coin: i % 3 ? 'BTC' : 'LTC', amount: (0.00012 * (i + 1)).toFixed(8), status: i % 5 ? 'Выплачено' : 'В обработке', tone: i % 5 ? 'success' : 'warning' })), []);
  return h(Shell, { title: 'Статистика', subtitle: 'Аккаунт main', actions: h(DS.Button, { type: 'secondary', label: 'Экспорт' }) },
    h(DS.StatStrip, { label: 'Показатели', stats: [{ label: 'Хешрейт', value: '412,5 TH/s', caption: 'за 24 ч' }, { label: 'Воркеры', value: '38 / 40', caption: '2 не в сети' }, { label: 'Доход', value: '0,00412 BTC', caption: 'за 7 дней' }, { label: 'Баланс', value: '0,10421 BTC', caption: '≈ 6 520 $' }] }),
    h(DS.FleetSummary, { title: 'Устройства', label: 'Статусы устройств', metrics: [{ label: 'Всего', value: '40' }, { label: 'В сети', value: '38' }], caption: 'Статусы активных устройств',
      segments: [{ label: 'В сети', count: 38, tone: 'success' }, { label: 'Нестабильно', count: 1, tone: 'warning' }, { label: 'Не в сети', count: 1, tone: 'danger' }] }),
    h(DS.ChartCard, { label: 'Хешрейт', title: 'Хешрейт', value: '412,5 TH/s', periods: [{ value: '24h', label: '24 ч' }, { value: '7d', label: '7 д' }, { value: '30d', label: '30 д' }], period, onPeriodChange: setPeriod,
      legend: [{ label: 'Текущий', series: 1 }, { label: 'Средний', series: 2 }] },
    h(DS.ChartPlot, { type: 'multi-line', label: 'Хешрейт за период', interactive: true, xTicks: XT, labels: labels(pts), series: [{ name: 'Текущий', data: series(pts, 7, 400, 30), unit: 'TH/s' }, { name: 'Средний', data: series(pts, 9, 400, 8), unit: 'TH/s' }] })),
    q.get('skeleton') && h(DS.StatCard, { state: 'skeleton', label: 'Доход' }),
    h(DS.Table, { label: 'Начисления', rows, minWidth: 640, skeletonRows: q.get('skeleton') ? 3 : 0, columns: [{ key: 'date', label: 'Дата', sortable: true }, { key: 'coin', label: 'Монета' }, { key: 'amount', label: 'Сумма', align: 'end', sortable: true },
      { key: 'status', label: 'Статус', render: (r) => h(DS.Status, { tone: r.tone, label: r.status }) }] }));
}

// ───────────── 2. Воркеры: 1 000 / 10 000 строк ─────────────
function Workers() {
  const all = useMemo(() => { const r = rnd(42); return Array.from({ length: N }, (_, i) => ({ id: i, name: `worker-${String(i).padStart(5, '0')}`, hr: +(r() * 200).toFixed(1), temp: Math.round(55 + r() * 30), st: r() > 0.1 ? 0 : r() > 0.5 ? 1 : 2, upd: `${Math.round(r() * 59)} мин назад` })); }, []);
  const [sort, setSort] = useState({ key: 'name', dir: 'ascending' });
  const [sel, setSel] = useState(() => new Set());
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const scope = useRef(null);
  const pageSize = 100;
  const rows = useMemo(() => {
    const f = text ? all.filter((r) => r.name.includes(text)) : all.slice();
    if (sort && sort.dir !== 'none') { const k = sort.key; const d = sort.dir === 'ascending' ? 1 : -1; f.sort((a, b) => (a[k] > b[k] ? d : a[k] < b[k] ? -d : 0)); }
    return f.map((r) => ({ ...r, selected: sel.has(r.id) }));
  }, [all, sort, sel, text]);
  const changeFilter = (value) => { setText(value ?? ''); setPage(1); setSel(new Set()); };
  const changeSort = (next) => { setSort(next); setPage(1); };
  window.__q6.actions = { sort: () => changeSort({ key: 'hr', dir: sort.dir === 'descending' ? 'ascending' : 'descending' }), select: () => toggle(5), filter: () => changeFilter(text ? '' : '-0001') };
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const selectedOnPage = pageRows.filter((row) => row.selected).length;
  const allPage = selectedOnPage > 0 && selectedOnPage === pageRows.length;
  const setPageSelection = (checked) => setSel((previous) => {
    const next = new Set(previous);
    for (const { id } of pageRows) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    return next;
  });
  const selectFiltered = () => {
    setSel(new Set(rows.map(({ id }) => id)));
    scope.current?.querySelector('[role="toolbar"]')?.focus();
  };
  const clearSelection = () => {
    setSel(new Set());
    scope.current?.querySelector('thead input[type="checkbox"]')?.focus();
  };
  const bulkLabel = sel.size === rows.length && rows.length > pageSize ? `Выбраны все ${rows.length} по фильтру` : undefined;
  const ST = [['В сети', 'success'], ['Нестабильно', 'warning'], ['Не в сети', 'danger']];
  return h(Shell, { title: 'Воркеры', subtitle: `${rows.length} из ${all.length}`, actions: h(DS.Button, { type: 'primary', label: 'Добавить воркер' }) },
    h('div', { className: 'q6-row' }, h(DS.Search, { label: 'Поиск по имени', placeholder: 'Имя воркера', value: text, onChange: changeFilter })),
    h('div', { ref: scope },
      sel.size > 0 && h(DS.BulkActionBar, {
        count: sel.size, total: rows.length, label: bulkLabel, tabIndex: -1, onClear: clearSelection,
        actions: allPage && sel.size < rows.length ? [{ label: `Выбрать все ${rows.length} по фильтру`, onClick: selectFiltered }] : [],
      }),
      h(DS.Table, { label: 'Воркеры', rows, pageSize, page, onPageChange: setPage, minWidth: 960, sort, onSort: changeSort, columns: [
        { key: 'sel', label: '', width: 160, th: { selectAll: pageRows.length > 0, selectStatus: allPage ? 'on' : selectedOnPage ? 'indeterminate' : 'off', onSelectAll: setPageSelection, selectLabel: 'Выбрать строки страницы' },
          render: (r) => h(DS.Checkbox, { status: r.selected ? 'on' : 'off', showLabel: false, label: `Выбрать ${r.name}`, onChange: () => toggle(r.id) }) },
        { key: 'name', label: 'Воркер', sortable: true }, { key: 'st', label: 'Статус', sortable: true, render: (r) => h(DS.Status, { tone: ST[r.st][1], label: ST[r.st][0] }) },
        { key: 'hr', label: 'Хешрейт, TH/s', align: 'end', sortable: true }, { key: 'temp', label: 'Температура, °C', align: 'end', sortable: true }, { key: 'upd', label: 'Обновлено' }] }),
      h(DS.TableSummaryBar, { label: 'Воркеров по фильтру', total: rows.length, showStatuses: false })));
}

// ───────────── 3. Вывод средств: Modal + 2FA ─────────────
function Withdraw() {
  const [step, setStep] = useState(0); // 0 закрыто · 1 сумма и адрес · 2 код 2FA · 3 готово
  const [amount, setAmount] = useState(''); const [addr, setAddr] = useState(''); const [code, setCode] = useState(''); const [err, setErr] = useState(null);
  const close = () => { setStep(0); setErr(null); setCode(''); };
  const next = () => { if (!addr) { setErr('addr'); return; } if (!amount) { setErr('amount'); return; } setErr(null); setStep(2); };
  const confirm = () => { if (!/^\d{6}$/.test(code)) { setErr('code'); return; } setErr(null); setStep(3); };
  return h(Shell, { title: 'Кошелёк', subtitle: 'BTC', actions: h(DS.Button, { type: 'primary', label: 'Вывести', id: 'open-withdraw', onClick: () => setStep(1) }) },
    h(DS.StatStrip, { label: 'Баланс', stats: [{ label: 'Доступно', value: '0,10421 BTC', caption: '≈ 6 520 $' }, { label: 'В обработке', value: '0 BTC' }] }),
    h('dl', { className: 'q6-col', style: { margin: 0 } }, Array.from({ length: 6 }, (_, i) => h(DS.KeyValueRow, { key: i, label: `Выплата 0${i + 1}.12.2026`, value: `0,0010${i} BTC` }))),
    step === 1 && h(DS.Modal, { title: 'Вывод BTC', description: 'Комиссия сети добавляется к сумме.', onClose: close, footer: 'horizontal',
      actions: [h(DS.Button, { key: 'c', type: 'secondary', label: 'Отмена', onClick: close }), h(DS.Button, { key: 'n', type: 'primary', label: 'Продолжить', id: 'withdraw-next', htmlType: 'submit', form: 'withdraw-address' })] },
    h('form', { id: 'withdraw-address', className: 'q6-col', onSubmit: (e) => { e.preventDefault(); next(); } },
      h(DS.Input, { label: 'Адрес получателя', id: 'withdraw-addr', value: addr, onChange: (e) => setAddr(e.target.value), state: err === 'addr' ? 'error' : 'default', error: err === 'addr' ? 'Укажите адрес' : undefined, autoComplete: 'off' }),
      h(DS.InputAmount, { label: 'Сумма', value: amount, onChange: (v) => setAmount(v), currency: 'BTC', coin: 'btc', balance: '0,10421 BTC', onMax: () => setAmount('0.10421'), showFee: true, fee: '0,00002 BTC', receive: amount || '0', state: err === 'amount' ? 'error' : undefined, message: err === 'amount' ? 'Укажите сумму' : undefined }))),
    step === 2 && h(DS.Modal, { title: 'Подтверждение', description: 'Код из приложения-аутентификатора.', onClose: close, footer: 'horizontal',
      actions: [h(DS.Button, { key: 'b', type: 'secondary', label: 'Назад', onClick: () => setStep(1) }), h(DS.Button, { key: 'n', type: 'primary', label: 'Подтвердить вывод', id: 'withdraw-confirm', htmlType: 'submit', form: 'withdraw-2fa' })] },
    h('form', { id: 'withdraw-2fa', onSubmit: (e) => { e.preventDefault(); confirm(); } }, h(DS.Input, { label: 'Код 2FA', id: 'withdraw-code', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6, value: code, onChange: (e) => setCode(e.target.value), state: err === 'code' ? 'error' : 'default', error: err === 'code' ? 'Код — 6 цифр' : undefined }))),
    step === 3 && h(DS.Modal, { title: 'Заявка создана', description: 'Статус — в истории операций.', onClose: close, footer: 'single', actions: h(DS.Button, { type: 'primary', label: 'Готово', id: 'withdraw-done', onClick: close }) }));
}

// ───────────── 4. Мониторинг: 12 графиков × 1 000 точек ─────────────
function Monitoring() {
  const C = +(q.get('charts') || 12); const P = +(q.get('points') || 1000);
  const [tick, setTick] = useState(0);
  window.__q6.actions = { tick: () => setTick((t) => t + 1) };
  const lb = useMemo(() => labels(P), [P]);
  const data = useMemo(() => Array.from({ length: C }, (_, i) => series(P, 100 + i * 13 + tick, 80, 12)), [C, P, tick]);
  const names = ['Хешрейт', 'Температура', 'Потребление', 'Отклонённые шары', 'Скорость вентиляторов', 'Аптайм'];
  return h(Shell, { title: 'Мониторинг', subtitle: `Площадка А · обновление ${tick}` },
    h('div', { className: 'q6-grid' }, data.map((d, i) => h(DS.ChartCard, { key: i, label: `${names[i % 6]} · зал ${Math.floor(i / 6) + 1}`, title: `${names[i % 6]} · зал ${Math.floor(i / 6) + 1}`, value: d[d.length - 1].toFixed(1) },
      h(DS.ChartPlot, { type: i % 3 === 2 ? 'area' : 'line', label: `${names[i % 6]}, зал ${Math.floor(i / 6) + 1}`, interactive: true, xTicks: XT, labels: lb, series: [{ name: names[i % 6], data: d }] })))));
}

// ───────────── 5. Compact: Sheet + Tab bar ─────────────
function Mobile() {
  const [open, setOpen] = useState(false); const [tab, setTab] = useState('mining'); const [seg, setSeg] = useState('all'); const [f, setF] = useState({ a: true, b: false, c: false });
  return h('div', { className: 'q6-mobile' },
    h(DS.TopBar, { platform: 'mobile-web', level: 'inner', title: 'Воркеры', onBack: () => {}, action: h(DS.IconButton, { type: 'link', label: 'Фильтры', id: 'open-sheet', icon: h(DS.Icon, { name: 'filter' }), onClick: () => setOpen(true) }) }),
    h('main', { className: 'q6-mobile__body' },
      h(DS.StatStrip, { layout: 'stack', label: 'Показатели', stats: [{ label: 'Хешрейт', value: '412,5 TH/s' }, { label: 'В сети', value: '38 / 40' }] }),
      h(DS.Segmented, { label: 'Статус', block: true, value: seg, onChange: setSeg, items: [{ value: 'all', label: 'Все' }, { value: 'on', label: 'В сети' }, { value: 'off', label: 'Не в сети' }] }),
      h('div', null, Array.from({ length: 12 }, (_, i) => h(DS.ListItem, { key: i, label: `worker-${i + 1}`, description: i % 4 ? 'В сети' : 'Не в сети', trailing: `${(90 + i * 3.1).toFixed(1)} TH/s`, href: '#w' + i, divider: i < 11 })))),
    h('div', { className: 'q6-mobile__bar' }, h(DS.TabBar, { selected: tab, onChange: setTab, showAction: false, label: 'Разделы' })),
    open && h(DS.Sheet, { title: 'Фильтры', onClose: () => setOpen(false), footer: h(DS.Button, { type: 'primary', size: 'l', fullWidth: true, label: 'Показать', id: 'sheet-apply', onClick: () => setOpen(false) }) },
      h('div', { className: 'q6-col' }, [['a', 'В сети'], ['b', 'Нестабильно'], ['c', 'Не в сети']].map(([k, l]) => h(DS.Checkbox, { key: k, label: l, status: f[k] ? 'on' : 'off', onChange: () => setF((s) => ({ ...s, [k]: !s[k] })) })))));
}

const PAGES = { b2c: B2C, workers: Workers, withdraw: Withdraw, monitoring: Monitoring, mobile: Mobile };
window.__q6 = { actions: {}, nodes: () => document.getElementsByTagName('*').length };
window.__q6.update = async (name) => { const t = performance.now(); window.ReactDOM.flushSync(() => window.__q6.actions[name]()); const sync = performance.now() - t; await frame(); return { sync: +sync.toFixed(1), total: +(performance.now() - t).toFixed(1) }; };
const t0 = performance.now();
const root = window.ReactDOM.createRoot(document.getElementById('root'));
window.ReactDOM.flushSync(() => root.render(h(PAGES[S] || B2C)));
const sync = performance.now() - t0;
window.__q6.ready = frame().then(() => { window.__q6.mount = { sync: +sync.toFixed(1), total: +(performance.now() - t0).toFixed(1) }; document.documentElement.setAttribute('data-q6', 'ready'); });
