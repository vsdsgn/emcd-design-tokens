/* Демо K4: 15 экранов майнинга из компонентов репо (window.EMCD — claude-ds/bundle/bundle.js, React 18 UMD из vendor/).
   Каркас — flex / grid и токены отступов (patterns.md 0.0: Web 40 / 32 / 24 / 16; мобильный веб 16 / 12 / 24). Каждый видимый элемент UI — компонент DS;
   свои узлы — только раскладка (demo.css) и подписи-тексты на токенах типографики. Тексты и числа — как на макетах Figma (reference/*.png). */
(function () {
  'use strict';
  var h = React.createElement;
  var E = window.EMCD;
  var screen = document.body.getAttribute('data-screen');
  var F = React.Fragment;
  var div = function (cls) { var kids = [].slice.call(arguments, 1); return h.apply(null, ['div', { className: cls }].concat(kids)); };
  var text = function (cls, t) { return h('span', { className: cls }, t); };
  // Загрузка (patterns 3.11a): ?state=loading — каркас (Sidebar / Top bar, табы, меню экрана, Action bar) живой, данные — State=Skeleton компонентов той же высоты;
  // текст без своего Skeleton — кирпич Skeleton по ширине ожидаемого текста; Stat card — Tone=Neutral, Amount — Sign=None
  var LOADING = new URLSearchParams(location.search).get('state') === 'loading';
  var sk = function (w, shape) { return h(E.Skeleton, { shape: shape, width: w }); };
  // значение факта: в загрузке — кирпич в той же строке текста (высота строки сохраняется)
  var val = function (cls, t, w) { return text(cls, LOADING ? sk(w) : t); };

  // ───────── данные с макетов ─────────
  var HASH = [14.6, 16.1, 15.2, 18.9, 17.6, 13.1, 18.3, 16.9, 17.2, 14.8, 16.2, 15.1, 11.0, 11.3, 10.1, 10.5, 7.9, 7.6, 9.4, 12.1, 7.8, 10.6, 9.3, 7.0, 10.8, 10.6, 9.1, 11.6, 8.8, 11.7, 11.3, 9.6, 12.4, 10.6, 11.1, 14.4, 13.1, 16.6, 15.7, 14.6, 13.5, 12.0, 17.6, 17.3, 17.1, 14.3, 16.8, 12.5, 12.9, 15.6, 13.7, 15.4, 15.0, 12.4, 13.9, 11.9, 11.4, 12.2, 11.9, 12.8, 13.4, 13.0, 11.6, 12.4, 11.5, 10.5, 11.2, 10.0, 10.9];
  // Реджекты — столбец примерно на каждую вторую точку: высокие ~0.45, средние ~0.25, низкие ~0.1 (как на макете, ось 0–2.0)
  var REJ = HASH.map(function (_, i) { if (i % 2) return 0; var k = (i / 2) % 3; return k === 0 ? 0.22 + ((i * 7) % 4) / 40 : k === 1 ? 0.45 + ((i * 3) % 3) / 40 : 0.08 + ((i * 5) % 3) / 40; });
  var CHART_MINUTES = HASH.map(function (_, i) { return Math.round(i * 24 * 60 / HASH.length); });
  var HOURS = CHART_MINUTES.map(function (minutes) { return String(Math.floor(minutes / 60)).padStart(2, '0') + ':00'; });
  var PERIODS = [{ value: '1d', label: '1 день' }, { value: '7d', label: '7 дней' }, { value: '30d', label: '30 дней' }];
  var METRICS = [
    { label: 'Текущий хешрейт', value: '30.15', unit: 'TH/s', icon: true },
    { label: 'Хешрейт за 1 день', value: '24.47', unit: 'TH/s', icon: true },
    { label: 'Реджекты за 1 день', value: '5.05', unit: '%' }];
  var LEGEND = [{ label: 'Хешрейт, TH/s', series: 1 }, { label: 'Реджекты, %', series: 4 }];
  var fmt = function (v, axis) { return axis === 'right' ? (v === 0 ? '0' : v.toFixed(1)) : String(v); };
  var WORKERS = [
    { id: 1, name: 'worker-1', tone: 'success', cur: '10.45', h1: '10.24', h24: '9.68', rej: '1.25' },
    { id: 2, name: 'worker-2', tone: 'success', cur: '8.00', h1: '8.60', h24: '8.75', rej: '1.20' },
    { id: 3, name: 'worker-3', tone: 'warning', cur: '10.11', h1: '9.88', h24: '10.60', rej: '1.20' },
    { id: 4, name: 'worker-4', tone: 'danger', cur: '0', h1: '0', h24: '0', rej: '2' }];
  var SUMMARY = [
    { label: 'Добыто за 20.09', value: '0.0029123', fiat: '≈ $0.00013' },
    { label: 'Прогноз на сегодня', value: '0.0029124', fiat: '≈ $0.00014' },
    { label: 'Сумма к выплате', value: '0.0039123', fiat: '≈ $0.00018' }];
  var KAS_OPTIONS = [{ value: 'kas', label: 'KAS', coin: 'kas' }, { value: 'btc', label: 'BTC', coin: 'btc' }];

  // ───────── общие блоки ─────────
  // Две строки ячейки — разметка Table cell (primary + secondary), когда ячейку собирает Table по columns.render
  var twoLines = function (p, s) { return h(F, null, h('span', { className: 'emcd-td__primary' }, p), h('span', { className: 'emcd-td__secondary' }, s)); };
  var amt = function (v, unit) { return h(E.Amount, { size: 'm', value: v, ticker: unit }); };

  function WebShell(props) {
    var tab = props.tab;
    return div('demo-web' + (props.reference ? ' demo-web--reference' : ''),
      h(E.Sidebar, {
        className: 'demo-web__sidebar', logo: text('demo-logo', 'EMCD'), language: 'RU', collapsed: props.collapsed,
        onCollapsedChange: props.reference ? undefined : function () {},
        items: [
          { label: 'Активы', icon: 'wallet', href: '#' }, { label: 'Криптокарта', icon: 'card', href: '#' },
          { label: 'Майнинг', icon: 'mining-coin', href: '#', selected: true }, { label: 'Торговля', icon: 'trend-up', href: '#' },
          { label: 'P2P', icon: 'exchange', href: '#', badge: true, badgeLabel: '0% Комиссия' },
          { label: 'Coinhold', icon: 'coinhold-coins', href: '#', badge: true, badgeLabel: '14% APY' },
          { label: 'Стейкинг', icon: 'percentage', href: '#', badge: true, badgeLabel: 'Новое', badgeTone: 'accent' },
          { label: 'Indesk', icon: 'suitcase', href: '#' }, { label: 'OnLock', icon: 'lock', href: '#' }],
        promo: h(E.PromoCard, { size: 's', title: '14% ты получил бы, если бы открыл Coinhold год назад', showMedia: true, showClose: false }),
        account: { name: 'Alexandrewang', link: 'Профиль' } }),
      h('main', { className: 'demo-web__main' },
        props.header || div('demo-web__header',
          h(E.Tabs, { size: 'page', label: 'Разделы майнинга', defaultValue: tab, className: 'demo-web__tabs',
            items: ['Дашборд', 'Воркеры', 'История', 'Настройки', 'Калькулятор', 'Watcher-link'].map(function (l) { return { value: l, label: l }; }) }),
          h(E.Button, { type: 'link', size: 'l', label: 'Подключить', disabled: props.connectDisabled, onClick: props.onConnect,
            iconLeft: h(E.Icon, { name: 'plus' }), className: 'demo-web__action' })),
        h('div', { className: 'demo-web__content', 'aria-busy': LOADING || undefined }, props.children)));
  }

  function MwShell(props) {
    return div('demo-mw',
      h(E.TopBar, { account: 'Alexandrewang', balance: '$123 456', cents: '.78' }),
      h(E.Tabs, { size: 'm', label: 'Разделы майнинга', defaultValue: props.tab, className: 'demo-mw__tabs',
        items: ['Дашборд', 'Воркеры', 'История', 'Настройки', 'Калькулятор', 'Watcher-link'].map(function (l) { return { value: l, label: l }; }) }),
      h('div', { className: 'demo-mw__content', 'aria-busy': LOADING || undefined }, props.children),
      props.bar);
  }

  function coinSelect(coins, label, more, size, stack) {
    return h(E.Select, { size: size || 'm', className: 'demo-coin-select', 'aria-label': 'Монета', defaultValue: 'all',
      leading: h(E.CoinStack, { coins: coins, size: stack || 's', count: more ? coins.length - 1 : coins.length, more: more }),
      options: [{ value: 'all', label: label }, { value: 'one', label: coins[0].toUpperCase() }] });
  }

  function chartTimeData(start, minutes) {
    var offsetFormat = new Intl.DateTimeFormat('en-US', { timeZone: historyZone, timeZoneName: 'longOffset' });
    var labels = [], dates = [], times = [];
    var origin = Date.parse(start);
    minutes.forEach(function (minute) {
      var instant = new Date(origin + minute * 60000);
      var clock = historyClock.format(instant);
      var offset = offsetFormat.formatToParts(instant).find(function (part) { return part.type === 'timeZoneName'; }).value;
      if (/^GMT(?:[+-]00:00)?$/.test(offset)) offset = 'UTC';
      labels.push(clock);
      dates.push(historyDate.format(instant));
      times.push(clock + ' · ' + offset);
    });
    return { labels: labels, dates: dates, times: times };
  }
  function chartZoneCaption() {
    return h('p', { className: 'demo-caption demo-chart__time-zone' }, 'Часовой пояс · ', h('bdi', null, historyZone));
  }
  var miningChartTime;
  function chartCard(compact) {
    miningChartTime ||= chartTimeData('2025-09-19T21:00:00Z', CHART_MINUTES);
    return h(E.ChartCard, {
      label: 'Хешрейт', className: compact ? 'demo-chart demo-chart--mw' : 'demo-chart',
      // периоды — меню (живые); показатели и легенда — Skeleton; график — Chart plot State=Skeleton (Line + Bars как Line)
      metrics: LOADING ? METRICS.map(function (m) { return { label: m.label, skeleton: true }; }) : METRICS,
      periods: PERIODS, periodSize: 'm', legend: LEGEND.map(function (l) { return LOADING ? { label: l.label, series: l.series, skeleton: true } : l; }), bottom: chartZoneCaption() },
    h(E.ChartPlot, { type: 'line-bars', state: LOADING ? 'skeleton' : 'default', ...miningChartTime, xTicks: compact ? 3 : 6,
      series: [{ name: 'Хешрейт', data: HASH, unit: 'TH/s', format: function (v) { return v.toFixed(2) + ' TH/s'; } }, { name: 'Реджекты', data: REJ, format: function (v) { return v.toFixed(2) + ' %'; } }],
      yLeft: { ticks: [0, 5, 10, 15, 20] }, yRight: { ticks: [0, 0.5, 1, 1.5, 2] }, format: fmt, height: compact ? 160 : 200, label: 'Хешрейт и реджекты за 1 день' }));
  }

  function MwChartValues() {
    var chartTime = chartTimeData('2025-09-20T06:00:00Z', [0, 60, 120, 180, 240]);
    var values = [3, -2, null, 0, 2];
    return h(MwShell, { tab: 'Дашборд' },
      h(E.PageHeader, { title: 'Дашборд', size: 'compact' }),
      h(E.ChartCard, { label: 'Отклонение хешрейта', className: 'demo-chart demo-chart--mw', bottom: chartZoneCaption(),
        metrics: [{ label: 'Последнее отклонение', value: '+2', unit: 'TH/s' }],
        legend: [{ label: 'Отклонение от плана', series: 1 }] },
        h(E.ChartPlot, { type: 'line', ...chartTime, xTicks: 5, height: 160,
          yLeft: { ticks: [-4, -2, 0, 2, 4] },
          label: 'Отклонение хешрейта по часам',
          series: [{ name: 'Отклонение', data: values, unit: 'TH/s' }] })));
  }

  // Same Expanded boundary as the generated viewport tokens (840 px at 16 px/em).
  var dashboardExpanded = matchMedia('(min-width: 52.5em)');
  function subscribeDashboardViewport(onChange) {
    dashboardExpanded.addEventListener('change', onChange);
    return function () { dashboardExpanded.removeEventListener('change', onChange); };
  }
  function dashboardIsExpanded() { return dashboardExpanded.matches; }

  function ResponsiveDashboardReference() {
    var expanded = React.useSyncExternalStore(subscribeDashboardViewport, dashboardIsExpanded);
    return h(WebShell, { tab: 'Дашборд', reference: true, collapsed: !expanded, onConnect: function () { location.search = '?connect=long'; } },
      h('section', { className: 'demo-layout-reference', 'aria-label': 'Дашборд майнинга' },
        h('div', { className: 'demo-layout-reference__cards' }, SUMMARY.map(function (metric) {
          return h(E.StatCard, { key: metric.label, label: metric.label, value: metric.value, unit: 'KAS', info: false, delta: false });
        })),
        chartCard(false)));
  }

  var FORMAT_ADDRESS = 'DEMObc1qA' + '9z8x7c6v5b4n3m2k1j0hG'.repeat(5).slice(0, 97);
  var FORMAT_NAME = 'Основная площадка северного региона с резервной линией подключения 48-A';

  function DataFormatReference({ compact }) {
    var [details, setDetails] = React.useState(false);
    var detailsId = React.useId();
    var date = new Date('2026-10-05T14:06:00Z');
    var dateLabel = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
    var timeLabel = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(date);
    var decimal = function (value, places) {
      return E.amountFormat(E.amountFromUnits(E.amountUnits(value, places), places, false));
    };
    var figures = function (value) { return h('bdi', { dir: 'ltr', className: 'demo-formats__figure' }, value); };
    function card(title, children) {
      return h(E.Card, { padding: 'm', className: 'demo-formats__card' }, h(E.SectionHeader, { title: title, level: 2 }), children);
    }
    var name = h('span', { className: 'demo-formats__name', dir: 'ltr', tabIndex: compact ? undefined : 0 }, FORMAT_NAME);

    return h('main', { className: 'demo-formats' }, h(E.PageHeader, { size: compact ? 'compact' : 'large', title: 'Форматы данных' }),
      div('demo-formats__grid',
        card('Суммы', h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: 'BTC', value: figures(decimal('1234567.12345678', 8) + '\u00a0BTC') }),
          h(E.KeyValueRow, { label: 'Стейблкоин', value: figures('−' + decimal('2345.60', 2) + '\u00a0USDT') }),
          h(E.KeyValueRow, { label: 'Эквивалент', value: figures('≈\u00a0$' + decimal('78.90', 2)) }))),
        card('Хешрейт, TH/s', h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: 'С данными', value: figures(decimal('535.15', 2)) }),
          h(E.KeyValueRow, { label: 'Отключён', value: figures(decimal('0', 2)) }),
          h(E.KeyValueRow, { label: 'Нет данных', state: 'no-data' }))),
        card('История · UTC', h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: h('bdi', { dir: 'ltr' }, dateLabel),
            value: h('time', { dateTime: date.toISOString(), dir: 'ltr', className: 'demo-formats__figure' }, timeLabel) }))),
        card('Название площадки', div('demo-formats__card',
          compact ? name : h(E.Tooltip, { text: h('bdi', { dir: 'ltr' }, FORMAT_NAME), placement: 'bottom' }, name),
          compact && h(E.Button, { type: 'link', size: 's', label: 'Детали площадки', 'aria-expanded': details,
            'aria-controls': detailsId, onClick: function () { setDetails(!details); } }),
          compact && h('div', { id: detailsId, hidden: !details }, h('bdi', { dir: 'ltr' }, FORMAT_NAME)))),
        card('Адреса', div('demo-formats__card',
          h(E.Address, { address: FORMAT_ADDRESS, format: 'short', showQR: false, label: 'В списке', copyLabel: 'Копировать адрес из списка' }),
          h(E.Address, { address: FORMAT_ADDRESS, format: 'full', showQR: false, label: 'При сверке', copyLabel: 'Копировать адрес при сверке' })))));
  }

  // ───────── Web ─────────
  function WebDashboard() {
    return h(WebShell, { tab: 'Дашборд' },
      div('demo-menu', coinSelect(['kas', 'eth'], 'KAS + 1')),
      div('demo-blocks',
        h(E.Card, { padding: 'l', className: 'demo-summary' },
          div('demo-summary__row',
            SUMMARY.map(function (s, i) {
              // как на макете: «Добыто» и «Прогноз» — пара, «Сумма к выплате» отделена разделителем
              return h(F, { key: i }, i === 2 && h(E.Divider, { orientation: 'vertical' }),
                div('demo-stat', text('demo-caption', s.label), h(E.Amount, { size: 'l', value: s.value, ticker: 'KAS', fiat: s.fiat, skeleton: LOADING })));
            }),
            h(E.SelectCompact, { label: 'Монета выплаты', options: KAS_OPTIONS, className: 'demo-summary__coin' })),
          h(E.Card, { level: 2, radius: 'inner', border: false, className: 'demo-facts' },
            div('demo-facts__row',
              div('demo-fact', h(E.Coin, { coin: 'kas', size: 's', skeleton: LOADING }), text('demo-fact__key', 'KAS'), val('demo-fact__val', '$0.07', 40), val('demo-delta demo-delta--down', '−3.61 %', 48)),
              div('demo-fact', text('demo-fact__key', 'Дневной доход'), val('demo-fact__val', '0.2243 KAS', 80), text('demo-fact__key', 'за 1 TH/s')),
              div('demo-fact', text('demo-fact__key', 'Сложность сети'), val('demo-fact__val', '61.18 P', 56), val('demo-delta demo-delta--up', '+0.23 %', 48),
                h(E.IconButton, { type: 'link', size: 's', label: 'Открыть в эксплорере', icon: h(E.Icon, { name: 'arrow-new-tab' }) })),
              div('demo-fact', text('demo-fact__key', 'Блоков до пересчёта'), val('demo-fact__val', '248', 32), val('demo-fact__key', '~1 д 11 ч 3 м', 88))))),
        div('demo-chart-row', chartCard(false), h(E.StatusSummary, { layout: 'column', offline: 9, unstable: 1, active: 40, skeleton: LOADING, className: 'demo-chart-row__summary' }))));
  }

  var WORKER_METRICS = ['535.15', '628.22', '1.16'];
  var WORKER_SNAPSHOT = Date.UTC(2026, 11, 8, 14, 2);
  var workerSummaryTime = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });

  function useWorkerSummary() {
    var scenario = new URLSearchParams(location.search).get('state');
    var [summary, setSummary] = React.useState(function () {
      if (scenario === 'zero') return { state: 'ready', data: ['0.00', WORKER_METRICS[1], WORKER_METRICS[2]] };
      if (scenario === 'no-data') return { state: 'ready', data: null };
      if (scenario === 'stale') return { state: 'ready', data: WORKER_METRICS, stale: true, updated: WORKER_SNAPSHOT };
      if (scenario === 'error' || scenario === 'offline') return { state: 'loading', data: null };
      return { state: 'ready', data: WORKER_METRICS };
    });
    var controller = React.useRef(null);
    var summaryRegion = React.useRef(null);
    React.useEffect(function () {
      if (scenario !== 'error' && scenario !== 'offline') return;
      var simulatedOffline = false;
      var seedingCache = scenario === 'offline';
      var failNextRequest = scenario === 'error';
      var retry = E.createRetry({
        online: function () { return seedingCache || (!simulatedOffline && E.isOnline()); },
        watch: function (onChange) {
          return E.watchOnline(function (online) {
            if (online) simulatedOffline = false;
            onChange(online);
          });
        },
        now: scenario === 'offline' ? function () { return WORKER_SNAPSHOT; } : Date.now,
        load: function () {
          if (failNextRequest) {
            failNextRequest = false;
            throw new Error('Demo: worker summary request failed');
          }
          if (seedingCache) return WORKER_METRICS;
          return new Promise(function (resolve) { setTimeout(function () { resolve(WORKER_METRICS); }, 400); });
        }
      });
      controller.current = retry;
      var unsubscribe = retry.subscribe(setSummary);
      if (scenario === 'offline') {
        retry.run().then(function () {
          if (controller.current !== retry || retry.state !== 'ready') return;
          seedingCache = false;
          simulatedOffline = true;
          retry.run();
        });
      } else {
        retry.run();
      }
      return function () {
        controller.current = null;
        unsubscribe();
        retry.stop();
      };
    }, [scenario]);

    var offline = summary.state === 'offline';
    var error = summary.state === 'error';
    var loading = summary.state === 'loading';
    function retrySummary() {
      summaryRegion.current.focus({ preventScroll: true });
      controller.current.retry();
    }
    return {
      offline: offline,
      loading: loading,
      region: summaryRegion,
      metricState: loading ? 'skeleton' : error || !summary.data ? 'no-data' : summary.stale ? 'stale' : 'default',
      metrics: summary.data || [],
      note: scenario === 'no-data' ? 'Показатели ещё не поступили.'
        : scenario === 'stale' ? 'Последние данные на ' + workerSummaryTime.format(summary.updated) + ' UTC.' : null,
      errorBanner: error && h(E.Suggest, {
        layout: 'strip', tone: 'danger', role: 'alert', close: false,
        title: 'Не удалось загрузить сводку по воркерам', actionType: 'tertiary', primaryLabel: 'Повторить', onPrimary: retrySummary
      }),
      offlineBanner: offline && h(E.Suggest, {
        layout: 'strip', tone: 'danger', role: 'alert', close: false, primaryAction: false,
        title: 'Нет подключения к интернету',
        description: summary.updated == null ? 'Данные обновятся, когда вернётся связь.'
          : 'Последние данные на ' + workerSummaryTime.format(summary.updated) + ' UTC. Создание групп и подключение воркеров временно недоступны.'
      })
    };
  }

  function WebWorkers() {
    var summary = useWorkerSummary();
    var selectionDemo = new URLSearchParams(location.search).get('selection') === '1';
    var selectionTable = React.useRef(null);
    var [selected, setSelected] = React.useState([]);
    var [copyNotice, setCopyNotice] = React.useState(null);
    var allSelected = selected.length === WORKERS.length;

    function clearSelection(restoreFocus) {
      setSelected([]);
      if (restoreFocus) selectionTable.current.querySelector('thead input[type="checkbox"]').focus();
    }

    async function copySelection() {
      var names = WORKERS.filter(function (row) { return selected.includes(row.id); }).map(function (row) { return row.name; });
      var tone = 'success';
      try {
        await navigator.clipboard.writeText(names.join('\n'));
      } catch {
        tone = 'danger';
      }
      setCopyNotice(function (previous) { return { tone: tone, count: names.length, version: (previous?.version || 0) + 1 }; });
    }
    var cols = [
      { key: 'name', label: 'Имя и статус', sortable: true, width: '19%', render: function (r) { return h(E.Status, { size: 'm', tone: r.tone, label: r.name }); } },
      { key: 'cur', label: 'Текущий хешрейт', sortable: true, width: '17%', render: function (r) { return amt(r.cur, 'TH/s'); } },
      { key: 'h1', label: 'Ср. хешрейт · 1 ч', sortable: true, width: '17%', render: function (r) { return amt(r.h1, 'TH/s'); } },
      { key: 'h24', label: 'Ср. хешрейт · 24 ч', sortable: true, width: '17%', render: function (r) { return amt(r.h24, 'TH/s'); } },
      { key: 'rej', label: 'Реджекты · 24 ч', sortable: true, width: '17%', render: function (r) { return amt(r.rej, '%'); } },
      { key: 'act', label: '', align: 'end', render: function () {
        return div('demo-row-actions',
          h(E.IconButton, { type: 'tertiary', size: 's', label: 'Действия', icon: h(E.Icon, { name: 'more-horizontal' }), disabled: summary.offline }),
          h(E.IconButton, { type: 'tertiary', size: 's', label: 'График', icon: h(E.Icon, { name: 'chart-bar' }) })); } }];
    var rows = WORKERS;
    if (selectionDemo) {
      rows = WORKERS.map(function (row) { return { ...row, selected: selected.includes(row.id) }; });
      cols = cols.map(function (col) { return col.width ? { ...col, width: (parseInt(col.width, 10) * 0.85) + '%' } : col; });
      cols.unshift({
        key: 'selection', width: 148,
        th: { selectAll: true, selectLabel: 'Вся страница',
          selectStatus: allSelected ? 'on' : selected.length ? 'indeterminate' : 'off',
          onSelectAll: function () { setSelected(allSelected ? [] : rows.map(function (row) { return row.id; })); } },
        render: function (row) {
          return h(E.Checkbox, {
            status: row.selected, showLabel: false, label: 'Выбрать ' + row.name,
            onChange: function (checked) {
              setSelected(function (current) {
                return checked ? [...current, row.id] : current.filter(function (id) { return id !== row.id; });
              });
            }
          });
        }
      });
    }
    return h(WebShell, { tab: 'Воркеры', connectDisabled: summary.offline },
      summary.offlineBanner,
      div('demo-menu demo-menu--split', coinSelect(['btc', 'eth'], 'Bitcoin +1'),
        h(E.Segmented, { size: 'm', label: 'Вид', items: [{ value: 'list', label: 'Список' }, { value: 'groups', label: 'Группы' }] })),
      div('demo-blocks',
        summary.errorBanner,
        h('section', { ref: summary.region, tabIndex: -1, 'aria-label': 'Сводка по воркерам', 'aria-busy': summary.loading },
          h(E.Card, { padding: 'l', className: 'demo-hashbar' },
            summary.note && text('demo-caption', summary.note),
            div('demo-hashbar__row',
              h(E.ChartMetric, { label: 'Текущий хешрейт', value: summary.metrics[0], unit: 'TH/s', state: summary.metricState }), h(E.Divider, { orientation: 'vertical' }),
              h(E.ChartMetric, { label: 'Средний за 24 часа', value: summary.metrics[1], unit: 'TH/s', state: summary.metricState }), h(E.Divider, { orientation: 'vertical' }),
              h(E.ChartMetric, { label: 'Реджекты за 24 часа', value: summary.metrics[2], unit: '%', state: summary.metricState }),
              h(E.Button, { type: 'tertiary', size: 'm', label: 'Выгрузить отчёт', iconLeft: h(E.Icon, { name: 'file-excel' }), className: 'demo-push' })))),
        h(E.Card, { padding: 'l', className: 'demo-list-card',
          onKeyDown: selectionDemo ? function (e) {
            if (e.key === 'Escape' && e.target.matches('input[type="checkbox"]') && selected.length) {
              e.preventDefault();
              clearSelection(false);
            }
          } : undefined },
          div('demo-tabs-row',
            h(E.Tabs, { size: 'l', label: 'Статус воркеров', className: 'demo-grow', items: [
              { value: 'all', label: 'Все воркеры', counter: 4 },
              { value: 'on', label: 'Активные', counter: 2, statusDot: true, statusTone: 'success' },
              { value: 'unst', label: 'Нестабильные', counter: 1, statusDot: true, statusTone: 'warning' },
              { value: 'off', label: 'Отключённые', counter: 1, statusDot: true, statusTone: 'danger' }] }),
            h(E.Button, { type: 'link', size: 'l', label: 'Создать группу', iconLeft: h(E.Icon, { name: 'folder-add' }), disabled: summary.offline })),
          h(E.Search, { size: 'm', text: 'Поиск воркеров' }),
          h('div', { ref: selectionTable },
            h(E.Table, { label: 'Воркеры', density: 'regular', columns: cols, rows: rows, defaultSort: { key: 'name', dir: 'descending' } }))),
        selected.length > 0 && h(E.BulkActionBar, {
          className: 'demo-workers-bulk', label: 'Выбрано ' + selected.length + ' из ' + rows.length + ' на странице',
          actions: [{ label: 'Скопировать имена', onClick: copySelection }],
          onClear: function () { clearSelection(true); }
        }),
        copyNotice && h(E.Toast, { key: copyNotice.version, tone: copyNotice.tone, className: 'demo-workers-notice',
          title: copyNotice.tone === 'success' ? 'Скопировано имён: ' + copyNotice.count : 'Не удалось скопировать имена' })));
  }

  // The history fixture models an account preference independently of the browser zone.
  function demoAccountTimeZone() {
    var zone = new URLSearchParams(location.search).get('accountZone');
    if (zone) {
      try { return new Intl.DateTimeFormat('ru-RU', { timeZone: zone }).resolvedOptions().timeZone; }
      catch (error) { if (!(error instanceof RangeError)) throw error; }
    }
    return 'Europe/Moscow';
  }
  var historyZone = demoAccountTimeZone();
  var historyDate = new Intl.DateTimeFormat('ru-RU', { timeZone: historyZone, day: '2-digit', month: '2-digit', year: 'numeric' });
  var historyClock = new Intl.DateTimeFormat('ru-RU', { timeZone: historyZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  var historyDayKey = new Intl.DateTimeFormat('sv-SE', { timeZone: historyZone, day: '2-digit', month: '2-digit', year: 'numeric' });
  var historyDay = new Intl.DateTimeFormat('ru-RU', { timeZone: historyZone, day: 'numeric', month: 'long' });
  var historyDayWithYear = new Intl.DateTimeFormat('ru-RU', { timeZone: historyZone, day: 'numeric', month: 'long', year: 'numeric' });
  function historyZoneLabel() {
    return h('span', { className: 'demo-history-zone-label' }, 'Часовой пояс · ', h('bdi', { dir: 'ltr' }, historyZone));
  }
  function WebHistoryPeriod() {
    var [today, setToday] = React.useState(function () { return historyDayKey.format(new Date()); });
    return h(E.DateRangeField, { label: 'Период', className: 'demo-filters__period', hint: historyZoneLabel(),
      onOpen: function () { setToday(historyDayKey.format(new Date())); },
      panel: { hint: historyZoneLabel(), today: today, max: today } });
  }
  function historyTime(timestamp, withDate = false) {
    var instant = new Date(timestamp);
    var clock = historyClock.format(instant);
    return h('time', { dateTime: timestamp, dir: 'ltr' }, withDate ? historyDate.format(instant) + ', ' + clock : clock);
  }
  function CompactOperationDetails({ operation, open, onClose }) {
    var tx = operation?.transaction;
    var payout = tx?.content === 'payout';
    return h(E.Sheet, { open: open, title: payout ? 'Детали выплаты' : 'Детали начисления', onClose: onClose },
      operation && h('dl', { className: 'emcd-kv-list' },
        h(E.KeyValueRow, { label: payout ? 'Получатель' : 'Тип начисления', value: tx.label }),
        h(E.KeyValueRow, { label: 'Дата и время', value: historyTime(operation.timestamp, true) }),
        h(E.KeyValueRow, { label: 'Часовой пояс', value: h('bdi', { dir: 'ltr' }, historyZone) }),
        h(E.KeyValueRow, { label: 'Сумма', value: tx.value + '\u00a0' + tx.ticker })));
  }
  function CompactHistoryList({ rows, label = 'Операции', className }) {
    var [details, setDetails] = React.useState({ operation: null, open: false });
    var groups = new Map();
    var currentYear = historyDayKey.format(new Date()).slice(0, 4);
    rows.forEach(function (row) {
      var day = historyDayKey.format(new Date(row.timestamp));
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day).push(row);
    });
    return h('section', { className: 'demo-compact-history', 'aria-label': label },
      h('p', { className: 'demo-caption demo-history-zone' }, 'Часовой пояс · ', h('bdi', null, historyZone)),
      div(className, [...groups].map(function ([day, group]) {
        var headingFormat = day.slice(0, 4) === currentYear ? historyDay : historyDayWithYear;
        return h('section', { key: day, 'data-history-date': day, className: 'demo-history-day' },
          h(E.SectionHeader, { title: headingFormat.format(new Date(group[0].timestamp)), size: 's', level: 2 }),
          group.map(function (row) {
            return h(E.Transaction, { key: row.timestamp, ...row.transaction, description: historyTime(row.timestamp),
              onClick: function () { setDetails({ operation: row, open: true }); } });
          }));
      })),
      h(CompactOperationDetails, { ...details, onClose: function () {
        setDetails(function (current) { return { ...current, open: false }; });
      } }));
  }
  function compactHistoryRoute(path, params) {
    var url = new URL(path, location.href);
    var zone = new URLSearchParams(location.search).get('accountZone');
    if (zone) url.searchParams.set('accountZone', zone);
    for (var [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
    return url.href;
  }
  var historyDateColumn = {
    key: 'date', label: 'Дата и время · ' + historyZone, width: '24%',
    render: function (r) {
      var instant = new Date(r.timestamp);
      return h('time', { dateTime: r.timestamp, dir: 'ltr' }, twoLines(historyDate.format(instant), historyClock.format(instant)));
    }
  };
  var HISTORY = [
    ['2025-10-12T23:37:00Z', 'ltc', '0.00143210', 'LTC', '≈ $64.05', 'PPS+', '29.25 MH/s'],
    ['2025-09-12T07:32:00Z', 'ltc', '0.00139567', 'LTC', '≈ $62.89', 'PPS+', '29.25 MH/s'],
    ['2025-08-12T07:28:00Z', 'ltc', '0.00135678', 'LTC', '≈ $61.75', 'PPS+', '29.25 MH/s'],
    ['2025-07-12T07:24:00Z', 'ltc', '0.00132549', 'LTC', '≈ $60.15', 'PPS+', '29.25 MH/s'],
    ['2025-03-02T07:16:00Z', 'doge', '0.00127012', 'DOGE', '≈ $57.87', 'PPLNS', '25.00 MH/s']].map(function (r, i) {
    return { id: i, timestamp: r[0], coin: r[1], value: r[2], ticker: r[3], fiat: r[4], type: r[5], hash: r[6] };
  });
  function WebHistory() {
    var cols = [
      historyDateColumn,
      { key: 'value', label: 'Сумма', width: '24%', render: function (r) { return div('demo-amount-cell', h(E.Coin, { coin: r.coin, size: 's' }), h(E.Amount, { size: 'm', value: r.value, ticker: r.ticker, fiat: r.fiat })); } },
      { key: 'type', label: 'Тип', width: '22%', render: function (r) { return text('demo-two__p', r.type); } },
      { key: 'hash', label: 'Ср. хешрейт', render: function (r) { return text('demo-two__p', r.hash); } },
      { key: 'more', label: '', align: 'end', width: 56, render: function () { return h(E.IconButton, { type: 'tertiary', size: 'xs', label: 'Подробнее', icon: h(E.Icon, { name: 'chevron-down' }) }); } }];
    var coinRow = function (coin, val, fiat) {
      return h(E.ListItem, { size: 'm', inset: false, showDescription: false, leading: h(E.Coin, { coin: coin, size: 'm' }), label: val, trailing: text('demo-muted', fiat) });
    };
    return h(WebShell, { tab: 'История' },
      div('demo-menu demo-menu--split', coinSelect(['ltc', 'eth', 'x'], 'Litecoin + 6', '6'),
        h(E.Segmented, { size: 'm', label: 'Вид истории', className: 'demo-seg-wide', items: [{ value: 'acc', label: 'Начисления' }, { value: 'pay', label: 'Выплаты' }] })),
      div('demo-blocks',
        div('demo-filters',
          h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Монеты', options: [{ value: 'all', label: 'Все монеты' }, { value: 'ltc', label: 'LTC' }, { value: 'doge', label: 'DOGE' }], defaultValue: 'all', className: 'demo-filters__net' }),
          h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Тип начислений', options: [{ value: 'all', label: 'Все начисления' }, { value: 'pps', label: 'PPS+' }, { value: 'pplns', label: 'PPLNS' }], defaultValue: 'all', className: 'demo-filters__net' }),
          h(WebHistoryPeriod),
          h(E.Button, { type: 'tertiary', size: 'm', label: 'Выгрузить', iconLeft: h(E.Icon, { name: 'file-excel' }), className: 'demo-filters__btn' })),
        div('demo-history',
          h(E.Card, { padding: 'l', className: 'demo-history__total' },
            h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Начисления ежедневно с 15:00 до 16:00', primaryAction: false, close: false }),
            div('demo-total', h(E.Amount, { size: 'l', value: '$12 457.89' }), text('demo-caption demo-caption--md', 'Всего начислено')),
            h(E.Divider, null),
            div('demo-group', text('demo-caption demo-caption--md', 'PPS+'), div('emcd-list', coinRow('ltc', '8.9012 LTC', '≈ $78.90'))),
            div('demo-group', text('demo-caption demo-caption--md', 'PPLNS'),
              div('emcd-list', coinRow('doge', '9.0123 DOGE', '≈ $34.56'), coinRow('bel', '123.4567 BEL', '≈ $90.12'), coinRow('lky', '67.8901 LKY', '≈ $89.01'), coinRow('pep', '789.0123 PEP', '≈ $45.67')))),
          h(E.Card, { padding: 'l', className: 'demo-history__table' },
            h(E.Table, { label: 'Начисления', density: 'regular', columns: cols, rows: HISTORY })))));
  }

  // ───────── мобильный веб ─────────
  function MwDashboard({ toastControl }) {
    return h(MwShell, { tab: 'Дашборд' },
      toastControl,
      coinSelect(['kas', 'eth'], 'KAS + 1', null, 'l', 'm'),
      div('demo-mw-actions',
        h(E.Button, { type: 'tertiary', size: 'l', label: 'Подключить', iconLeft: h(E.Icon, { name: 'plus' }), className: 'demo-grow' }),
        h(E.IconButton, { type: 'tertiary', size: 'l', label: 'Помощь', icon: h(E.Icon, { name: 'question' }) }),
        h(E.IconButton, { type: 'tertiary', size: 'l', label: 'Telegram-бот', icon: h(E.Icon, { name: 'send' }) })),
      h(E.PromoCard, { size: 'm', tone: 'accent', align: 'center', showBadge: true, title: 'Мониторинг', description: 'Следи за площадками, оборудованием и процессами в одном месте', actionLabel: 'Перейти к Мониторингу' }),
      h(E.Card, { padding: 'l', border: false, className: 'demo-mw-summary' },
        h(E.SelectCompact, { label: 'Монета выплаты', options: KAS_OPTIONS, className: 'demo-mw-summary__coin' }),
        SUMMARY.map(function (s, i) { return div('demo-stat', text('demo-caption demo-caption--md', s.label), h(E.Amount, { key: i, size: 'l', value: s.value, ticker: 'KAS', fiat: s.fiat, skeleton: LOADING })); })),
      h(E.Card, { padding: 's', border: false, className: 'demo-mw-facts' },
        h(E.ListItem, { size: 'm', showDescription: false, divider: true, leading: h(E.Coin, { coin: 'kas', size: 'l', skeleton: LOADING }), label: 'KAS',
          trailing: div('demo-two demo-two--end', val('demo-two__p', '$0.07', 40), val('demo-delta demo-delta--down', '−3.61 %', 48)) }),
        h(E.ListItem, { size: 'm', showDescription: false, divider: true, label: 'Дневной доход', trailing: div('demo-two demo-two--end', val('demo-two__p', '0.2243 KAS', 80), text('demo-two__s', 'за 1 TH/s')) }),
        h(E.ListItem, { size: 'm', showDescription: false, divider: true, label: 'Сложность сети', trailing: div('demo-fact',
          h(E.IconButton, { type: 'link', size: 's', label: 'Открыть в эксплорере', icon: h(E.Icon, { name: 'arrow-new-tab' }) }),
          div('demo-two demo-two--end', val('demo-two__p', '61.18 P', 56), val('demo-delta demo-delta--up', '+0.23 %', 48))) }),
        h(E.ListItem, { size: 'm', showDescription: false, label: 'Блоков до пересчёта', trailing: div('demo-two demo-two--end', val('demo-two__p', '248', 32), val('demo-two__s', '~1 д 11 ч 3 м', 88)) })),
      chartCard(true),
      h(E.Card, { padding: 'l', border: false }, h(E.StatusSummary, { layout: 'row', offline: 9, unstable: 1, active: 40, skeleton: LOADING })),
      h(E.PromoCarousel, { slides: [
        h(E.PromoCard, { key: 1, size: 'm', title: 'Забусти свой майнинг с нашей прошивкой', showMedia: true, showClose: false, showDescription: false }),
        h(E.PromoCard, { key: 2, size: 'm', title: 'Coinhold — до 14% годовых', showMedia: true, showClose: false, showDescription: false }),
        h(E.PromoCard, { key: 3, size: 'm', title: 'Калькулятор доходности', showMedia: true, showClose: false, showDescription: false })] }));
  }

  function useGroupCreation(app) {
    var [open, setOpen] = React.useState(false);
    var [groups, setGroups] = React.useState([]);
    var [notice, setNotice] = React.useState(null);
    var trigger = React.useRef(null);
    var restoreFocus = React.useRef(false);
    React.useLayoutEffect(function () {
      if (!open && restoreFocus.current) {
        restoreFocus.current = false;
        trigger.current?.focus();
      }
    }, [open]);
    function close() {
      restoreFocus.current = true;
      setOpen(false);
    }
    var available = WORKERS.filter(function (worker) {
      return !groups.some(function (group) { return group.workers.includes(worker.id); });
    });
    return {
      action: { ref: trigger, label: 'Создать группу', iconLeft: 'folder-add', onClick: function () { setNotice(null); setOpen(true); } },
      flow: open && h(CompactGroupForm, { app: app, available: available, onClose: close,
        onCreate: function (name, workers) {
          setGroups(function (previous) { return previous.concat({ name: name, workers: workers }); });
          setNotice('Группа «' + name + '» создана');
          close();
        } }),
      results: groups.length > 0 && h('section', { 'aria-label': 'Созданные группы', className: 'demo-worker-groups' },
        groups.map(function (group, i) {
          return h(E.Card, { key: i, padding: 'l' }, h(E.SectionHeader, { title: group.name, level: 2 }),
            WORKERS.filter(function (worker) { return group.workers.includes(worker.id); }).map(function (worker) {
              return h(E.ListItem, { key: worker.id, size: 'm', label: worker.name, description: worker.cur + ' TH/s' });
            }));
        })),
      toast: notice && h(E.Toast, { layout: app ? 'informer' : 'card', tone: 'success', title: notice,
        className: 'demo-platform-toast' + (app ? ' demo-platform-toast--app' : ''), onClose: function () { setNotice(null); } })
    };
  }

  function CompactGroupForm({ app, available, onClose, onCreate }) {
    var [name, setName] = React.useState('');
    var [workers, setWorkers] = React.useState([]);
    var [showWorkers, setShowWorkers] = React.useState(false);
    var [confirm, setConfirm] = React.useState(false);
    var heading = React.useRef(null);
    var formId = React.useId();
    var workersId = React.useId();
    React.useLayoutEffect(function () { heading.current?.focus(); }, []);
    function back() {
      if (name.trim() || workers.length) setConfirm(true);
      else onClose();
    }
    function submit(event) {
      event.preventDefault();
      if (name.trim() && !confirm) onCreate(name.trim(), workers);
    }
    var body = h('form', { id: formId, onSubmit: submit, className: 'demo-worker-group__form' },
      h('p', { className: 'demo-caption demo-caption--md' }, 'Воркер может находиться только в одной группе одновременно'),
      h(E.Input, { size: 'm', label: 'Название группы', labelPosition: 'above', value: name, maxLength: 60, required: true,
        placeholder: 'Например, «Дачный посёлок»', onChange: function (event) { setName(event.target.value); } }),
      h(E.Button, { type: 'secondary', size: 'l', label: 'Добавить воркеры', iconLeft: h(E.Icon, { name: 'plus' }),
        'aria-expanded': showWorkers, 'aria-controls': workersId, onClick: function () { setShowWorkers(!showWorkers); } }),
      h('div', { id: workersId, hidden: !showWorkers }, available.length ? h('fieldset', { className: 'demo-worker-group__workers' },
        h('legend', null, 'Доступные воркеры'), available.map(function (worker) {
          var selected = workers.includes(worker.id);
          return h(E.Checkbox, { key: worker.id, label: worker.name, status: selected ? 'on' : 'off',
            onChange: function () { setWorkers(function (previous) {
              return selected ? previous.filter(function (id) { return id !== worker.id; }) : previous.concat(worker.id);
            }); } });
        })) : h('p', { className: 'demo-caption demo-caption--md' }, 'Все воркеры уже в группах')));
    var bar = h(E.ActionBar, { actions: [{ label: 'Создать группу', htmlType: 'submit', form: formId, disabled: !name.trim(), size: app ? 'l' : 'm' }] });
    var title = h('span', { ref: heading, tabIndex: -1 }, 'Новая группа');
    return h(F, null, app ? h(AppInner, { title: title, onBack: back, bar: bar }, body)
      : h('main', { className: 'demo-worker-group' }, h(E.TopBar, { level: 'inner', title: title, onBack: back }), body, bar),
      h(E.Sheet, { open: confirm, title: 'Выйти без сохранения?', onClose: function () { setConfirm(false); }, footer: [
        h(E.Button, { key: 'stay', type: 'secondary', label: 'Остаться', onClick: function () { setConfirm(false); } }),
        h(E.Button, { key: 'leave', type: 'secondary', tone: 'danger', label: 'Выйти', onClick: onClose })
      ] }, 'Название и выбранные воркеры будут сброшены.'));
  }

  function MwWorkerRetry({ scope }) {
    var [request, setRequest] = React.useState('loading');
    var controller = React.useRef(null);
    var target = React.useRef(null);
    var page = scope === 'page';
    var workers = WORKERS.slice(0, 3);

    React.useEffect(function () {
      var retry = E.createRetry({
        load: function ({ attempt }) {
          if (attempt === 1) throw new Error('Demo: worker request failed');
          return new Promise(function (resolve) { setTimeout(resolve, 450); });
        }
      });
      controller.current = retry;
      var unsubscribe = retry.subscribe(function (next) { setRequest(next.state); });
      retry.run();
      return function () { unsubscribe(); retry.stop(); };
    }, []);

    function retry() {
      target.current.focus({ preventScroll: true });
      controller.current.retry();
    }

    var ready = request === 'ready';
    var loading = request === 'loading';
    var onlineError = request === 'error';
    var list = (!page || ready) && h(E.Card, { padding: 's' },
      h('ul', { className: 'emcd-list demo-worker-state__list', 'aria-label': 'Воркеры' },
        workers.map(function (worker, i) {
          var affected = !page && i === 1;
          return h('li', { key: worker.id, ref: affected ? target : undefined,
            tabIndex: affected ? -1 : undefined, 'aria-busy': affected && loading || undefined,
          }, h(E.ListItem, { size: 'm', as: 'div', label: worker.name, divider: i < workers.length - 1,
            description: !affected ? worker.cur + ' TH/s' : h('span', { role: 'status' },
              ready ? worker.cur + ' TH/s' : loading ? 'Загрузка хешрейта'
                : onlineError ? 'Не удалось загрузить хешрейт' : 'Хешрейт недоступен'),
            trailing: affected && onlineError && h(E.Button, { size: 'l', type: 'link', label: 'Повторить',
              className: 'demo-worker-state__retry',
              'aria-label': 'Повторить загрузку хешрейта ' + worker.name, onClick: retry }) }));
        })));
    return h(MwShell, { tab: 'Воркеры' },
      h('section', { className: 'demo-worker-state', ref: page ? target : undefined,
        tabIndex: page ? -1 : undefined, 'aria-label': 'Список воркеров', 'aria-busy': page && loading || undefined },
        h(E.PageHeader, { title: 'Воркеры', size: 'compact' }),
        request === 'offline' && h(E.Suggest, { layout: 'strip', tone: 'danger', role: 'alert', close: false, primaryAction: false,
          title: 'Нет подключения к интернету', description: 'Загрузка продолжится после восстановления сети.' }),
        page && onlineError && h(E.Suggest, { layout: 'strip', tone: 'danger', role: 'alert', close: false,
          title: 'Не удалось загрузить список воркеров', primaryLabel: 'Повторить', onPrimary: retry }),
        page && loading && h('p', { role: 'status', className: 'demo-caption' }, 'Загрузка списка воркеров'),
        list));
  }

  function MwWorkerActions() {
    var [selected, setSelected] = React.useState([]);
    var [overlay, setOverlay] = React.useState(null);
    var sample = WORKERS.slice(0, 3);
    function show(kind, worker) { setOverlay({ kind: kind, worker: worker }); }
    function close() { setOverlay(null); }

    return h(MwShell, { tab: 'Воркеры' },
      h('main', { className: 'demo-worker-actions' },
        h(E.PageHeader, { title: 'Воркеры', size: 'compact' }),
        h('p', { role: 'status', className: 'demo-caption demo-worker-actions__count' }, selected.length ? 'Выбрано: ' + selected.length : ''),
        h('ul', { className: 'emcd-list demo-worker-actions__list', 'aria-label': 'Воркеры' }, sample.map(function (worker) {
          var checked = selected.includes(worker.id);
          return h(E.ListItem, { key: worker.id, as: 'li', size: 'm', divider: true,
            className: 'demo-worker-actions__row' + (checked ? ' demo-worker-actions__row--selected' : ''),
            leading: h(E.Checkbox, { label: 'Выбрать ' + worker.name, showLabel: false, status: checked ? 'on' : 'off',
              className: 'demo-worker-actions__check', onChange: function (value) {
                setSelected(function (previous) {
                  return value ? previous.concat(worker.id) : previous.filter(function (id) { return id !== worker.id; });
                });
              } }),
            label: h('button', { type: 'button', className: 'demo-worker-actions__details', 'aria-label': 'Открыть детали ' + worker.name,
              'aria-haspopup': 'dialog', onClick: function () { show('details', worker); } }, worker.name),
            description: worker.cur + ' TH/s',
            trailing: h(E.IconButton, { type: 'link', size: 'm', icon: h(E.Icon, { name: 'more-horizontal' }), label: 'Действия ' + worker.name,
              'aria-haspopup': 'dialog', className: 'demo-worker-actions__more', onClick: function () { show('actions', worker); } }) });
        }))),
      h(E.Sheet, { open: !!overlay, title: overlay?.kind === 'details' ? 'Детали воркера' : 'Действия воркера', onClose: close },
        overlay?.kind === 'details' && h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: 'Имя', value: overlay.worker.name }),
          h(E.KeyValueRow, { label: 'Текущий хешрейт', value: overlay.worker.cur + ' TH/s' })),
        overlay?.kind === 'actions' && h(E.Address, { key: overlay.worker.id, format: 'full', address: overlay.worker.name, label: 'Имя воркера',
          showQR: false, copyLabel: 'Копировать имя', copiedText: 'Имя скопировано' })));
  }

  function MwWorkers() {
    var summary = useWorkerSummary();
    var creation = useGroupCreation(false);
    var cols = [
      { key: 'name', label: 'Воркер', sortable: true, width: '27%', render: function (r) { return h(E.Status, { size: 'm', tone: r.tone, label: r.name }); } },
      { key: 'cur', label: 'Хешрейт', sortable: true, width: '27%', render: function (r) { return h(E.Amount, { size: 'm', value: r.cur, ticker: 'TH/s' }); } },
      { key: 'h24', label: '24ч', sortable: true, width: '24%', render: function (r) { return h(E.Amount, { size: 'm', value: r.h24, ticker: 'TH/s' }); } },
      { key: 'rej', label: 'Реджекты', sortable: true, render: function (r) { return h(E.Amount, { size: 'm', value: r.rej, ticker: '%' }); } }];
    if (creation.flow) return creation.flow;
    return h(F, null, h(MwShell, { tab: 'Воркеры', bar: h(E.ActionBar, { actions: [
      { label: 'Подключить', iconLeft: 'plus', disabled: summary.offline },
      { ...creation.action, disabled: summary.offline }
    ] }) },
      summary.offlineBanner,
      div('demo-mw-row demo-mw-row--labelled', h(E.Select, { size: 'l', labelPosition: 'on-border', label: 'Монета', defaultValue: 'btc', className: 'demo-grow',
        leading: h(E.CoinStack, { coins: ['btc', 'eth'], size: 's' }), options: [{ value: 'btc', label: 'Bitcoin +1' }, { value: 'one', label: 'BTC' }] }),
        h(E.IconButton, { type: 'tertiary', size: 'l', label: 'Выгрузить отчёт', icon: h(E.Icon, { name: 'file-excel' }) })),
      summary.errorBanner,
      h('section', { ref: summary.region, tabIndex: -1, 'aria-label': 'Сводка по воркерам', 'aria-busy': summary.loading },
        h(E.Card, { padding: 'l', border: false },
          summary.note && text('demo-caption', summary.note),
          h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { leader: true, label: 'Текущий хешрейт', value: summary.metrics[0] + ' TH/s', state: summary.metricState }),
          h(E.KeyValueRow, { leader: true, label: 'Хешрейт за 24 часа', value: summary.metrics[1] + ' TH/s', state: summary.metricState }),
          h(E.KeyValueRow, { leader: true, label: 'Реджекты за 1 ч', value: summary.metrics[2] + ' %', state: summary.metricState })))),
      div('demo-mw-row', h(E.Search, { size: 'm', label: 'Поиск воркеров', text: 'Поиск воркеров', className: 'demo-grow' }),
        h(E.Segmented, { size: 'm', label: 'Вид', items: [
          { value: 'list', label: 'Список', showLabel: false, icon: h(E.Icon, { name: 'list' }) },
          { value: 'groups', label: 'Группы', showLabel: false, icon: h(E.Icon, { name: 'folder' }) }] })),
      div('demo-chips',
        h(E.Chip, { size: 's', label: 'Все', metaText: '20', selected: true }),
        h(E.Chip, { size: 's', label: 'Активные', metaText: '14', statusDot: true, statusTone: 'success' }),
        h(E.Chip, { size: 's', label: 'Нестабильные', metaText: '5', statusDot: true, statusTone: 'warning' }),
        h(E.Chip, { size: 's', label: 'Отключённые', metaText: '1', statusDot: true, statusTone: 'danger' })),
      creation.results,
      h(E.Table, { label: 'Воркеры', density: 'compact', columns: cols, rows: WORKERS, className: 'demo-mw-table', defaultSort: { key: 'name', dir: 'descending' } })), creation.toast);
  }

  var HISTORY_PERIOD_LIMITS = { min: '2026-10-05', max: '2026-10-20', maxDays: 7 };
  var HISTORY_PERIOD_ROWS = ['2026-10-20T01:38:00Z', '2026-10-19T08:38:00Z', '2026-10-18T08:38:00Z', '2026-10-16T08:38:00Z',
    '2026-10-14T08:38:00Z', '2026-10-12T08:38:00Z', '2026-10-09T08:38:00Z'];
  function compactAccrualRows(timestamps, ticker, divider = false) {
    return timestamps.map(function (timestamp) {
      return { timestamp: timestamp, transaction: { content: 'accrual', label: 'PPLNS начисление',
        value: '0.00004480', ticker: ticker, fiat: '≈ $62.89', divider: divider } };
    });
  }

  function MwHistoryPeriod() {
    var sheetZoneId = React.useId();
    var [period, setPeriod] = React.useState(function () {
      var params = new URLSearchParams(location.search);
      var saved = { from: params.get('from'), to: params.get('to') };
      return E.dateRangeCheck(saved, HISTORY_PERIOD_LIMITS).ok ? saved : null;
    });
    var [open, setOpen] = React.useState(false);
    var today = HISTORY_PERIOD_LIMITS.max;
    var rows = compactAccrualRows(HISTORY_PERIOD_ROWS.filter(function (timestamp) {
      var day = historyDayKey.format(new Date(timestamp));
      return !period || (day >= period.from && day <= period.to);
    }), 'ETC');
    var shortFormat = new Intl.DateTimeFormat('ru', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' });
    function shortDate(date) { return date ? shortFormat.format(new Date(date)) : undefined; }
    function apply(range) {
      if (range && !E.dateRangeCheck(range, HISTORY_PERIOD_LIMITS).ok) return;
      var url = new URL(location.href);
      for (var key of ['from', 'to']) {
        if (range) url.searchParams.set(key, range[key]);
        else url.searchParams.delete(key);
      }
      history.replaceState(history.state, '', url);
      setPeriod(range);
      setOpen(false);
    }

    return h(MwShell, { tab: 'История' },
      h('main', { className: 'demo-history-period' },
        h(E.PageHeader, { title: 'История начислений', size: 'compact' }),
        h(E.DateRangeField, { label: 'Период', 'aria-label': 'Период', 'aria-expanded': open, labelPosition: 'above',
          hint: h(F, null, 'До 7 дней · ', historyZoneLabel()),
          from: shortDate(period?.from), to: shortDate(period?.to), onOpen: function () { setOpen(true); } }),
        h('div', { role: 'status', className: 'emcd-sr' }, 'Записей: ' + rows.length),
        h(CompactHistoryList, { rows: rows, label: 'Начисления', className: 'demo-history-period__rows' }),
        !rows.length && h(E.EmptyState, { title: 'За выбранный период нет начислений', showActions: false, showIllustration: false })),
      h(E.Sheet, { open: open, title: 'Выбор периода', 'aria-describedby': open ? sheetZoneId : undefined, onClose: function () { setOpen(false); } },
        open && h(F, null,
          h('p', { id: sheetZoneId, className: 'demo-caption demo-history-zone' }, historyZoneLabel()),
          h(E.DateRangePanel, { role: 'group', label: 'Календарь начислений', className: 'demo-history-period__panel',
            presets: false, months: 1, today: today, ...HISTORY_PERIOD_LIMITS, defaultValue: period,
            applyOnSelect: true, onApply: apply, onReset: function () { apply(null); } }))));
  }

  var COMPACT_DECEMBER_TIMES = ['2025-12-20T01:38:00Z', '2025-12-19T08:38:00Z', '2025-12-18T08:38:00Z',
    '2025-12-17T08:38:00Z', '2025-12-16T08:38:00Z'];
  function MwHistory() {
    var rows = compactAccrualRows(COMPACT_DECEMBER_TIMES, 'ETC', true);
    return h(MwShell, { tab: 'История', bar: h(E.ActionBar, { badge: true, actions: [{ label: 'Фильтры', iconLeft: 'tuning' }, { label: 'Выгрузить', iconLeft: 'file-excel' }] }) },
      h(E.Segmented, { size: 'm', block: true, label: 'Вид истории', items: [{ value: 'acc', label: 'Начисления' }, { value: 'pay', label: 'Выплаты' }] }),
      h(E.Card, { padding: 'l', border: false, className: 'demo-mw-total' },
        coinSelect(['ltc', 'eth', 'x'], 'Litecoin + 6', '6', 'l'),
        div('demo-mw-total__row',
          div('demo-stat', h(E.Amount, { size: 'l', value: '≈ $35 534.55' }), text('demo-caption demo-caption--md', 'Сумма всех выплат')),
          h(E.CoinStack, { coins: ['ltc', 'eth', 'x'], size: 's', count: 2, more: '6' }),
          h(E.Icon, { name: 'chevron-right', className: 'demo-muted' })),
        h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Выплачиваем ежедневно с 14:00 до 18:00', primaryAction: false, close: false })),
      h(CompactHistoryList, { rows: rows, label: 'Начисления', className: 'demo-mw-list' }));
  }

  // ───────── Калькулятор доходности (patterns 3.10a) ─────────
  var CALC_FIELDS = [
    { key: 'hash', label: 'Твой хешрейт', value: '100', unit: 'TH/s' }, { key: 'fee', label: 'Комиссия', value: '1.5', unit: '%' },
    { key: 'power', label: 'Энергопотребление всех устройств', value: '10', unit: 'кВт·ч' }, { key: 'price', label: 'Цена за кВт·ч', value: '1.5', unit: '$' }];
  var CALC_PERIODS = ['1 день', '7 дней', '30 дней', '90 дней', '180 дней', '360 дней'];
  var CALC_SHARES = ['25 %', '50 %', '75 %', '100 %'];
  var CALC_COINS = [
    { coin: 'ltc', value: '537.4296', ticker: 'LTC', fiat: '≈ $50 384.85', mwFiat: '≈ $48 255.72', scheme: 'PPS' },
    { coin: 'doge', value: '1 778 773.453', ticker: 'DOGE', fiat: '≈ $302 391.48', scheme: 'PPLNS' },
    { coin: 'bel', value: '3 738.632399', ticker: 'BEL', fiat: '≈ $635.56', scheme: 'PPLNS' },
    { coin: 'lky', value: '1 503.3672', ticker: 'LKY', fiat: '≈ $255.57', scheme: 'PPLNS' },
    { coin: 'pep', value: '5 036 284.45', ticker: 'PEP', fiat: '≈ $1 007.25', scheme: 'PPLNS' }];
  var CALC_COIN_OPTIONS = [{ value: 'ltc', label: 'LTC +5', coin: 'ltc' }, { value: 'doge', label: 'DOGE', coin: 'doge' }];
  var calcField = function (f, size) {
    return h(E.Input, { key: f.key, size: size || 'm', label: f.label, defaultValue: f.value, inputMode: 'decimal', trailing: text('demo-unit', f.unit), className: 'demo-calc-field demo-calc-field--' + f.key });
  };
  // ряд Chip M — выбор одного (aria-pressed); неуправляемый в прототипе — состояние в странице
  function ChipRow(props) {
    var st = React.useState(props.selected);
    return h('div', { className: 'demo-chip-row' + (props.className ? ' ' + props.className : ''), role: 'group', 'aria-label': props.label },
      props.items.map(function (l) { return h(E.Chip, { key: l, size: 'm', label: l, selected: st[0] === l, onClick: function () { st[1](l); } }); }));
  }
  // тон Progress — по порядку (первый — accent, второй — success), как на макетах Web и мобильного
  var forecast = function (label, tone, pct, value, fiat) {
    return div('demo-forecast',
      h(E.Progress, { size: 's', tone: tone, percent: pct, label: label, showLabel: false }),
      div('demo-forecast__row', text('demo-caption', label), h(E.Amount, { size: 's', align: 'end', value: value, ticker: 'LTC', fiat: fiat, className: 'demo-push' })));
  };
  function coinholdCard(mobile) {
    var mining = ['Майнинг', '537.4296', '≈ $48 255.72'], plus = ['Майнинг + Coinhold', '561.166074', '≈ $50 384.85'];
    var forecasts = (mobile ? [plus, mining] : [mining, plus]).map(function (f, i) { return h(F, { key: i }, forecast(f[0], i ? 'success' : 'accent', i ? 60 : (mobile ? 60 : 59), f[1], f[2])); });
    return h(E.Card, { level: mobile ? 1 : 2, padding: 'l', border: false, ambientLight: true, className: 'demo-coinhold' + (mobile ? ' demo-coinhold--mw' : '') },
      h(E.SectionHeader, { size: 'm', title: 'Переводить на Coinhold', caption: mobile ? undefined : 'Ещё больше дохода с намайненных монет',
        trailing: h(E.Toggle, { status: !mobile, label: 'до 9% годовых', className: 'demo-coinhold__toggle' }) }),
      div('demo-calc-group', h(E.SectionHeader, { size: 's', level: 4, title: 'Сколько переводить?' }),
        h(ChipRow, { label: 'Сколько переводить', items: CALC_SHARES, selected: '75 %', className: 'demo-chip-row--fill' })),
      div('demo-calc-group', h(E.SectionHeader, { size: 's', level: 4, title: 'Прогноз доходности' }),
        div('demo-forecasts', forecasts),
        text('demo-caption', 'Расчёт основан на сроке майнинга, текущем курсе монеты и условиях Coinhold')),
      h(E.Button, { type: 'secondary', size: 'm', label: 'Открыть Coinhold', className: 'demo-coinhold__btn' }));
  }
  function incomeCard(mobile, app) {
    return h(E.Card, { padding: 'l', border: false, className: 'demo-income' + (mobile ? ' demo-income--mw' : '') },
      div('demo-income__head',
        text('demo-caption demo-caption--md', mobile ? 'Доход за 360 дней' : 'Ожидаемый доход'),
        !mobile && h(E.SelectCompact, { label: 'Монета', options: CALC_COIN_OPTIONS, className: 'demo-push' })),
      div('demo-income__total',
        // итог дохода — Amount XL Tone=Success (решение 19.11); без Coinhold (мобильный: переключатель выкл.) — без зачёркнутой суммы
        h(E.Amount, { size: mobile ? 'l' : 'xl', tone: 'success', value: mobile ? '≈ $350 536.71' : '≈ $352 665.84' }),
        !mobile && h('s', { className: 'demo-caption demo-caption--md' }, '≈ $350 536.71')),
      div('demo-income__coins', (app ? CALC_COINS.concat([{ coin: 'jkc', value: '4 008.9816', ticker: 'JKC', fiat: '≈ $120.26', scheme: 'PPLNS' }]) : CALC_COINS).map(function (c) {
        return div('demo-income__coin', h(E.Coin, { key: 'c', coin: c.coin, size: 's' }),
          h(E.Amount, { key: 'a', size: mobile ? 'm' : 's', value: c.value, ticker: c.ticker, fiat: (mobile && c.mwFiat ? c.mwFiat : c.fiat) + ' · ' + c.scheme }));
      })),
      div('demo-income__expense', text('demo-caption', 'Расходы на электричество:'), text('demo-danger', '− $120.01')),
      text('demo-caption', 'Расчёт основан на доходности пула в течение последней недели с учётом энергозатрат, без учёта роста сложности сети'),
      h('dl', { className: 'emcd-kv-list demo-income__kv' }, h(E.KeyValueRow, { label: 'Время выплат', value: 'Ежедневно, с 16:00 по 17:00' })),
      !mobile && h(E.Button, { type: 'primary', size: 'l', label: 'Начать майнить', className: 'demo-income__cta' }));
  }
  var vipSuggest = function () {
    return h(E.Suggest, { layout: 'strip', tone: 'neutral', title: 'VIP-условия для большого хешрейта', primaryLabel: 'Оставить заявку', close: false, className: 'demo-vip' });
  };

  function WebCalculator() {
    return h(WebShell, { tab: 'Калькулятор' },
      h(E.PageHeader, { size: 'large', title: 'Калькулятор доходности' }),
      div('demo-calc',
        h(E.Card, { padding: 'l', className: 'demo-calc__form' },
          div('demo-calc__fields', CALC_FIELDS.map(function (f) { return calcField(f); })),
          div('demo-calc-group', text('demo-caption demo-caption--md', 'Укажи срок'), h(ChipRow, { label: 'Срок', items: CALC_PERIODS, selected: '360 дней', className: 'demo-chip-row--fill' })),
          coinholdCard(false)),
        div('demo-calc__side', incomeCard(false), vipSuggest())));
  }

  function MwCalculator() {
    return h(MwShell, { tab: 'Калькулятор', bar: h(E.ActionBar, { actions: [{ label: 'Начать майнить' }] }) },
      h(E.Card, { padding: 'l', border: false, className: 'demo-calc__form demo-calc__form--mw' },
        div('demo-calc__fields demo-calc__fields--mw', CALC_FIELDS.map(function (f) { return calcField(f); })),
        div('demo-calc-group', text('demo-caption demo-caption--md', 'Укажи срок'), h(ChipRow, { label: 'Срок', items: CALC_PERIODS, selected: '360 дней', className: 'demo-chip-row--scroll' }))),
      coinholdCard(true),
      incomeCard(true),
      vipSuggest());
  }

  // ───────── Watcher-link (patterns 3.9a) ─────────
  var LINKS = [
    { name: 'U soseda poka ego net doma', created: 'от 10 декабря 2025', until: 'До 1 января 2026', tone: 'success', pct: 60, account: 'petrovskii', main: true, access: 'Все доступы', export: true, on: true },
    { name: 'Dagestan', created: 'от 28 ноября 2025', until: 'До 28 января 2026', tone: 'success', pct: 60, account: 'jasdknaskjna', access: 'Хешрейт, Воркеры, Начисления', on: true },
    { name: 'Тест', created: 'от 13 ноября 2025', until: 'До 28 января 2026', tone: 'warning', pct: 60, account: 'evgeniibiryukov', access: 'Хешрейт, Воркеры', on: true },
    { name: 'Наш сквад', created: 'от 15 ноября 2025', until: 'До 15 января 2026', tone: 'success', pct: 60, account: 'kk1skdaa', access: 'Выплаты, Начисления', export: true, on: true },
    { name: 'Кефир и булочка', created: 'от 1 октября 2025', until: 'До 31 сентября 2025', tone: 'danger', pct: 60, account: 'jnas123', access: 'Хешрейт, Воркеры, Начисления', export: true, on: true },
    { name: 'Ultimate', created: 'от 5 августа 2025', until: 'Бессрочно', account: 'Все аккаунты', access: 'Все доступы', export: true, on: false }];
  function WebWatcher() {
    return h(WebShell, { tab: 'Watcher-link' },
      h(E.Suggest, { layout: 'strip', tone: 'accent', title: 'Подключай сторонние сервисы с помощью API-ключей', primaryLabel: 'Перейти', close: false }),
      div('demo-menu demo-menu--watcher',
        // Page header Large без действий: 2 Select — фильтры экрана (не Actions), «Создать» стоит с ними в одном ряду меню, как на макете
        h(E.PageHeader, { size: 'large', title: 'Мои Watcher link', className: 'demo-grow' }),
        h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Аккаунт', defaultValue: 'all', className: 'demo-watcher__select',
          options: [{ value: 'all', label: 'Все аккаунты' }, { value: 'petrovskii', label: 'petrovskii' }] }),
        h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Сортировать по', defaultValue: 'date', className: 'demo-watcher__select',
          options: [{ value: 'date', label: 'Дате создания' }, { value: 'name', label: 'Названию' }] }),
        h(E.Button, { type: 'primary', size: 'm', label: 'Создать Watcher link' })),
      div('demo-links', LINKS.map(function (l, i) {
        return h(E.Card, { key: i, padding: 'l', className: 'demo-link' + (l.on ? '' : ' demo-link--off') },
          div('demo-two', text('demo-link__name', l.name), text('demo-two__s', l.created)),
          div('demo-link__term', text('demo-link__text', l.until), l.pct != null && h(E.Progress, { size: 's', tone: l.tone, percent: l.pct, label: 'Срок ссылки', showLabel: false })),
          div('demo-link__account', text('demo-link__text', l.account), l.main && h(E.Badge, { size: 's', label: 'Основной' })),
          div('demo-two', text('demo-link__text', l.access), l.export && text('demo-two__s', 'С выгрузкой')),
          div('demo-link__actions',
            h(E.Toggle, { status: l.on, inputProps: { 'aria-label': 'Ссылка «' + l.name + '» активна' } }),
            h(E.IconButton, { type: 'link', size: 's', label: 'Скопировать ссылку', icon: h(E.Icon, { name: 'link' }) }),
            h(E.IconButton, { type: 'link', size: 's', label: 'Ещё', icon: h(E.Icon, { name: 'more-horizontal' }) })));
      })));
  }

  // ───────── Настройки → Уведомления (patterns 3.9a) ─────────
  var NOTIFY = [
    { id: 'pay', label: 'Выплаты', mail: true, tg: true }, { id: 'acc', label: 'Начисления', mail: true, tg: false },
    { id: 'status', label: 'Статус майнинга', mail: false, tg: true },
    { id: 'drop', label: 'Снижение хешрейта', desc: 'Чтобы не пропускать снижение хешрейта', action: 'Настроить', mail: true, tg: true }];
  function WebSettings() {
    var cell = function (row, ch) {
      return h(E.Checkbox, { status: row[ch] ? 'on' : 'off', className: 'demo-notify__cell', inputProps: { 'aria-labelledby': 'col-' + ch + ' row-' + row.id } });
    };
    return h(WebShell, { tab: 'Настройки' },
      div('demo-menu demo-menu--split',
        h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Аккаунт', defaultValue: 'main', className: 'demo-settings__account',
          options: [{ value: 'main', label: 'SergeySiminiv1337' }, { value: 'second', label: 'petrovskii' }] }),
        h(E.Segmented, { size: 'l', label: 'Раздел настроек', defaultValue: 'notify', className: 'demo-settings__seg', items: [{ value: 'out', label: 'Вывод' }, { value: 'notify', label: 'Уведомления' }] })),
      h(E.Card, { padding: 'l', className: 'demo-notify' },
        div('demo-notify__row demo-notify__row--head',
          h(E.SectionHeader, { size: 'm', level: 2, title: 'Типы уведомлений', caption: 'Какие уведомления хочешь получать' }),
          h(E.Checkbox, { id: 'col-mail', label: 'Эл. почта', description: 'ruf•••@•••cd.io', className: 'demo-notify__col' }),
          h(E.Checkbox, { id: 'col-tg', label: 'Telegram', description: '@ruf•••', className: 'demo-notify__col' })),
        NOTIFY.map(function (r) {
          return h(F, { key: r.id }, h(E.Divider, null),
            div('demo-notify__row',
              div('demo-two', text('demo-notify__label', h('span', { id: 'row-' + r.id }, r.label)),
                r.desc && div('demo-notify__desc', text('demo-two__s', r.desc), h(E.Button, { type: 'link', size: 'xs', label: r.action }))),
              cell(r, 'mail'), cell(r, 'tg')));
        })));
  }

  function InstantNotifySetting({
    initial = false, label = 'Уведомлять об изменении статуса майнинга', title = 'Мгновенная настройка',
    compact = false, onSaved, shouldFail
  }) {
    var [enabled, setEnabled] = React.useState(initial);
    var [pending, setPending] = React.useState(false);
    var [retryValue, setRetryValue] = React.useState(null);
    var [notice, setNotice] = React.useState('');
    var saved = React.useRef(initial);
    var failFirst = React.useRef(true);
    var request = React.useRef(null);
    var switchHost = React.useRef(null);
    var toastHost = React.useRef(null);

    React.useEffect(function () {
      return function () { clearTimeout(request.current); };
    }, []);

    function dismissError() {
      if (toastHost.current?.contains(document.activeElement)) switchHost.current?.querySelector('input')?.focus();
      setRetryValue(null);
    }

    function apply(next) {
      if (request.current !== null) return;
      dismissError();
      setNotice('');
      setEnabled(next);
      setPending(true);
      request.current = setTimeout(function () {
        request.current = null;
        setPending(false);
        if (shouldFail ? shouldFail() : failFirst.current) {
          failFirst.current = false;
          setEnabled(saved.current);
          setRetryValue(next);
        } else {
          saved.current = next;
          onSaved?.(next);
          setNotice('Настройка сохранена.');
        }
      }, 350);
    }

    var control = h(F, null, h('div', { ref: switchHost }, h(E.Toggle, {
      label: label, status: enabled, onChange: apply,
      inputProps: { 'aria-disabled': pending || undefined, 'aria-busy': pending || undefined }
    })), h('span', { className: 'emcd-sr', role: 'status' }, notice));
    var error = retryValue !== null && h('div', { ref: toastHost }, h(E.Toast, {
      title: compact ? 'Сохранение не удалось' : 'Не удалось сохранить настройку', description: 'Вернули предыдущее значение.',
      tone: 'danger', layout: 'card', actions: true, actionLabel: 'Повторить',
      className: compact ? 'demo-notify-mobile__toast' : 'demo-notify-pilot__toast',
      onAction: function () { apply(retryValue); }, onClose: dismissError
    }));
    if (compact) return h(F, null, error, control);
    return h(F, null, h(E.Card, { padding: 'l', className: 'demo-notify-pilot__card' },
      h(E.SectionHeader, { title: title, level: 2 }), control), error);
  }

  function NotifyThreshold({ initial = '30', compact = false, onSaved, onDirty } = {}) {
    var [saved, setSaved] = React.useState(initial);
    var [draft, setDraft] = React.useState(saved);
    var [notice, setNotice] = React.useState('');
    var dirty = saved !== draft;
    var valid = Number.isInteger(Number(draft)) && Number(draft) >= 1 && Number(draft) <= 100;

    function save(e) {
      e.preventDefault();
      if (!dirty || !valid) return;
      setSaved(draft);
      onSaved?.(draft);
      onDirty?.(false);
      setNotice('Порог сохранён.');
    }

    var reset = h(E.Button, { type: 'tertiary', label: 'Сбросить', disabled: !dirty, onClick: function () {
      setDraft(saved);
      onDirty?.(false);
      setNotice('');
    } });
    var submit = { htmlType: 'submit', label: 'Сохранить', disabled: !dirty || !valid };
    var field = h(E.Input, { label: 'Снижение, %', labelPosition: 'above', type: 'number', min: 1, max: 100, step: 1,
      hint: 'Процент ниже среднего хешрейта за последние 24 ч.', value: draft,
      onChange: function (e) {
        setDraft(e.target.value);
        onDirty?.(e.target.value !== saved);
        setNotice('');
      } });
    var status = h('span', { className: 'emcd-sr', role: 'status' }, notice);
    if (compact) return h('form', { className: 'demo-notify-mobile__form', onSubmit: save },
      h(E.Card, { padding: 'l', className: 'demo-notify-pilot__card demo-notify-mobile__card' }, field, reset, status),
      h(E.ActionBar, { actions: [submit], className: 'demo-notify-mobile__bar' }));
    return h(E.Card, { padding: 'l', className: 'demo-notify-pilot__card' },
      h(E.SectionHeader, { title: 'Снижение хешрейта', level: 2 }),
      h('form', { className: 'demo-notify-pilot__form', onSubmit: save },
        field, div('demo-notify-pilot__actions', reset, h(E.Button, submit)), status));
  }

  function NotifyTelegramPrompt({ compact, open, onClose, onConnect }) {
    var title = 'Подключить Telegram?';
    var actions = [
      h(E.Button, { key: 'cancel', type: 'secondary', label: 'Отмена', onClick: onClose }),
      h(E.Button, { key: 'connect', label: 'Подключить в демо', onClick: onConnect })
    ];
    var message = 'В пилоте подключение имитируется.';
    return compact
      ? h(E.Sheet, { title: title, open: open, onClose: onClose, footer: actions }, message)
      : h(E.Modal, { title: title, width: 'sm', footer: 'horizontal', open: open, onClose: onClose, actions: actions }, message);
  }

  function NotifyChannelMatrix() {
    var [connected, setConnected] = React.useState(false);
    var [connecting, setConnecting] = React.useState(false);
    var [rows, setRows] = React.useState(function () {
      return NOTIFY.map(function (row) { return { ...row, tg: false }; });
    });
    var telegramHeading = React.useRef(null);
    var needsFocus = React.useRef(false);

    React.useLayoutEffect(function () {
      if (connected && needsFocus.current) {
        needsFocus.current = false;
        telegramHeading.current?.focus();
      }
    }, [connected]);

    function cell(row, channel) {
      var blocked = channel === 'tg' && !connected;
      return h('td', null, h(E.Checkbox, { showLabel: false, status: row[channel] ? 'on' : 'off', disabled: blocked,
        inputProps: {
          'aria-labelledby': 'demo-notify-row-' + row.id + ' demo-notify-col-' + channel,
          'aria-describedby': blocked ? 'demo-notify-tg-reason' : undefined
        },
        onChange: function (checked) {
          if (blocked) return;
          setRows(function (previous) {
            return previous.map(function (item) { return item.id === row.id ? { ...item, [channel]: checked } : item; });
          });
        }
      }));
    }

    return h(F, null,
      h(E.Card, { padding: 'l', className: 'demo-notify-pilot__card' },
        h(E.SectionHeader, { title: 'Каналы уведомлений', level: 2 }),
        h('table', { className: 'demo-notify-pilot__matrix', 'aria-label': 'Каналы уведомлений' },
          h('thead', null, h('tr', null,
            h('th', { scope: 'col' }, 'Событие'),
            h('th', { scope: 'col', id: 'demo-notify-col-mail' }, 'Эл. почта'),
            h('th', { scope: 'col' },
              h('span', { id: 'demo-notify-col-tg', ref: telegramHeading, tabIndex: -1 }, 'Telegram'),
              !connected && h(F, null,
                h('p', { className: 'demo-caption', id: 'demo-notify-tg-reason' }, 'Канал не подключён'),
                h(E.Button, { type: 'tertiary', size: 's', label: 'Подключить', onClick: function () { setConnecting(true); } }))))),
          h('tbody', null, rows.map(function (row) {
            return h('tr', { key: row.id },
              h('th', { scope: 'row', id: 'demo-notify-row-' + row.id }, row.label),
              cell(row, 'mail'), cell(row, 'tg'));
          })))),
      h(NotifyTelegramPrompt, { open: connecting, onClose: function () { setConnecting(false); },
        onConnect: function () {
          needsFocus.current = true;
          setConnecting(false);
          setConnected(true);
        } }));
  }

  function NotifySettingsDemo() {
    return h('main', { className: 'demo-notify-pilot' },
      h('h1', { className: 'emcd-page-header__title' }, 'Настройки уведомлений'),
      h(InstantNotifySetting),
      h(NotifyChannelMatrix),
      h(NotifyThreshold));
  }

  function UnsavedSettings({ compact }) {
    var [saved, setSaved] = React.useState('Mining North');
    var [draft, setDraft] = React.useState(saved);
    var [editing, setEditing] = React.useState(true);
    var [confirm, setConfirm] = React.useState(false);
    var [saveNotice, setSaveNotice] = React.useState(false);
    var heading = React.useRef(null);
    var dirty = draft !== saved;
    var valid = Boolean(draft.trim());

    function exit() {
      setConfirm(false);
      setDraft(saved);
      setSaveNotice(false);
      setEditing(false);
    }

    function back() {
      if (dirty) setConfirm(true);
      else exit();
    }

    function save(e) {
      if (e) e.preventDefault();
      if (!dirty || !valid) return;
      setSaved(draft);
      setSaveNotice(true);
    }

    React.useLayoutEffect(function () {
      if (!editing) heading.current?.focus();
    }, [editing]);

    var confirmTitle = 'Выйти без сохранения?';
    var confirmCopy = 'Изменения имени команды будут потеряны.';
    var actions = [
      h(E.Button, { key: 'stay', type: 'secondary', label: 'Остаться', onClick: function () { setConfirm(false); } }),
      h(E.Button, { key: 'leave', type: 'secondary', tone: 'danger', label: 'Выйти', onClick: exit })
    ];
    var dialog = compact
      ? h(E.Sheet, { open: confirm, title: confirmTitle, showClose: false, footer: actions, onClose: function () { setConfirm(false); } }, confirmCopy)
      : h(E.Modal, { open: confirm, title: confirmTitle, showClose: false, width: 'sm', footer: 'horizontal',
        actions: actions, onClose: function () { setConfirm(false); } }, confirmCopy);
    var editTitle = 'Настройки команды';
    var formTitle = 'Имя команды';
    var saveButton = { label: 'Сохранить', htmlType: 'submit', disabled: !dirty || !valid };
    var caption = dirty ? 'Есть несохранённые изменения' : null;

    return h('main', { className: 'demo-settings-guard' + (compact ? ' demo-settings-guard--compact' : '') },
      editing ? h(F, null,
        compact ? h(E.TopBar, { level: 'inner', title: editTitle, onBack: back })
          : h(E.PageHeader, { title: editTitle, actions: h(E.Button, { type: 'secondary', label: 'Назад', onClick: back }) }),
        h('form', { className: 'demo-settings-guard__form', onSubmit: save },
          h(E.Card, { padding: 'l', className: 'demo-settings-guard__card' },
            h(E.SectionHeader, { title: formTitle, caption: caption, level: 2,
              trailing: !compact && h(E.Button, { type: 'primary', ...saveButton }) }),
            h(E.Input, { label: 'Название', labelPosition: 'above', value: draft, maxLength: 60,
              onChange: function (e) {
                setDraft(e.target.value);
                setSaveNotice(false);
              } }),
            h('span', { role: 'status', className: 'emcd-sr-only' }, saveNotice ? 'Настройки сохранены' : '')),
          compact && h(E.ActionBar, { actions: [saveButton], className: 'demo-settings-guard__save' })), dialog)
        : h(E.Card, { padding: 'l', className: 'demo-settings-guard__card' },
          h('h1', { ref: heading, tabIndex: -1, className: 'emcd-page-header__title' }, 'Настройки'),
          h('dl', { className: 'emcd-kv-list' }, h(E.KeyValueRow, { label: formTitle, value: saved })),
          h(E.Button, { type: 'secondary', label: 'Редактировать', onClick: function () { setEditing(true); } })));
  }

  // ───────── История → Выплаты (patterns 3.6a) ─────────
  // те же строки, что «Начисления» (HISTORY), + направление выплаты
  var PAY_DIRS = ['На EMCD wallet', 'На внешний кошелёк', 'На внешний кошелёк', 'На EMCD wallet', 'На EMCD wallet'];
  var explorer = function (size) { return h(E.Button, { type: 'link', size: size, label: 'В Explorer', iconRight: h(E.Icon, { name: 'arrow-new-tab' }) }); };
  function WebPayouts() {
    var cols = [
      historyDateColumn,
      { key: 'value', label: 'Сумма', width: '26%', render: function (r) { return div('demo-amount-cell', h(E.Coin, { coin: r.coin, size: 's' }), h(E.Amount, { size: 'm', value: r.value, ticker: r.ticker, fiat: r.fiat })); } },
      { key: 'dir', label: 'Направление', width: '28%', render: function (r) { return text('demo-two__p', PAY_DIRS[r.id]); } },
      { key: 'details', label: 'Детали', render: function () { return explorer('s'); } }];
    var coinRow = function (coin, val, fiat) {
      return h(E.ListItem, { size: 'm', inset: false, showDescription: false, leading: h(E.Coin, { coin: coin, size: 'm' }), label: val, trailing: text('demo-muted', fiat) });
    };
    return h(WebShell, { tab: 'История' },
      div('demo-menu demo-menu--split', coinSelect(['ltc', 'eth', 'x'], 'Litecoin + 6', '6'),
        h(E.Segmented, { size: 'm', label: 'Вид истории', defaultValue: 'pay', className: 'demo-seg-wide', items: [{ value: 'acc', label: 'Начисления' }, { value: 'pay', label: 'Выплаты' }] })),
      div('demo-blocks',
        div('demo-filters',
          // фильтры 3.6a: «Монеты» и «Тип выплат» (на макете — заглушки «Сеть»)
          h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Монеты', options: [{ value: 'all', label: 'Все монеты' }, { value: 'ltc', label: 'LTC' }, { value: 'doge', label: 'DOGE' }], defaultValue: 'all', className: 'demo-filters__net' }),
          h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Тип выплат', options: [{ value: 'all', label: 'Все выплаты' }, { value: 'wallet', label: 'На EMCD wallet' }, { value: 'ext', label: 'На внешний кошелёк' }, { value: 'ch', label: 'На Coinhold' }], defaultValue: 'all', className: 'demo-filters__net' }),
          h(WebHistoryPeriod),
          h(E.Button, { type: 'tertiary', size: 'm', label: 'Выгрузить', iconLeft: h(E.Icon, { name: 'file-excel' }), className: 'demo-filters__btn' })),
        div('demo-history',
          h(E.Card, { padding: 'l', className: 'demo-history__total' },
            h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Выплаты ежедневно с 15:00 до 16:00', primaryAction: false, close: false }),
            div('demo-total', h(E.Amount, { size: 'l', value: '$12 457.89' }), text('demo-caption demo-caption--md', 'Всего выплачено')),
            h(E.Divider, null),
            div('demo-group', text('demo-caption demo-caption--md', 'На EMCD wallet'), div('emcd-list', coinRow('ltc', '8.9012 LTC', '≈ $78.90'))),
            div('demo-group', text('demo-caption demo-caption--md', 'На внешний кошелёк'),
              div('emcd-list', coinRow('doge', '9.0123 DOGE', '≈ $34.56'), coinRow('bel', '123.4567 BEL', '≈ $90.12'), coinRow('lky', '67.8901 LKY', '≈ $89.01'), coinRow('pep', '789.0123 PEP', '≈ $45.67')))),
          h(E.Card, { padding: 'l', className: 'demo-history__table' },
            h(E.Table, { label: 'Выплаты', density: 'regular', columns: cols, rows: HISTORY })))));
  }

  function MwPayouts() {
    var rows = compactPayoutRows(COMPACT_DECEMBER_TIMES);
    return h(MwShell, { tab: 'История', bar: h(E.ActionBar, { badge: true, actions: [{ label: 'Фильтры', iconLeft: 'tuning' }, { label: 'Выгрузить', iconLeft: 'file-excel' }] }) },
      h(E.Segmented, { size: 'm', block: true, label: 'Вид истории', defaultValue: 'pay', items: [{ value: 'acc', label: 'Начисления' }, { value: 'pay', label: 'Выплаты' }] }),
      h(E.Card, { padding: 'l', border: false, className: 'demo-mw-total' },
        coinSelect(['ltc', 'eth', 'x'], 'Litecoin + 6', '6', 'l'),
        div('demo-mw-total__row',
          div('demo-stat', h(E.Amount, { size: 'l', value: '≈ $35 534.55' }), text('demo-caption demo-caption--md', 'Сумма всех выплат')),
          h(E.CoinStack, { coins: ['ltc', 'eth', 'x'], size: 's', count: 2, more: '6' }),
          h(E.Icon, { name: 'chevron-right', className: 'demo-muted' })),
        h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Выплачиваем ежедневно с 14:00 до 18:00', primaryAction: false, close: false })),
      h(CompactHistoryList, { rows: rows, label: 'Выплаты', className: 'demo-mw-list' }));
  }

  function compactPayoutRows(timestamps) {
    var destinations = ['Кошелёк EMCD', 'Кошелёк EMCD', 'На Coinhold', 'Внешний кошелёк', 'Кошелёк EMCD'];
    return timestamps.map(function (timestamp, i) {
      var destination = destinations[i];
      return { timestamp: timestamp, transaction: { content: 'payout', divider: i < timestamps.length - 1,
        label: destination, value: '0.00004480', ticker: 'ETC',
        onExplorer: destination !== 'На Coinhold' ? function () {} : undefined } };
    });
  }

  // ───────── Watcher-link · мобильный (3.9a Compact) ─────────
  function MwWatcher() {
    return h(MwShell, { tab: 'Watcher-link', bar: div('demo-fab-dock', h(E.FloatingButton, { layout: 'extended', size: 'l', label: 'Создать Watcher link' })) },
      h(E.Suggest, { layout: 'strip', tone: 'accent', title: 'Подключай сторонние сервисы с помощью API-ключей', primaryLabel: 'Перейти', close: false }),
      div('demo-mw-row demo-mw-head',
        h(E.PageHeader, { size: 'compact', title: 'Мои Watcher link' }),
        h(E.IconButton, { type: 'secondary', size: 'm', label: 'Фильтр', icon: h(E.Icon, { name: 'tuning' }) })),
      div('demo-links', LINKS.map(function (l, i) {
        return h(E.Card, { key: i, padding: 'l', className: 'demo-link demo-link--mw' + (l.on ? '' : ' demo-link--off') },
          div('demo-link__top',
            div('demo-two demo-grow', text('demo-link__name', l.name), text('demo-two__s', l.created)),
            h(E.IconButton, { type: 'link', size: 's', label: 'Скопировать ссылку', icon: h(E.Icon, { name: 'link' }) }),
            h(E.IconButton, { type: 'link', size: 's', label: 'Ещё', icon: h(E.Icon, { name: 'more-horizontal' }) })),
          div('demo-link__account', text('demo-link__text', l.account), l.main && h(E.Badge, { size: 's', label: 'Основной' })),
          div('demo-two', text('demo-link__text', l.access), l.export && text('demo-two__s', 'С выгрузкой')),
          div('demo-link__term', text('demo-link__text', l.until), l.pct != null && h(E.Progress, { size: 's', tone: l.tone, percent: l.pct, label: 'Срок ссылки', showLabel: false })));
      })));
  }

  // ───────── Настройки · мобильный (3.9a Compact) ─────────
  var SETTINGS_SEG = function (v) {
    return h(E.Segmented, { size: 'm', block: true, label: 'Раздел настроек', defaultValue: v, items: [{ value: 'out', label: 'Вывод' }, { value: 'notify', label: 'Уведомления' }] });
  };
  function MwSettingsNotify() {
    return h(MwShell, { tab: 'Настройки' },
      SETTINGS_SEG('notify'),
      h(E.Card, { padding: 'l', className: 'demo-settings-card' },
        h(E.SectionHeader, { size: 'm', level: 2, title: 'Следи за событиями майнинга' }),
        h(E.Select, { size: 'm', label: 'Аккаунт', hint: 'Уведомления настраиваются для выбранного аккаунта', defaultValue: 'main',
          options: [{ value: 'main', label: 'SergeySiminiv1337' }, { value: 'second', label: 'petrovskii' }] }),
        div('demo-calc-group demo-settings-types', text('demo-caption demo-caption--md', 'Какие уведомления получать'),
          div('emcd-list', NOTIFY.map(function (r, i) {
            // канал настраивается на следующем экране — строка с шевроном, без матрицы чекбоксов
            return h(E.ListItem, { key: r.id, size: 'm', inset: false, href: '#', divider: i < NOTIFY.length - 1, label: r.label, description: r.desc, showDescription: !!r.desc,
              trailing: h(E.Icon, { name: 'chevron-right' }) });
          })))));
  }

  function NotifyMobileDemo() {
    var [events, setEvents] = React.useState(function () {
      return NOTIFY.map(function (item) { return { ...item, tg: false }; });
    });
    var [selected, setSelected] = React.useState(null);
    var [connected, setConnected] = React.useState(false);
    var [connecting, setConnecting] = React.useState(false);
    var [showThreshold, setShowThreshold] = React.useState(false);
    var [threshold, setThreshold] = React.useState('30');
    var [dirty, setDirty] = React.useState(false);
    var [confirmExit, setConfirmExit] = React.useState(false);
    var failedEmail = React.useRef(new Set());
    var focusNext = React.useRef(null);
    var host = React.useRef(null);
    var event = events.find(function (item) { return item.id === selected; });

    React.useLayoutEffect(function () {
      if (focusNext.current) {
        host.current?.querySelector(focusNext.current)?.focus();
        focusNext.current = null;
      }
    }, [selected, connected, showThreshold]);

    function updateChannel(channel, value) {
      setEvents(function (rows) {
        return rows.map(function (item) {
          return item.id === selected ? { ...item, [channel]: value } : item;
        });
      });
    }

    function firstEmailFailure() {
      var first = !failedEmail.current.has(selected);
      failedEmail.current.add(selected);
      return first;
    }

    function closeThreshold() {
      focusNext.current = '#demo-notify-threshold-link';
      setDirty(false);
      setConfirmExit(false);
      setShowThreshold(false);
    }

    function back() {
      if (showThreshold) {
        if (dirty) setConfirmExit(true);
        else closeThreshold();
      } else {
        focusNext.current = '#demo-notify-event-' + selected;
        setSelected(null);
      }
    }

    var header = showThreshold ? 'Порог снижения' : event ? event.label : 'Настройки уведомлений';

    return h('main', { ref: host, className: 'demo-notify-mobile' + (showThreshold ? ' demo-notify-mobile--form' : '') },
      event && h(E.TopBar, { level: 'inner', title: 'Уведомления', onBack: back }),
      h('h1', { id: 'demo-notify-mobile-title', tabIndex: -1, className: 'emcd-page-header__title' }, header),
      !event ? h(E.Card, { padding: 'l', className: 'demo-notify-mobile__card' },
        div('emcd-list', events.map(function (item, i) {
          return h(E.ListItem, { key: item.id, id: 'demo-notify-event-' + item.id, size: 'm', inset: false,
            label: item.label, divider: i < events.length - 1, trailing: h(E.Icon, { name: 'chevron-right' }),
            onClick: function () {
              focusNext.current = '#demo-notify-mobile-title';
              setSelected(item.id);
            } });
        }))) :
        showThreshold ? h(NotifyThreshold, { compact: true, initial: threshold, onSaved: setThreshold, onDirty: setDirty }) :
          h(F, null,
            h(E.Card, { padding: 'l', className: 'demo-notify-mobile__card demo-notify-pilot__card' },
              h(E.SectionHeader, { title: 'Каналы уведомлений', level: 2 }),
              h(InstantNotifySetting, { key: selected, compact: true, label: 'Эл. почта',
                initial: event.mail, shouldFail: firstEmailFailure, onSaved: function (value) { updateChannel('mail', value); } }),
              h(E.Divider),
              h('div', { id: 'demo-notify-mobile-telegram', tabIndex: -1, className: 'demo-notify-mobile__channel' },
                h(E.Toggle, { label: 'Telegram', status: event.tg, disabled: !connected,
                  inputProps: { 'aria-describedby': connected ? undefined : 'demo-notify-mobile-reason' },
                  onChange: function (value) { if (connected) updateChannel('tg', value); } }),
                !connected && h(F, null,
                  h('p', { className: 'demo-caption', id: 'demo-notify-mobile-reason' }, 'Канал не подключён'),
                  h(E.Button, { type: 'tertiary', size: 's', label: 'Подключить', onClick: function () { setConnecting(true); } })))),
            event.id === 'drop' && h(E.Card, { padding: 'l', className: 'demo-notify-mobile__card' },
              h(E.ListItem, { id: 'demo-notify-threshold-link', label: 'Порог снижения',
                description: threshold + ' % ниже среднего за последние 24 ч', size: 'm', inset: false,
                trailing: h(E.Icon, { name: 'chevron-right' }), onClick: function () {
                  focusNext.current = '#demo-notify-mobile-title';
                  setShowThreshold(true);
                } }))),
      h(NotifyTelegramPrompt, { compact: true, open: connecting, onClose: function () { setConnecting(false); },
        onConnect: function () {
          focusNext.current = '#demo-notify-mobile-telegram input';
          setConnecting(false);
          setConnected(true);
        } }),
      h(E.Sheet, { title: 'Выйти без сохранения?', open: confirmExit, onClose: function () { setConfirmExit(false); },
        footer: [
          h(E.Button, { key: 'stay', type: 'secondary', label: 'Остаться', onClick: function () { setConfirmExit(false); } }),
          h(E.Button, { key: 'leave', type: 'secondary', tone: 'danger', label: 'Выйти', onClick: closeThreshold })
        ] }, 'Изменение порога будет потеряно.'));
  }

  function MwSettingsWithdraw() {
    var btc = function () { return h(E.Coin, { coin: 'btc', size: 's' }); };
    return h(MwShell, { tab: 'Настройки' },
      SETTINGS_SEG('out'),
      h(E.Select, { size: 'm', label: 'Монета майнинга', defaultValue: 'btc', options: [{ value: 'btc', label: 'Bitcoin', leading: btc() }, { value: 'ltc', label: 'Litecoin', leading: h(E.Coin, { coin: 'ltc', size: 's' }) }] }),
      h(E.Card, { padding: 'l', className: 'demo-settings-card' },
        h(E.SectionHeader, { size: 'm', level: 2, title: 'Куда выводить средства?' }),
        h(E.Toggle, { status: true, label: 'На основной счёт', description: 'Выплачиваем ежедневно с 10:00 до 12:00, без ограничений' }),
        h(E.Select, { size: 'm', label: 'Монета', defaultValue: 'btc', options: [{ value: 'btc', label: 'BTC', leading: btc() }, { value: 'usdt', label: 'USDT' }] }),
        h(E.Input, { size: 'm', state: 'readonly', label: 'Внутренний адрес BTC кошелька', defaultValue: 'tb1qy4npsm8wledn07jq5j5yx2276qdszp8w4cy3v' }),
        h(E.Checkbox, { label: 'Автоконвертация начислений', description: 'Автоматически будем менять % от майнинговых начислений на другую крипту по курсу на момент выплаты. Минимальная сумма обмена — 10 USDT в эквиваленте BTC' }),
        h(E.Divider, null),
        h(E.Toggle, { status: false, label: 'На Coinhold', description: 'Дополнительный доход с намайненного — до 8% годовых' }),
        h(E.PromoCard, { size: 'm', tone: 'accent', title: 'Заработай до 8% годовых', description: 'Открой Coinhold и зарабатывай на хранении криптовалют', actionLabel: 'Открыть Coinhold', showClose: false })));
  }

  // ───────── App (iOS, 19.11): Top bar App · Card L1 Surface (лист под шапкой) · Tab bar с Action «E» ─────────
  var APP_TABS = [{ label: 'Главная', icon: 'dots-grid' }, { label: 'Майнинг', icon: 'devices', badgeDot: true }, { label: 'Действия', type: 'action' },
    { label: 'Доход', icon: 'wallet' }, { label: 'P2P', icon: 'history' }];
  function AppShell(props) {
    return div('demo-app' + (props.long ? ' demo-app--long' : '') + (props.className ? ' ' + props.className : ''),
      // статус-бар iOS — часть устройства, не DS: только высота
      h('div', { className: 'demo-app__status', 'aria-hidden': true }),
      h(E.TopBar, { platform: 'app', account: 'rruuff', coins: props.coins || ['btc', 'eth'], coin: props.coin || 'BTC + 1', addIcon: props.addIcon, addLabel: props.addLabel }),
      h(E.Card, { level: 1, radius: 'surface', padding: props.padding || 'm', className: 'demo-app__sheet' + (props.tabs ? ' demo-app__sheet--tabs' : '') }, props.children),
      props.over,
      h(E.TabBarDeprecated, { className: 'demo-app__tabbar', defaultValue: 'Майнинг', items: APP_TABS }));
  }
  var appRow = function (label, desc, value, fiat, divider) {
    return h(E.ListItem, { size: 'm', inset: false, divider: !!divider, label: label, description: desc, showDescription: !!desc,
      trailing: h(E.Amount, { size: 'm', align: 'end', value: value, ticker: 'BTC', fiat: fiat }) });
  };
  function AppDashboard({ toastControl }) {
    return h(AppShell, { long: true, addIcon: 'settings', addLabel: 'Настройки', over: h(E.FloatingButton, { layout: 'extended', size: 'm', type: 'primary', label: 'Калькулятор', icon: 'calculator', className: 'demo-app__fab' }) },
      toastControl,
      div('demo-app-coin', text('demo-caption demo-caption--md', 'Монета отображения'),
        h(E.SelectCompact, { label: 'Монета отображения', text: 'BTC', leading: h(E.Coin, { coin: 'btc', size: 's' }) })),
      h(E.Card, { level: 2, padding: 's', border: true }, appRow('Будет выплачено', 'при достижении 0.0001 BTC', '0.00005797', '≈ $3 172.51')),
      h(E.Card, { level: 2, padding: 's', border: false, className: 'demo-app-account' }, appRow('Майнинг-счёт', 'Ваш остаток средств', '21.4492000', '≈ $14 317.42'),
        h(E.Button, { type: 'secondary', size: 'm', label: 'Вывести', className: 'demo-block' })),
      div('demo-app-totals', appRow('Всего выплат', null, '21.4492000', '≈ $14 317.42', true), appRow('Добыто', 'за 04.09', '0.00008291', '≈ $3.17', true),
        appRow('Прогноз на сегодня', 'на основе данных за 04.09', '0.00005797', '≈ $3.17')),
      // 22.11 (по production App): ниже — график хешрейта с периодом Chip M, сводка воркеров, промо
      div('demo-app-sections', chartCard(true),
        h(E.StatusSummary, { layout: 'row', offline: 9, unstable: 1, active: 40 }),
        h(E.PromoCard, { size: 'm', title: 'Забусти свой майнинг с нашей прошивкой', actionLabel: 'Подробнее', showMedia: true, showClose: false, showDescription: false })));
  }
  function AppWorkers() {
    var creation = useGroupCreation(true);
    var num = function (v, u) { return h(E.Amount, { size: 's', align: 'end', value: v, ticker: u }); };
    var cols = [
      { key: 'name', label: 'Воркер', sortable: true, render: function (r) { return h(E.Status, { size: 's', tone: 'success', label: r.name }); } },
      { key: 'cur', label: 'Хешрейт', sortable: true, align: 'end', render: function (r) { return num(r.cur, 'TH/s'); } },
      { key: 'h24', label: 'За 24 ч', sortable: true, align: 'end', render: function (r) { return num(r.h24, 'TH/s'); } },
      { key: 'rej', label: 'Реджекты', sortable: true, align: 'end', render: function (r) { return num(r.rej, '%'); } }];
    if (creation.flow) return creation.flow;
    return h(F, null, h(AppShell, { tabs: true, className: 'demo-app--worker-groups', over: h(E.FloatingButton, { ref: creation.action.ref, layout: 'extended', size: 'm',
        label: creation.action.label, onClick: creation.action.onClick, icon: 'folder-add', className: 'demo-app-worker-groups__create' }) },
      div('demo-app-workers__header',
        h(E.Tabs, { size: 'm', fill: true, label: 'Разделы майнинга', defaultValue: 'Воркеры', items: ['Дашборд', 'Воркеры', 'История'].map(function (l) { return { value: l, label: l }; }) }),
        h(E.IconButton, { type: 'tertiary', size: 'm', label: 'Выгрузить', icon: h(E.Icon, { name: 'file-excel' }) })),
      div('demo-chips',
        h(E.Chip, { size: 's', label: 'Все', metaText: '100', selected: true }),
        h(E.Chip, { size: 's', label: 'Активные', metaText: '75', statusDot: true, statusTone: 'success' }),
        h(E.Chip, { size: 's', label: 'Нестабильные', metaText: '2', statusDot: true, statusTone: 'warning' }),
        h(E.Chip, { size: 's', label: 'Отключённые', metaText: '23', statusDot: true, statusTone: 'danger' })),
      div('demo-mw-row', h(E.Search, { size: 'm', text: 'Поиск воркера', className: 'demo-grow' }),
        h(E.Segmented, { size: 'm', label: 'Вид', items: [
          { value: 'list', label: 'Список', showLabel: false, icon: h(E.Icon, { name: 'list' }) },
          { value: 'groups', label: 'Группы', showLabel: false, icon: h(E.Icon, { name: 'folder' }) }] })),
      creation.results,
      h(E.Table, { label: 'Воркеры', density: 'compact', columns: cols, rows: WORKERS, className: 'demo-mw-table' })), creation.toast);
  }
  function AppHistoryFrame({ payouts, rows, children }) {
    var [open, setOpen] = React.useState(false);
    var [recent, setRecent] = React.useState(function () { return new URLSearchParams(location.search).get('recent') === '1'; });
    var [draft, setDraft] = React.useState(false);
    var view = payouts ? 'pay' : 'acc';
    function applyFilters() {
      var url = new URL(location.href);
      if (draft) url.searchParams.set('recent', '1');
      else url.searchParams.delete('recent');
      history.replaceState(history.state, '', url);
      setRecent(draft);
      setOpen(false);
    }
    return h(AppShell, { tabs: true, padding: 'l', className: 'demo-app--history', over: h(F, null,
        h(E.FloatingButton, { layout: 'extended', size: 'm', label: 'Фильтры', icon: 'tuning', className: 'demo-app-history__filter',
          'aria-haspopup': 'dialog', onClick: function () { setDraft(recent); setOpen(true); } }),
        h(E.Sheet, { open: open, title: 'Фильтры', onClose: function () { setOpen(false); },
          footer: h(E.Button, { size: 'l', label: 'Применить', onClick: applyFilters }) },
          h(E.Checkbox, { status: draft, label: 'Последние две операции', onChange: setDraft }))) },
      div('demo-app-history__header',
        h(E.Tabs, { size: 'm', label: 'Разделы майнинга', defaultValue: 'История', items: ['Дашборд', 'Воркеры', 'История', 'Настройки'].map(function (l) { return { value: l, label: l }; }) }),
        h(E.IconButton, { type: 'tertiary', size: 'm', label: 'Выгрузить', icon: h(E.Icon, { name: 'file-excel' }),
          onClick: function () { location.href = compactHistoryRoute('app-export.html', { from: payouts ? 'payouts' : 'history', recent: recent && '1' }); } })),
      h(E.Segmented, { size: 'l', block: true, label: 'Вид истории', value: view, onChange: function (next) {
        if (next !== view) location.href = compactHistoryRoute(next === 'pay' ? 'app-payouts.html' : 'app-history.html', { recent: recent && '1' });
      }, items: [{ value: 'acc', label: 'Начисления' }, { value: 'pay', label: 'Выплаты' }] }),
      children,
      h(CompactHistoryList, { rows: recent ? rows.slice(0, 2) : rows, className: 'demo-app-list' }));
  }

  var APP_ACCRUAL_TIMES = ['2026-02-16T01:38:00Z', '2026-02-12T07:35:00Z', '2026-01-29T12:36:00Z', '2026-01-24T09:38:00Z'];
  var APP_PAYOUT_TIMES = COMPACT_DECEMBER_TIMES.slice(0, 4);
  function AppHistory() {
    var tx = compactAccrualRows(APP_ACCRUAL_TIMES, 'LTC');
    return h(AppHistoryFrame, { rows: tx },
      h(E.Card, { level: 2, padding: 'm', border: true, className: 'demo-mw-total' },
        div('demo-mw-total__row',
          div('demo-stat', h(E.Amount, { size: 'l', value: '≈ $35 534.55' }), text('demo-caption demo-caption--md', 'Сумма всех начислений')),
          h(E.CoinStack, { coins: ['ltc', 'eth', 'x'], size: 'm', count: 2, more: '6' }),
          h(E.Icon, { name: 'chevron-right', className: 'demo-muted' })),
        h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Начисляем ежедневно с 14:00 до 18:00', primaryAction: false, close: false })));
  }

  function AppPayouts() {
    var rows = compactPayoutRows(APP_PAYOUT_TIMES);
    return h(AppHistoryFrame, { rows: rows, payouts: true },
      h(E.Card, { level: 2, padding: 'm', border: true, className: 'demo-mw-total' },
        div('demo-mw-total__row',
          div('demo-stat', h(E.Amount, { size: 'l', value: '≈ $35 534.55' }), text('demo-caption demo-caption--md', 'Сумма всех выплат')),
          h(E.CoinStack, { coins: ['ltc', 'eth', 'x'], size: 'm', count: 2, more: '6' }),
          h(E.Icon, { name: 'chevron-right', className: 'demo-muted' })),
        h(E.Suggest, { layout: 'strip', tone: 'warning', title: 'Выплачиваем ежедневно с 14:00 до 18:00', primaryAction: false, close: false })));
  }

  // ───────── App, 20.11: вложенный экран (Top bar Level=Inner), корневые разделы «Настройки» и «Watcher-link», поток «Выгрузка» (Sheet) — patterns 1.5 ─────────
  var APP_SECTIONS = ['Дашборд', 'Воркеры', 'История', 'Watcher-link', 'Настройки'];
  var appTabs = function (v) { return h(E.Tabs, { size: 'm', label: 'Разделы майнинга', defaultValue: v, items: APP_SECTIONS.map(function (l) { return { value: l, label: l }; }), className: 'demo-app__tabs' }); };
  function AppInner(props) {
    return div('demo-app demo-app--inner',
      h('div', { className: 'demo-app__status', 'aria-hidden': true }),
      h(E.TopBar, { platform: 'app', level: 'inner', title: props.title, onBack: props.onBack || function () {} }),
      div('demo-app__inner-content', props.children),
      props.bar);
  }
  function AppCalculator() {
    var coins = h(E.CoinStack, { coins: ['ltc', 'doge'], size: 's' });
    return h(AppInner, { title: 'Калькулятор', bar: h(E.ActionBar, { actions: [{ label: 'Начать майнить' }] }) },
      h(E.Card, { padding: 'l', border: false, className: 'demo-calc__form demo-calc__form--mw' },
        h(E.Select, { size: 'l', labelPosition: 'on-border', label: 'Монета', defaultValue: 'ltc', leading: coins, options: [{ value: 'ltc', label: 'Litecoin + 5' }, { value: 'doge', label: 'Dogecoin' }] }),
        div('demo-calc__fields demo-calc__fields--mw', CALC_FIELDS.map(function (f) { return calcField(f.key === 'power' ? Object.assign({}, f, { label: 'Энергопотребление инфраструктуры' }) : f, 'l'); })),
        div('demo-calc-group', text('demo-caption demo-caption--md', 'Укажи срок'), h(ChipRow, { label: 'Срок', items: CALC_PERIODS, selected: '360 дней', className: 'demo-chip-row--scroll' }))),
      appCoinhold(),
      incomeCard(true, true),
      vipSuggest());
  }
  // Coinhold в App (по production App): ставка — в подписи Section header, Toggle без своей подписи; доли 100 → 25
  function appCoinhold() {
    return h(E.Card, { level: 1, padding: 'l', border: false, ambientLight: true, className: 'demo-coinhold demo-coinhold--mw' },
      h(E.SectionHeader, { size: 'm', title: 'Переводить на Coinhold', caption: 'До 9% годовых на намайненное',
        trailing: h(E.Toggle, { status: false, inputProps: { 'aria-label': 'Переводить на Coinhold' } }) }),
      div('demo-calc-group', h(E.SectionHeader, { size: 's', level: 4, title: 'Сколько переводить?' }),
        h(ChipRow, { label: 'Сколько переводить', items: CALC_SHARES.slice().reverse(), selected: '75 %', className: 'demo-chip-row--fill' })),
      div('demo-calc-group', h(E.SectionHeader, { size: 's', level: 4, title: 'Прогноз доходности' }),
        div('demo-forecasts', forecast('Майнинг + Coinhold', 'accent', 60, '561.166074', '≈ $50 384.85'), forecast('Майнинг', 'success', 60, '537.4296', '≈ $48 255.72')),
        text('demo-caption', 'Расчёт основан на сроке майнинга, текущем курсе монеты и условиях Coinhold')),
      h(E.Button, { type: 'secondary', size: 'm', label: 'Открыть Coinhold', className: 'demo-coinhold__btn' }));
  }
  function AppSettingsWithdraw() {
    return h(AppShell, { tabs: true, padding: 'l', className: 'demo-app--settings' },
      appTabs('Настройки'),
      h(E.Suggest, { layout: 'strip', tone: 'neutral', title: 'Перенесли настройки вывода на внешний кошелёк в другой раздел', primaryLabel: 'Перейти', close: false }),
      h(E.SectionHeader, { size: 'm', level: 2, title: 'Куда выводить средства?' }),
      h(E.Toggle, { status: true, label: 'На основной счёт', description: 'Выплачиваем ежедневно с 10:00 до 12:00, без ограничений' }),
      h(E.Divider, null),
      h(E.Toggle, { status: false, label: 'На Coinhold', badge: '8% APR', description: 'Дополнительный доход с намайненного — до 8% годовых' }),
      h(E.PromoCard, { size: 'm', tone: 'accent', title: 'Увеличь намайненное: до 7.5% годовых', description: 'Открой Coinhold и зарабатывай на хранении криптовалют', actionLabel: 'Открыть Coinhold', showClose: false }));
  }
  function AppSettingsNotify() {
    return h(AppShell, { tabs: true, padding: 'l', className: 'demo-app--settings' },
      appTabs('Настройки'),
      SETTINGS_SEG('notify'),
      h(E.SectionHeader, { size: 'm', level: 2, title: 'Следи за событиями майнинга' }),
      h(E.Select, { size: 'l', labelPosition: 'on-border', label: 'Аккаунт', hint: 'Уведомления настраиваются для выбранного аккаунта', defaultValue: 'main',
        options: [{ value: 'main', label: 'SergeySemenov2' }, { value: 'second', label: 'petrovskii' }] }),
      text('demo-caption demo-caption--md', 'Какие уведомления получать'),
      h(E.Card, { level: 2, padding: 's', border: false }, div('emcd-list', [['Выплаты'], ['Начисления'], ['Статус устройств'], ['Снижение хешрейта', 'Чтобы не пропускать снижение хешрейта']].map(function (r, i, all) {
        return h(E.ListItem, { key: r[0], size: 'm', inset: false, href: '#', divider: i < all.length - 1, label: r[0], description: r[1], showDescription: !!r[1], trailing: h(E.Icon, { name: 'chevron-right' }) });
      }))));
  }
  function AppWatcher() {
    var field = function (label, value, badge) { return div('demo-wl-field', text('demo-wl-field__label', label), div('demo-wl-field__value', text('demo-wl-field__text', value), badge && h(E.Badge, { size: 's', label: badge }))); };
    var card = function (name, access) {
      return h(E.Card, { key: name, padding: 'm', border: true, className: 'demo-wl-card' },
        div('demo-wl-card__top', text('demo-wl-card__name', name),
          h(E.IconButton, { type: 'link', size: 's', label: 'Скопировать ссылку', icon: h(E.Icon, { name: 'link' }) }),
          h(E.IconButton, { type: 'link', size: 's', label: 'Ещё', icon: h(E.Icon, { name: 'more-horizontal' }) })),
        field('Аккаунт', 'rruuff', 'Основной'), field('Создан', '10 декабря 2025'), field('Выгрузка', access), field('Срок действия', 'до 15 января'));
    };
    return h(AppShell, { tabs: true, over: h(E.FloatingButton, { layout: 'extended', size: 'm', label: 'Создать Watcher link', className: 'demo-app__fab' }) },
      appTabs('Watcher-link'),
      h(E.Suggest, { layout: 'strip', tone: 'accent', title: 'Подключай сторонние сервисы по API', primaryLabel: 'Перейти', close: false }),
      h(E.SectionHeader, { size: 'm', level: 2, title: 'Мои Watcher link', trailing: h(E.IconButton, { type: 'tertiary', size: 'm', label: 'Фильтр', icon: h(E.Icon, { name: 'filter' }) }) }),
      div('demo-wl-list', card('U soseda poka ego net doma i on ne vedaet', 'Все доступы'), card('Dagestan', 'Хешрейт • воркеры • начисления')));
  }
  function downloadHistoryDateSample(from, recent) {
    var format = new Intl.DateTimeFormat('en-GB', {
      timeZone: historyZone, year: 'numeric', month: '2-digit', day: '2-digit', hourCycle: 'h23', hour: '2-digit',
      minute: '2-digit', second: '2-digit', timeZoneName: 'longOffset'
    });
    var timestamps = from === 'payouts' ? APP_PAYOUT_TIMES : APP_ACCRUAL_TIMES;
    var csv = ['Дата и время (UTC),Дата и время (' + historyZone + ')'];
    (recent ? timestamps.slice(0, 2) : timestamps).forEach(function (timestamp) {
      var value = Object.fromEntries(format.formatToParts(new Date(timestamp)).map(function (part) { return [part.type, part.value]; }));
      var offset = value.timeZoneName.slice(3) || '+00:00';
      csv.push(timestamp + ',' + value.year + '-' + value.month + '-' + value.day + 'T' +
        value.hour + ':' + value.minute + ':' + value.second + offset);
    });
    var link = document.createElement('a');
    link.download = 'emcd-history-dates-' + from + '.csv';
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + csv.join('\r\n') + '\r\n');
    link.click();
  }
  function AppExport() {
    var sel = function (label, value, leading) { return h(E.Select, { size: 'l', labelPosition: 'on-border', label: label, defaultValue: 'v', leading: leading, options: [{ value: 'v', label: value }] }); };
    var search = new URLSearchParams(location.search);
    var from = search.get('from');
    var recent = search.get('recent') === '1';
    function back() { location.href = compactHistoryRoute(from === 'payouts' ? 'app-payouts.html' : 'app-history.html', { recent: recent && '1' }); }
    if (from === 'history' || from === 'payouts') return h(AppInner, { title: 'Выгрузить историю', onBack: back,
      bar: h(E.ActionBar, { actions: [{ label: 'Скачать пример CSV', iconLeft: 'download', onClick: function () { downloadHistoryDateSample(from, recent); } }] }) },
      h('p', { className: 'demo-caption' }, 'Пример содержит даты из открытого списка истории.'),
      h('p', { className: 'demo-caption demo-history-zone' }, 'Часовой пояс · ', h('bdi', null, historyZone)),
      sel('Аккаунт', 'Все аккаунты'), sel('Монета', 'Все монеты'),
      h(E.DateRangeField, { label: 'Период', hint: 'Выгрузить можно за 3 месяца, но в рамках года' }),
      sel('Формат выгрузки', 'Таблица CSV', h(E.Icon, { name: 'file-excel' })));
    return div('demo-app demo-app--sheet',
      h('div', { className: 'demo-app__status', 'aria-hidden': true }),
      h(E.Sheet, { title: 'Выгрузить историю', showGrabber: false, fullHeight: true, scrim: false, onClose: function () {},
        footer: h(E.Button, { type: 'primary', size: 'l', label: 'Сформировать и отправить' }) },
        h('p', { className: 'demo-sheet-text' }, 'Сформируем в выбранном формате и отправим на почту. Что туда включить?'),
        sel('Аккаунт', 'Все аккаунты'),
        sel('Монета', 'Litecoin + 4', h(E.CoinStack, { coins: ['ltc', 'doge', 'x'], size: 's', count: 2, more: '4' })),
        h(E.DateRangeField, { label: 'Период', hint: 'Выгрузить можно за 3 месяца, но в рамках года' }),
        sel('Валюта', 'RUB'),
        sel('Формат выгрузки', 'Таблица CSV', h(E.Icon, { name: 'file-excel' })),
        h(E.Toggle, { status: false, label: 'Автовыгрузка', description: 'В 12:00 (' + historyZone + ') формируем отчёт и отправляем его автоматически' })));
  }

  function AppMainDashboard() {
    var sumRow = function (label, desc, value, fiat, divider) { return h(E.ListItem, { key: label, size: 'm', divider: divider, label: label, description: desc, trailing: h(E.Amount, { size: 'm', align: 'end', sign: 'positive', value: value, ticker: 'KAS', fiat: fiat }) }); };
    var fact = function (label, value, sub, cls, leading, divider) { return h(E.ListItem, { key: label, size: 'm', showDescription: false, divider: divider, leading: leading, label: label, trailing: div('demo-two demo-two--end', text('demo-two__p', value), text(cls || 'demo-two__s', sub)) }); };
    return h(AppShell, { tabs: true, coin: 'KAS', coins: ['kas'] },
      h(E.Tabs, { size: 'm', fill: true, label: 'Разделы майнинга', defaultValue: 'Дашборд', items: ['Дашборд', 'Воркеры', 'История', 'Настройки'].map(function (l) { return { value: l, label: l }; }) }),
      h(E.Card, { level: 2, padding: 's', border: false }, div('emcd-list',
        sumRow('Сумма к выплате', 'На внутренний кошелёк', '0.0039123', '≈ $0.00018', true), sumRow('Добыто', 'за 20.09', '0.0029123', '≈ $0.00013', true),
        sumRow('Прогноз на сегодня', 'на основе данных за 20.09', '0.0029124', '≈ $0.00014', false))),
      h(E.Card, { level: 2, padding: 's', border: false }, div('emcd-list',
        fact('KAS', '$0.07', '− 3.61 %', 'demo-delta demo-delta--down', h(E.Coin, { coin: 'kas', size: 'l' }), true), fact('Дневной доход', '0.2243 KAS', 'за 1 TH/s', null, null, true),
        fact('Сложность сети', '61.18 P', '+0.23 %', 'demo-delta demo-delta--up', null, true), fact('Блоков до пересчёта', '248', '~1 д 11 ч 3 м', null, null, false))),
      chartCard(true),
      h(E.Card, { padding: 'm', border: false }, h(E.StatusSummary, { layout: 'row', offline: 9, unstable: 4, active: 90 })),
      h(E.PromoCarousel, { slides: [h(E.PromoCard, { key: 1, size: 'm', title: 'Забусти свой майнинг с нашей прошивкой', actionLabel: 'Подробнее', showMedia: true, showClose: false, showDescription: false })] }));
  }

  // ───────── Цель 3 · пилот: Мониторинг, WL B2B, WL B2C (22.11) — тот же каркас Web (patterns 1.6), App без листа (1.5) ─────────
  function ProductShell(props) {
    return div('demo-web',
      h(E.Sidebar, { className: 'demo-web__sidebar', logo: text('demo-logo', 'EMCD'), language: props.language || 'RU', onCollapsedChange: function () {},
        items: props.items, promo: false, footer: props.footer, account: { name: 'Alexandrewang', link: props.accountLink || 'Профиль' } }),
      h('main', { className: 'demo-web__main demo-pm' },
        h(E.PageHeader, { size: 'large', title: props.title, subtitle: props.subtitle, breadcrumbs: props.breadcrumbs, actions: props.actions, showActions: !!props.actions, tabs: props.tabs, className: 'demo-pm__header' }),
        div('demo-pm__body', props.children)));
  }
  var monItems = function (sel) { return MON_ITEMS.map(function (it) { return Object.assign({}, it, { selected: it.label === sel }); }); };
  var MON_ITEMS = [{ label: 'Главная', icon: 'home', href: '#', selected: true }, { label: 'Площадки', icon: 'devices', href: '#' }, { label: 'Сотрудники', icon: 'users', href: '#' },
    { label: 'Устройства', icon: 'asic', href: '#' }, { label: 'Сканер', icon: 'qr-scan', href: '#' }, { label: 'Отчёты', icon: 'list', href: '#' }, { label: 'Уведомления', icon: 'bell-notifications', href: '#' },
    { label: 'Нужна помощь', icon: 'question', href: '#' }, { label: 'Спец. условия', icon: 'percentage', href: '#' }];
  var periodChips = function (key) { return div('demo-chips', ['1 час', '24 часа', '7 дней'].map(function (l, i) { return h(E.Chip, { key: key + l, size: 'm', selected: i === 0, label: l }); })); };
  var MON_H = HASH.map(function (v) { return Math.round(v * 6); });
  var MON_T = HASH.map(function (v) { return Math.round(30 + v * 2.2); });
  var MIN = ['00:00', '00:12', '00:24', '00:36', '00:48', '01:00'];
  function monChart(label, value, unit, series, data, ticks, unitSelect) {
    return h(E.ChartCard, { label: label, className: 'demo-pm__chart', metrics: [{ label: label, value: value, unit: unit }], legend: [{ label: series, series: 1 }], showBottom: false,
      trailing: unitSelect ? h(E.SelectCompact, { label: 'Единица', text: 'TH/s', showLeading: false, options: [{ value: 'th', label: 'TH/s' }, { value: 'ph', label: 'PH/s' }] }) : undefined },
    h(E.ChartPlot, { type: 'area', labels: data.map(function (_, i) { return MIN[Math.min(5, Math.floor(i / data.length * 6))]; }), xTicks: 6,
      series: [{ name: series, data: data, unit: unit }], yLeft: { ticks: ticks }, height: 200, label: label }));
  }
  var num = function (v, u, tone) { return h('span', { className: 'demo-num' + (tone ? ' demo-num--' + tone : '') }, v, u && h('span', { className: 'demo-num__u' }, ' ' + u)); };
  function MonMain() {
    var SITES = [['Кодинск', '50', '60 из 120', '84', '210', '12', 'Danila Arakelov'], ['Сосноборск', '60', '80 из 80', '65', '120', '8', 'Alex Lesly'], ['Кийск', '80', '60 из 80', '70', '12', '6', 'Anthony White'],
      ['Альметьевск', '100', '70 из 80', '80', '32', '4', 'Semen Slepakov'], ['Кривийск', '40', '60 из 80', '84', '100', '11', 'Tatiana Vlasova']].map(function (r, i) { return { id: i, r: r }; });
    var DEV = [['Z15 Pro 840', '172.24.10.99', 'Сосноборск', 'danger', 'Сбой', '48', '1', '92', '500', [5, 6, 7]], ['S19 Pro 110T', '172.22.50.11', 'Кодинск', 'danger', 'Сбой', '48', '1', '92', '500', [5, 6, 7]],
      ['S19 XP 141T', '172.24.10.99', 'Альметьевск', 'warning', 'Риск', '105', '3', '84', '400', [7]], ['A1346 110T', '10.55.33.2', 'Северодвинск', 'warning', 'Риск', '100', '3', '80', '200', [6, 7]],
      ['M50S 126T', '192.168.100.24', 'Новгородск', 'warning', 'Риск', '100', '3', '92', '100', [6, 7]], ['Z15 Pro 840', '172.24.10.99', 'Лежебокинск', 'neutral', 'Выключено'],
      ['M30S++ 112T', '10.0.114.7', 'Печенежск', 'neutral', 'Выключено'], ['Z15 Pro 840', '172.24.10.99', 'Булаткинский', 'neutral', 'Выключено']].map(function (r, i) { return { id: i, r: r }; });
    var dv = function (ci, u) { return function (o) { var v = o.r[ci]; if (v == null) return num('—'); return num(v, u, (o.r[9] || []).indexOf(ci) >= 0 ? 'danger' : null); }; };
    return h(ProductShell, { title: 'Данные организации', items: MON_ITEMS, actions: periodChips('h'),
      footer: h(E.Button, { type: 'tertiary', size: 'm', label: 'Расширить подписку', className: 'demo-block' }) },
      div('demo-pm__section',
        div('demo-pm__grid2',
          h(E.Card, { padding: 'l', className: 'demo-pm__card' }, div('demo-pm__metrics', h(E.ChartMetric, { label: 'Всего устройств', value: fleetNumber.format(fleetSnapshot('default').total), showUnit: false }), h(E.ChartMetric, { label: 'Активные', value: '20 561', showUnit: false }), h(E.ChartMetric, { label: 'Ожидание', value: '10 000', showUnit: false })),
            h(E.StatusBar, { caption: 'Статусы активных устройств', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] })),
          h(E.Card, { padding: 'l', className: 'demo-pm__card' }, div('demo-pm__metrics', h(E.ChartMetric, { label: 'Общая', value: '115', unit: 'kW' }), h(E.ChartMetric, { label: 'Используемая', value: '69', unit: 'kW' }), h(E.ChartMetric, { label: 'Остаток', value: '46', unit: 'kW' })),
            div('demo-pm__bar', text('demo-caption', 'Мощность'), h(E.Progress, { size: 'm', percent: 60, showLabel: false, 'aria-label': 'Мощность: 69 из 115 kW' }),
              div('demo-pm__legend', h(E.Status, { size: 's', tone: 'info', label: 'Используемая' }), h(E.Status, { size: 's', tone: 'neutral', label: 'Остаток' }))))),
        div('demo-pm__grid2', monChart('Средний хешрейт площадок', '100', 'TH/s', 'Хешрейт', MON_H, [0, 30, 60, 90, 120], true), monChart('Средняя температура площадок', '71.5', '°C', 'Температура', MON_T, [0, 20, 40, 60, 80]))),
      div('demo-pm__section',
        h(E.SectionHeader, { size: 'l', level: 2, title: 'Площадки', trailing: h(E.Button, { type: 'link', size: 'm', label: 'К площадкам' }) }),
        h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
          div('demo-pm__filters', h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Площадка', defaultValue: 'all', options: [{ value: 'all', label: 'Все площадки' }], className: 'demo-pm__select' }), periodChips('s')),
          h(E.Table, { label: 'Площадки', columns: [
            { key: 'n', label: 'Площадка', render: function (o) { return o.r[0]; } }, { key: 'h', label: 'Хешрейт', align: 'end', render: function (o) { return num(o.r[1], 'TH/s'); } },
            { key: 'p', label: 'Мощность', align: 'end', render: function (o) { return num(o.r[2], 'kW'); } }, { key: 't', label: 'Градус', align: 'end', render: function (o) { return num(o.r[3], '°C'); } },
            { key: 'd', label: 'Устройства', align: 'end', render: function (o) { return o.r[4]; } }, { key: 'o', label: 'Владельцы', align: 'end', render: function (o) { return o.r[5]; } },
            { key: 'op', label: 'Оператор', render: function (o) { return o.r[6]; } },
            { key: 'a', label: '', align: 'end', width: 80, render: function () { return h(E.IconButton, { type: 'tertiary', size: 's', label: 'Ещё', icon: h(E.Icon, { name: 'more-horizontal' }) }); } }], rows: SITES }))),
      div('demo-pm__section',
        h(E.SectionHeader, { size: 'l', level: 2, title: 'Устройства', trailing: h(E.Button, { type: 'link', size: 'm', label: 'К устройствам' }) }),
        h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
          div('demo-pm__filters', h(E.Tabs, { size: 'm', label: 'Статус устройств', defaultValue: 'a', items: [{ value: 'a', label: 'Активные', counter: 55 }, { value: 'w', label: 'Ожидание', counter: 12 }] }),
            div('demo-pm__legend demo-push', text('demo-caption', 'Всего устройств'), text('demo-pm__val', '120'), h(E.Status, { size: 's', tone: 'danger', label: 'Сбой 2' }), h(E.Status, { size: 's', tone: 'warning', label: 'Риск 3' }), h(E.Status, { size: 's', tone: 'success', label: 'Норма —' }), h(E.Status, { size: 's', tone: 'neutral', label: 'Выкл 12' }))),
          h(E.Table, { label: 'Устройства', columns: [
            { key: 'm', label: 'Модель', render: function (o) { return o.r[0]; } }, { key: 'ip', label: 'IP-адрес', render: function (o) { return o.r[1]; } }, { key: 's', label: 'Площадка', render: function (o) { return o.r[2]; } },
            { key: 'st', label: 'Статус', render: function (o) { return h(E.Status, { size: 'm', tone: o.r[3], label: o.r[4] }); } },
            { key: 'h', label: 'Хешрейт', align: 'end', render: dv(5, 'TH/s') }, { key: 'p', label: 'Мощность', align: 'end', render: dv(6, 'kW') }, { key: 't', label: 'Градус', align: 'end', render: dv(7, '°C') }, { key: 'pg', label: 'Пинг', align: 'end', render: dv(8, 'мс') }], rows: DEV }))));
  }
  var FLEET_STATUSES = [
    { key: 'fault', label: 'Сбой', tone: 'danger' },
    { key: 'risk', label: 'Риск', tone: 'warning' },
    { key: 'normal', label: 'Норма', tone: 'success' },
    { key: 'off', label: 'Выключено', tone: 'neutral' },
    { key: 'waiting', label: 'Ожидание', tone: 'info' }
  ];
  var FLEET_SITES = [
    { key: 'kodinsk', label: 'Кодинск', counts: [400, 1200, 6500, 25, 4200], limit: 30, used: 18 },
    { key: 'sosnovoborsk', label: 'Сосновоборск', counts: [300, 900, 5000, 16, 2600], limit: 25, used: 15 },
    { key: 'kiysk', label: 'Кийск', counts: [200, 600, 3000, 12, 1900], limit: 25, used: 15 },
    { key: 'almetyevsk', label: 'Альметьевск', counts: [75, 250, 1500, 6, 1000], limit: 20, used: 12 },
    { key: 'kriviy', label: 'Кривийск', counts: [25, 50, 500, 2, 300], limit: 15, used: 9 }
  ];
  var FLEET_LONG_SITE = {
    key: 'north-processing-campus-48a-high-density-compute-sector-12',
    label: 'مركز عمليات التعدين في المنطقة الشمالية ومجمع المعالجة عالي الكثافة North Processing Campus 48-A',
    lang: 'ar', counts: [209876, 98001, 654321, 87654, 184715], limit: 12345678901, used: 9876543210
  };
  var fleetNumber = new Intl.NumberFormat('ru-RU');
  var FLEET_LIST_SIZE = 8;

  function fleetSnapshot(scenario) {
    var sites = scenario === 'partial' ? FLEET_SITES.slice(0, 3)
      : scenario === 'offline' ? FLEET_SITES.slice(0, 1)
      : scenario === 'long' ? [FLEET_LONG_SITE]
      : scenario === 'unavailable' || scenario === 'empty' ? [] : FLEET_SITES;
    var segments = FLEET_STATUSES.map(function (status, index) {
      return { ...status, count: sites.reduce(function (sum, site) { return sum + site.counts[index]; }, 0) };
    });
    return {
      sites: sites, segments: segments,
      total: segments.reduce(function (sum, part) { return sum + part.count; }, 0),
      used: sites.reduce(function (sum, site) { return sum + site.used; }, scenario === 'overload' ? 60 : 0),
      limit: sites.reduce(function (sum, site) { return sum + site.limit; }, 0)
    };
  }

  function fleetRows(sites, statusKey, page) {
    var offset = (page - 1) * FLEET_LIST_SIZE;
    var rows = [];
    for (var site of sites) {
      for (var [index, status] of FLEET_STATUSES.entries()) {
        if (statusKey && status.key !== statusKey) continue;
        var count = site.counts[index];
        if (offset >= count) {
          offset -= count;
          continue;
        }
        while (offset < count && rows.length < FLEET_LIST_SIZE) {
          var id = site.key + '-' + status.key + '-' + (offset + 1);
          rows.push({ id: id, site: site.label, siteLang: site.lang, status: status });
          offset++;
        }
        if (rows.length === FLEET_LIST_SIZE) return rows;
        offset = 0;
      }
    }
    return rows;
  }

  function FleetDistribution({ snapshot, linkTo, stale }) {
    var className = 'demo-fleet__segments' + (stale ? ' demo-fleet__segments--stale' : '');
    var labelFor = function (part) { return part.label + ': ' + fleetNumber.format(part.count); };

    return h(E.Card, { padding: 'l', className: 'demo-fleet__card' },
      h(E.SectionHeader, { level: 2, title: 'Устройства по статусам' }),
      h(E.ChartMetric, { label: 'Всего устройств', value: fleetNumber.format(snapshot.total), showUnit: false }),
      h('div', { className: className, role: 'group', 'aria-label': 'Сегменты статусов' },
        snapshot.segments.filter(function (part) { return part.count > 0; }).map(function (part) {
          return h('a', { key: part.key, className: 'emcd-status-bar__segment emcd-status-bar__segment--' + part.tone,
            href: linkTo(part.key), 'aria-label': labelFor(part), title: labelFor(part), style: { flexGrow: part.count } });
        })),
      h('ul', { className: 'emcd-legend demo-fleet__legend', 'aria-label': 'Легенда статусов' },
        snapshot.segments.map(function (part) {
          return h('li', { key: part.key }, h('a', { href: linkTo(part.key), 'aria-label': labelFor(part), id: 'fleet-legend-' + part.key },
            h(E.LegendItem, { label: part.label, tone: part.tone, value: h('bdi', { dir: 'ltr' }, fleetNumber.format(part.count)), showValue: true })));
        })));
  }

  function FleetPower({ snapshot, stale, compact }) {
    var used = snapshot.used;
    var limit = snapshot.limit;
    var over = used > limit;
    return h(E.FleetSummary, { type: 'capacity', layout: compact ? 'stack' : 'row', title: 'Мощность парка', state: stale ? 'stale' : 'default',
      className: 'demo-fleet__power',
      metrics: [
        { label: 'Лимит', value: fleetNumber.format(limit), unit: 'kW' },
        { label: 'Используемая', value: fleetNumber.format(used), unit: 'kW' },
        { label: over ? 'Превышение' : 'Остаток', value: fleetNumber.format(Math.abs(limit - used)), unit: 'kW' }
      ], capacity: { total: limit, used: used, unit: 'kW' } });
  }

  function FleetHistory({ compact }) {
    var periods = ['1 час', '24 часа', '7 дней'];
    var [period, setPeriod] = React.useState(0);
    var points = MON_H.filter(function (_, index) { return index % (period + 1) === 0; });
    var times = [
      ['13:06', '13:18', '13:30', '13:42', '13:54', '14:06'],
      ['14:06', '18:54', '23:42', '04:30', '09:18', '14:06'],
      ['04.12', '05.12', '07.12', '08.12', '10.12', '11.12']
    ][period];
    return h(E.Card, { padding: 'l', className: 'demo-fleet__card' },
      h(E.SectionHeader, { level: 2, title: 'Хешрейт площадок' }),
      h('div', { className: 'demo-chips', role: 'group', 'aria-label': 'Период графика' }, periods.map(function (label, i) {
        return h(E.Chip, { key: label, label: h('bdi', { dir: 'ltr' }, label), selected: period === i, onClick: function () { setPeriod(i); } });
      })),
      h(E.ChartPlot, { type: 'area', dir: 'ltr', label: 'Хешрейт площадок, ' + periods[period],
        labels: points.map(function (_, i) { return times[Math.min(5, Math.floor(i / points.length * 6))]; }),
        xTicks: compact ? 3 : 6, yLeft: { ticks: [0, 30, 60, 90, 120] }, height: 160,
        series: [{ name: 'Хешрейт', data: points, unit: 'TH/s' }] }));
  }

  function FleetDevices({ snapshot, status, page, linkTo, compact }) {
    var total = status?.count ?? snapshot.total;
    var shownPage = Math.min(page, Math.max(1, Math.ceil(total / FLEET_LIST_SIZE)));
    var rows = fleetRows(snapshot.sites, status?.key, shownPage);
    var deviceId = function (row) { return h('bdi', { dir: 'ltr', className: 'demo-fleet__device-id' }, row.id); };
    var site = function (row) { return h('bdi', { lang: row.siteLang, className: 'demo-fleet__site-name' }, row.site); };
    var columns = [
      { key: 'id', label: 'Устройство', render: deviceId },
      { key: 'site', label: 'Площадка', render: site },
      { key: 'status', label: 'Статус', render: function (row) {
        return h(E.Status, { label: row.status.label, tone: row.status.tone, size: 's' });
      } }
    ];
    return h(E.Card, { padding: 'l', className: 'demo-fleet__card' },
      h(compact ? 'h1' : 'h2', { id: 'fleet-devices', tabIndex: -1, className: 'demo-fleet__heading' }, 'Устройства'),
      h('div', { className: 'demo-fleet__list-tools' }, h('p', { className: 'demo-caption' },
        status ? 'Фильтр: ' + status.label + ' · ' + fleetNumber.format(total) : 'Всего: ' + fleetNumber.format(total)),
        status && h('a', { href: linkTo(''), className: 'demo-fleet__link' }, 'Сбросить фильтр')),
      !rows.length ? h(E.EmptyState, { title: 'Устройств с таким статусом нет', showIllustration: false })
        : compact ? h('ul', { className: 'emcd-list demo-fleet__devices', 'aria-label': 'Устройства парка' },
          rows.map(function (row, i) {
            return h(E.ListItem, { as: 'li', key: row.id, size: 'm', inset: false, divider: i < rows.length - 1,
              label: deviceId(row), description: site(row),
              trailing: h(E.Status, { label: row.status.label, tone: row.status.tone, size: 's' }) });
          })) : h(E.Table, { label: 'Устройства парка', rows: rows, columns: columns }),
      total > FLEET_LIST_SIZE && h('nav', { className: 'demo-fleet__list-tools', 'aria-label': 'Страницы устройств' },
        shownPage > 1 && h('a', { href: linkTo(status?.key, shownPage - 1), className: 'demo-fleet__link' }, 'Предыдущая страница'),
        text('demo-caption', 'Страница ' + shownPage + ' из ' + Math.ceil(total / FLEET_LIST_SIZE)),
        shownPage * FLEET_LIST_SIZE < total && h('a', { href: linkTo(status?.key, shownPage + 1), className: 'demo-fleet__link' }, 'Следующая страница')));
  }

  function FleetDemo({ scenario, statusKey, page, compact }) {
    var snapshot = fleetSnapshot(scenario);
    var status = snapshot.segments.find(function (part) { return part.key === statusKey; });
    var stale = scenario === 'offline';
    var unavailable = scenario === 'unavailable';
    var time = stale ? '14:02' : '14:06';
    var partial = scenario === 'partial';
    var hasSnapshot = !unavailable && scenario !== 'empty';
    var showList = location.hash === '#fleet-devices' && hasSnapshot;
    var noticeLayout = compact ? 'card' : 'strip';

    function snapshotSearch() {
      var search = new URLSearchParams(location.search);
      ['status', 'page', 'focus'].forEach(function (key) { search.delete(key); });
      return search;
    }

    function linkTo(key, pageNumber) {
      var search = snapshotSearch();
      if (key) search.set('status', key);
      if (pageNumber > 1) search.set('page', pageNumber);
      return '?' + search.toString() + '#fleet-devices';
    }

    function backToSnapshot() {
      var search = snapshotSearch();
      if (status) search.set('focus', status.key);
      location.assign('?' + search.toString());
    }

    React.useLayoutEffect(function () {
      if (showList) document.getElementById('fleet-devices')?.focus();
      else if (compact) {
        var focusKey = new URLSearchParams(location.search).get('focus');
        if (FLEET_STATUSES.some(function (part) { return part.key === focusKey; })) {
          document.getElementById('fleet-legend-' + focusKey)?.focus();
        }
      }
    }, [compact, showList]);

    var devices = hasSnapshot && h(FleetDevices, { snapshot: snapshot, status: status, page: page, linkTo: linkTo, compact: compact });
    if (compact && showList) return h('main', { className: 'demo-fleet-compact' },
      h(E.TopBar, { level: 'inner', title: 'Мониторинг', backLabel: 'К сводке парка', onBack: backToSnapshot }),
      h('div', { className: 'demo-fleet-compact__content' }, devices));

    var overview = h(F, null,
      h('section', { className: 'demo-fleet', 'aria-labelledby': 'fleet-snapshot' },
        h('div', { className: 'demo-fleet__title' }, h(compact ? 'h1' : 'h2', { id: 'fleet-snapshot', className: 'demo-fleet__heading' }, 'Сводка парка'),
          !unavailable && scenario !== 'empty' && h('p', { className: 'demo-caption', dir: 'ltr' }, stale ? 'Последний снимок: ' : 'Обновлено: ',
            h('time', { dateTime: '2026-12-11T' + time + ':00Z', dir: 'ltr' }, time + ' UTC'))),
        partial && h(E.Suggest, { title: 'Частичные данные', description: 'Ответили 3 из 5 площадок. Сводка без 2 площадок.',
          tone: 'warning', layout: noticeLayout, primaryAction: false, close: false }),
        stale && h(E.Suggest, { title: compact ? 'Нет связи с Кодинском' : 'Нет связи с площадкой «Кодинск» с 14:02 UTC',
          description: compact ? 'Снимок площадки на 14:02 UTC.' : 'Показаны последние доступные данные этой площадки.',
          tone: 'warning', layout: noticeLayout, primaryAction: false, close: false }),
        unavailable ? h(F, null,
          h(E.Suggest, { title: 'Не удалось загрузить сводку', layout: noticeLayout, tone: 'danger', primaryAction: false, close: false }),
          h(E.Card, { padding: 'l', className: 'demo-fleet__card' }, h(E.ChartMetric, { label: 'Всего устройств', value: '—', showUnit: false }))) :
          scenario === 'empty' ? h(E.Card, { padding: 'l' }, h(E.EmptyState, { title: 'Устройств пока нет', showIllustration: false })) :
          h('div', { className: 'demo-fleet__summary' }, h(FleetDistribution, { snapshot: snapshot, linkTo: linkTo, stale: stale }),
            h(FleetPower, { snapshot: snapshot, stale: stale, compact: compact }))),
      hasSnapshot && h(F, null, h(FleetHistory, { compact: compact }), compact
        ? h('a', { href: linkTo(''), className: 'demo-fleet__link' }, 'К списку устройств') : devices));
    if (compact) return h('main', { className: 'demo-fleet-compact demo-fleet-compact__content' }, overview);
    return h(ProductShell, { title: 'Данные организации', items: MON_ITEMS, footer: monFoot() }, overview);
  }

  var LOOKUP_USERS = [
    { id: 'U-1042', name: 'Alex Kim', email: 'alex.kim@example.test' },
    { id: 'U-1068', name: 'Alex Rivera', email: 'alex.rivera@example.test' },
    { id: 'U-1173', name: 'Morgan Lee', email: 'morgan.lee@example.test' },
    { id: 'U-1195', name: 'Sam Patel', email: 'sam.patel@example.test' }
  ];

  function B2bUserLookup({ onOpen }) {
    var [query, setQuery] = React.useState('');
    var [open, setOpen] = React.useState(false);
    var [active, setActive] = React.useState(-1);
    var menuId = React.useId();
    var term = query.trim().toLowerCase();
    var matches = term ? LOOKUP_USERS.filter(function (user) {
      return [user.name, user.email, user.id].some(function (value) { return value.toLowerCase().includes(term); });
    }) : [];
    var expanded = open && matches.length > 0;

    function close() {
      setOpen(false);
      setActive(-1);
    }

    function handleKey(e) {
      if (e.nativeEvent.isComposing) return;
      if (e.key === 'Escape' && open && term) {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (matches.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        setOpen(true);
        var direction = e.key === 'ArrowDown' ? 1 : -1;
        setActive(function (index) {
          if (index < 0) return direction > 0 ? 0 : matches.length - 1;
          return (index + direction + matches.length) % matches.length;
        });
      } else if (e.key === 'Enter' && expanded && matches[active]) {
        e.preventDefault();
        onOpen(matches[active]);
      }
    }

    function highlight(value) {
      var start = value.toLowerCase().indexOf(term);
      if (start < 0) return value;
      var end = start + term.length;
      return h(F, null, value.slice(0, start), h('span', { className: 'demo-user-lookup__match' }, value.slice(start, end)), value.slice(end));
    }

    return div('demo-pm__search demo-user-lookup',
      h(E.Input, {
        size: 'm', type: 'search', role: 'combobox', autoComplete: 'off',
        placeholder: 'Search by ID, name or email', 'aria-label': 'Search users', 'aria-autocomplete': 'list',
        'aria-expanded': expanded, 'aria-controls': expanded ? menuId : undefined,
        'aria-activedescendant': expanded && active >= 0 ? menuId + '-' + matches[active].id : undefined,
        leading: h(E.Icon, { name: 'search' }), value: query,
        onChange: function (e) { setQuery(e.target.value); setActive(-1); setOpen(true); },
        onFocus: function () { setOpen(true); }, onBlur: close, onKeyDown: handleKey
      }),
      expanded && h(E.Menu, { id: menuId, role: 'listbox', label: 'Matching users', className: 'demo-user-lookup__popup' },
        matches.map(function (user, i) {
          return h(E.MenuItem, {
            key: user.id, id: menuId + '-' + user.id, label: highlight(user.name),
            description: h(F, null, highlight(user.email), ' · ', highlight(user.id)),
            selected: i === active, 'data-active': i === active ? '' : undefined,
            onMouseDown: function (e) { e.preventDefault(); }, onMouseEnter: function () { setActive(i); },
            onClick: function () { onOpen(user); }
          });
        })),
      open && term && !matches.length && h('div', { role: 'status', className: 'emcd-menu emcd-menu__empty demo-user-lookup__popup' }, 'No users found'));
  }

  function B2bUsers() {
    var ST = { Active: 'success', Inactive: 'danger', Blocked: 'neutral' };
    var USERS = [['Active', 1, 4, true, false], ['Inactive', 0, 3, false, false], ['Blocked', 0, 3, false, false], ['Active', 1, 4, true, true], ['Active', 6, 4, true, true], ['Inactive', 0, 4, false, false],
      ['Inactive', 2, 4, false, false], ['Inactive', 0, 2, false, false], ['Inactive', 0, 2, false, false], ['Inactive', 0, 4, false, false]].map(function (r, i) { return { id: i, r: r, selected: r[4] }; });
    var COINS = ['btc', 'eth', 'ltc', 'usdt'];
    var page = new URL(location.href);
    var lookup = page.searchParams.get('lookup') === '1';
    var profile = lookup && LOOKUP_USERS.find(function (user) { return user.id === page.searchParams.get('user'); });
    var items = [{ label: 'Analytics', icon: 'chart-bar', href: '#' }, { label: 'Users', icon: 'users', href: lookup ? '?lookup=1' : '#', selected: true },
      { label: 'Reports', icon: 'list', href: '#' }, { label: 'Notifications', icon: 'bell-notifications', href: '#' }, { label: 'Watcher-link', icon: 'link', href: '#' }, { label: 'Settings', icon: 'settings', href: '#' }];
    if (profile) return h(ProductShell, { title: profile.name, language: 'EN', accountLink: 'Profile', items: items,
      breadcrumbs: [{ label: 'Users', href: '?lookup=1' }, { label: profile.name }] },
      h(E.Card, { padding: 'l' }, h('dl', { className: 'emcd-kv-list' },
        h(E.KeyValueRow, { label: 'User ID', value: profile.id }),
        h(E.KeyValueRow, { label: 'Email', value: profile.email }))));
    if (lookup) return h(ProductShell, { title: 'Users', language: 'EN', accountLink: 'Profile', items: items },
      h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
        h(B2bUserLookup, { onOpen: function (user) {
          page.searchParams.set('user', user.id);
          location.assign(page);
        } }),
        h(E.Table, { label: 'Users', density: 'regular', rows: LOOKUP_USERS, columns: [
          { key: 'id', label: 'User ID' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }
        ] })));
    return h(ProductShell, { title: 'Users', language: 'EN', accountLink: 'Profile', items: items },
      h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
        div('demo-pm__filters', h(E.Search, { size: 'm', placeholder: 'Search by ID, name or email', label: 'Search users', className: 'demo-pm__search' }),
          div('demo-pm__tools demo-push', h(E.Button, { type: 'tertiary', size: 'm', label: 'Export to CSV', iconLeft: h(E.Icon, { name: 'file-csv' }) }),
            h(E.IconButton, { type: 'tertiary', size: 'm', label: 'Edit columns', icon: h(E.Icon, { name: 'edit' }) }), h(E.IconButton, { type: 'tertiary', size: 'm', label: 'Filters', icon: h(E.Icon, { name: 'filter' }) }),
            h(E.SelectCompact, { label: 'Coins', text: 'All coins', showLeading: false, options: [{ value: 'all', label: 'All coins' }] }))),
        h(E.Table, { label: 'Users', density: 'regular', rows: USERS, columns: [
          { key: 'id', label: 'ID', width: 200, th: { selectAll: true, selectStatus: 'indeterminate', selectLabel: 'Select all' }, render: function (o) { return div('demo-pm__id', h(E.Checkbox, { status: o.r[4] ? 'on' : 'off', label: 'Select', className: 'demo-pm__row-check' }), h(E.Avatar, { size: 'xs', type: 'icon' }), text('demo-pm__val', 'ed9bf26b…'), h(E.IconButton, { type: 'link', size: 'xs', label: 'Copy ID', icon: h(E.Icon, { name: 'copy' }) })); } },
          { key: 'u', label: 'User', width: 200, render: function () { return twoLines('maksimhulapovtlvt', 'maksimhulapovtlvt@yandex.ru'); } },
          { key: 'c', label: 'Coins', width: 110, render: function (o) { return h(E.CoinStack, { coins: COINS.slice(0, o.r[2]), size: 's', count: o.r[2], more: o.r[1] ? '+' + o.r[1] : undefined, showMore: !!o.r[1] }); } },
          { key: 'h24', label: '24h hashrate', align: 'end', width: 120, render: function () { return num('9 552', 'TH/s'); } }, { key: 'hc', label: 'Current hashrate', align: 'end', width: 140, render: function () { return num('9 552', 'TH/s'); } },
          { key: 'pf', label: 'Pool fee', align: 'end', width: 80, render: function () { return '1.5%'; } }, { key: 'rf', label: 'Referral fee', align: 'end', width: 100, render: function () { return '1.5%'; } },
          { key: 's', label: 'Status', render: function (o) { return div('demo-pm__badges', h(E.Badge, { size: 's', tone: ST[o.r[0]], label: o.r[0] }), o.r[3] && h(E.Badge, { size: 's', tone: 'neutral', style: 'solid', label: 'VIP' })); } }] }),
        div('demo-pm__more', h(E.Button, { type: 'secondary', size: 'm', label: 'Load more' }))),
      div('demo-pm__bulk', h(E.BulkActionBar, { count: 2, total: 120, label: 'Selected 2 of 120', actions: [{ label: 'Block' }, { label: 'Set VIP' }], onMore: function () {}, onClear: function () {}, moreLabel: 'More actions', clearLabel: 'Clear selection', toolbarLabel: 'Actions with selected' })));
  }
  function B2cStatistics() {
    var row = function (label, desc, value, fiat, divider) { return h(E.ListItem, { key: label, size: 'm', divider: divider, label: label, description: desc, trailing: h(E.Amount, { size: 'm', align: 'end', sign: 'positive', value: value, ticker: 'BTC', fiat: fiat }) }); };
    // The WL B2C fixture specifies a daily window with a fixed offset (E-239).
    var accrualSchedule = { start: '10:00', end: '12:00', zone: 'GMT+3' };
    return div('demo-app demo-app--wl',
      h('div', { className: 'demo-app__status', 'aria-hidden': true }),
      div('demo-app__cards',
        h(E.Suggest, { layout: 'card', tone: 'accent', title: 'Текст уведомления', description: 'Описание уведомления для пользователя', showLeading: true, primaryAction: false, close: false }),
        h(E.Card, { padding: 'm' }, div('emcd-list', row('Сумма к выплате', 'На внутренний кошелёк', '0.00005797', '≈ $3 172.51', true), row('Уже добыто', 'за 25.08', '0.00008291', '≈ $291.23', true),
          h(E.ListItem, { size: 'm', label: 'Время начислений', description: 'приходят ежедневно',
            trailing: div('demo-two demo-two--end',
              h('bdi', { dir: 'ltr', className: 'demo-two__p' },
                h('time', { dateTime: accrualSchedule.start }, accrualSchedule.start), '–',
                h('time', { dateTime: accrualSchedule.end }, accrualSchedule.end)),
              h('bdi', { dir: 'ltr', className: 'demo-two__s' }, accrualSchedule.zone)) }))),
        h(E.ChartCard, { label: 'Хешрейт', className: 'demo-chart demo-chart--mw',
          top: div('demo-b2c-chart__top', h(E.ChartMetric, { label: 'Текущий хешрейт', value: '71.3', unit: 'TH/s', className: 'demo-b2c-chart__main' }),
            div('demo-b2c-chart__pair', h(E.ChartMetric, { label: 'Хешрейт за 1 день', value: '24.47', unit: 'TH/s' }), h(E.ChartMetric, { label: 'Реджекты за 1 день', value: '5.05', unit: '%' })),
            h('ul', { className: 'emcd-legend' }, h('li', null, h(E.LegendItem, { label: 'Хешрейт', series: 1 })), h('li', null, h(E.LegendItem, { label: 'Реджекты', series: 2 })))),
          bottom: div('demo-chips', PERIODS.map(function (p, i) { return h(E.Chip, { key: p.value, size: 'm', selected: i === 0, label: p.label }); })) },
          h(E.ChartPlot, { type: 'line-bars', labels: HOURS, xTicks: 5, series: [{ name: 'Хешрейт', data: HASH, unit: 'TH/s' }, { name: 'Реджекты', data: REJ }], yLeft: { ticks: [0, 5, 10, 15, 20] }, yRight: { ticks: [0, 0.5, 1, 1.5, 2] }, format: fmt, height: 160, label: 'Хешрейт и реджекты за 1 день' })),
        h(E.StatusSummary, { layout: 'row', offline: 9, unstable: 4, active: 90 })),
      h(E.TabBarDeprecated, { className: 'demo-app__tabbar', defaultValue: 'Статистика', items: [{ label: 'Статистика', icon: 'home' }, { label: 'Воркеры', icon: 'devices' }, { label: 'История', icon: 'history' }, { label: 'Watcher link', icon: 'link' }, { label: 'Профиль', icon: 'user' }] }));
  }

  // ───────── Цель 3 · H7 / H8 (23.11): Мониторинг · Площадки, Детали устройства; WL B2B · User profile ─────────
  var monFoot = function () { return h(E.Button, { type: 'tertiary', size: 'm', label: 'Расширить подписку', className: 'demo-block' }); };
  var more = function () { return h(E.IconButton, { type: 'tertiary', size: 's', label: 'Ещё', icon: h(E.Icon, { name: 'more-horizontal' }) }); };
  function MonSites() {
    var SITES = [['Кодинск', '50', '60 из 120', '84', '210', '12', 'Danila Arakelov'], ['Сосноборск', '60', '80 из 80', '65', '120', '8', 'Alex Lesly'], ['Кийск', '80', '60 из 80', '70', '12', '6', 'Anthony White'],
      ['Альметьевск', '100', '70 из 80', '80', '32', '4', 'Semen Slepakov'], ['Кривийск', '40', '60 из 80', '84', '100', '11', 'Tatiana Vlasova']].map(function (r, i) { return { id: i, r: r }; });
    var tile = function (l, v) { return h(E.StatCard, { key: l, label: l, value: v, info: false, delta: false }); };
    return h(ProductShell, { title: 'Площадки', items: monItems('Площадки'), actions: h(E.Button, { type: 'primary', size: 'm', label: 'Добавить площадку' }), footer: monFoot() },
      div('demo-pm__section',
        div('demo-pm__grid3',
          h(E.Card, { padding: 'l', className: 'demo-pm__card' }, div('demo-pm__metrics', h(E.ChartMetric, { label: 'Всего устройств', value: fleetNumber.format(fleetSnapshot('default').total), showUnit: false }), h(E.ChartMetric, { label: 'Активные', value: '20 561', showUnit: false }), h(E.ChartMetric, { label: 'Ожидание', value: '10 000', showUnit: false })),
            h(E.StatusBar, { caption: 'Статусы активных устройств', segments: [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61 }] })),
          h(E.Card, { padding: 'l', className: 'demo-pm__card' }, div('demo-pm__metrics', h(E.ChartMetric, { label: 'Общая', value: '115', unit: 'kW' }), h(E.ChartMetric, { label: 'Используемая', value: '69', unit: 'kW' }), h(E.ChartMetric, { label: 'Остаток', value: '46', unit: 'kW' })),
            div('demo-pm__bar', text('demo-caption', 'Мощность'), h(E.Progress, { size: 'm', percent: 60, showLabel: false, 'aria-label': 'Мощность: 69 из 115 kW' }),
              div('demo-pm__legend', h(E.Status, { size: 's', tone: 'info', label: 'Используемая' }), h(E.Status, { size: 's', tone: 'neutral', label: 'Остаток' })))),
          div('demo-pm__tiles', tile('Площадки', '100'), tile('Владельцы', '12'), tile('Операторы', '120'), tile('Техники', '13 000'))),
        h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
          div('demo-pm__filters', h(E.Select, { size: 'm', labelPosition: 'on-border', label: 'Площадка', defaultValue: 'all', options: [{ value: 'all', label: 'Все площадки' }], className: 'demo-pm__select' }), div('demo-push', periodChips('s'))),
          h(E.Table, { label: 'Площадки', columns: [
            { key: 'n', label: 'Площадка', render: function (o) { return o.r[0]; } }, { key: 'h', label: 'Хешрейт', align: 'end', render: function (o) { return num(o.r[1], 'TH/s'); } },
            { key: 'p', label: 'Мощность', align: 'end', render: function (o) { return num(o.r[2], 'kW'); } }, { key: 't', label: 'Градус', align: 'end', render: function (o) { return num(o.r[3], '°C'); } },
            { key: 'd', label: 'Устройства', align: 'end', render: function (o) { return o.r[4]; } }, { key: 'o', label: 'Владельцы', align: 'end', render: function (o) { return o.r[5]; } },
            { key: 'op', label: 'Оператор', render: function (o) { return o.r[6]; } }, { key: 'a', label: '', align: 'end', width: 80, render: more }], rows: SITES }))));
  }
  function MonDevice() {
    var kv = function (rows) { return h(E.Card, { level: 2, padding: 'm', radius: 'inner', border: false, className: 'demo-pm__kv' }, rows.map(function (r) { return h(E.KeyValueRow, { key: r[0], leader: true, label: r[0], value: r[1] }); })); };
    return h(ProductShell, { title: 'Bitmain Antminer Z15 Pro 840', subtitle: 'Площадка Кодинск · Worker02 · Серийный номер S19XP1234567 · Владелец Danila Arakelov', items: monItems('Устройства'), footer: monFoot(),
      breadcrumbs: [{ label: 'Устройства', href: '#' }, { label: 'Активные', href: '#' }, { label: 'Bitmain Antminer Z15 Pro 840' }],
      actions: [h(E.Badge, { key: 'b', size: 'm', tone: 'danger', label: 'Сбой' }), h(E.IconButton, { key: 'm', type: 'tertiary', size: 'm', label: 'Действия с устройством', icon: h(E.Icon, { name: 'more-horizontal' }) })],
      tabs: h(E.Tabs, { size: 'm', label: 'Разделы устройства', defaultValue: 'm', items: [{ value: 'm', label: 'Метрики' }, { value: 'p', label: 'Пулы' }, { value: 'e', label: 'События' }] }) },
      div('demo-pm__section',
        div('demo-fit', h(E.Tabs, { size: 's', label: 'Метрики', defaultValue: 'all', items: ['Все метрики', 'Хешрейт', 'Платы', 'Кулеры', 'Мощность', 'Напряжение'].map(function (l, i) { return { value: i ? l : 'all', label: l }; }) })),
        h(E.Card, { padding: 'l', className: 'demo-pm__card demo-pm__card--gap' },
          h(E.SectionHeader, { size: 'm', level: 2, title: 'Ключевые метрики', trailing: periodChips('k') }),
          div('demo-pm__grid2 demo-pm__grid2--inner',
            kv([['Хешрейт', '48 TH/s'], ['Мощность', '1 kW'], ['Градус', '92 °C'], ['Количество плат', '321'], ['Пинг', '500 мс']]),
            kv([['Аптайм', '2 ч 15 мин'], ['Перезапуски', '8 раз'], ['Сеть', 'Работает'], ['Режим', 'Турбо']])))));
  }
  var B2B_ITEMS = function (sel) { return [{ label: 'Analytics', icon: 'chart-bar' }, { label: 'Users', icon: 'users' }, { label: 'Reports', icon: 'list' }, { label: 'Notifications', icon: 'bell-notifications' }, { label: 'Watcher-link', icon: 'link' }, { label: 'Settings', icon: 'settings' }]
    .map(function (it) { return Object.assign({ href: '#', selected: it.label === sel }, it); }); };
  function B2bProfile() {
    var coin = function (c, name, sub) { return div('demo-pm__id', h(E.Coin, { coin: c, size: 's' }), sub ? div('demo-two', text('demo-two__p', name), text('demo-two__s', sub)) : text('demo-pm__val', name)); };
    var HR = [['btc', 'BTC', '+ FB', '7 828', 'TH/s', '7 244', 'TH/s', '0.1%'], ['ltc', 'LTC', '+ DOGE, BEL', '273', 'GH/s', '260', 'GH/s', '0.49%'], ['kas', 'KAS', null, '1 120', 'GH/s', '1 084', 'GH/s', '0.32%'], ['dash', 'DASH', null, '260', 'GH/s', '203', 'GH/s', '0.19%']].map(function (r, i) { return { id: i, r: r }; });
    var INC = [['15.02.2025, 12:01', '0.00012529', '1 169.19'], ['14.02.2025, 12:01', '0.00012874', '1 182.40'], ['13.02.2025, 12:01', '0.00012311', '1 151.07'], ['12.02.2025, 12:01', '0.00012692', '1 174.55'], ['11.02.2025, 12:01', '0.00012403', '1 160.82']].map(function (r, i) { return { id: i, r: r }; });
    var periods = div('demo-chips', ['1 day', '7 days', '30 days'].map(function (l, i) { return h(E.Chip, { key: l, size: 'm', selected: i === 0, label: l }); }));
    return h(ProductShell, { title: 'Alexandrewang', subtitle: 'alexandrewang@mail.com · VIP · since 12.03.2024', language: 'EN', accountLink: 'Profile', items: B2B_ITEMS('Users'),
      breadcrumbs: [{ label: 'Users', href: '#' }, { label: 'Alexandrewang' }],
      actions: h(E.Button, { type: 'tertiary', size: 'm', label: 'Export to CSV', iconLeft: h(E.Icon, { name: 'file-csv' }) }),
      tabs: h(E.Tabs, { size: 'm', label: 'User sections', defaultValue: 'Mining', items: ['General', 'Mining', 'Actions', 'Sessions', 'Fee'].map(function (l) { return { value: l, label: l }; }) }) },
      div('demo-pm__section',
        div('demo-pm__profile-tiles',
          h(E.StatCard, { label: 'Workers', value: '12 907', info: false, delta: false, showFooter: true, footer: h(E.StatusBar, { showCaption: false, segments: [{ tone: 'danger', label: 'Disconnected', count: 65, value: '65' }, { tone: 'warning', label: 'Unstable', count: 571, value: '571' }, { tone: 'success', label: 'Active', count: 12271, value: '12 271' }] }) }),
          h(E.StatCard, { label: 'Avg. hashrate', value: '9 552', unit: 'TH/s', info: false, delta: false }),
          h(E.StatCard, { label: 'Avg. reject', value: '5', unit: '%', info: false, delta: false }),
          h(E.StatCard, { label: "Today's forecast", value: '0.00000529', unit: 'BTC', info: false, delta: true, deltaValue: '+3%', deltaCaption: 'vs yesterday', showFooter: true, footer: h(E.KeyValueRow, { label: 'To be paid', value: '0.00000529 BTC' }) })),
        div('demo-pm__grid2',
          h(E.ChartCard, { label: 'Hashrate and reject rate', className: 'demo-pm__chart',
            top: div('demo-pm__filters', h(E.SelectCompact, { label: 'Coin', text: 'BTC', showLeading: false, options: [{ value: 'btc', label: 'BTC' }] }), div('demo-push', periods)),
            bottom: h('ul', { className: 'emcd-legend' }, h('li', null, h(E.LegendItem, { label: 'Avg. hashrate', series: 1 })), h('li', null, h(E.LegendItem, { label: 'Reject rate', series: 4 }))) },
            h(E.ChartPlot, { type: 'line-bars', labels: HOURS, xTicks: 5, series: [{ name: 'Avg. hashrate', data: HASH, unit: 'TH/s' }, { name: 'Reject rate', data: REJ }], format: fmt, height: 220, label: 'Hashrate and reject rate, 1 day' })),
          h(E.Card, { padding: 'l', className: 'demo-pm__card demo-pm__card--gap' },
            h(E.SectionHeader, { size: 'm', level: 2, title: 'Hashrate by coin' }),
            h(E.Table, { label: 'Hashrate by coin', density: 'regular', rows: HR, columns: [
              { key: 'c', label: 'Coin', width: 168, sortable: true, render: function (o) { return coin(o.r[0], o.r[1], o.r[2]); } },
              { key: 'p', label: 'Platform', align: 'end', width: 110, render: function (o) { return num(o.r[3], o.r[4]); } },
              { key: 'd', label: '24h', align: 'end', width: 110, render: function (o) { return num(o.r[5], o.r[6]); } },
              { key: 'r', label: 'Reject rate', align: 'end', render: function (o) { return o.r[7]; } }] }))),
        h(E.Card, { padding: 'l', className: 'demo-pm__table-card' },
          div('demo-pm__filters', h(E.Tabs, { size: 's', label: 'Records', defaultValue: 'Income', items: ['Income', 'Payouts', 'Workers'].map(function (l) { return { value: l, label: l }; }) }),
            div('demo-push', h(E.SelectCompact, { label: 'Coin', text: 'BTC', showLeading: false, options: [{ value: 'btc', label: 'BTC' }] }))),
          h(E.Table, { label: 'Income', density: 'regular', rows: INC, columns: [
            { key: 'd', label: 'Date', width: 300, sortable: true, render: function (o) { return o.r[0]; } },
            { key: 'a', label: 'Amount', align: 'end', render: function (o) { return h(E.Amount, { size: 'm', sign: 'positive', align: 'end', value: o.r[1], ticker: 'BTC', showFiat: false }); } },
            { key: 'h', label: 'Hashrate sum', align: 'end', render: function (o) { return num(o.r[2], 'GH/s'); } }] }),
          div('demo-pm__more', h(E.Button, { type: 'secondary', size: 'm', label: 'Load more' })))));
  }

  var SCREENS = { 'web-dashboard': WebDashboard, 'web-workers': WebWorkers, 'web-history': WebHistory, 'mw-dashboard': MwDashboard, 'mw-workers': MwWorkers, 'mw-history': MwHistory,
    'web-calculator': WebCalculator, 'mw-calculator': MwCalculator, 'web-watcher': WebWatcher, 'web-settings': WebSettings,
    'web-payouts': WebPayouts, 'mw-payouts': MwPayouts, 'mw-watcher': MwWatcher, 'mw-settings-notify': MwSettingsNotify, 'mw-settings-withdraw': MwSettingsWithdraw,
    'app-dashboard': AppDashboard, 'app-workers': AppWorkers, 'app-history': AppHistory, 'app-payouts': AppPayouts,
    'app-calculator': AppCalculator, 'app-settings-withdraw': AppSettingsWithdraw, 'app-settings-notify': AppSettingsNotify, 'app-watcher': AppWatcher, 'app-export': AppExport, 'app-main-dashboard': AppMainDashboard,
    'mon-main': MonMain, 'b2b-users': B2bUsers, 'b2c-statistics': B2cStatistics, 'mon-sites': MonSites, 'mon-device': MonDevice, 'b2b-profile': B2bProfile };
  function ToastPlacementDemo({ app }) {
    var [sequence, setSequence] = React.useState(0);
    var trigger = React.useRef(null);
    var toast = React.useRef(null);
    var Dashboard = app ? AppDashboard : MwDashboard;
    var control = h(E.Button, {
      ref: trigger, type: 'secondary', label: 'Показать уведомление',
      onClick: function () { setSequence(function (previous) { return previous + 1; }); }
    });
    return h(F, null,
      h(Dashboard, { toastControl: control }),
      h('div', { ref: toast }, sequence > 0 && h(E.Toast, {
        key: sequence, layout: app ? 'informer' : 'card', tone: 'success',
        title: 'Настройки сохранены', className: 'demo-platform-toast' + (app ? ' demo-platform-toast--app' : ''),
        onClose: function () {
          if (toast.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
        }
      })));
  }

  var DEMO_DEPOSIT = {
    USDT: [
      { value: 'ethereum', label: 'Ethereum (ERC-20)', address: 'DEMO-USDT-ETHEREUM-000000000000000000', minimum: '10 USDT', confirmations: '12' },
      { value: 'tron', label: 'Tron (TRC-20)', address: 'DEMO-USDT-TRON-0000000000000000000000', minimum: '5 USDT', confirmations: '1' }
    ],
    XRP: [
      { value: 'xrp-ledger', label: 'XRP Ledger', address: 'DEMO-XRP-LEDGER-00000000000000000000', minimum: '1 XRP', confirmations: '1', memo: '000042' }
    ]
  };

  function DepositDemo({ compact }) {
    var [open, setOpen] = React.useState(false);
    var [coin, setCoin] = React.useState('');
    var [network, setNetwork] = React.useState('');
    var [qr, setQr] = React.useState(false);
    var trigger = React.useRef(null);
    var networks = DEMO_DEPOSIT[coin] || [];
    var details = networks.find(function (option) { return option.value === network; });

    function close() {
      setQr(false);
      setCoin('');
      setNetwork('');
      setOpen(false);
      if (compact) requestAnimationFrame(function () { trigger.current?.focus(); });
    }

    var fields = div('demo-deposit__fields',
      h(E.Select, { label: 'Монета', placeholder: 'Выбрать монету', value: coin,
        options: Object.keys(DEMO_DEPOSIT).map(function (symbol) { return { value: symbol, label: symbol }; }),
        onChange: function (symbol) { setCoin(symbol); setNetwork(''); } }),
      h(E.Select, { label: 'Сеть', placeholder: 'Выбрать сеть', value: network, state: coin ? 'default' : 'disabled',
        options: networks, onChange: setNetwork }));
    var content = div('demo-deposit__content',
      h('p', { className: 'demo-caption' }, 'Демо. Реквизиты и лимиты тестовые.'),
      fields,
      details && h(F, { key: details.value },
        h(E.Address, { format: 'full', label: 'Адрес пополнения', address: details.address, onQR: function () { setQr(true); } }),
        details.memo && h(E.Address, { format: 'full', label: 'Тег назначения', address: details.memo, showQR: false, copyLabel: 'Копировать тег' }),
        h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: 'Минимум', value: details.minimum }),
          h(E.KeyValueRow, { label: 'Подтверждения сети', value: details.confirmations })),
        h(E.Suggest, { layout: 'strip', tone: details.memo ? 'danger' : 'warning',
          title: details.memo ? 'Укажи адрес и тег назначения' : 'Отправляй только ' + coin + ' в сети ' + details.label,
          description: details.memo ? 'Отправляй только ' + coin + ' в сети ' + details.label + '.' : undefined,
          primaryAction: false, close: false })));
    var qrContent = details && div('demo-deposit__qr',
      h('svg', { viewBox: '0 0 33 33', role: 'img', 'aria-label': 'QR-код тестового адреса', shapeRendering: 'crispEdges' },
        h('rect', { width: 33, height: 33, fill: 'white' }),
        h('use', { href: 'deposit-qr.svg#' + details.value, x: 4, y: 4, width: 25, height: 25 })),
      h('p', { className: 'demo-caption' }, 'Демо-адрес. Не отправляй средства.' + (details.memo ? ' Тег назначения указывается отдельно.' : '')));
    var qrPanel = details && (compact
      ? h(E.Sheet, { open: qr, title: 'QR-код адреса', onClose: function () { setQr(false); } }, qrContent)
      : h(E.Modal, { open: qr, width: 'sm', footer: 'none', title: 'QR-код адреса', onClose: function () { setQr(false); } }, qrContent));

    return h('main', { className: 'demo-deposit' + (compact ? ' demo-deposit--compact' : '') },
      compact && open
        ? h(F, null, h(E.TopBar, { level: 'inner', title: 'Пополнение', onBack: close }),
          h(E.Card, { padding: 'l', className: 'demo-deposit__card' }, content))
        : h(E.PageHeader, { size: compact ? 'compact' : 'large', title: 'Кошелёк',
          actions: h(E.Button, { ref: trigger, type: 'primary', label: 'Пополнить', onClick: function () { setOpen(true); } }) }),
      !compact && h(E.Modal, { open: open, width: 'md', footer: 'none', title: 'Пополнение', onClose: close }, content),
      qrPanel);
  }

  var WITHDRAW_ADDRESS = 'DEMObc1qA' + '9z8x7c6v5b4n3m2k1j0hG'.repeat(5).slice(0, 97);
  var WITHDRAW_RECEIVE = E.amountUnits('1234567.12345678');
  var WITHDRAW_FEE = E.amountUnits('0.00001234');
  var WITHDRAW_NETWORKS = DEMO_DEPOSIT.USDT.map(function (item) { return { value: item.value, label: item.label }; });
  var WITHDRAW_DEMO_RULES = { decimals: 6, min: '2', balance: '20', fee: '1.25', ticker: 'USDT' };
  var WITHDRAW_DEMO_ADDRESSES = { ethereum: '0x' + '12ab34cd'.repeat(5), tron: 'T' + 'Ab9'.repeat(11) };

  function WithdrawReviewDemo({ compact, editable = false, resultScenario = '' }) {
    var [detailsOpen, setDetailsOpen] = React.useState(false);
    var [reviewOpen, setReviewOpen] = React.useState(false);
    var [code, setCode] = React.useState('');
    var [complete, setComplete] = React.useState(false);
    var [network, setNetwork] = React.useState('');
    var [address, setAddress] = React.useState('');
    var [addressTouched, setAddressTouched] = React.useState(false);
    var [amount, setAmount] = React.useState('');
    var [response, setResponse] = React.useState('');
    var [retried, setRetried] = React.useState(false);
    var [historyOpen, setHistoryOpen] = React.useState(false);
    var [supportOpen, setSupportOpen] = React.useState(false);
    var [sending, setSending] = React.useState(false);
    var [checking, setChecking] = React.useState(false);
    var [statusUnchanged, setStatusUnchanged] = React.useState(false);
    var checkingStatus = React.useRef(false);
    var [operation] = React.useState(function () {
      if (resultScenario !== 'unknown') return null;
      var checks = 0;
      return E.createOperation({
        submit: function () {
          return new Promise(function (_, reject) { setTimeout(function () { reject(new Error('Demo: response lost')); }, 350); });
        },
        check: function () {
          checks += 1;
          return new Promise(function (resolve, reject) {
            setTimeout(function () {
              if (checks === 1) reject(new Error('Demo: status not available yet'));
              else resolve({ status: 'pending' });
            }, 350);
          });
        }
      });
    });
    var resultHeading = React.useRef(null);
    var requestForm = React.useRef(null);
    var walletAction = React.useRef(null);
    var supportNote = React.useRef(null);
    var nextFocus = React.useRef(null);
    var formId = React.useId();
    var requestId = React.useId();
    var selected = WITHDRAW_NETWORKS.find(function (item) { return item.value === network; });
    var addressResult = selected && address.trim() && E.addressCheck(address, { network: network, networkLabel: selected.label });
    var addressError = addressResult?.code ? addressResult.message : '';
    var amountResult = editable ? E.amountCheck(amount, WITHDRAW_DEMO_RULES) : null;
    var detailsReady = !editable || (!!addressResult && !addressResult.code && amountResult.ok);
    var canReview = !response && !sending && detailsReady;

    React.useLayoutEffect(function () {
      var target = nextFocus.current;
      nextFocus.current = null;
      if (!target) return;
      var frame = requestAnimationFrame(function () { target()?.focus(); });
      return function () { cancelAnimationFrame(frame); };
    }, [response, historyOpen, detailsOpen, supportOpen]);

    function money(value) {
      return h(E.Amount, { size: 's', dir: 'ltr', value: E.amountFormat(value), ticker: editable ? 'USDT' : 'BTC', showFiat: false });
    }

    function closeReview() {
      if (operation?.busy()) return;
      setCode('');
      setReviewOpen(false);
    }

    function confirm(e) {
      e.preventDefault();
      if (!canReview || !/^\d{6}$/.test(code)) return;
      if (operation) {
        if (operation.busy() || operation.state !== 'idle') return;
        setSending(true);
        operation.submit({ amount: amountResult.receive, network: network, address: address.trim() }).then(function (snapshot) {
          closeReview();
          nextFocus.current = function () { return resultHeading.current; };
          setResponse(snapshot.state);
          setSending(false);
        });
        return;
      }
      closeReview();
      if (resultScenario) {
        nextFocus.current = function () { return resultHeading.current; };
        setResponse(resultScenario === 'error' && !retried ? 'error' : 'pending');
      } else setComplete(true);
    }

    function showHistory() {
      nextFocus.current = function () { return resultHeading.current; };
      setHistoryOpen(true);
    }

    function checkOperationStatus() {
      if (checkingStatus.current || operation.state !== 'unknown') return;
      checkingStatus.current = true;
      setChecking(true);
      setStatusUnchanged(false);
      operation.check().then(function (snapshot) {
        checkingStatus.current = false;
        setChecking(false);
        if (snapshot.state === 'unknown') setStatusUnchanged(true);
        else {
          nextFocus.current = function () { return resultHeading.current; };
          setResponse(snapshot.state);
        }
      });
    }

    function retry(event) {
      // The Action bar replaces this button with a submit button in the same click.
      event.preventDefault();
      nextFocus.current = function () { return requestForm.current?.elements.namedItem('withdraw-address'); };
      setRetried(true);
      setSupportOpen(false);
      setResponse('');
    }

    function closeResult() {
      if (compact) {
        if (response === 'unknown') {
          showHistory();
          return;
        }
        location.href = location.pathname;
        return;
      }
      nextFocus.current = function () { return walletAction.current; };
      setDetailsOpen(false);
      setSupportOpen(false);
      if (response === 'error') setResponse('');
    }

    var totals = h('dl', { className: 'emcd-kv-list' },
      h(E.KeyValueRow, { label: 'Комиссия сети', value: money(editable ? WITHDRAW_DEMO_RULES.fee : E.amountFromUnits(WITHDRAW_FEE, 8, false)) }),
      (!editable || amountResult.ok) && h(F, null,
        h(E.KeyValueRow, { label: 'Будет списано', value: money(editable ? amountResult.total : E.amountFromUnits(WITHDRAW_RECEIVE + WITHDRAW_FEE, 8, false)) }),
        h(E.KeyValueRow, { label: 'Будет зачислено', value: money(editable ? amountResult.receive : E.amountFromUnits(WITHDRAW_RECEIVE, 8, false)), emphasis: 'total' })));
    var summary = detailsReady && div('demo-withdraw__summary',
      h('dl', { className: 'emcd-kv-list' }, h(E.KeyValueRow, { label: 'Сеть', value: h('bdi', { dir: 'ltr' }, editable ? selected.label : 'Bitcoin') })),
      h(E.Address, { format: 'full', label: 'Адрес получателя', address: editable ? address.trim() : WITHDRAW_ADDRESS, showQR: false }),
      totals);
    var reviewAction = { label: 'Проверить вывод', onClick: function () { setComplete(false); setReviewOpen(true); } };
    var draftAction = { label: 'Проверить вывод', htmlType: 'submit', form: requestId, disabled: !canReview };
    var fields = editable && h('form', { id: requestId, ref: requestForm, className: 'demo-withdraw__summary', onSubmit: function (event) {
      event.preventDefault();
      if (canReview && !reviewOpen) reviewAction.onClick();
    } },
    h(E.Select, { label: 'Сеть USDT', labelPosition: 'above', placeholder: 'Выбрать сеть', value: network, options: WITHDRAW_NETWORKS,
      onChange: function (value) { setNetwork(value); setComplete(false); } }),
    h(E.Input, { name: 'withdraw-address', label: 'Адрес получателя', 'aria-label': 'Адрес получателя', labelPosition: 'above', dir: 'ltr', value: address, autoComplete: 'off',
      state: addressTouched && addressError ? 'error' : 'default', error: addressTouched ? addressError : undefined,
      hint: 'Для проверки формата вставь тестовый адрес.',
      onBlur: function () { setAddressTouched(true); },
      onChange: function (event) { setAddress(event.target.value); setComplete(false); } }),
    selected && h(E.Button, { type: 'link', size: 's', label: 'Подставить тестовый адрес', onClick: function () {
      setAddress(WITHDRAW_DEMO_ADDRESSES[network]);
      setAddressTouched(true);
      setComplete(false);
    } }),
    h(E.InputAmount, { label: 'Сумма к зачислению', balance: '20 USDT', description: 'Минимум 2 USDT', showCurrency: false,
      rules: WITHDRAW_DEMO_RULES, value: amount, onChange: function (value) { setAmount(value); setComplete(false); } }),
    totals);
    var confirmButton = h(E.Button, { label: 'Подтвердить', htmlType: 'submit', form: formId,
      disabled: code.length !== 6, loading: sending, 'aria-disabled': sending || undefined, fullWidth: true });
    var reviewBody = h('form', { id: formId, className: 'demo-withdraw__summary', onSubmit: confirm },
      h('section', { 'aria-label': 'Реквизиты вывода', 'data-autofocus': '', tabIndex: -1 }, summary),
      h(E.Input, { label: 'Код подтверждения', hint: h('bdi', { dir: 'ltr' }, 'Введи любые шесть цифр для проверки демо.'), dir: 'ltr',
        inputMode: 'numeric', autoComplete: 'off', value: code,
        onChange: function (e) { setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6)); } }));
    var review = compact
      ? h(E.Sheet, { open: reviewOpen, title: 'Подтверди вывод', onClose: closeReview, footer: confirmButton }, reviewBody)
      : h(E.Modal, { open: reviewOpen, width: 'sm', title: 'Подтверди вывод', onClose: closeReview, actions: confirmButton }, reviewBody);
    var notice = complete && h('p', { role: 'status', className: 'demo-caption' }, 'Демо завершено. Средства не отправлялись.');
    var pending = response === 'pending';
    var unknown = response === 'unknown';
    var resultTitle = unknown ? 'Статус вывода неизвестен' : pending ? 'Вывод в обработке' : 'Не удалось вывести средства';
    var resultText = unknown ? 'Ответ на отправку не пришёл. Проверь статус этой заявки, прежде чем создавать новую.'
      : pending ? 'Заявка принята. Статус обновится в истории после подтверждения сети.'
      : 'Сеть временно недоступна. Заявка отклонена, средства остались на балансе.';
    var resultIcon = h(E.Icon, { name: unknown ? 'question' : pending ? 'clock' : 'alert-circle', size: 'lg', className: 'demo-withdraw__result-icon' });
    var resultAction = unknown ? { label: 'Проверить статус', onClick: checkOperationStatus, loading: checking, 'aria-disabled': checking || undefined }
      : { label: pending ? 'Посмотреть в истории' : 'Повторить', onClick: pending ? showHistory : retry };
    var support = response === 'error' && h(E.Button, { type: 'secondary', label: 'В поддержку', 'aria-expanded': supportOpen,
      onClick: function () { if (!supportOpen) nextFocus.current = function () { return supportNote.current; }; setSupportOpen(!supportOpen); } });
    var resultDetails = (pending || unknown) && h('dl', { className: 'emcd-kv-list' },
      h(E.KeyValueRow, { label: 'Сумма вывода', value: money(amountResult.receive) }),
      h(E.KeyValueRow, { label: 'Сеть', value: selected.label }));
    var supportText = supportOpen && h('p', { ref: supportNote, tabIndex: -1, className: 'demo-caption' },
      'Если ошибка повторится, укажи выбранную сеть и время попытки. Из демо обращение не отправляется.');
    var resultBody = div('demo-withdraw__summary', resultDetails, supportText,
      unknown && h('p', { role: 'status', className: 'demo-caption' },
        statusUnchanged ? 'Пока не удалось уточнить статус. Проверь ещё раз.' : ''),
      h('p', { className: 'demo-caption' }, 'Учебный результат. Средства не отправлялись.'));

    if (historyOpen) {
      var historyTitle = h('span', { ref: resultHeading, tabIndex: -1 }, 'История выводов');
      function backFromHistory() {
        nextFocus.current = function () { return resultHeading.current; };
        setHistoryOpen(false);
        setDetailsOpen(true);
      }
      return h('main', { className: 'demo-deposit' + (compact ? ' demo-deposit--compact' : '') },
        compact ? h(E.TopBar, { level: 'inner', title: historyTitle, onBack: backFromHistory })
          : h(E.PageHeader, { title: historyTitle, actions: h(E.Button, { type: 'secondary', label: 'Назад', onClick: backFromHistory }) }),
        h(E.Card, { padding: 'l', className: 'demo-deposit__card demo-withdraw__summary' },
          h(E.SectionHeader, { title: 'Вывод на внешний адрес', level: 2 }),
          h(E.Status, { size: 'm', tone: 'warning', label: unknown ? 'Статус неизвестен' : 'В обработке' }), resultBody));
    }

    return h('main', { className: 'demo-deposit demo-withdraw' + (compact ? ' demo-deposit--compact' : '') },
      compact
        ? h(F, null, h(E.TopBar, { level: 'inner', title: response ? 'Результат вывода' : 'Вывод на внешний адрес', onBack: closeResult }),
          h(E.Card, { padding: editable ? 'l' : 'm', className: 'demo-deposit__card demo-withdraw__summary' },
            response ? h(F, null, div('demo-withdraw__result-hero', resultIcon,
              h('h2', { ref: resultHeading, tabIndex: -1, className: 'emcd-page-header__title' }, resultTitle),
              h('p', { className: 'demo-caption demo-caption--md' }, resultText)), resultBody, support)
              : h(F, null, h('p', { className: 'demo-caption' }, editable ? 'Учебный вывод USDT. Отправки средств нет.' : 'Демо. Адрес и суммы тестовые.'), editable ? fields : summary, notice)),
          h(E.ActionBar, { actions: [response ? resultAction : editable ? draftAction : reviewAction], className: 'demo-withdraw__actionbar' }))
        : h(F, null, h(E.PageHeader, { size: 'large', title: 'Кошелёк',
          actions: h(E.Button, { ref: walletAction, label: unknown ? 'Открыть результат' : pending ? 'Посмотреть в истории' : 'Вывести',
            onClick: pending ? showHistory : function () { setComplete(false); setDetailsOpen(true); } }) }),
          h(E.Modal, { open: detailsOpen, width: 'md', header: response ? 'illustration' : 'title',
            title: response ? h('span', { ref: resultHeading, tabIndex: -1 }, resultTitle) : 'Вывод на внешний адрес',
            illustration: resultIcon, description: response ? resultText : undefined,
            onClose: response ? closeResult : function () { setDetailsOpen(false); },
            footer: response === 'error' ? 'horizontal' : 'single',
            actions: response ? h(F, null, h(E.Button, resultAction), support) : h(E.Button, editable ? draftAction : reviewAction) },
          response ? resultBody : h(F, null,
            h('p', { className: 'demo-caption' }, 'Демо. Адрес и суммы тестовые.'), editable ? fields : summary, notice))),
      review);
  }

  var POOL_EXAMPLE = [
    { label: 'Адрес #1', value: 'stratum+tcp://btc-primary.eu-north-2.mining-gateway-operations.example:3333' },
    { label: 'Адрес #2', value: 'stratum+tcp://btc-backup-a.eu-north-2.mining-gateway-operations.example:443' },
    { label: 'Адрес #3', value: 'stratum+tcp://btc-backup-b.eu-north-2.mining-gateway-operations.example:8443' },
    { label: 'Имя воркера', value: 'NorthCampus-MiningAccount.ComputeSector48-HighDensityWorker-0012' }
  ];

  function PoolConnectionDemo({ compact }) {
    var [open, setOpen] = React.useState(false);

    function configRow(config) {
      return h('div', { key: config.label, ref: function (row) {
        // Address owns copying and its status. Its single-line text is the scroll target.
        var viewport = row?.querySelector('.emcd-address__value');
        if (viewport) {
          viewport.tabIndex = 0;
          viewport.setAttribute('role', 'region');
          viewport.setAttribute('aria-label', config.label);
        }
      } }, h(E.Address, { format: 'full', label: config.label, address: config.value, showQR: false,
        copyLabel: 'Копировать ' + config.label.toLowerCase(), copiedText: 'Скопировано',
        copyFailedText: 'Скопируй значение вручную' }));
    }

    var content = div('demo-pool__config',
      h('p', { className: 'demo-caption' }, h('bdi', { dir: 'ltr' }, 'Демо для ASIC. Адреса и имя воркера тестовые.')),
      h(E.Suggest, { layout: 'strip', tone: 'accent', title: 'Синхронизация может занять до 20 минут', primaryAction: false, close: false }),
      h('dl', { className: 'emcd-kv-list' },
        h(E.KeyValueRow, { label: 'Монета', value: h('bdi', { dir: 'ltr' }, 'BTC') }),
        h(E.KeyValueRow, { label: 'Регион в демо', value: 'Северная Европа' })),
      h(E.SectionHeader, { title: 'Настройки майнера', level: 2 }),
      h('p', { className: 'demo-caption' }, h('bdi', { dir: 'ltr' }, 'Прокрути строку, чтобы сверить её целиком. Имя воркера состоит из логина и имени устройства через точку.')),
      POOL_EXAMPLE.map(configRow));

    return h('main', { className: 'demo-deposit' + (compact ? ' demo-deposit--compact' : '') },
      compact ? h(F, null, h(E.TopBar, { level: 'inner', title: 'Подключение к пулу', onBack: function () { location.href = location.pathname; } }),
        h(E.Card, { padding: 'm', className: 'demo-deposit__card' }, content))
        : h(F, null, h(E.PageHeader, { size: 'large', title: 'Майнинг', actions: h(E.Button, { label: 'Подключить', onClick: function () { setOpen(true); } }) }),
          h(E.Modal, { open: open, width: 'md', title: 'Подключение к пулу', footer: 'none', onClose: function () { setOpen(false); } }, content)));
  }

  function PartialWorkersDemo({ compact }) {
    var [failed, setFailed] = React.useState(4);
    var outcome = React.useRef(null);
    var completed = WORKERS.length - Number(failed !== null);

    React.useEffect(function () {
      if (failed === null) outcome.current?.focus();
    }, [failed]);

    function selection(row) {
      return h(E.Checkbox, { status: row.id === failed, disabled: true, showLabel: false,
        label: 'Выбор: ' + row.name, onChange: function () {} });
    }

    function result(row) {
      var pending = row.id === failed;
      return h(E.Status, { size: 'm', tone: pending ? 'danger' : 'success', label: pending ? 'Не отвечает' : 'Активирован' });
    }

    var list = compact
      ? h('ul', { className: 'emcd-list demo-worker-state__list', 'aria-label': 'Результат по воркерам' },
        WORKERS.map(function (row, i) {
          return h(E.ListItem, { key: row.id, as: 'li', size: 'm', label: row.name,
            description: result(row), leading: selection(row), divider: i < WORKERS.length - 1 });
        }))
      : h(E.Table, { label: 'Результат по воркерам', density: 'regular', rows: WORKERS, columns: [
        { key: 'selection', label: 'Выбор', width: 96, render: selection },
        { key: 'name', label: 'Воркер' },
        { key: 'result', label: 'Результат', render: result }
      ] });

    var Shell = compact ? MwShell : WebShell;
    return h(Shell, { tab: 'Воркеры' },
      h('section', { ref: outcome, tabIndex: -1, 'aria-label': 'Итог активации', className: 'demo-worker-state' },
        h(E.Suggest, { layout: 'strip', tone: failed === null ? 'success' : 'warning',
          role: failed === null ? 'status' : 'alert', title: 'Активировано ' + completed + ' из ' + WORKERS.length,
          description: failed === null ? undefined : 'Повтор затронет только воркер, который пока не отвечает.',
          primaryAction: failed !== null, primaryLabel: 'Повторить для 1', close: false,
          onPrimary: function () { setFailed(null); } }),
        h(E.Card, { padding: compact ? 's' : 'l' }, list)));
  }

  var WORKER_CONNECTION_WAIT = 20 * 60 * 1000;
  var WORKER_CONNECTION_STEPS = [
    'Проверь питание и интернет.',
    'Сверь пул и имя воркера.',
    'Проверь отправку шар.'
  ];

  function WorkerConnectionDemo({ compact, initialTimeout }) {
    var [timedOut, setTimedOut] = React.useState(initialTimeout);
    var [instructions, setInstructions] = React.useState(false);
    var [support, setSupport] = React.useState(false);
    var supportPanel = React.useRef(null);

    React.useEffect(function () {
      if (initialTimeout) return;
      var timer = setTimeout(function () { setTimedOut(true); }, WORKER_CONNECTION_WAIT);
      return function () { clearTimeout(timer); };
    }, [initialTimeout]);

    React.useEffect(function () {
      if (support) supportPanel.current?.focus();
    }, [support]);

    var Shell = compact ? MwShell : WebShell;
    return h(Shell, { tab: 'Дашборд' },
      h('section', { 'aria-label': 'Первое подключение', className: 'demo-worker-state' },
        h(E.Suggest, { layout: 'strip', tone: timedOut ? 'warning' : 'accent', role: timedOut ? 'alert' : 'status',
          title: timedOut ? 'Не видим устройство' : 'Ожидание подключения',
          description: timedOut ? 'Прошло 20 минут. Проверь настройки устройства.' : 'Ждём первую шару от устройства. Обычно это занимает до 20 минут.',
          primaryLabel: timedOut ? 'Написать в поддержку' : 'Открыть инструкцию', close: false,
          onPrimary: timedOut ? function () { setSupport(true); } : function () { setInstructions(true); } }),
        (timedOut || instructions) && h(E.Card, { padding: 'l' },
          h(E.SectionHeader, { size: 'm', title: 'Что проверить' }),
          h('ol', { className: 'demo-worker-state__steps' }, WORKER_CONNECTION_STEPS.map(function (step) {
            return h('li', { key: step }, step);
          }))),
        support && h('section', { ref: supportPanel, tabIndex: -1, 'aria-label': 'Обращение в поддержку' },
          h(E.Suggest, { layout: 'strip', tone: 'neutral', title: 'Обращение в поддержку',
            description: 'Демо. Для обращения подготовь имя воркера и время подключения.', primaryAction: false, close: false }))));
  }

  var BULK_PAGE_SIZE = 4;
  var BULK_WORKERS = [1.25, 2, 0, null, 1.5, 2.05, 0.5, null].map(function (rejects, i) {
    return { id: i + 1, name: 'worker-' + (i + 1), site: i < 6 ? 'Север' : 'Юг', siteKey: i < 6 ? 'north' : 'south', rejects: rejects, writable: i !== 5 };
  });

  function sortWorkersByRejects(rows, direction) {
    if (direction === 'none') return rows;
    return [...rows].sort(function (a, b) {
      if (a.rejects == null || b.rejects == null) return Number(a.rejects == null) - Number(b.rejects == null);
      return (a.rejects - b.rejects) * (direction === 'descending' ? -1 : 1);
    });
  }

  function workerRejects(row) {
    return row.rejects == null
      ? h('span', { 'aria-label': 'Нет данных' }, '—')
      : amt(row.rejects.toFixed(2), '%');
  }

  var WORKER_SORT_OPTIONS = [
    { value: 'none', label: 'По имени' },
    { value: 'descending', label: 'Реджекты: по убыванию' },
    { value: 'ascending', label: 'Реджекты: по возрастанию' }
  ];

  var WORKER_SITE_OPTIONS = [
    { value: '', label: 'Все площадки' },
    { value: 'north', label: 'Север' },
    { value: 'south', label: 'Юг' }
  ];
  var WORKER_SITE_LABELS = { north: 'Север', south: 'Юг', retired: 'Запад' };
  var WORKER_LONG_SITE_LABELS = {
    north: ['مركز عمليات التعدين في المنطقة الشمالية', 'North Processing Campus 48-A'],
    retired: ['مركز عمليات التعدين في المنطقة الغربية', 'West Processing Campus 72-B']
  };
  var LONG_WORKER_NAME = 'Северный вычислительный узел резервной линии 48-A · worker-1';

  function WebWorkerDetails({ worker, site, listUrl }) {
    var expanded = React.useSyncExternalStore(subscribeDashboardViewport, dashboardIsExpanded);
    var [tab, setTab] = React.useState(function () {
      return new URLSearchParams(location.search).get('detailTab') === 'rejects' ? 'rejects' : 'overview';
    });
    var id = React.useId();
    var tabs = [{ value: 'overview', label: 'Обзор' }, { value: 'rejects', label: 'Реджекты' }];

    function changeTab(value) {
      var url = new URL(location.href);
      if (value === 'rejects') url.searchParams.set('detailTab', value);
      else url.searchParams.delete('detailTab');
      history.replaceState(history.state, '', url);
      setTab(value);
    }

    var header = h(E.PageHeader, { className: 'demo-web-details__header', content: 'title', title: worker.name,
      breadcrumbs: [{ label: 'Майнинг', href: 'web-dashboard.html' }, { label: 'Воркеры', href: listUrl }, { label: worker.name }],
      actions: h(E.Status, { size: 'm', tone: worker.rejects == null ? 'neutral' : 'success',
        label: worker.rejects == null ? 'Нет данных' : 'Есть данные' }) });
    return h(WebShell, { header: header, reference: true, collapsed: !expanded },
      h(E.Card, { padding: 'l', className: 'demo-worker-state' },
        h(E.SectionHeader, { title: 'Сводка', level: 2 }),
        h('dl', { className: 'emcd-kv-list' }, h(E.KeyValueRow, { label: 'Площадка', value: site }))),
      h(E.Tabs, { size: 'l', label: 'Разделы воркера', value: tab, onChange: changeTab,
        items: tabs.map(function (item) { return { ...item, id: id + '-' + item.value, 'aria-controls': id + '-' + item.value + '-panel' }; }) }),
      tabs.map(function (item) {
        return h('section', { key: item.value, role: 'tabpanel', id: id + '-' + item.value + '-panel',
          'aria-labelledby': id + '-' + item.value, tabIndex: 0, hidden: tab !== item.value },
          h(E.Card, { padding: 'l' }, h('dl', { className: 'emcd-kv-list' }, item.value === 'overview'
            ? h(E.KeyValueRow, { label: 'Имя воркера', value: worker.name })
            : h(E.KeyValueRow, { label: 'Реджекты · 24 ч', value: workerRejects(worker) }))));
      }));
  }

  function WorkerFiltersDemo({ compact = true, withFilters = false, floating = false, longValues = false }) {
    var [applied, setApplied] = React.useState(function () {
      var saved = new URL(location.href).searchParams;
      var order = saved.get('order');
      var site = saved.get('site');
      return {
        order: WORKER_SORT_OPTIONS.some(function (option) { return option.value === order; }) ? order : 'none',
        site: withFilters && Object.hasOwn(WORKER_SITE_LABELS, site) ? site : '',
        data: withFilters && saved.get('data') === 'known',
        query: compact ? '' : saved.get('q') || ''
      };
    });
    var [draft, setDraft] = React.useState(applied);
    var [open, setOpen] = React.useState(false);
    var [siteMenuOpen, setSiteMenuOpen] = React.useState(false);
    var trigger = React.useRef(null);
    var groupName = React.useId();
    var sort = WORKER_SORT_OPTIONS.find(function (option) { return option.value === applied.order; });
    var retired = applied.site === 'retired';
    var Shell = compact ? MwShell : WebShell;
    var term = applied.query.trim().toLowerCase();
    var count = Number(Boolean(applied.site)) + Number(applied.data);
    var rows = sortWorkersByRejects(BULK_WORKERS.filter(function (row) {
      return (!applied.site || row.siteKey === applied.site) &&
        (!applied.data || row.rejects != null) && workerName(row).toLowerCase().includes(term);
    }), applied.order);
    var dirty = draft.order !== applied.order || draft.site !== applied.site || draft.data !== applied.data;

    function siteName(site) {
      var longName = longValues && WORKER_LONG_SITE_LABELS[site];
      return longName ? h('bdi', { dir: 'rtl', lang: 'ar', className: 'demo-worker-filter__site' },
        longName[0], ' ', h('bdi', { dir: 'ltr', lang: 'en' }, longName[1])) : WORKER_SITE_LABELS[site];
    }

    function detailUrl(row) {
      var next = new URL(location.href);
      next.searchParams.delete('detailTab');
      if (row) next.searchParams.set('worker', row.name);
      else next.searchParams.delete('worker');
      return next.href;
    }

    function workerName(row) {
      return longValues && row.name === 'worker-1' ? LONG_WORKER_NAME : row.name;
    }

    function workerLink(row) {
      var name = workerName(row);
      var longName = name !== row.name;
      var link = h('a', { href: detailUrl(row), className: longName ? 'demo-bulk__link demo-worker-filter__worker-link' : 'demo-bulk__link' }, name);
      return compact || !longName ? link
        : h('div', { className: 'demo-worker-filter__worker' }, h(E.Tooltip, { placement: 'bottom', text: name }, link));
    }

    function save(nextFilters) {
      var next = new URL(location.href);
      var params = { order: nextFilters.order === 'none' ? '' : nextFilters.order };
      if (withFilters) Object.assign(params, { site: nextFilters.site, data: nextFilters.data ? 'known' : '' });
      if (!compact) params.q = nextFilters.query;
      Object.entries(params).forEach(function ([key, value]) {
        if (value) next.searchParams.set(key, value);
        else next.searchParams.delete(key);
      });
      history.replaceState(history.state, '', next);
      setApplied(nextFilters);
    }

    function openFilters() {
      setDraft(applied);
      setOpen(true);
    }

    function closeFilters() {
      setOpen(false);
    }

    function applyFilters(e) {
      e.preventDefault();
      if (!dirty) return;
      save(draft);
      closeFilters();
    }

    function resetFilters() {
      save({ ...applied, site: '', data: false });
      trigger.current?.focus();
    }

    function selectGroup(legend, key, options) {
      return h(E.RadioGroup, { legend: legend, className: 'demo-worker-sort__options' },
        options.map(function (option) {
          return h(E.Radio, { key: option.value, status: draft[key] === option.value, label: option.label, disabled: option.disabled,
            name: groupName + '-' + key, value: option.value,
            onChange: function (checked) { if (checked) setDraft({ ...draft, [key]: option.value }); } });
        }));
    }

    var worker = new URL(location.href).searchParams.get('worker');
    var details = withFilters && BULK_WORKERS.find(function (row) { return row.name === worker; });
    if (details && !compact) return h(WebWorkerDetails, {
      worker: { ...details, name: workerName(details) }, site: siteName(details.siteKey), listUrl: detailUrl(null)
    });
    if (details) return h(Shell, { tab: 'Воркеры' },
      h('section', { 'aria-label': workerName(details), className: 'demo-worker-state' },
        h(E.SectionHeader, { title: workerName(details), level: 2 }),
        h(E.Card, { padding: 'l' }, h('dl', { className: 'emcd-kv-list' },
          longValues && h(E.KeyValueRow, { label: 'Имя воркера', value: workerName(details) }),
          h(E.KeyValueRow, { label: 'Площадка', value: siteName(details.siteKey) }),
          h(E.KeyValueRow, { label: 'Реджекты · 24 ч', value: workerRejects(details) }))),
        h('a', { href: detailUrl(null), className: 'demo-bulk__link' }, 'К списку воркеров')));

    var formId = groupName + '-form';
    var activeSummary = h(F, null,
      applied.site && h(F, null, 'Площадка: ', siteName(applied.site), retired && ' (недоступно)'),
      applied.data && (applied.site ? ' · Только с данными' : 'Только с данными'),
      term && h(F, null, (applied.site || applied.data ? ' · ' : '') + 'Поиск: ', h('bdi', null, applied.query.trim())));
    var siteOptions = WORKER_SITE_OPTIONS.map(function (option) {
      return { ...option, label: siteName(option.value) || option.label };
    });
    if (retired) siteOptions.push({ value: 'retired', label: h(F, null, siteName('retired'), ' · Недоступно'), disabled: true });
    function clearSearch() {
      save({ ...applied, query: '' });
      trigger.current?.focus();
    }

    var list = compact
      ? h('ul', { className: 'emcd-list demo-worker-state__list', 'aria-label': 'Воркеры' },
        rows.map(function (row, i) {
          return h(E.ListItem, { key: row.id, as: 'li', size: 'm',
            label: withFilters ? workerLink(row) : row.name,
            description: siteName(row.siteKey), trailing: workerRejects(row), divider: i < rows.length - 1 });
        }))
      : h(E.Table, { label: 'Воркеры', density: 'regular', rows: rows,
        sort: { key: 'rejects', dir: applied.order }, onSort: function (next) { save({ ...applied, order: next.dir }); },
        columns: [
          { key: 'name', label: 'Воркер', render: workerLink },
          { key: 'site', label: 'Площадка', render: function (row) { return siteName(row.siteKey); } },
          { key: 'rejects', label: 'Реджекты · 24 ч', sortable: true, align: 'end', render: workerRejects }
        ] });
    var siteSelect = !compact && h(E.Select, { label: 'Площадка', labelPosition: 'on-border', options: siteOptions, value: applied.site,
      onOpenChange: longValues ? setSiteMenuOpen : undefined, onChange: function (site) { save({ ...applied, site: site }); } });
    var fullSiteName = longValues && WORKER_LONG_SITE_LABELS[applied.site];
    var webFilters = !compact && div('demo-worker-state',
      h(E.Input, { ref: trigger, type: 'search', value: applied.query, placeholder: 'Поиск по имени воркера',
        'aria-label': 'Поиск по имени воркера', leading: h(E.Icon, { name: 'search' }),
        trailing: applied.query && h(E.IconButton, { type: 'link', size: 's', label: 'Очистить поиск',
          icon: h(E.Icon, { name: 'close' }), onClick: clearSearch }),
        onKeyDown: function (e) { if (e.key === 'Escape' && applied.query) { e.preventDefault();clearSearch(); } },
        onChange: function (e) { save({ ...applied, query: e.target.value }); } }),
      div('demo-worker-filter__inline',
        longValues ? h(E.Tooltip, { placement: 'bottom', text: siteName(applied.site), open: !fullSiteName || siteMenuOpen ? false : undefined }, siteSelect) : siteSelect,
        h(E.Checkbox, { status: applied.data, label: 'Только с данными',
          onChange: function (data) { save({ ...applied, data: data }); } })));

    var filterLabel = count ? 'Фильтры, активных: ' + count : 'Фильтры';
    var filterBadge = count > 0 && h(E.Badge, {
      size: 's', tone: 'neutral', content: 'number', value: count,
      className: floating ? 'demo-filter-fab__badge' : undefined, 'aria-hidden': true
    });
    var dock = floating && div('demo-fab-dock demo-filter-fab-dock',
      h('span', { className: 'demo-filter-fab' },
        h(E.FloatingButton, { ref: trigger, layout: 'extended', size: 'm', type: 'secondary', icon: 'tuning',
          label: 'Фильтры', 'aria-label': filterLabel, 'aria-haspopup': 'dialog', onClick: openFilters }),
        filterBadge));
    var inlineTrigger = compact && !floating && h(E.Button, { ref: trigger, type: 'tertiary', size: 'm',
      'aria-haspopup': 'dialog', 'aria-label': filterLabel, iconLeft: h(E.Icon, { name: 'tuning' }), onClick: openFilters },
      filterBadge ? h('span', { className: 'demo-worker-filter__label' }, 'Фильтры', filterBadge) : 'Фильтры');

    return h(Shell, { tab: 'Воркеры', bar: dock },
      h('section', { 'aria-label': 'Список воркеров', className: 'demo-worker-state demo-worker-filter' },
        webFilters,
        compact && h(E.SectionHeader, { title: 'Реджекты · 24 ч', level: 2,
          caption: h('span', { role: 'status' }, sort.label), trailing: inlineTrigger }),
        withFilters && h('div', { className: 'demo-worker-filter__summary' },
          h('span', { className: 'demo-caption', role: 'status' }, 'Показано ' + rows.length + ' из ' + BULK_WORKERS.length),
          count > 0 && (compact || rows.length > 0) && h(E.Button, { type: 'link', size: 's', label: 'Сбросить фильтры', onClick: resetFilters }),
          compact && count > 0 && rows.length > 0 && h('p', { className: 'demo-caption' }, activeSummary)),
        retired && h(E.Suggest, { layout: 'strip', tone: 'warning', title: longValues ? 'Площадка недоступна' : 'Площадка «Запад» недоступна',
          description: longValues ? h(F, null, siteName('retired'), '. Площадку удалили из справочника.') : 'Площадку удалили из справочника.', close: false, primaryLabel: 'Снять фильтр',
          onPrimary: function () { save({ ...applied, site: '' }); trigger.current?.focus(); } }),
        h(E.Card, { padding: 's' },
          rows.length ? list : h(E.EmptyState, { size: 's', title: 'Ничего не найдено', text: activeSummary,
            actions: !compact && h(E.Button, { type: 'link', size: 's', label: count ? 'Сбросить фильтры' : 'Очистить поиск',
              onClick: count ? resetFilters : clearSearch }) }))),
      compact && h(E.Sheet, { open: open, title: 'Фильтры', onClose: closeFilters,
        footer: h(E.Button, { fullWidth: true, label: 'Применить', htmlType: 'submit', form: formId, disabled: !dirty }) },
        h('form', { id: formId, onSubmit: applyFilters, className: 'demo-worker-state demo-worker-filter' },
          selectGroup('Сортировка', 'order', WORKER_SORT_OPTIONS),
          withFilters && selectGroup('Площадка', 'site', siteOptions),
          withFilters && h(E.Checkbox, { status: draft.data, label: 'Только с данными',
            onChange: function (checked) { setDraft({ ...draft, data: checked }); } }),
          withFilters && (draft.site || draft.data) && h(E.Button, {
            type: 'link', size: 's', label: 'Сбросить фильтры',
            onClick: function () { setDraft({ ...draft, site: '', data: false }); }
          }))));
  }

  function BulkWorkersDemo() {
    var [query, setQuery] = React.useState('Север');
    var [page, setPage] = React.useState(1);
    var [sort, setSort] = React.useState({ key: 'rejects', dir: 'none' });
    var [selected, setSelected] = React.useState([]);
    var [results, setResults] = React.useState({});
    var [confirming, setConfirming] = React.useState(false);
    var [details, setDetails] = React.useState(null);
    var [job, setJob] = React.useState(null);
    var [outcome, setOutcome] = React.useState(null);
    var table = React.useRef(null);
    var announcement = React.useRef(null);
    var progress = React.useRef(null);
    var term = query.trim().toLocaleLowerCase('ru');
    var rows = sortWorkersByRejects(BULK_WORKERS.filter(function (row) {
      return [row.site, row.name].some(function (value) { return value.toLocaleLowerCase('ru').includes(term); });
    }), sort.dir);
    var pageRows = rows.slice((page - 1) * BULK_PAGE_SIZE, page * BULK_PAGE_SIZE);
    var onPage = pageRows.filter(function (row) { return selected.includes(row.id); }).length;
    var allPage = onPage > 0 && onPage === pageRows.length;
    var allFiltered = selected.length > 0 && selected.length === rows.length;
    var targets = rows.filter(function (row) { return selected.includes(row.id) && row.writable; });
    var busy = job !== null;
    var scope = allFiltered ? 'Выбраны все ' + rows.length + ' по фильтру' : 'Выбрано ' + selected.length + ' из ' + rows.length;
    var act = targets.length === selected.length ? 'Активировать ' + targets.length : 'Активировать для ' + targets.length + ' из ' + selected.length;

    React.useEffect(function () {
      if (!job) return;
      var timer = setTimeout(function () {
        if (job.processed + 1 < job.targets.length) {
          setJob({ ...job, processed: job.processed + 1 });
          return;
        }
        var failed = job.targets.filter(function (row) { return row.id === 4 && !results[row.id]; });
        var failedIds = failed.map(function (row) { return row.id; });
        setResults(Object.assign({}, results, Object.fromEntries(job.targets.map(function (row) {
          return [row.id, failedIds.includes(row.id) ? 'failed' : 'done'];
        }))));
        setSelected(failedIds);
        if (failed.length) setPage(Math.floor(job.rowIds.indexOf(failed[0].id) / BULK_PAGE_SIZE) + 1);
        setOutcome({ count: job.targets.length, failedIds: failedIds, skipped: job.skipped });
        setJob(null);
      }, 350);
      return function () { clearTimeout(timer); };
    }, [job, results]);

    React.useEffect(function () {
      if (busy) progress.current?.focus();
    }, [busy]);

    React.useEffect(function () {
      if (outcome) announcement.current?.focus();
    }, [outcome]);

    function clearSelection() {
      setSelected([]);
      table.current?.querySelector('thead input[type="checkbox"]')?.focus();
    }

    function updateFilter(value) {
      setQuery(value);
      setPage(1);
      setSelected([]);
      setOutcome(null);
    }

    function togglePage() {
      var ids = pageRows.map(function (row) { return row.id; });
      setSelected(function (previous) {
        if (allPage) return previous.filter(function (id) { return !ids.includes(id); });
        return [...new Set([...previous, ...ids])];
      });
    }

    function start() {
      if (!targets.length || busy) return;
      setConfirming(false);
      setOutcome(null);
      setJob({ targets: targets, rowIds: rows.map(function (row) { return row.id; }),
        skipped: selected.length - targets.length, processed: 0 });
    }

    function rowResult(row) {
      if (results[row.id] === 'failed') return h(E.Status, { tone: 'danger', label: 'Не отвечает' });
      if (results[row.id] === 'done') return h(E.Status, { tone: 'success', label: 'Активирован' });
      return row.writable ? '—' : 'Только просмотр';
    }

    var cols = [
      { key: 'selection', width: 144, th: { selectAll: !busy, selectLabel: 'Выбрать строки страницы',
        selectStatus: allPage ? 'on' : onPage ? 'indeterminate' : 'off', onSelectAll: togglePage },
        render: function (row) {
          return h(E.Checkbox, { status: row.selected, showLabel: false, label: 'Выбрать ' + row.name, disabled: busy,
            onChange: function (checked) {
              setSelected(function (previous) {
                return checked ? [...previous, row.id] : previous.filter(function (id) { return id !== row.id; });
              });
            } });
        } },
      { key: 'name', label: 'Воркер', render: function (row) {
        return h('a', { href: '#' + row.name, className: 'demo-bulk__link', onClick: function (e) {
          e.preventDefault();setDetails(row);
        } }, row.name);
      } },
      { key: 'site', label: 'Площадка' },
      { key: 'rejects', label: 'Реджекты · 24 ч', align: 'end', sortable: true, render: workerRejects },
      { key: 'result', label: 'Результат', render: rowResult }
    ];
    var failureCount = outcome?.failedIds.length || 0;
    var resultTitle = outcome && ('Активировано ' + (outcome.count - failureCount) + ' из ' + outcome.count);

    return h(WebShell, { tab: 'Воркеры' },
      div('demo-bulk',
        h(E.Search, { text: 'Поиск по площадке или имени', value: query, onChange: updateFilter, disabled: busy }),
        outcome && h('section', { ref: announcement, tabIndex: -1, 'aria-label': 'Итог массового действия' },
          failureCount
            ? h(E.Suggest, { layout: 'strip', tone: 'warning', role: 'alert', title: resultTitle,
              description: (outcome.skipped ? 'Без права на изменение: ' + outcome.skipped + '. ' : '') + 'Неуспешные воркеры остались выбраны.',
              primaryLabel: 'Повторить для ' + failureCount, onPrimary: function () {
                setSelected(outcome.failedIds);
                setConfirming(true);
              }, close: false })
            : h(E.Toast, { tone: 'success', title: resultTitle, onClose: function () {
              if (announcement.current?.contains(document.activeElement)) clearSelection();
              setOutcome(null);
            } })),
        rows.length
          ? h('div', { ref: table, onKeyDown: function (e) {
            if (!busy && e.key === 'Escape' && selected.length && e.target.matches('input[type="checkbox"]')) clearSelection();
          } },
            h(E.Table, { label: 'Воркеры по фильтру', density: 'regular', columns: cols, rows: rows.map(function (row) {
              return { ...row, selected: selected.includes(row.id) };
            }), sort: sort, onSort: function (next) { if (!busy) { setSort(next);setPage(1); } },
            pageSize: BULK_PAGE_SIZE, page: page, onPageChange: setPage }))
          : h(E.Suggest, { layout: 'strip', tone: 'neutral', role: 'status', title: 'Нет совпадений по фильтру', description: query,
            primaryLabel: 'Очистить фильтр', onPrimary: function () { updateFilter(''); }, close: false }),
        h(E.TableSummaryBar, { label: 'Воркеров по фильтру', total: rows.length, showStatuses: false }),
        selected.length > 0 && div('demo-bulk__actions',
          h(E.BulkActionBar, { label: scope,
            actions: busy ? [] : [
              ...(allPage && !allFiltered ? [{ label: 'Выбрать все ' + rows.length + ' по фильтру', onClick: function () {
                setSelected(rows.map(function (row) { return row.id; }));
              } }] : []),
              { label: act, disabled: !targets.length, onClick: function () { setConfirming(true); } }],
            onClear: busy ? undefined : clearSelection }),
          busy && h('section', { ref: progress, tabIndex: -1, 'aria-label': 'Ход массового действия', className: 'demo-bulk__progress' },
            h(E.Progress, { label: 'Активация воркеров', value: job.processed + ' из ' + job.targets.length,
              percent: 100 * job.processed / job.targets.length })))),
      h(E.Modal, { open: confirming, width: 'sm', footer: 'horizontal', title: 'Активировать воркеры?',
        onClose: function () { setConfirming(false); },
        actions: [
          h(E.Button, { key: 'cancel', type: 'secondary', label: 'Отмена', onClick: function () { setConfirming(false); } }),
          h(E.Button, { key: 'start', label: 'Активировать ' + targets.length, disabled: !targets.length, onClick: start })
        ] },
        'Будет обработано: ' + targets.length + ' из ' + selected.length + '. ' +
        (selected.length !== targets.length ? 'Без права на изменение: ' + (selected.length - targets.length) + '. ' : '') +
        'Действие в демо.'),
      h(E.Modal, { open: !!details, width: 'sm', footer: 'none', title: details?.name,
        onClose: function () { setDetails(null); } }, details && h('dl', { className: 'emcd-kv-list' },
          h(E.KeyValueRow, { label: 'Площадка', value: details.site }),
          h(E.KeyValueRow, { label: 'Доступ', value: details.writable ? 'Изменение доступно' : 'Только просмотр' }))));
  }

  // T20 uses sample choices so the draft can be restored without storing personal data or files.
  var KYC_FIELDS = [
    { step: 'Личные данные', label: 'Имя', options: [{ value: 'alex', label: 'Алексей Иванов' }, { value: 'anna', label: 'Анна Петрова' }] },
    { step: 'Адрес', label: 'Адрес проживания', options: [
      { value: 'house-12', label: 'Новосибирск, ул. Лесная, 12' }, { value: 'house-18', label: 'Новосибирск, ул. Лесная, 18' }
    ] },
    { step: 'Документы', label: 'Документ', options: [{ value: 'sample-doc', label: 'document.pdf' }] }
  ];
  var KYC_STEPS = KYC_FIELDS.map(function (field) { return field.step; }).concat('Проверка');
  var KYC_OUTCOMES = {
    pending: { label: 'На проверке', tone: 'info', description: 'Проверим документы до 16 декабря.' },
    clarify: { label: 'Нужны уточнения', tone: 'warning', description: 'Уточни адрес проживания, чтобы мы продолжили проверку.', action: 'Уточнить данные' },
    rejected: { label: 'Отклонено', tone: 'danger', description: 'Документ просрочен. Подай заявку с действующим документом.', action: 'Подать заново' },
    passed: { label: 'Пройдено', tone: 'success' }
  };
  var KYC_CORRECTION = 'В отправленном адресе нет номера дома. Выбери адрес с номером дома.';
  var KYC_CORRECTION_OPTIONS = [{ value: 'no-house', label: 'Новосибирск, ул. Лесная' }].concat(KYC_FIELDS[1].options);

  function emptyKycDraft(result) {
    return { step: 0, choices: KYC_FIELDS.map(function () { return ''; }), result: result };
  }

  function restoreKycDraft(key, scenario) {
    try {
      var draft = JSON.parse(sessionStorage.getItem(key));
      if (draft && Number.isInteger(draft.step) && draft.step >= 0 && draft.step < KYC_STEPS.length &&
          Array.isArray(draft.choices) && draft.choices.length === KYC_FIELDS.length &&
          draft.choices.every(function (value, index) {
            return value === '' || KYC_FIELDS[index].options.some(function (option) { return option.value === value; });
          }) &&
          draft.choices.slice(0, draft.step).every(Boolean) &&
          (draft.result === '' || Object.hasOwn(KYC_OUTCOMES, draft.result))) return draft;
    } catch {}
    return emptyKycDraft(scenario);
  }

  function KycProgress({ step, compact }) {
    if (compact) return h(F, null,
      h('div', { className: 'demo-kyc__progress', 'aria-hidden': true },
        KYC_STEPS.map(function (label, i) {
          return h('span', { key: label, className: i <= step ? 'demo-kyc__segment--filled' : undefined });
        })),
      h('p', { className: 'demo-caption' }, 'Шаг ' + (step + 1) + ' из 4 · ' + KYC_STEPS[step]));
    return h('ol', { className: 'demo-kyc__steps', 'aria-label': 'Шаги верификации' },
      KYC_STEPS.map(function (label, i) {
        return h('li', { key: label, 'aria-current': step === i ? 'step' : undefined },
          i < step ? h(E.Badge, { size: 's', tone: 'success', style: 'solid',
            label: h(E.Icon, { name: 'check', size: 'xs' }), 'aria-hidden': true })
            : h(E.Badge, { size: 's', tone: step === i ? 'accent' : 'neutral', content: 'number', value: String(i + 1), 'aria-hidden': true }),
          label, i < step && h('span', { className: 'emcd-sr' }, ', пройден'));
      }));
  }

  function KycDemo({ compact, scenario }) {
    var storageKey = 'emcd.demo.kyc.v1.' + (scenario || 'draft');
    var [draft, setDraft] = React.useState(function () { return restoreKycDraft(storageKey, scenario); });
    var [view, setView] = React.useState('profile');
    var [editingReview, setEditingReview] = React.useState(false);
    var [address, setAddress] = React.useState('no-house');
    var [notice, setNotice] = React.useState('');
    var [exitOpen, setExitOpen] = React.useState(false);
    var [exitError, setExitError] = React.useState(false);
    var heading = React.useRef(null);
    var navigation = React.useRef(0);
    var step = draft.step;
    var review = step === KYC_FIELDS.length;
    var profile = view === 'profile';
    var correcting = view === 'clarify';
    var field = KYC_FIELDS[step];
    var outcome = KYC_OUTCOMES[draft.result];
    var hasDraft = draft.choices.some(Boolean);
    var title = profile ? 'Профиль' : correcting ? 'Уточни данные' : review ? 'Проверь данные' : field.step;

    function save(next) {
      setDraft(next);
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(next));
        return true;
      } catch {
        return false;
      }
    }

    function navigate(next) {
      navigation.current++;
      setView(next);
    }

    function start() {
      setNotice('');
      if (draft.result === 'clarify') {
        setAddress('no-house');
        navigate('clarify');
      } else {
        if (draft.result === 'rejected') save(emptyKycDraft(''));
        setEditingReview(false);
        navigate('wizard');
      }
    }

    function changeStep(next) {
      save({ ...draft, step: next });
      navigate('wizard');
    }

    function requestExit() {
      if (hasDraft) setExitOpen(true);
      else navigate('profile');
    }

    function closeExit() {
      setExitError(false);
      setExitOpen(false);
    }

    function discardDraft() {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        setExitError(true);
        return;
      }
      setDraft(emptyKycDraft(scenario));
      setEditingReview(false);
      closeExit();
      setNotice('Черновик удалён.');
      navigate('profile');
    }

    function back() {
      if (editingReview && !correcting) {
        setEditingReview(false);
        changeStep(KYC_FIELDS.length);
      } else if (correcting) {
        navigate('profile');
      } else if (step === 0) {
        requestExit();
      } else {
        changeStep(step - 1);
      }
    }

    function submit(e) {
      e.preventDefault();
      if (correcting) {
        if (address === 'no-house') return;
      } else {
        if (!review && !draft.choices[step]) return;
        if (!review || editingReview) {
          changeStep(editingReview ? KYC_FIELDS.length : step + 1);
          setEditingReview(false);
          return;
        }
        if (!draft.choices.every(Boolean)) return;
      }
      save(emptyKycDraft('pending'));
      setNotice(correcting ? 'Уточнение отправлено. Документы на проверке.' : 'Данные отправлены. Документы на проверке.');
      navigate('profile');
    }

    React.useLayoutEffect(function () {
      if (navigation.current) heading.current?.focus();
    }, [view, step]);

    var savedStep = 'Продолжить верификацию · шаг ' + (step + 1) + ' из 4';
    var primary = { label: correcting ? 'Отправить уточнение' : review ? 'Отправить на проверку' : 'Продолжить',
      htmlType: 'submit', disabled: correcting ? address === 'no-house' : review ? !draft.choices.every(Boolean) : !draft.choices[step] };
    var saveExit = { type: 'tertiary', label: 'Сохранить и выйти', onClick: function () {
      var stored = save(draft);
      setNotice(stored ? 'Черновик сохранён.' : 'Черновик доступен до перезагрузки страницы.');
      navigate('profile');
    } };
    var exitActions = [
      h(E.Button, { key: 'stay', type: 'secondary', label: 'Остаться', onClick: closeExit, 'data-autofocus': '' }),
      h(E.Button, { key: 'discard', type: 'secondary', tone: 'danger', label: 'Прервать', onClick: discardDraft })
    ];
    var exitDescription = h(F, null, h('p', null, 'Текущий черновик будет удалён.'),
      exitError && h('p', { role: 'alert' }, 'Не удалось удалить черновик. Попробуй ещё раз.'));

    var head = h('h1', { ref: heading, tabIndex: -1, className: 'emcd-page-header__title' }, title);
    var labelPosition = compact ? 'above' : 'on-border';
    var panel = profile ? h('div', { className: 'demo-kyc__body' }, head,
      !outcome && h(E.Suggest, { layout: compact ? 'card' : 'strip', title: 'Верификация личности',
        description: hasDraft ? 'В черновике есть введённые данные.' : 'Демонстрационный сценарий с вымышленными данными.',
        close: false, showLeading: false, primaryLabel: hasDraft ? savedStep : 'Пройти верификацию', onPrimary: start }),
      outcome?.description && h(E.Suggest, { layout: compact ? 'card' : 'strip', title: outcome.label,
        tone: outcome.tone === 'info' ? 'neutral' : outcome.tone, description: outcome.description, close: false, showLeading: false,
        primaryAction: !!outcome.action, primaryLabel: outcome.action, onPrimary: start }),
      h(E.ProfileBlock, { login: 'DemoMining', initials: 'DM', layout: compact ? 'stack' : 'row',
        verification: outcome || { tone: 'neutral', label: 'Не верифицирован' }, showInfo: false,
        showAddress: false, showCurrency: false, showUuid: false })) :
      h('form', { className: 'demo-kyc__form', onSubmit: submit },
        h('div', { className: 'demo-kyc__body' },
          !correcting && h(KycProgress, { step: step, compact: compact }),
          !compact && !correcting ? div('demo-kyc__heading', head,
            h(E.IconButton, { type: 'link', label: 'Закрыть мастер', icon: h(E.Icon, { name: 'close' }), onClick: requestExit })) : head,
          h('div', { className: 'demo-kyc__fields' },
            correcting ? h(E.Select, { label: KYC_FIELDS[1].label, labelPosition: labelPosition, hint: KYC_CORRECTION, value: address, onChange: setAddress, options: KYC_CORRECTION_OPTIONS }) :
            review ? KYC_FIELDS.map(function (group, i) {
              return h('section', { key: group.step, className: 'demo-kyc__review' },
                h('h2', { className: 'demo-caption demo-caption--md' }, group.label),
                h('p', null, group.options.find(function (option) { return option.value === draft.choices[i]; })?.label),
                h(E.Button, { type: 'link', size: 's', label: 'Изменить', 'aria-label': 'Изменить: ' + group.label,
                  onClick: function () { setEditingReview(true); changeStep(i); } }));
            }) : h(E.Select, { key: step, label: field.label, labelPosition: labelPosition, value: draft.choices[step], options: field.options,
              onChange: function (value) {
                setDraft({ ...draft, choices: draft.choices.map(function (old, i) { return step === i ? value : old; }) });
              } }),
            compact && !correcting && h(E.Button, saveExit),
            !compact && h('div', { className: 'demo-kyc__actions' },
              (correcting || step > 0 || editingReview) && h(E.Button, { type: 'secondary', label: correcting ? 'Вернуться в профиль' : 'Назад', onClick: back }),
              !correcting && h(E.Button, saveExit), h(E.Button, primary)))),
        compact && h(E.ActionBar, { actions: [primary], className: 'demo-kyc__actionbar' }));

    return h('main', { className: 'demo-kyc emcd-fit' + (compact ? ' demo-kyc--compact' : '') },
      compact && !profile && h(E.TopBar, { level: 'inner', title: 'Верификация', onBack: back }),
      panel,
      compact
        ? h(E.Sheet, { open: exitOpen, title: 'Прервать верификацию?', onClose: closeExit, footer: exitActions }, exitDescription)
        : h(E.Modal, { open: exitOpen, width: 'sm', title: 'Прервать верификацию?', onClose: closeExit, footer: 'horizontal', actions: exitActions }, exitDescription),
      h('span', { role: 'status', className: 'emcd-sr' }, notice));
  }

  function TwoFactorSetupDemo({ app }) {
    var [step, setStep] = React.useState(0);
    var [enabled, setEnabled] = React.useState(false);
    var [code, setCode] = React.useState('');
    var [message, setMessage] = React.useState('');
    var focusOnStep = React.useRef(false);
    var heading = React.useRef(null);
    var input = React.useRef(null);
    var titles = ['Защита и безопасность', 'Выбери способ защиты', 'Подтверди почту', 'Введи код из приложения'];
    var codeError = code.length === 6 && code !== '246810';

    function go(next) {
      focusOnStep.current = true;
      setCode('');
      setMessage('');
      setStep(next);
    }

    function changeCode(value) {
      var next = value.replace(/[^0-9]/g, '').slice(0, 6);
      setCode(next);
      setMessage('');
      if (next === '246810') {
        setEnabled(true);
        go(0);
      }
    }

    async function pasteCode() {
      var target = input.current;
      try {
        var value = await navigator.clipboard.readText();
        if (value.replace(/[^0-9]/g, '').length !== 6) throw Error('Expected six digits');
        // Ignore a clipboard result after the user has left this screen.
        if (target && input.current === target) changeCode(value);
      } catch {
        if (target && input.current === target) setMessage('Введи шесть цифр вручную.');
      }
    }

    React.useLayoutEffect(function () {
      if (focusOnStep.current) heading.current?.focus();
    }, [step]);

    var action = step === 1 ? { label: 'Выбрать приложение', onClick: function () { go(2); } }
      : step === 2 ? { label: 'Подтвердить в демо', onClick: function () { go(3); } } : null;

    return h('main', { className: 'demo-twofa' },
      step > 0 && h(E.TopBar, { platform: app ? 'app' : 'mobile-web', level: 'inner', title: 'Настройка 2FA', onBack: function () { go(step - 1); } }),
      h('section', { className: 'demo-twofa__body' },
        step > 0 && h('p', { className: 'demo-caption' }, 'Шаг ' + step + ' из 3'),
        h('h1', { className: 'emcd-page-header__title', ref: heading, tabIndex: -1 }, titles[step]),
        step === 0 && h(E.Card, { padding: 'm', className: 'demo-twofa__body-card' },
          h(E.SectionHeader, { title: 'Двухфакторная защита', level: 2 }),
          h(E.Status, { tone: enabled ? 'success' : 'neutral', label: enabled ? '2FA включена в демо' : 'Не включена', role: 'status' }),
          !enabled && h(E.Button, { size: app ? 'l' : 'm', label: 'Настроить 2FA', onClick: function () { go(1); } })),
        step === 1 && h(E.Card, { padding: 'm', className: 'demo-twofa__body-card' },
          h(E.SectionHeader, { title: 'Приложение-аутентификатор', level: 2 }),
          h('p', { className: 'demo-caption' }, 'В этом примере используется только приложение.')),
        step === 2 && h('p', null, 'В рабочем сценарии подтверди настройку по ссылке из письма. В демо письмо не отправляется.'),
        step === 3 && h(F, null,
          h('p', { className: 'demo-caption' }, 'Тестовый код: 246810.'),
          h(E.Input, { label: 'Шестизначный код', size: 'l', ref: input, dir: 'ltr', type: 'text', inputMode: 'numeric',
            autoComplete: 'off', value: code, error: codeError ? 'Код не совпадает. Проверь цифры и попробуй ещё раз.' : undefined,
            onChange: function (e) { changeCode(e.target.value); } }),
          h(E.Button, { type: 'tertiary', size: app ? 'l' : 'm', label: 'Вставить код', onClick: pasteCode }),
          !codeError && message && h('p', { role: 'status' }, message))),
      action && h(E.ActionBar, { actions: [{ ...action, size: app ? 'l' : 'm' }] }));
  }

  var params = new URLSearchParams(location.search);
  var settingsGuard = params.get('guard') === '1';
  var useSettingsGuard = settingsGuard && (screen === 'web-settings' || screen === 'mw-settings-notify');
  var useToastPlacement = params.get('toast') === '1' && (screen === 'app-dashboard' || screen === 'mw-dashboard');
  var useDeposit = params.get('deposit') === '1' && (screen === 'web-dashboard' || screen === 'mw-dashboard');
  var entry = h(SCREENS[screen] || WebDashboard);
  if (screen === 'web-dashboard' && params.get('layout') === 'reference') entry = h(ResponsiveDashboardReference);
  if (params.get('formats') === 'reference' && (screen === 'web-dashboard' || screen === 'mw-dashboard')) {
    if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
    document.documentElement.classList.add('emcd-fit');
    entry = h(DataFormatReference, { compact: screen === 'mw-dashboard' });
  }
  if (screen === 'mw-monitoring' || (params.get('fleet') === '1' && screen === 'mon-main')) {
    if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
    var fleetState = params.get('state');
    var fleetPage = Number(params.get('page'));
    entry = h(FleetDemo, {
      compact: screen === 'mw-monitoring', scenario: ['partial', 'offline', 'overload', 'unavailable', 'empty', 'long'].includes(fleetState) ? fleetState : 'default',
      statusKey: params.get('status'), page: Number.isSafeInteger(fleetPage) && fleetPage > 0 ? fleetPage : 1
    });
  }

  if (useSettingsGuard) entry = h(UnsavedSettings, { compact: screen === 'mw-settings-notify' });
  if (params.get('notify') === 'pilot' && screen === 'web-settings') entry = h(NotifySettingsDemo);
  if (params.get('notify') === 'pilot' && screen === 'mw-settings-notify') entry = h(NotifyMobileDemo);
  if (params.get('kyc') === '1' && (screen === 'web-settings' || screen === 'mw-settings-notify')) {
    var reviewScenario = params.get('review');
    entry = h(KycDemo, { compact: screen === 'mw-settings-notify',
      scenario: Object.hasOwn(KYC_OUTCOMES, reviewScenario) ? reviewScenario : '' });
  }
  if (params.get('twofa') === 'pilot' && (screen === 'mw-settings-notify' || screen === 'app-settings-notify')) {
    entry = h(TwoFactorSetupDemo, { app: screen === 'app-settings-notify' });
  }
  if (useToastPlacement) entry = h(ToastPlacementDemo, { app: screen === 'app-dashboard' });
  if (useDeposit) entry = h(DepositDemo, { compact: screen === 'mw-dashboard' });
  if (params.get('withdraw') === 'review' && (screen === 'web-dashboard' || screen === 'mw-dashboard') && !useDeposit && !useToastPlacement) {
    if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
    document.documentElement.classList.add('emcd-fit');
    entry = h(WithdrawReviewDemo, { compact: screen === 'mw-dashboard' });
  }
  if (params.get('withdraw') === 'form' && screen === 'mw-dashboard' && !useDeposit && !useToastPlacement) {
    document.documentElement.classList.add('emcd-fit');
    entry = h(WithdrawReviewDemo, { compact: true, editable: true });
  }
  if (params.get('period') === 'pilot' && screen === 'mw-history') entry = h(MwHistoryPeriod);
  if (params.get('actions') === 'pilot' && screen === 'mw-workers') entry = h(MwWorkerActions);
  var retryScope = params.get('retry');
  if (['row', 'page'].includes(retryScope) && screen === 'mw-workers') entry = h(MwWorkerRetry, { scope: retryScope });
  if (params.get('chart') === 'values' && screen === 'mw-dashboard') entry = h(MwChartValues);
  var withdrawalResult = params.get('result');
  if (params.get('withdraw') === 'result' && ['pending', 'error', 'unknown'].includes(withdrawalResult) &&
    (screen === 'web-dashboard' || screen === 'mw-dashboard') && !useDeposit && !useToastPlacement) {
    document.documentElement.classList.add('emcd-fit');
    entry = h(WithdrawReviewDemo, { compact: screen === 'mw-dashboard', editable: true, resultScenario: withdrawalResult });
  }
  if (params.get('connect') === 'long' && (screen === 'web-dashboard' || screen === 'mw-dashboard') && !useDeposit && !useToastPlacement) {
    if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
    document.documentElement.classList.add('emcd-fit');
    entry = h(PoolConnectionDemo, { compact: screen === 'mw-dashboard' });
  }
  if (params.get('bulk') === '1' && screen === 'web-workers') entry = h(BulkWorkersDemo);
  var workerFilters = params.get('filters') === '1';
  if ((workerFilters && screen === 'web-workers') || (screen === 'mw-workers' && (workerFilters || params.get('sort') === '1'))) {
    if (workerFilters && params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
    entry = h(WorkerFiltersDemo, { compact: screen === 'mw-workers', withFilters: workerFilters,
      floating: screen === 'mw-workers' && params.get('fab') === '1', longValues: workerFilters && params.get('values') === 'long' });
  }
  var workerState = params.get('state');
  if (workerState === 'partial' && (screen === 'web-workers' || screen === 'mw-workers')) {
    entry = h(PartialWorkersDemo, { compact: screen === 'mw-workers' });
  }
  if (['connection-waiting', 'connection-timeout'].includes(workerState) &&
      (screen === 'web-dashboard' || screen === 'mw-dashboard') && !useDeposit && !useToastPlacement) {
    entry = h(WorkerConnectionDemo, { compact: screen === 'mw-dashboard', initialTimeout: workerState === 'connection-timeout' });
  }
  ReactDOM.createRoot(document.getElementById('root')).render(entry);
})();
