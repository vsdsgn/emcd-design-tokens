/* @ds-bundle: {"format":4,"namespace":"EMCD","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Badge"},{"name":"Chip"},{"name":"Checkbox"},{"name":"Radio"},{"name":"RadioGroup"},{"name":"Toggle"},{"name":"Input"},{"name":"Textarea"},{"name":"Modal"},{"name":"Counter"},{"name":"Status"},{"name":"Avatar"},{"name":"Divider"},{"name":"Spinner"},{"name":"Skeleton"},{"name":"Progress"},{"name":"StatusBar"},{"name":"BulkActionBar"},{"name":"Amount"},{"name":"Card"},{"name":"SectionHeader"},{"name":"Slider"},{"name":"Breadcrumbs"},{"name":"PageHeader"},{"name":"StatCard"},{"name":"Tooltip"},{"name":"Toast"},{"name":"Suggest"},{"name":"Tab"},{"name":"Tabs"},{"name":"Segment"},{"name":"Segmented"},{"name":"ListItem"},{"name":"Transaction"},{"name":"MenuItem"},{"name":"Menu"},{"name":"Select"},{"name":"PasswordField"},{"name":"Icon"},{"name":"Coin"},{"name":"AvatarGroup"},{"name":"CoinStack"},{"name":"NavItem"},{"name":"KeyValueRow"},{"name":"Search"},{"name":"SelectCompact"},{"name":"DateCell"},{"name":"Calendar"},{"name":"DateRangePanel"},{"name":"DateRangeField"},{"name":"PageIndicator"},{"name":"LegendSwatch"},{"name":"LegendItem"},{"name":"ChartMetric"},{"name":"TableHeaderCell"},{"name":"TableCell"},{"name":"TableRow"},{"name":"Table"},{"name":"PromoCard"},{"name":"SidebarNavItem"},{"name":"Sidebar"},{"name":"ChartCrosshair"},{"name":"ChartTooltip"},{"name":"Sparkline"},{"name":"ChartPlot"},{"name":"ChartCard"},{"name":"Sheet"},{"name":"TopBar"},{"name":"StatusSummary"},{"name":"PromoCarousel"},{"name":"ActionBar"},{"name":"FloatingButton"},{"name":"TabBarItem"},{"name":"TabBarDeprecated"},{"name":"TabBar"},{"name":"ChartGauge"},{"name":"ChartAxis"},{"name":"TooltipTour"},{"name":"EmptyState"},{"name":"TextBlock"},{"name":"StepperVertical"},{"name":"StepTextVertical"},{"name":"PeriodGrid"},{"name":"TimePickerWheel"},{"name":"StackedBarWidget"},{"name":"AccountWidget"},{"name":"CurrencyItem"},{"name":"ProfileBlock"},{"name":"AuthorizationWidget"},{"name":"TableSummaryBar"},{"name":"StatStrip"},{"name":"FleetSummary"}]} */
/* EMCD DS 2.0 — компоненты React 18. Генерируется scripts/code-build.mjs из packages/react/src/index.js — не править руками. */
(function () {
'use strict';
var React = window.React;
// EMCD DS 2.0 — компоненты React 18 (пачка 1 — пилот из 10 наборов; пачка 2 — ещё 19 наборов; пачка 3 — наборы экранов майнинга и конструкции; пачка 4 — hover графика и выбор периода; пачка 5 — App: Floating button, Tab bar).
// Разметка и классы — те же, что в claude-ds/components/*/style.css (общий CSS для React, Vue и HTML).
// Без JSX и сборщика: React.createElement. Props — по контрактам docs/components/*.md («Props:»).
// Источник для Claude DS (bundle.js → window.EMCD) и для пакета @emcd/react.

const h = React.createElement;
const cx = (...a) => a.filter(Boolean).join(' ');
const useId = React.useId || (() => React.useMemo(() => 'emcd-' + Math.random().toString(36).slice(2, 8), []));

const SPINNER = (cls) => h('svg', { className: cls, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
  h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeOpacity: 0.24, strokeWidth: 2 }),
  h('path', { d: 'M21 12a9 9 0 0 0-9-9', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }));
const CLOSE = h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true },
  h('path', { d: 'M6 6l12 12M18 6L6 18' }));

// Button / Icon button — матрица Figma 30.11: Primary (Default) · Secondary (Default, Accent, Danger) · Tertiary (Default) · Link (Default, Danger).
// 02.12: Inverted, Tertiary outline, Text, Ghost сняты (Text / Ghost → link, Tertiary outline → tertiary). Тон вне матрицы не применяется.
const BTN_TONES = { primary: [], secondary: ['accent', 'danger'], tertiary: [], link: ['danger'] };
const btnCls = (type, tone) => ['emcd-btn--' + (BTN_TONES[type] ? type : 'primary'), (BTN_TONES[type] || []).includes(tone) && 'emcd-btn--' + tone];
const SIZE_MOD = { xs: 'xs', s: 's', m: '', l: 'l', xl: 'xl' }; // xl 56 — устарел 03.12 (в Figma снят), рисуется как раньше; удаление — следующий major

// Следующий major (docs/migration/next-major.md, docs/LESSONS.md#l-081): ломающие изменения API — не молча.
// В разработке (NODE_ENV ≠ production) — одно предупреждение на компонент и свойство; в production и без process (Claude DS) — тишина.
const DEV = typeof process !== 'undefined' && !!process.env && process.env.NODE_ENV !== 'production';
const warnedNext = new Set();
function nextMajor(key, msg) {
  if (!DEV || warnedNext.has(key)) return;
  warnedNext.add(key);
  console.warn(`[EMCD DS next-major] ${key}: ${msg} См. docs/migration/next-major.md`);
}
// Свойство не передано, а его умолчание сменится в следующем major: подсказать задать его явно.
function pendingDefault(comp, props, prop, now, next) {
  if (props && props[prop] === undefined) nextMajor(`${comp}.${prop}`, `без ${prop} сейчас «${now}», в следующем major будет «${next}» — задайте ${prop} явно.`);
}
// Точка статуса _Dot S (Status dot у Tab и Chip): success | warning | danger | neutral
const DOT = (tone, k) => h('span', { key: k, className: cx('emcd-dot', tone && tone !== 'success' && 'emcd-dot--' + tone), 'aria-hidden': true });

/** Button — действие. Одна главная (primary) на экран или блок. fullWidth (05.12, E-083, только добавлено) — на всю ширину контейнера: иконка и подпись — одной группой по центру.
 * size: xs 24 (Web) · s 32 · m 40 (Web, по умолчанию) · l 48 (App, главный CTA внизу экрана); xl 56 — устарел (предупреждение), удаление в следующем major. Иконки — цвета подписи. */
const Button = React.forwardRef(function Button(
  { type = 'primary', tone = 'default', size = 'm', label, children, iconLeft, iconRight, badge, badgeIcon = 'history', loading = false, disabled, htmlType = 'button', fullWidth = false, className, ...rest }, ref) {
  if (size === 'xl') nextMajor('Button.size', 'size="xl" (56) устарел и будет удалён в следующем major — используйте "l" (48).');
  // 22.11: badge — состояние действия после подписи («Авто» + history); Primary — Neutral Solid, остальные — Accent Subtle
  const onFill = type === 'primary';
  const badgeNode = badge ? h(Badge, { size: 's', tone: onFill ? 'neutral' : 'accent', style: onFill ? 'solid' : 'subtle', className: 'emcd-btn__badge', label: badge, icon: badgeIcon ? h(Icon, { name: badgeIcon }) : null }) : null;
  return h('button', {
    ref, type: htmlType, disabled, 'aria-busy': loading || undefined,
    className: cx('emcd-btn', ...btnCls(type, tone), SIZE_MOD[size] && 'emcd-btn--' + SIZE_MOD[size], fullWidth && 'emcd-btn--full', className),
    ...rest,
  }, loading ? SPINNER() : iconLeft, h('span', null, label ?? children), badgeNode, !loading && iconRight);
});

/** Icon button — действие иконкой; `label` обязателен (доступное имя и тултип на Web). size: xs 24 · s 32 · m 40 · l 48 (XL снят). */
const IconButton = React.forwardRef(function IconButton(
  { type = 'tertiary', tone = 'default', size = 'm', label, icon, children, loading = false, disabled, htmlType = 'button', className, ...rest }, ref) {
  pendingDefault('IconButton', arguments[0], 'type', 'tertiary', 'primary');
  return h('button', {
    ref, type: htmlType, disabled, 'aria-label': label, title: label, 'aria-busy': loading || undefined,
    className: cx('emcd-btn', 'emcd-icon-btn', ...btnCls(type, tone), SIZE_MOD[size] && 'emcd-btn--' + SIZE_MOD[size], className),
    ...rest,
  }, loading ? SPINNER() : (icon ?? children));
});

/** Badge — неинтерактивная метка статуса или свойства. Тона Info нет (Info = цвет бренда → accent). */
function Badge({ size = 'm', tone = 'neutral', style = 'subtle', content = 'text', value, label, children, icon, skeleton = false, className, ...rest }) {
  // 22.11: Counter слит в Badge — content='number' (Figma Content=Number): XS 16 → разметка Counter S, S 20 → Counter M
  if (content === 'number') return h(Counter, { size: size === 'xs' ? 's' : 'm', tone, value: value ?? label ?? children, className, ...rest });
  return h('span', {
    className: cx('emcd-badge', size !== 'm' && 'emcd-badge--' + size, tone !== 'neutral' && 'emcd-badge--' + tone, style === 'solid' && 'emcd-badge--solid', skeleton && 'emcd-badge--skeleton', className),
    'aria-hidden': skeleton || undefined, ...rest,
  }, icon, h('span', { className: 'emcd-badge__label' }, label ?? children));
}

/** Chip — фильтр или выбор; `selected` → aria-pressed (инверсная белая плашка). `statusDot` — точка статуса перед подписью (statusTone). `onRemove` — крестик удаления.
 *  skeleton — плашка skeleton/base того же размера (подпись задаёт ширину, скрыта), не нажимается и скрыта от читалки. */
function Chip({ size = 's', selected = false, label, children, metaText, icon, statusDot = false, statusTone = 'success', onRemove, removeLabel = 'Убрать', trailingIcon, disabled, skeleton = false, onClick, className, ...rest }) {
  pendingDefault('Chip', arguments[0], 'size', 's', 'm');
  if (skeleton) {
    return h('span', { className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', 'emcd-chip--skeleton', className), 'aria-hidden': true, ...rest },
      h('span', { className: 'emcd-chip__label' }, label ?? children), metaText != null && h('span', { className: 'emcd-chip__meta' }, metaText));
  }
  const body = [icon, statusDot && DOT(statusTone, 'dot'), h('span', { key: 'l', className: 'emcd-chip__label' }, label ?? children), metaText != null && h('span', { key: 'm', className: 'emcd-chip__meta' }, metaText), trailingIcon];
  if (onRemove) {
    return h('span', { className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', selected && 'emcd-chip--selected', className), ...rest },
      h('button', { type: 'button', className: 'emcd-chip__action', 'aria-pressed': selected, disabled, onClick }, ...body),
      h('button', { type: 'button', className: 'emcd-chip__remove', 'aria-label': removeLabel, disabled, onClick: onRemove }, CLOSE));
  }
  return h('button', { type: 'button', className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', selected && 'emcd-chip--selected', className), 'aria-pressed': selected, disabled, onClick, title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined, ...rest }, ...body);
}

function CheckLike({ kind, status, tone = 'default', size = 'm', controlPosition = 'start', label, description, badge, showLabel = true, children, disabled, onChange, className, inputProps, ...rest }) {
  const ref = React.useRef(null);
  const checked = kind === 'checkbox' ? status === 'on' || status === true : !!status;
  React.useEffect(() => { if (ref.current && kind === 'checkbox') ref.current.indeterminate = status === 'indeterminate'; }, [status, kind]);
  const isToggle = kind === 'toggle';
  const base = isToggle ? 'emcd-toggle' : 'emcd-check';
  const endMod = isToggle ? (controlPosition === 'start' && 'emcd-toggle--start') : (controlPosition === 'end' && 'emcd-check--end');
  return h('label', { className: cx(base, size === 's' && base + '--s', endMod, tone === 'danger' && 'emcd-check--danger', className), ...rest },
    // Без onChange — неуправляемый (кликается в прототипе), с onChange — управляемый.
    h('input', { ref, type: kind === 'radio' ? 'radio' : 'checkbox', role: isToggle ? 'switch' : undefined, disabled,
      ...(onChange ? { checked, onChange: (e) => onChange(e.target.checked, e) } : { defaultChecked: checked }),
      'aria-invalid': tone === 'danger' || undefined, 'aria-label': !showLabel && typeof (label ?? children) === 'string' ? (label ?? children) : undefined, ...inputProps }),
    // showLabel=false (26.11) — контрол без видимой подписи: строка таблицы, слот List item; подпись уходит в aria-label
    showLabel && h('span', { className: base + '__text' },
      // badge (21.11) — Badge S Accent Subtle сразу после подписи: выгода / новизна опции («8% APR»); переносится под длинную подпись
      badge != null ? h('span', { className: 'emcd-check__label-row' }, h('span', { className: 'emcd-check__label', title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined }, label ?? children), h(Badge, { size: 's', tone: 'accent', label: badge, className: 'emcd-check__badge' })) : h('span', { className: 'emcd-check__label', title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined }, label ?? children),
      description && h('span', { className: base + '__desc' }, description)));
}

/** Checkbox — независимый выбор; status: off | on | indeterminate. onChange(checked, event). */
function Checkbox({ status = 'off', ...p }) { return h(CheckLike, { kind: 'checkbox', status, ...p }); }
/** Radio — один из группы; оборачивать в RadioGroup. */
function Radio({ status = false, name, value, ...p }) { return h(CheckLike, { kind: 'radio', status, inputProps: { name, value }, ...p }); }
/** Radio group — fieldset + legend. */
function RadioGroup({ legend, children, className, ...rest }) {
  return h('fieldset', { className: cx('emcd-radio-group', className), role: 'radiogroup', ...rest }, legend && h('legend', null, legend), children);
}
/** Toggle — мгновенное вкл / выкл без кнопки «Сохранить». По умолчанию переключатель справа (controlPosition = end). */
function Toggle({ status = false, controlPosition = 'end', ...p }) { return h(CheckLike, { kind: 'toggle', status, controlPosition, ...p }); }

function Field({ size = 'm', labelPosition = 'on-border', state = 'default', label, hint, error, counter, className, children, as = 'label' }) {
  const isError = state === 'error' || !!error;
  const msg = error || hint;
  const id = useId();
  return h(as, { className: cx('emcd-field', size !== 'm' && 'emcd-field--' + size, labelPosition === 'on-border' && 'emcd-field--on-border', isError && 'emcd-field--error', state === 'disabled' && 'emcd-field--disabled', state === 'readonly' && 'emcd-field--readonly', state === 'skeleton' && 'emcd-field--skeleton', className), 'aria-hidden': state === 'skeleton' || undefined },
    label && h('span', { className: 'emcd-field__label' }, label),
    children(msg ? id : undefined, isError),
    (msg || counter != null) && h('span', { className: 'emcd-field__row' }, msg && h('span', { className: 'emcd-field__hint', id }, msg), counter != null && h('span', { className: 'emcd-field__counter' }, counter)));
}

/** Input — однострочное поле. state: default | error | disabled | readonly | loading | skeleton. */
const Input = React.forwardRef(function Input(
  { size = 'm', labelPosition = 'on-border', state = 'default', label, hint, error, counter, leading, trailing, suffix, className, ...inputProps }, ref) {
  return h(Field, { size, labelPosition, state: state === 'loading' ? 'default' : state, label, hint, error, counter, className },
    (describedBy, isError) => h('span', { className: 'emcd-input' },
      leading && h('span', { className: 'emcd-input__leading' }, leading),
      h('input', { ref, disabled: state === 'disabled', readOnly: state === 'readonly', 'aria-invalid': isError || undefined, 'aria-describedby': describedBy, 'aria-busy': state === 'loading' || undefined, ...inputProps }),
      suffix && h('span', { className: 'emcd-input__suffix' }, suffix),
      state === 'loading' ? h('span', { className: 'emcd-input__trailing' }, SPINNER('emcd-field__spinner')) : trailing && h('span', { className: 'emcd-input__trailing' }, trailing)));
});

/** Textarea — многострочное поле; растёт по содержимому до max-height, дальше скролл. size: m | l (меняет шрифт и отступы); подпись только над полем. */
const Textarea = React.forwardRef(function Textarea(
  { size = 'm', state = 'default', label, hint, error, counter, maxLength, className, value, defaultValue, ...rest }, ref) {
  const [len, setLen] = React.useState(String(value ?? defaultValue ?? '').length);
  const shown = counter ?? (maxLength ? `${value != null ? String(value).length : len}/${maxLength}` : undefined);
  return h(Field, { size, labelPosition: 'above', state, label, hint, error, counter: shown, className },
    (describedBy, isError) => h('textarea', { ref, className: 'emcd-textarea', maxLength, value, defaultValue, disabled: state === 'disabled', readOnly: state === 'readonly', 'aria-invalid': isError || undefined, 'aria-describedby': describedBy,
      onInput: (e) => setLen(e.target.value.length), ...rest }));
});

// Контроллер слоёв Modal · Sheet · Side panel (05.12, E-110…E-113): блок @overlay-core — дословная копия packages/vue/src/overlay.js
// (tests/code/dom.mjs сверяет). Стек общий с Vue (globalThis). См. docs/LESSONS.md#l-081: поведение исправлено, API прежний.
// @overlay-core:begin
const OVERLAY_FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [contenteditable=""], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
function overlayState() {
  const g = typeof globalThis !== 'undefined' ? globalThis : {};
  if (!g.__emcdOverlay) g.__emcdOverlay = { stack: [], scroll: null, listening: false };
  return g.__emcdOverlay;
}
function overlayFocusables(el) {
  return [...el.querySelectorAll(OVERLAY_FOCUSABLE)].filter((n) => !n.closest('[inert], [aria-hidden="true"]') && !n.hidden && n.getAttribute('tabindex') !== '-1' && !(n.closest('details:not([open])') && n.tagName !== 'SUMMARY'));
}
function overlayTop() { const s = overlayState().stack; return s[s.length - 1] || null; }
function overlayOnKey(e) {
  const top = overlayTop();
  if (!top || !top.el.isConnected) return;
  if (e.key === 'Escape') {
    if (e.defaultPrevented) return; // Escape уже обработал вложенный контрол (меню Select, поиск)
    e.preventDefault();
    if (top.opts().dismissible !== false) top.dismiss(e);
    return;
  }
  if (e.key !== 'Tab' || !top.trap) return;
  const list = overlayFocusables(top.el);
  const act = document.activeElement;
  if (!list.length) { e.preventDefault(); top.el.focus(); return; }
  const first = list[0]; const last = list[list.length - 1];
  const inside = top.el.contains(act);
  if (e.shiftKey && (!inside || act === first || act === top.el)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && (!inside || act === last)) { e.preventDefault(); first.focus(); }
}
function overlayOnFocusIn(e) {
  const top = overlayTop();
  if (!top || !top.trap || !top.el.isConnected || top.el.contains(e.target)) return;
  overlayInitialFocus(top.el); // фокус ушёл под верхний слой (клик, программно) — вернуть в верхний
}
function overlayInitialFocus(el) {
  const auto = el.querySelector('[data-autofocus], [autofocus]');
  const list = overlayFocusables(el);
  const target = auto || list.find((n) => !n.matches('.emcd-modal__close, .emcd-sheet__close, .emcd-side-panel__close')) || list[0] || el;
  if (target === el && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
}
function overlayLockScroll() {
  const st = overlayState();
  if (st.scroll || typeof document === 'undefined') return;
  const b = document.body; const gap = window.innerWidth - document.documentElement.clientWidth;
  st.scroll = { overflow: b.style.overflow, paddingRight: b.style.paddingRight };
  b.style.overflow = 'hidden';
  if (gap > 0) b.style.paddingRight = `calc(${getComputedStyle(b).paddingRight} + ${gap}px)`;
}
function overlayUnlockScroll() {
  const st = overlayState();
  if (!st.scroll) return;
  document.body.style.overflow = st.scroll.overflow; document.body.style.paddingRight = st.scroll.paddingRight;
  st.scroll = null;
}
/** Открыть слой: el — корень окна (role=dialog), opts() — { dismissible, onDismiss(e) } на момент события. Вернёт close() — снять слой.
 *  trap=false (окно без затемнения, scrim=false: встроено в макет / демо) — только стек Escape, без удержания фокуса и блокировки прокрутки. */
function overlayOpen(el, opts, trap = true) {
  if (typeof document === 'undefined' || !el) return () => {};
  const st = overlayState();
  const layer = { el, opts, trap, trigger: document.activeElement, dismiss: (e) => { const o = opts(); if (o.onDismiss) o.onDismiss(e); } };
  st.stack.push(layer);
  if (!st.listening) { document.addEventListener('keydown', overlayOnKey); document.addEventListener('focusin', overlayOnFocusIn); st.listening = true; }
  if (trap) { overlayLockScroll(); if (!el.contains(document.activeElement)) overlayInitialFocus(el); }
  return () => {
    const i = st.stack.indexOf(layer);
    if (i < 0) return;
    const wasTop = i === st.stack.length - 1;
    st.stack.splice(i, 1);
    if (!st.stack.some((l) => l.trap)) overlayUnlockScroll();
    if (!st.stack.length) { document.removeEventListener('keydown', overlayOnKey); document.removeEventListener('focusin', overlayOnFocusIn); st.listening = false; }
    const t = layer.trigger;
    if (trap && wasTop && t && t.isConnected && typeof t.focus === 'function' && t !== document.body) {
      const back = () => { try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); } };
      back();
      // окно ещё в DOM (уход, E-126) — фреймворк после коммита может вернуть фокус внутрь (React restoreSelection): повторить после коммита
      Promise.resolve().then(() => { if (el.isConnected && el.contains(document.activeElement) && t.isConnected) back(); });
    }
  };
}
/** Клик по затемнению: закрыть, только если слой верхний и dismissible ≠ false. */
function overlayScrimDismiss(el, e) {
  const top = overlayTop();
  if (!top || top.el !== el || top.opts().dismissible === false) return;
  top.dismiss(e);
}
/** Свайп вниз за грабер / шапку Sheet (E-113): Body прокручивается сам, свайп не перехватывает. Порог — 25 % высоты (≤ 120) или быстрый рывок.
 *  dismissible=false — шторка тянется с сопротивлением и возвращается. Вернёт снятие обработчиков. */
function overlaySwipe(el, opts) {
  if (typeof window === 'undefined' || !el) return () => {};
  let start = null;
  el.style.transform = ''; // окно открыли снова (в т.ч. во время ухода после свайпа) — без остаточного сдвига
  const handle = (t) => t instanceof Element && t.closest('.emcd-sheet__grabber, .emcd-sheet__header') && !t.closest('button, a, input, select, textarea, [role="button"]');
  const down = (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || !handle(e.target)) return;
    start = { y: e.clientY, t: e.timeStamp, dy: 0, id: e.pointerId };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* без захвата */ }
    el.style.transition = 'none';
  };
  const move = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dy = Math.max(0, e.clientY - start.y);
    start.dy = opts().dismissible === false ? dy / 3 : dy;
    el.style.transform = start.dy ? `translateY(${start.dy}px)` : '';
  };
  const up = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const { dy } = start; const v = dy / Math.max(1, e.timeStamp - start.t);
    start = null;
    el.style.transition = 'transform var(--motion-duration-exit, 150ms) var(--motion-easing-standard, cubic-bezier(0.2, 0, 0, 1))';
    const go = opts().dismissible !== false && e.type === 'pointerup' && (dy > Math.min(120, el.offsetHeight * 0.25) || (dy > 24 && v > 0.5));
    if (!go) { el.style.transform = ''; return; }
    const o = opts(); if (o.onDismiss) o.onDismiss(e);
    // E-127: onDismiss не закрыл шторку (окно осталось в стеке и не уходит) — вернуть её на место, а не оставлять сдвинутой
    setTimeout(() => { if (el.isConnected && !el.classList.contains('emcd-sheet--exit') && overlayState().stack.some((l) => l.el === el)) el.style.transform = ''; }, 0);
  };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}
/** Уход окна (05.12, E-126): ждёт CSS-анимацию ухода на el (класс ухода ставит фреймворк: .emcd-sheet--exit — motion/duration/exit), затем done().
 *  Слой к этому моменту уже снят (фокус на триггере, стек и прокрутка освобождены) — окно только доигрывает анимацию.
 *  Нет анимации (reduced motion, SSR, тесты) — done() на следующем такте. Вернёт отмену (окно открыли снова до конца ухода). */
function overlayExit(el, done) {
  if (typeof window === 'undefined' || !el) { done(); return () => {}; }
  let over = false;
  const onEnd = (e) => { if (e.target === el) finish(); };
  const finish = () => { if (over) return; over = true; clearTimeout(timer); el.removeEventListener('animationend', onEnd); done(); };
  const cs = getComputedStyle(el);
  const ms = String(cs.animationDuration || '').split(',').reduce((m, v) => Math.max(m, (parseFloat(v) || 0) * (/ms\s*$/.test(v) ? 1 : 1000)), 0);
  const animated = cs.animationName && cs.animationName !== 'none' && ms > 0;
  if (animated) el.addEventListener('animationend', onEnd);
  const timer = setTimeout(finish, animated ? ms + 50 : 0);
  return () => { if (over) return; over = true; clearTimeout(timer); el.removeEventListener('animationend', onEnd); };
}
// @overlay-core:end
function useOverlay(ref, open, opts, trap = true) {
  const o = React.useRef(opts); o.current = opts;
  useIsoLayoutEffect(() => (open && ref.current ? overlayOpen(ref.current, () => o.current, trap) : undefined), [open, trap]);
}
function useSwipe(ref, open, opts) {
  const o = React.useRef(opts); o.current = opts;
  React.useEffect(() => (open && ref.current ? overlaySwipe(ref.current, () => o.current) : undefined), [open]);
}

/** Modal — диалог. header: title | coin | empty | illustration (иллюстрация, заголовок и описание до 3 строк по центру); footer: single | stacked | horizontal | none. width: sm | md | lg. На Compact — Sheet.
 *  Фокус заперт в окне, начальный — [data-autofocus] или первый контрол, после закрытия — на триггер; прокрутка страницы заблокирована; Escape и фон — только у верхнего слоя.
 *  dismissible (по умолчанию true) — false для необратимого шага: Escape и клик по фону не закрывают (крестик — отдельно, showClose). scrim=false — встроенный макет: без удержания фокуса. */
function Modal({ open = true, header = 'title', footer = 'single', title, description, coin, illustration, divider = false, showClose = true, dismissible = true, onClose, closeLabel = 'Закрыть', width = 'md', children, actions, scrim = true, className }) {
  const id = useId();
  const ref = React.useRef(null);
  // dismissible=false (E-111) — необратимый шаг: Escape и клик по затемнению не закрывают; крестик — по showClose отдельно
  useOverlay(ref, open, { dismissible, onDismiss: () => { if (onClose) onClose(); } }, scrim);
  if (!open) return null;
  const close = showClose && h(IconButton, { type: 'link', label: closeLabel, className: 'emcd-modal__close', onClick: onClose, icon: CLOSE });
  const head = header === 'coin'
    ? h('div', { className: 'emcd-modal__heading' }, coin ?? h('span', { className: 'emcd-modal__coin' }), h('div', null, h('h2', { className: 'emcd-modal__title', id }, title), description && h('p', { className: 'emcd-modal__desc' }, description)))
    : header === 'title' ? h('h2', { className: 'emcd-modal__title', id }, title) : null;
  // Header=Illustration (03.12): крестик в строке шапки, ниже — иллюстрация (слот), заголовок и описание по центру; описание до 3 строк «…»
  const hero = header === 'illustration' && h('div', { className: 'emcd-modal__hero' },
    h('div', { className: 'emcd-modal__media' }, illustration),
    h('div', { className: 'emcd-modal__hero-text' }, h('h2', { className: 'emcd-modal__title', id }, title), description && h('p', { className: 'emcd-modal__desc' }, description)));
  const labelled = !!head || !!hero;
  const dialog = h('div', { className: cx('emcd-modal', width !== 'md' && 'emcd-modal--' + width, footer === 'none' && 'emcd-modal--no-footer', className), role: 'dialog', 'aria-modal': true, 'aria-labelledby': labelled ? id : undefined, 'aria-label': labelled ? undefined : title, 'data-open': '', ref, tabIndex: -1 },
    h('div', { className: cx('emcd-modal__header', hero && 'emcd-modal__header--illustration') }, head, close),
    hero,
    divider && h('hr', { className: 'emcd-modal__divider' }),
    h('div', { className: 'emcd-modal__body' }, typeof children === 'string' ? h('p', null, children) : children),
    footer !== 'none' && h('div', { className: cx('emcd-modal__footer', footer === 'horizontal' && 'emcd-modal__footer--horizontal') }, actions));
  return scrim ? h('div', { className: 'emcd emcd-modal-scrim', onClick: (e) => { if (e.target === e.currentTarget) overlayScrimDismiss(ref.current, e); } }, dialog) : dialog;
}

// ───────────── Пачка 2 ─────────────
// Иконки (24, обводка 1.5, currentColor) — минимальный набор для компонентов; в продукте — иконки DS.
const ICO = (...kids) => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, ...kids);
const P = (d, k) => h('path', { d, key: k });
const C = (r = 9, cy = 12, k = 'c') => h('circle', { cx: 12, cy, r, key: k });
const I = {
  chevronDown: () => ICO(P('M6 9l6 6 6-6')),
  check: () => ICO(P('M5 12.5l4.5 4.5L19 7.5')),
  minus: () => ICO(P('M7 12h10')),
  eye: () => ICO(P('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0', 'p'), C(3)),
  eyeOff: () => ICO(P('M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61M9.88 9.88a3 3 0 1 0 4.24 4.24M3 3l18 18')),
  info: () => ICO(C(), P('M12 11v5M12 8h.01', 'p')),
  checkCircle: () => ICO(C(), P('M8.5 12.5l2.5 2.5 4.5-5', 'p')),
  alertTriangle: () => ICO(P('M10.3 4.2L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 10v4M12 17h.01')),
  alertCircle: () => ICO(C(), P('M12 8v4.5M12 16h.01', 'p')),
  arrowUp: () => ICO(P('M12 19V5M6 11l6-6 6 6')),
  arrowDown: () => ICO(P('M12 5v14M18 13l-6 6-6-6')),
  lightning: () => ICO(P('M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z')),
  exchange: () => ICO(P('M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7')),
  user: () => ICO(C(4, 8), P('M4 21a8 8 0 0 1 16 0', 'p')),
  search: () => ICO(h('circle', { cx: 11, cy: 11, r: 7, key: 'c' }), P('M20 20l-3.5-3.5', 'p')),
};

// Неуправляемый по умолчанию: без value — своё состояние (прототип кликается), с value — управляемый.
function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const set = React.useCallback((v, ...a) => { if (!controlled) setInner(v); if (onChange) onChange(v, ...a); }, [controlled, onChange]);
  return [controlled ? value : inner, set];
}
const ARROW_KEYS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
// Перемещение по группе стрелками (Tabs, Segmented): фокус + выбор, Home / End; в RTL ← и → меняются местами.
function rovingKeys(e, selector) {
  const list = [...e.currentTarget.querySelectorAll(selector)].filter((el) => !el.disabled);
  const i = list.indexOf(document.activeElement);
  if (i < 0) return;
  let step = ARROW_KEYS[e.key];
  if (step && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && getComputedStyle(e.currentTarget).direction === 'rtl') step = -step;
  const next = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : step ? list[(i + step + list.length) % list.length] : null;
  if (!next) return;
  e.preventDefault(); next.focus(); next.click();
}

/** Counter — число у таба, пункта меню, иконки. Не статус. */
/** @deprecated 22.11 — Badge content='number' (Figma: Badge · Content=Number). Оставлен как реализация числа. */
function Counter({ size = 's', tone = 'neutral', value, children, className, ...rest }) {
  return h('span', { className: cx('emcd-counter', size === 'm' && 'emcd-counter--m', tone !== 'neutral' && 'emcd-counter--' + tone, className), ...rest }, value ?? children);
}

/** Status — точка + подпись: состояние, которое обновляется само. showLabel=false — только с aria-label (подпись уходит в него). */
function Status({ size = 's', tone = 'success', label, children, showLabel = true, className, ...rest }) {
  pendingDefault('Status', arguments[0], 'size', 's', 'm');
  const text = label ?? children;
  return h('span', { className: cx('emcd-status', size === 'm' && 'emcd-status--m', tone !== 'success' && 'emcd-status--' + tone, className),
    role: showLabel ? undefined : 'img', 'aria-label': showLabel ? undefined : (typeof text === 'string' ? text : undefined), ...rest },
  h('span', { className: 'emcd-status__dot', 'aria-hidden': true }), showLabel && h('span', { className: 'emcd-status__label' }, text));
}

// Инициалы аватара (03.12): до 2 заглавных — переданные initials или первые буквы имени и фамилии; 2xs и xs — 1 (два не помещаются в круг).
function avatarInitials(initials, name, size) {
  const src = initials != null && String(initials).trim() ? String(initials).trim() : String(name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('');
  return Array.from(src).slice(0, size === '2xs' || size === 'xs' ? 1 : 2).join('').toLocaleUpperCase();
}

/** Avatar — круг: инициалы (Text, до 2 букв; 2xs / xs — 1), иконка (Icon) или фото (Image). status — точка «в сети». */
function Avatar({ size = 'xs', type, initials, name, src, alt = '', icon, status = false, skeleton = false, className, ...rest }) {
  pendingDefault('Avatar', arguments[0], 'size', 'xs', 'm');
  const kind = type ?? (src ? 'image' : (initials || name) ? 'text' : 'icon');
  const letter = avatarInitials(initials, name, size);
  const inner = kind === 'image' ? h('img', { src, alt }) : kind === 'text' ? h('span', { 'aria-hidden': !!name || undefined }, letter) : (icon ?? I.user());
  return h('span', { className: cx('emcd-avatar', size !== 'xs' && 'emcd-avatar--' + size, kind === 'icon' && 'emcd-avatar--icon', skeleton && 'emcd-avatar--skeleton', className),
    role: name && kind !== 'image' ? 'img' : undefined, 'aria-label': name && kind !== 'image' ? name : undefined, 'aria-hidden': skeleton || undefined, ...rest },
  h('span', { className: 'emcd-avatar__circle' }, inner), status && !skeleton && h('span', { className: 'emcd-avatar__status', 'aria-label': 'В сети', role: 'img' }));
}

/** Divider — линия border-subtle. label=true — подпись «или» (только Horizontal). style: solid | dotted (во Vue — variant). */
function Divider({ orientation = 'horizontal', label = false, labelText = 'или', style = 'solid', className, ...rest }) {
  const cls = cx('emcd-divider', orientation === 'vertical' && 'emcd-divider--vertical', style === 'dotted' && 'emcd-divider--dotted', className);
  if (orientation === 'vertical') return h('span', { role: 'separator', 'aria-orientation': 'vertical', className: cls, ...rest });
  if (label) return h('div', { role: 'separator', className: cx(cls, 'emcd-divider--label'), ...rest }, h('span', { className: 'emcd-divider__label' }, labelText));
  return h('hr', { className: cls, ...rest });
}

/** Spinner (Figma Progress circle · Mode=Indeterminate) — неизвестная длительность; цвет от родителя. В блоке — с подписью для скринридера.
 *  size: s 16 (по умолчанию) · m 20 (как иконка в контроле) · l 24; xs — синоним s (16, имя Figma).
 *  Следующий major: имена = Figma — xs 16 · s 20 · m 24, по умолчанию m 24 (docs/migration/next-major.md). */
const SPIN_MOD = { xs: '', s: '', m: 'm', l: 'l' };
function Spinner({ size = 's', label = 'Загрузка', className, ...rest }) {
  pendingDefault('Spinner', arguments[0], 'size', 's (16)', 'm (24)');
  return h('svg', { className: cx('emcd-spinner', SPIN_MOD[size] && 'emcd-spinner--' + SPIN_MOD[size], className), viewBox: '0 0 24 24', fill: 'none', role: 'status', 'aria-label': label, ...rest },
    h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeOpacity: 0.2, strokeWidth: 2 }),
    h('path', { d: 'M21 12a9 9 0 0 0-9-9', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }));
}

/** Skeleton — кирпич загрузки для текста и блоков без своего State=Skeleton (строки списков, факты). shape: text 12 · title 20 (radius/inner) | circle (radius/full) | rect (radius/container).
 *  width / height — по ожидаемому контенту (число — px). Декоративен (aria-hidden): aria-busy — у контейнера. Все скелетоны экрана пульсируют синхронно; reduced motion — статично (patterns 3.11a). */
function Skeleton({ shape = 'text', width, height, className, style, ...rest }) {
  return h('span', { className: cx('emcd-skeleton', shape !== 'text' && 'emcd-skeleton--' + shape, className), 'aria-hidden': true,
    style: width != null || height != null ? { width, height, ...style } : style, ...rest });
}

/** Progress — доля выполненного. percent 0–100 — ширина fill; value — текст справа («6 000 / 10 000 USDT»). Indeterminate — только Accent. */
function Progress({ size = 's', tone = 'accent', mode = 'determinate', label, value, percent = 0, showLabel = true, className, ...rest }) {
  pendingDefault('Progress', arguments[0], 'size', 's', 'm');
  const ind = mode === 'indeterminate';
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  return h('div', { className: cx('emcd-progress', size === 'm' && 'emcd-progress--m', !ind && tone !== 'accent' && 'emcd-progress--' + tone, ind && 'emcd-progress--indeterminate', className), ...rest },
    showLabel && (label != null || value != null) && h('div', { className: 'emcd-progress__row' },
      h('span', { className: 'emcd-progress__label' }, label), !ind && value != null && h('span', { className: 'emcd-progress__value' }, value)),
    h('div', { className: 'emcd-progress__track', role: 'progressbar', 'aria-label': typeof label === 'string' ? label : undefined,
      'aria-valuemin': ind ? undefined : 0, 'aria-valuemax': ind ? undefined : 100, 'aria-valuenow': ind ? undefined : pct, 'aria-valuetext': !ind && typeof value === 'string' ? value : undefined },
    h('span', { className: 'emcd-progress__fill', style: ind ? undefined : { width: pct + '%' } })));
}

/** Status bar — полоса статусов парка (draft; 02.12 — 1:1 как в Мониторинге): подпись Label/MD, дорожка 16 из сегментов по статусам, легенда «Marker Bar M + подпись Label/SM + число Body/SM».
 *  segments: [{ tone: 'danger'|'warning'|'success'|'neutral', label, value, count }] — порядок Danger → Warning → Success → Neutral, ширина сегмента — доля count (минимум 8 px). */
const STATUS_BAR_ORDER = ['danger', 'warning', 'success', 'neutral'];
function StatusBar({ caption, showCaption = true, showLegend = true, segments = [], className, ...rest }) {
  // 07.12 (E-158): пункт легенды есть у каждого статуса; статус с нулём — сегмента в дорожке нет, значение «—» (как Vue и контракт).
  const segs = segments.filter(Boolean).slice().sort((a, b) => STATUS_BAR_ORDER.indexOf(a.tone) - STATUS_BAR_ORDER.indexOf(b.tone));
  const shown = (x) => x.value ?? (Number(x.count) > 0 ? x.count : '—');
  const total = segs.reduce((a, x) => a + (Number(x.count) || 0), 0);
  const summary = segs.map((x) => `${x.label} ${shown(x)}`).join(', ');
  return h('div', { className: cx('emcd-status-bar', className), ...rest },
    showCaption && caption != null && h('p', { className: 'emcd-status-bar__caption' }, caption),
    h('div', { className: 'emcd-status-bar__track', role: 'img', 'aria-label': (typeof caption === 'string' ? caption + ': ' : '') + summary },
      segs.filter((x) => Number(x.count) > 0).map((x, i) => h('span', { key: i, className: cx('emcd-status-bar__segment', 'emcd-status-bar__segment--' + x.tone), style: { flexGrow: total ? Number(x.count) / total : 1 } }))),
    showLegend && h('ul', { className: 'emcd-status-bar__legend', 'aria-hidden': true },
      segs.map((x, i) => h('li', { key: i, className: 'emcd-status-bar__item' }, h(LegendSwatch, { marker: 'bar', tone: x.tone, size: 'm' }), h('span', { className: 'emcd-status-bar__label', title: typeof x.label === 'string' ? x.label : undefined }, x.label), h('span', { className: 'emcd-status-bar__value' }, shown(x))))));
}

/** Bulk action bar — полоса массовых действий над выбранными строками (draft, 22.11): «Выбрано N из M», до двух действий (Button Tertiary M),
 *  «⋯» (onMore — Menu с остальными, удаление — там), «Снять выбор» (onClear, Esc). count / total — числа; label — свой текст вместо «Выбрано N из M». */
function BulkActionBar({ count, total, label, actions = [], onMore, moreLabel = 'Ещё действия', onClear, clearLabel = 'Снять выбор', toolbarLabel = 'Действия с выбранными', className, ...rest }) {
  const text = label ?? `Выбрано ${count}${total != null ? ' из ' + total : ''}`;
  return h('div', { role: 'toolbar', 'aria-label': toolbarLabel, className: cx('emcd-bulk-bar', className),
    onKeyDown: (e) => { if (e.key === 'Escape' && onClear) onClear(e); }, ...rest },
    h('span', { className: 'emcd-bulk-bar__count', 'aria-live': 'polite' }, text),
    h('span', { className: 'emcd-bulk-bar__actions' },
      actions.slice(0, 2).map((a, i) => h(Button, { key: i, type: 'tertiary', size: 'm', label: a.label, iconLeft: a.icon && h(Icon, { name: a.icon, size: 'sm' }), onClick: a.onClick, disabled: a.disabled })),
      onMore && h(IconButton, { type: 'tertiary', size: 'm', label: moreLabel, icon: h(Icon, { name: 'more-horizontal' }), onClick: onMore })),
    onClear && h(IconButton, { type: 'link', size: 'm', label: clearLabel, icon: h(Icon, { name: 'close' }), onClick: onClear }));
}

const MINUS = '−';
/** Amount — сумма + тикер (неразрывный пробел) + фиат второй строкой. Sign: positive «+» и цвет успеха; negative «−» (U+2212), не красный.
 *  tone (19.11): default | success | danger — цвет суммы и тикера без знака (только sign none; итог дохода в Калькуляторе — success); со знаком не применяется.
 *  skeleton — загрузка: строка значения → плашка высотой строки размера (на всю доступную ширину, не шире предела размера), фиат → короче, если showFiat; sign не применяется. */
function Amount({ size = 's', sign = 'none', tone = 'default', value, ticker, fiat, showFiat = true, align = 'start', skeleton = false, className, ...rest }) {
  if (skeleton) {
    return h('span', { className: cx('emcd-amount', size !== 's' && 'emcd-amount--' + size, align === 'end' && 'emcd-amount--end', 'emcd-amount--skeleton', className), 'aria-busy': true, ...rest },
      h('span', { className: 'emcd-amount__row' }, h('span', { className: 'emcd-amount__bone', 'aria-hidden': true })),
      showFiat && h('span', { className: 'emcd-amount__bone emcd-amount__bone--fiat', 'aria-hidden': true }));
  }
  let v = value;
  if (typeof v === 'number' || typeof v === 'string') {
    v = String(v).replace(/^[-+−]\s*/, '');
    if (sign === 'positive') v = '+' + v; else if (sign === 'negative') v = MINUS + v;
  }
  return h('span', { className: cx('emcd-amount', size !== 's' && 'emcd-amount--' + size, sign !== 'none' && 'emcd-amount--' + sign, sign === 'none' && tone !== 'default' && 'emcd-amount--tone-' + tone, align === 'end' && 'emcd-amount--end', className), ...rest },
    h('span', { className: 'emcd-amount__row' }, h('span', { className: 'emcd-amount__value' }, v), ticker != null && ' ', ticker != null && h('span', { className: 'emcd-amount__ticker' }, ticker)),
    showFiat && fiat != null && h('span', { className: 'emcd-amount__fiat' }, fiat));
}

/** Card — подложка: Level по вложенности, Radius, Padding, Border. Кликабельная — href (ссылка) или onClick (кнопка) на всю площадь.
 *  ambientLight (19.11) — фоновое пятно light/ambient справа сверху, обрезано радиусом карточки; в стиле Base прозрачное (видно в Expressive). Одна герой-карточка на экран. */
function Card({ level = 1, radius = 'container', padding = 's', border = true, ambientLight = false, as, href, onClick, children, className, ...rest }) {
  const tag = as ?? (href ? 'a' : onClick ? 'button' : 'div');
  return h(tag, { href, onClick, type: tag === 'button' ? 'button' : undefined,
    className: cx('emcd-card', Number(level) !== 1 && 'emcd-card--level-' + level, radius !== 'container' && 'emcd-card--radius-' + radius, padding !== 's' && 'emcd-card--padding-' + padding, border && 'emcd-card--border', ambientLight && 'emcd-card--ambient', (href || onClick) && 'emcd-card--interactive', className), ...rest }, children);
}

/** Section header — заголовок секции внутри карточки или формы (draft, 19.11): title (заголовок h2–h4, по умолчанию h3), caption — строка body/sm text/secondary, trailing — слот справа (Toggle, Button Text, Badge, Select compact).
 *  size: m — label/lg 16 Medium (секция карточки) · s — label/md 14 Medium (подсекция). Заголовок страницы — не он (Page header); шапка виджета — Card / Chart card. */
function SectionHeader({ size = 'm', level = 3, title, caption, showCaption, trailing, showTrailing, children, className, ...rest }) {
  const lv = [2, 3, 4].includes(Number(level)) ? Number(level) : 3;
  const withCaption = (showCaption ?? caption != null) && caption != null;
  const tr = trailing ?? children;
  const withTrailing = (showTrailing ?? tr != null) && tr != null;
  return h('div', { className: cx('emcd-section-header', size === 's' && 'emcd-section-header--s', size === 'l' && 'emcd-section-header--l', className), ...rest },
    h('div', { className: 'emcd-section-header__text' },
      h('h' + lv, { className: 'emcd-section-header__title' }, title),
      withCaption && h('p', { className: 'emcd-section-header__caption' }, caption)),
    withTrailing && h('div', { className: 'emcd-section-header__trailing' }, tr));
}

/** Page header — шапка страницы (beta, 19.11). size: large — Web, Heading/XL, действия справа (до двух: Secondary M + Primary M);
 *  compact — под Top bar на корневых экранах App / мобильного веба, Heading/LG, действия рядом под заголовком с переносом.
 *  title — заголовок `level` (по умолчанию h1); subtitle — сводка одной строкой (showSubtitle); breadcrumbs — слот, только на вложенных страницах Web
 *  (оборачивается в nav «Хлебные крошки»); actions — слот (showActions); tabs — слот Tabs того же размера, последним (showTabs). Контракт: docs/components/page-header.md */
/** Breadcrumbs — путь к текущей странице (Web, над заголовком Page header). items: [{ label, href, onClick, disabled }] — последний = текущая страница (не ссылка, aria-current).
 *  Больше 4 уровней (или collapsed) — первый · «…» · два последних; «…» — кнопка, открывает Menu со скрытыми уровнями (Esc — закрыть). Разделитель «/» — CSS, скрыт от читалки. */
/** Slider — 🟠 draft. type: single — значение (steps — число шагов 3 / 5 / 10, точки на треке; labels — подписи шагов) | range — диапазон [от, до] на непрерывной шкале.
 *  value / defaultValue — число (single) или [a, b] (range); onChange(next). format(v) — подпись значения; valueText — своя строка вместо format. Нативные input[type=range]. */
function Slider({ type = 'single', size = 'm', label, showLabel = true, info, value, defaultValue, onChange, min = 0, max = 100, step, steps, labels = false, format, valueText,
  description, disabled = false, startLabel = 'От', endLabel = 'До', className, ...rest }) {
  if (steps) pendingDefault('Slider', arguments[0], 'labels', 'false', 'true');
  const range = type === 'range';
  const st = step ?? (steps ? (max - min) / (steps - 1) : 1);
  const init = defaultValue ?? (range ? [min, max] : min);
  const [cur, setCur] = useControllable(value, init, onChange);
  const fmt = format || ((v) => String(v));
  const pct = (v) => ((Number(v) - min) / (max - min || 1)) * 100;
  const [a, b] = range ? cur : [min, cur];
  const id = useId();
  const set = (i) => (e) => { const v = Number(e.target.value); if (!range) return setCur(v); const n = [...cur]; n[i] = i === 0 ? Math.min(v, n[1]) : Math.max(v, n[0]); setCur(n); };
  const shown = valueText ?? (range ? fmt(a) + ' – ' + fmt(b) : fmt(cur));
  const marks = steps ? Array.from({ length: steps }, (_, i) => min + i * (max - min) / (steps - 1)) : [];
  const input = (v, i, aria) => h('input', { key: i, type: 'range', className: 'emcd-slider__input', min, max, step: st, value: v, disabled, onChange: set(i),
    'aria-label': aria, 'aria-labelledby': aria ? undefined : (showLabel && label ? id : undefined), 'aria-valuetext': fmt(v) });
  return h('div', { className: cx('emcd-slider', size === 's' && 'emcd-slider--s', range && 'emcd-slider--range', disabled && 'emcd-slider--disabled', className), style: { '--a': pct(a) / 100, '--b': pct(b) / 100 }, ...rest },
    (showLabel && label != null) && h('div', { className: 'emcd-slider__head' }, h('span', { id, className: 'emcd-slider__label' }, h('span', { className: 'emcd-slider__label-text' }, label), info), h('span', { className: 'emcd-slider__value', 'aria-hidden': true }, shown)),
    h('div', { className: 'emcd-slider__track' }, h('span', { className: 'emcd-slider__fill', 'aria-hidden': true }),
      !range && marks.map((m, i) => h('span', { key: i, className: cx('emcd-slider__dot', m <= cur && 'emcd-slider__dot--on'), style: { left: 'calc(' + pct(m) + '% + ' + (9 - 18 * pct(m) / 100) + 'px)' }, 'aria-hidden': true })),
      range ? [input(a, 0, (label ? label + ': ' : '') + startLabel), input(b, 1, (label ? label + ': ' : '') + endLabel)] : input(cur, 0)),
    labels && marks.length > 0 && h('div', { className: 'emcd-slider__marks', 'aria-hidden': true }, marks.map((m, i) => h('span', { key: i }, fmt(m)))),
    description != null && h('p', { className: 'emcd-slider__desc' }, description));
}

function Breadcrumbs({ items = [], collapsed, label = 'Хлебные крошки', moreLabel = 'Показать скрытые уровни', className, ...rest }) {
  const [open, setOpen] = React.useState(false);
  const id = useId();
  const fold = (collapsed ?? items.length > 4) && items.length > 3;
  const hidden = fold ? items.slice(1, -2) : [];
  const shown = fold ? [items[0], null, ...items.slice(-2)] : items;
  const go = (it) => (e) => { setOpen(false); if (it.onClick) it.onClick(e); else if (it.href && typeof window !== 'undefined') window.location.assign(it.href); };
  const last = items.length - 1;
  return h('nav', { className: cx('emcd-breadcrumbs', className), 'aria-label': label, ...rest },
    h('ol', { className: 'emcd-breadcrumbs__list' }, shown.map((it, i) => {
      if (it === null) return h('li', { key: 'more' }, h('button', { type: 'button', className: 'emcd-breadcrumbs__item', 'aria-label': moreLabel, 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': open ? id : undefined,
        onClick: () => setOpen(!open), onKeyDown: (e) => { if (e.key === 'Escape') setOpen(false); } }, '…'));
      const isCur = items.indexOf(it) === last;
      return h('li', { key: i },
        isCur ? h('span', { className: 'emcd-breadcrumbs__item emcd-breadcrumbs__item--current', 'aria-current': 'page', title: typeof it.label === 'string' ? it.label : undefined }, it.label)
          : h('a', { className: 'emcd-breadcrumbs__item', href: it.disabled ? undefined : it.href, 'aria-disabled': it.disabled || undefined, onClick: it.onClick, title: typeof it.label === 'string' ? it.label : undefined }, it.label));
    })),
    open && hidden.length > 0 && h(Menu, { id, label: moreLabel, className: 'emcd-breadcrumbs__menu', onKeyDown: (e) => { if (e.key === 'Escape') setOpen(false); },
      items: hidden.map((it, i) => ({ value: i, label: it.label, disabled: it.disabled, onClick: go(it) })) }));
}

/** Page header — шапка страницы. content (06.12, E-132; = Figma ось Content, только добавлено; по умолчанию 'title'): 'title' — прежний вид (заголовок, подзаголовок, табы под ним);
 *  'tabs-only' — Tabs раздела вместо заголовка: одна строка (tabs слева, actions справа), линия border/subtle под всей шапкой, Large — высота 80 (docs/exceptions.md), Compact — Tabs M + Icon button;
 *  крошки и подзаголовок не выводятся, showTabs не действует (вкладки — само содержимое), заголовок остаётся для скринридера (скрытый h1). */
function PageHeader({ size = 'large', content = 'title', level = 1, title, subtitle, showSubtitle, breadcrumbs, breadcrumbsLabel = 'Хлебные крошки', actions, showActions, tabs, showTabs, className, ...rest }) {
  const lv = [1, 2, 3].includes(Number(level)) ? Number(level) : 1;
  const on = (show, v) => (show ?? true) && v != null && v !== false;
  if (content === 'tabs-only') {
    return h('header', { className: cx('emcd-page-header', size === 'compact' && 'emcd-page-header--compact', 'emcd-page-header--tabs-only', className), ...rest },
      title != null && h('h' + lv, { className: 'emcd-page-header__title emcd-page-header__title--hidden' }, title),
      h('div', { className: 'emcd-page-header__row' },
        tabs != null && tabs !== false && h('div', { className: 'emcd-page-header__tabs' }, tabs),
        on(showActions, actions) && h('div', { className: 'emcd-page-header__actions' }, actions)));
  }
  return h('header', { className: cx('emcd-page-header', size === 'compact' && 'emcd-page-header--compact', className), ...rest },
    Array.isArray(breadcrumbs) ? h(Breadcrumbs, { items: breadcrumbs, label: breadcrumbsLabel, className: 'emcd-page-header__breadcrumbs' })
      : breadcrumbs != null && breadcrumbs !== false && h('nav', { className: 'emcd-page-header__breadcrumbs', 'aria-label': breadcrumbsLabel }, breadcrumbs),
    h('div', { className: 'emcd-page-header__row' },
      h('div', { className: 'emcd-page-header__text' },
        h('h' + lv, { className: 'emcd-page-header__title' }, title),
        on(showSubtitle, subtitle) && h('p', { className: 'emcd-page-header__subtitle' }, subtitle)),
      on(showActions, actions) && h('div', { className: 'emcd-page-header__actions' }, actions)),
    on(showTabs, tabs) && h('div', { className: 'emcd-page-header__tabs' }, tabs));
}

const DELTA_TONE = { success: 'success', danger: 'danger', neutral: 'neutral' };
/** Stat card — один показатель. skeleton — полосы на месте подписи, числа и дельты (дельта — если delta), высота как у Default; тон в загрузке — neutral (решает родитель). tone: neutral | danger | warning | success (плитки статусной сводки); align: start | center (плитки статусов).
 *  delta + deltaValue («+4,2 %») + deltaTone: success рост · danger падение · neutral без изменений. link — Icon button XS с шевроном chevron-right, как в Figma (onLink): Danger — Secondary Danger, иначе Tertiary. */
function StatCard({ tone = 'neutral', align = 'start', size = 'm', label, value, unit, info = true, infoText, delta = true, deltaValue, deltaTone = 'success', deltaCaption, showFooter = false, footer,
  link = false, linkLabel = 'Открыть список', onLink, ambientLight = false, skeleton = false, className, ...rest }) {
  if (arguments[0] && arguments[0].info === undefined && infoText) nextMajor('StatCard.info', 'без info сейчас ⓘ видна (true), в следующем major будет false (Figma Info = Off, 04.12) — задайте info явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
  const cls = cx('emcd-stat', tone !== 'neutral' && 'emcd-stat--' + tone, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', ambientLight && 'emcd-stat--ambient', skeleton && 'emcd-stat--skeleton', className);
  if (skeleton) {
    const bones = size === 's' ? [72, 100, 16, 56] : [100, 140, 20, 80]; // 07.12 E-150: полосы как в Figma (S 72 · 100 · 56, M 100 · 140 · 80)
    return h('div', { className: cls, 'aria-busy': true, ...rest },
      h('div', { className: 'emcd-stat__label-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[0], height: 12 } })),
      h('div', { className: 'emcd-stat__value-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[1], height: bones[2] } })),
      // строки — как у Default (та же высота): дельта — только при delta, подвал — при showFooter
      delta && h('div', { className: 'emcd-stat__delta-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[3], height: 12 } })),
      showFooter && footer != null && h('div', { className: 'emcd-stat__footer' }, footer));
  }
  return h('div', { className: cls, ...rest },
    h('div', { className: 'emcd-stat__label-row' }, h('span', { className: 'emcd-stat__label' }, label),
      info && infoText && h(Tooltip, { text: infoText }, h('button', { type: 'button', className: 'emcd-stat__info', 'aria-label': 'Что это' }, I.info()))),
    h('div', { className: 'emcd-stat__value-row' }, h('span', { className: 'emcd-stat__value' }, value), unit != null && h('span', { className: 'emcd-stat__unit' }, unit)),
    delta && deltaValue != null && h('div', { className: 'emcd-stat__delta-row' },
      h(Badge, { size: 's', tone: DELTA_TONE[deltaTone] || 'neutral', label: deltaValue }), deltaCaption != null && h('span', { className: 'emcd-stat__caption' }, deltaCaption)),
    showFooter && footer != null && h('div', { className: 'emcd-stat__footer' }, footer),
    link && h(IconButton, { type: tone === 'danger' ? 'secondary' : 'tertiary', tone: tone === 'danger' ? 'danger' : 'default', size: 'xs', label: linkLabel, className: 'emcd-stat__link', icon: h(Icon, { name: 'chevron-right' }), onClick: onLink }));
}

const TIP_ARROW = h('svg', { className: 'emcd-tooltip__arrow', viewBox: '0 0 26 9', 'aria-hidden': true },
  h('path', { className: 'emcd-tooltip__arrow-fill', d: 'M0 -1.5V.5L10.6 7.9Q13 9.6 15.4 7.9L26 .5V-1.5Z' }),
  h('path', { className: 'emcd-tooltip__arrow-edge', d: 'M0 .5L10.6 7.9Q13 9.6 15.4 7.9L26 .5' }));
/** Tooltip — подсказка к элементу на Web. С children — оборачивает триггер (наведение, фокус, Escape скрывает); без children — сам пузырь (макет). */
function Tooltip({ placement = 'top', tone = 'neutral', arrow = 'center', text, children, open, className, ...rest }) {
  const id = useId();
  const [hidden, setHidden] = React.useState(false);
  const bubble = h('span', { role: 'tooltip', id, className: cx('emcd-tooltip', 'emcd-tooltip--' + placement, tone === 'accent' && 'emcd-tooltip--accent', arrow !== 'center' && 'emcd-tooltip--arrow-' + arrow, className), ...rest }, h('span', { className: 'emcd-tooltip__text' }, text), TIP_ARROW);
  if (children == null) return bubble;
  const trigger = React.isValidElement(children) ? React.cloneElement(children, { 'aria-describedby': id }) : children;
  return h('span', { className: 'emcd-tooltip-anchor', 'data-open': open ? '' : undefined, 'data-hidden': hidden ? '' : undefined,
    onKeyDown: (e) => { if (e.key === 'Escape') setHidden(true); }, onMouseLeave: () => setHidden(false), onBlur: () => setHidden(false) }, trigger, open === false ? null : bubble);
}

const TOAST_GLYPH = { info: 'M12 11v5M12 7.8h.01', success: 'M8 12.3l2.8 2.8 5.2-5.6', warning: 'M12 7.5v5M12 16.2h.01', danger: 'M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6' };
/** Toast — отклик на действие, исчезает сам (duration, мс). Card — Web; Informer — App сверху; Snack — App снизу (22.11, бывший Snack). Без onClose крестик скрывает сам Toast. */
function Toast({ layout = 'card', tone = 'info', title, showTitle = true, description, showDescription = true, actions = false, actionLabel = 'Открыть', onAction,
  close = true, onClose, closeLabel = 'Закрыть уведомление', icon = true, timer = false, duration, safeArea = true, open, className, children, ...rest }) {
  const [shown, setShown] = React.useState(true);
  const visible = open ?? shown;
  const left = React.useRef(duration);
  const started = React.useRef(0);
  const tm = React.useRef(null);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  const hide = React.useCallback(() => { setShown(false); if (closeRef.current) closeRef.current(); }, []);
  const start = React.useCallback(() => { if (!left.current) return; started.current = Date.now(); clearTimeout(tm.current); tm.current = setTimeout(hide, left.current); }, [hide]);
  const pause = () => { if (!tm.current) return; clearTimeout(tm.current); tm.current = null; left.current = Math.max(0, left.current - (Date.now() - started.current)); };
  React.useEffect(() => { left.current = duration; if (visible && duration) start(); return () => clearTimeout(tm.current); }, [visible, duration, start]);
  if (!visible) return null;
  if (layout === 'snack') { // 22.11: Snack слит в Toast — тёмная плашка App у нижнего края, одна строка, линейная иконка, действие без крестика
    const ico = { info: I.info, neutral: I.info, success: I.checkCircle, warning: I.alertTriangle, danger: I.alertCircle }[tone] || I.info;
    return h('div', { role: tone === 'danger' ? 'alert' : 'status', 'aria-live': tone === 'danger' ? 'assertive' : 'polite',
      className: cx('emcd-toast', 'emcd-toast--snack', tone !== 'info' && 'emcd-toast--' + tone, className), onMouseEnter: duration ? pause : undefined, onMouseLeave: duration ? start : undefined, ...rest },
    icon && h('span', { className: 'emcd-toast__snack-icon', 'aria-hidden': true }, ico()),
    h('p', { className: 'emcd-toast__title' }, title), children,
    actions && (actions === true ? h(Button, { type: 'link', size: 'm', label: actionLabel, onClick: onAction, className: 'emcd-toast__snack-action' }) : actions));
  }
  const card = layout !== 'informer';
  const btns = actions === true ? h(Button, { type: 'secondary', size: 's', label: actionLabel, onClick: onAction }) : actions || null;
  return h('div', { role: tone === 'danger' ? 'alert' : 'status', 'aria-live': tone === 'danger' ? 'assertive' : 'polite',
    className: cx('emcd-toast', !card && 'emcd-toast--informer', tone !== 'info' && 'emcd-toast--' + tone, !card && safeArea && 'emcd-toast--safe-area', className),
    style: timer && duration ? { '--emcd-toast-duration': duration + 'ms' } : undefined, onMouseEnter: duration ? pause : undefined, onMouseLeave: duration ? start : undefined, ...rest },
  card && icon && tone !== 'neutral' && h('span', { className: 'emcd-toast__icon' },
    h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('circle', { cx: 12, cy: 12, r: 12 }), h('path', { d: TOAST_GLYPH[tone] }))),
  h('div', { className: 'emcd-toast__content' },
    showTitle && title != null && h('p', { className: 'emcd-toast__title' }, title),
    card && showDescription && description != null && h('p', { className: 'emcd-toast__desc' }, description),
    children,
    card && btns && h('div', { className: 'emcd-toast__actions' }, btns)),
  (close || (card && timer)) && h('div', { className: 'emcd-toast__tools' },
    card && timer && h('svg', { className: 'emcd-toast__timer', viewBox: '0 0 16 16', 'aria-hidden': true }, h('circle', { cx: 8, cy: 8, r: 6 }), h('circle', { cx: 8, cy: 8, r: 6 })),
    close && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-toast__close', icon: CLOSE, onClick: hide })));
}

const SUGGEST_ICON = { neutral: I.info, accent: I.info, success: I.checkCircle, warning: I.alertTriangle, danger: I.alertCircle };
/** Suggest — сообщение внутри страницы (Card — в колонке; Strip — вверху на всю ширину). 0–2 кнопки; крестик скрывает. */
function Suggest({ layout = 'card', tone = 'neutral', title, showTitle = true, description, showDescription = true, showLeading, leading,
  primaryAction = true, primaryLabel = 'Подробнее', onPrimary, toned = false, actionType, secondaryAction = false, secondaryLabel = 'Позже', onSecondary,
  close = true, onClose, closeLabel = 'Скрыть', className, children, ...rest }) {
  const [shown, setShown] = React.useState(true);
  if (!shown) return null;
  const strip = layout === 'strip';
  // Strip (17.11, по продукту) — без иконки: левый блок только если явно передан leading или showLeading
  const lead = showLeading ?? (strip ? (toned || leading != null) : true);
  const act = actionType ?? (toned ? 'tertiary' : 'secondary'); // toned (04.12) — Tertiary S; умолчание для strip — NM-18
  return h('section', { className: cx('emcd-suggest', strip && 'emcd-suggest--strip', toned && 'emcd-suggest--toned', tone !== 'neutral' && 'emcd-suggest--' + tone, !close && 'emcd-suggest--no-close', className), ...rest },
    // Декор Expressive (01.12, legacy Banner 2.0): обводка цвета тона (decor/tint) + свечение снизу light/status/<тон> (decor/light); в Base не рисуется
    h('span', { className: 'emcd-suggest__decor', 'aria-hidden': true }, h('span', { className: 'emcd-suggest__light' })),
    lead && h('span', { className: 'emcd-suggest__leading' }, leading ?? (SUGGEST_ICON[tone] || I.info)()),
    h('div', { className: 'emcd-suggest__content' },
      h('div', { className: 'emcd-suggest__text' },
        showTitle && title != null && h('p', { className: 'emcd-suggest__title' }, title),
        showDescription && description != null && h('p', { className: 'emcd-suggest__desc' }, description), children),
      primaryAction && h('div', { className: 'emcd-suggest__actions' },
        // Действие (26.11, Figma): Secondary S у всех тонов — подложка нейтральная (surface/level-2), Primary внутри Suggest не используем
        h(Button, { type: act, size: 's', label: primaryLabel, onClick: onPrimary }),
        secondaryAction && h(Button, { type: 'tertiary', size: 's', label: secondaryLabel, onClick: onSecondary }))),
    close && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-suggest__close', icon: CLOSE, onClick: () => { setShown(false); if (onClose) onClose(); } }));
}

const TabsCtx = React.createContext(null);
/** Tab — вкладка Tabs. size: s | m | l | page (табы-заголовок страницы, было xl). counter — число в Counter (Neutral; counterTone accent / danger — только если требует действия).
 *  statusDot — точка статуса перед подписью (табы-фильтры по статусу), тон — statusTone. */
function Tab({ size, selected, value, label, children, counter, counterTone = 'neutral', icon, statusDot = false, statusTone = 'success', disabled, skeleton = false, onClick, className, ...rest }) {
  const ctx = React.useContext(TabsCtx);
  const sz = size ?? (ctx && ctx.size) ?? 'm';
  const sel = ctx && value !== undefined ? ctx.value === value : !!selected;
  // Roving tabindex (E-115): в группе фокусируема ровно одна вкладка — выбранная, а если она Disabled / Skeleton — первая доступная
  const stop = ctx && value !== undefined && ctx.focusValue !== undefined ? ctx.focusValue === value : sel;
  return h('button', { type: 'button', role: 'tab', 'aria-selected': sel, tabIndex: ctx ? (stop ? 0 : -1) : undefined, disabled: disabled || skeleton, 'aria-hidden': skeleton || undefined,
    className: cx('emcd-tab', sz !== 'm' && 'emcd-tab--' + sz, skeleton && 'emcd-tab--skeleton', className),
    onClick: (e) => { if (ctx && value !== undefined) ctx.select(value, e); if (onClick) onClick(e); }, ...rest },
  icon, statusDot && DOT(statusTone), h('span', { className: 'emcd-tab__label' }, label ?? children),
  counter != null && counter !== false && h(Counter, { size: sz === 'l' || sz === 'page' ? 'm' : 's', tone: counterTone, value: counter }),
  h('span', { className: 'emcd-tab__ring', 'aria-hidden': true }));
}
/** Tabs — бар вкладок (2–6). items: [{ value, label, counter, icon, disabled }] или дети Tab с value. Без value — неуправляемый (выбрана первая доступная: не Disabled и не Skeleton). */
function Tabs({ size = 'm', fill = false, items, value, defaultValue, onChange, label, children, className, ...rest }) {
  const kids = React.Children.toArray(children).filter(React.isValidElement);
  // E-115 (05.12): умолчание — первая доступная вкладка, а не первая по счёту (Disabled / Skeleton с клавиатуры не выбрать)
  const tabs = items ? items.map((it, i) => ({ value: it.value ?? i, on: !it.disabled && !it.skeleton })) : kids.map((k) => ({ value: k.props.value, on: !k.props.disabled && !k.props.skeleton }));
  const firstOn = tabs.find((t) => t.on);
  const first = firstOn ? firstOn.value : tabs[0] && tabs[0].value;
  const [cur, set] = useControllable(value, defaultValue ?? first, onChange);
  const focusValue = tabs.some((t) => t.on && t.value === cur) ? cur : firstOn ? firstOn.value : undefined;
  const ref = React.useRef(null);
  React.useEffect(() => { // выбранная вкладка — в зоне видимости при открытии
    const bar = ref.current; const el = bar && bar.querySelector('[aria-selected="true"]');
    if (el && (el.offsetLeft < bar.scrollLeft || el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = el.offsetLeft - 16;
  }, []);
  return h(TabsCtx.Provider, { value: { size, value: cur, focusValue, select: (v, e) => set(v, e) } },
    h('div', { ref, role: 'tablist', 'aria-label': label, className: cx('emcd-tabs', size !== 'm' && 'emcd-tabs--' + size, fill && 'emcd-tabs--fill', className), onKeyDown: (e) => rovingKeys(e, '[role="tab"]'), ...rest },
      items ? items.map((it, i) => h(Tab, { key: it.value ?? i, ...it, value: it.value ?? i })) : children));
}

const SegCtx = React.createContext(null);
/** Segment — сегмент Segmented. showLabel=false — только иконка, label уходит в aria-label. */
function Segment({ size, selected, value, tone, label, children, showLabel = true, icon, disabled, onClick, className, ...rest }) {
  const ctx = React.useContext(SegCtx);
  const sel = ctx && value !== undefined ? ctx.value === value : !!selected;
  const t = tone ?? (ctx && ctx.tone) ?? 'neutral';
  const text = label ?? children;
  return h('button', { type: 'button', role: 'radio', 'aria-checked': sel, tabIndex: ctx ? (sel ? 0 : -1) : undefined, disabled,
    'aria-label': showLabel ? undefined : (typeof text === 'string' ? text : undefined), title: showLabel ? undefined : (typeof text === 'string' ? text : undefined),
    className: cx('emcd-segment', t === 'accent' && 'emcd-segment--accent', !showLabel && 'emcd-segment--icon-only', className),
    onClick: (e) => { if (ctx && value !== undefined) ctx.select(value, e); if (onClick) onClick(e); }, ...rest },
  icon, showLabel && h('span', { className: 'emcd-segment__label' }, text));
}
/** Segmented — один из 2–4, применяется сразу. items: [{ value, label, icon, disabled }] или дети Segment. label — aria-label группы. */
function Segmented({ size = 's', items, value, defaultValue, onChange, tone = 'neutral', label, block = false, children, className, ...rest }) {
  pendingDefault('Segmented', arguments[0], 'size', 's', 'm');
  const kids = React.Children.toArray(children).filter(React.isValidElement);
  const first = items ? (items[0] && (items[0].value ?? 0)) : kids[0] && kids[0].props.value;
  const [cur, set] = useControllable(value, defaultValue ?? first, onChange);
  return h(SegCtx.Provider, { value: { value: cur, tone, select: (v, e) => set(v, e) } },
    h('div', { role: 'radiogroup', 'aria-label': label, className: cx('emcd-segmented', size !== 's' && 'emcd-segmented--' + size, block && 'emcd-segmented--block', className), onKeyDown: (e) => rovingKeys(e, '[role="radio"]'), ...rest },
      items ? items.map((it, i) => h(Segment, { key: it.value ?? i, ...it, value: it.value ?? i })) : children));
}

/** List item — строка списка. content: text-first | description-first | big-value | description-only; showDescription=false — без описания. href / onClick — строка открывает детали (Hover / Pressed). */
/** List item — строка списка. inset=false (19.11) — без боковых полей и мин. высоты: список внутри Card (край текста = край заголовка карточки; M в одну строку — 48). */
function ListItem({ size = 'l', content = 'text-first', label, description, showDescription = true, value, subvalue, leading, trailing, divider = false, inset = true, disabled = false, href, onClick, as, className, children, ...rest }) {
  pendingDefault('ListItem', arguments[0], 'size', 'l', 'm');
  const interactive = !!(href || onClick);
  const tag = as ?? (href ? 'a' : onClick ? 'button' : 'div');
  const L = label != null && h('span', { key: 'l', className: 'emcd-list-item__label' }, label);
  // showDescription=false (19.11) — строка из одного названия (во всех Content, кроме description-only)
  const D = showDescription && description != null && h('span', { key: 'd', className: 'emcd-list-item__desc' }, description);
  const body = content === 'description-first' ? [D, L]
    : content === 'big-value' ? [D, h('span', { key: 'v', className: 'emcd-list-item__value-row' }, h('span', { className: 'emcd-list-item__value' }, value ?? label), subvalue != null && h('span', { className: 'emcd-list-item__subvalue' }, subvalue))]
      : content === 'description-only' ? [h('span', { key: 'l', className: 'emcd-list-item__label' }, label ?? description)] : [L, D];
  return h(tag, { href: disabled ? undefined : href, onClick: disabled ? undefined : onClick, type: tag === 'button' ? 'button' : undefined, disabled: tag === 'button' ? disabled : undefined,
    'aria-disabled': tag !== 'button' && disabled ? true : undefined,
    className: cx('emcd-list-item', size === 'm' && 'emcd-list-item--m', content !== 'text-first' && 'emcd-list-item--' + content, interactive && 'emcd-list-item--interactive', divider && 'emcd-list-item--divider', !inset && 'emcd-list-item--flush', disabled && 'emcd-list-item--disabled', className), ...rest },
  leading != null && h('span', { className: 'emcd-list-item__leading' }, leading),
  h('span', { className: 'emcd-list-item__content' }, ...body, children),
  trailing != null && h('span', { className: 'emcd-list-item__trailing' }, trailing));
}

const TX_TYPE = { withdrawal: [I.arrowUp, 'Вывод'], deposit: [I.arrowDown, 'Пополнение'], reward: [I.lightning, 'Начисление'], exchange: [I.exchange, 'Обмен'] };
const TX_STATUS = { completed: ['success', 'Выполнено'], pending: ['warning', 'В обработке'], failed: ['danger', 'Отклонено'] };
/** Transaction — операция в истории; нажимается вся строка / карточка (детали). layout: row — строка списка (Web, история); card — карточка App (date, asset, coin, value, ticker, label). Знак суммы — по Type и Status: «−» вывод, «+» пополнение и начисление; обмен и Failed — без знака.
 *  Completed (19.11) — статус не показываем: справа сумма и фиат «≈ $…» (fiat); Status — только у незавершённых (pending, failed). */
function Transaction({ layout = 'row', content, type = 'withdrawal', status = 'completed', label, description, date, asset, coin = 'btc', value, ticker, fiat, statusLabel, showLeading = true, explorerHref, explorerLabel = 'В Explorer', onExplorer, href, onClick, className, ...rest }) {
  // 03.12 (P2, шаг 5): content — строка основного майнинга 1:1 (Figma Content): accrual — тип / дата · «+сумма» / «≈ фиат»; payout — получатель / дата · сумма / Link «В Explorer»; wallet — прежняя строка (Type × Status).
  // Без content — прежний вид (Wallet); умолчание content="accrual" и showLeading=false — в следующем major (NM-12). См. docs/LESSONS.md#l-081
  pendingDefault('Transaction', arguments[0], 'content', 'wallet', 'accrual');
  if (content === 'accrual' || content === 'payout') return TxMining({ content, label, description, coin, value, ticker, fiat, showLeading: arguments[0].showLeading ?? false, explorerHref, explorerLabel, onExplorer, href, onClick, className, rest });
  const [icon, word] = TX_TYPE[type] || TX_TYPE.withdrawal;
  const [tone, stWord] = TX_STATUS[status] || TX_STATUS.completed;
  const sign = status === 'failed' || type === 'exchange' ? 'none' : type === 'withdrawal' ? 'negative' : 'positive';
  // Layout=Card (01.12, legacy App txn-card-history): сверху дата + Badge S статуса, посередине монета (Coin M 24) + название + сумма, снизу название операции
  if (layout === 'card') {
    const tag = href ? 'a' : 'button';
    return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick, className: cx('emcd-tx-card', 'emcd-tx--' + type, 'emcd-tx--' + status, className), ...rest },
      h('span', { className: 'emcd-tx-card__top' }, h('span', { className: 'emcd-tx-card__date' }, date ?? description), h(Badge, { size: 's', tone, label: statusLabel ?? stWord })),
      h('span', { className: 'emcd-tx-card__main' }, h(Coin, { coin, size: 'm' }), h('span', { className: 'emcd-tx-card__asset' }, asset ?? ticker),
        h('span', { className: 'emcd-tx-card__amount' }, h('span', { className: 'emcd-tx-card__value' }, (sign === 'negative' ? MINUS + ' ' : sign === 'positive' ? '+ ' : '') + (value ?? '')),
          ticker != null && h('span', { className: 'emcd-tx-card__ticker' }, ticker))),
      h('span', { className: 'emcd-tx-card__title' }, label ?? word));
  }
  return h(ListItem, { size: 'm', label: label ?? word, description, href, onClick: onClick ?? (href ? undefined : () => {}),
    className: cx('emcd-tx', 'emcd-tx--' + type, 'emcd-tx--' + status, className),
    leading: showLeading ? h('span', { className: 'emcd-tx__icon' }, icon()) : undefined,
    trailing: status === 'completed' ? h(Amount, { size: 'm', sign, value, ticker, fiat, showFiat: fiat != null, align: 'end' })
      : [h(Amount, { key: 'a', size: 'm', sign, value, ticker, showFiat: false, align: 'end' }), h(Status, { key: 's', size: 's', tone, label: statusLabel ?? stWord })], ...rest });
}

// Transaction · Content Accrual | Payout (03.12): _List row M; Icon (Coin XL 40) — showLeading, по умолчанию выкл.; Status у начислений и выплат не показываем. Детали — Sheet из Key-value row по нажатию на строку.
// 03.12 (решение координатора): ни одного вложенного интерактивного элемента. Есть ссылка «В Explorer» — строка обычный контейнер (не <a>, не <button>, без role / tabIndex);
// детали открывает явная цель — название строки как Link (href → <a>, только onClick → <button>). Ссылка: explorerHref → <a target=_blank>, только onExplorer → <button>. Одна цель — один элемент.
// Поведение href / onClick строки при ссылке «В Explorer» (раньше — вся строка) — запись NM-15 в docs/migration/next-major.md. См. docs/LESSONS.md#l-081
function TxMining({ content, label, description, coin, value, ticker, fiat, showLeading, explorerHref, explorerLabel, onExplorer, href, onClick, className, rest }) {
  const payout = content === 'payout';
  const hasLink = payout && !!(explorerHref || onExplorer);
  const link = hasLink ? h(explorerHref ? 'a' : 'button', { key: 'x', href: explorerHref, type: explorerHref ? undefined : 'button', target: explorerHref ? '_blank' : undefined, rel: explorerHref ? 'noopener noreferrer' : undefined,
    className: 'emcd-btn emcd-btn--link emcd-btn--s emcd-tx__explorer', onClick: onExplorer }, h('span', null, explorerLabel), h(Icon, { name: 'arrow-new-tab', size: 'sm' })) : null;
  const text = label ?? (payout ? 'Выплата' : 'Начисление');
  // При ссылке: название — единственная цель деталей (если есть href / onClick), иначе — текст
  const title = hasLink && (href || onClick) ? h(href ? 'a' : 'button', { href, type: href ? undefined : 'button', onClick, className: 'emcd-tx__details' }, text) : text;
  return h(ListItem, { size: 'm', label: title, description, href: hasLink ? undefined : href, as: hasLink ? 'div' : undefined,
    onClick: hasLink ? undefined : onClick ?? (href ? undefined : () => {}),
    className: cx('emcd-tx', 'emcd-tx--' + content, hasLink && 'emcd-tx--static', className),
    leading: showLeading ? h(Coin, { coin, size: 'xl' }) : undefined,
    trailing: [h(Amount, { key: 'a', size: 'm', sign: payout ? 'none' : 'positive', value, ticker, fiat: payout ? undefined : fiat, showFiat: !payout && fiat != null, align: 'end' }), link], ...rest });
}

const MenuCtx = React.createContext({ size: 'm', role: 'menu' });
/** Menu item — пункт меню. tone danger — разрушающее, последним после разделителя. selected — галочка (одиночный выбор); showSelection — глиф Checkbox (множественный). */
function MenuItem({ size, tone = 'default', label, description, leading, trailing, selected, defaultSelected = false, showSelection = false, disabled, role, onClick, className, children, ...rest }) {
  const ctx = React.useContext(MenuCtx);
  const sz = size ?? ctx.size;
  const [on, setOn] = React.useState(defaultSelected);
  const isOn = selected ?? on;
  const r = role ?? (ctx.role === 'listbox' ? 'option' : showSelection ? 'menuitemcheckbox' : 'menuitem');
  return h(r === 'option' ? 'div' : 'button', { type: r === 'option' ? undefined : 'button', role: r, disabled: r === 'option' ? undefined : disabled, 'aria-disabled': r === 'option' && disabled ? true : undefined,
    'aria-selected': r === 'option' ? !!isOn : undefined, 'aria-checked': r === 'menuitemcheckbox' ? !!isOn : undefined, tabIndex: r === 'option' ? -1 : undefined,
    className: cx('emcd-menu-item', sz === 'l' && 'emcd-menu-item--l', tone === 'danger' && 'emcd-menu-item--danger', className),
    onClick: (e) => { if (disabled) return; if (showSelection && selected === undefined) setOn(!on); if (onClick) onClick(e); }, ...rest },
  showSelection && h('span', { className: 'emcd-menu-item__box', 'aria-hidden': true }, I.check()),
  leading != null && h('span', { className: 'emcd-menu-item__leading' }, leading),
  h('span', { className: 'emcd-menu-item__content' }, h('span', { className: 'emcd-menu-item__label' }, label ?? children), description != null && h('span', { className: 'emcd-menu-item__desc' }, description)),
  trailing != null && h('span', { className: 'emcd-menu-item__trailing' }, trailing),
  !showSelection && isOn && h('span', { className: 'emcd-menu-item__check' }, I.check()));
}
/** Menu — всплывающий список. items: [{ label, description, leading, trailing, tone, disabled, selected, onClick } | { group: 'Подпись' } | { divider: true }] или дети. search — от 10 пунктов. */
const Menu = React.forwardRef(function Menu({ size = 'm', search = false, searchPlaceholder = 'Поиск', onSearch, items, role = 'menu', label, className, children, id, ...rest }, ref) {
  const keys = (e) => {
    const list = [...e.currentTarget.querySelectorAll('.emcd-menu-item:not(:disabled)')];
    const i = list.indexOf(document.activeElement);
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step || !list.length) return;
    e.preventDefault(); list[(i + step + list.length) % list.length].focus();
  };
  return h(MenuCtx.Provider, { value: { size, role } },
    h('div', { ref, className: cx('emcd-menu', className), ...rest },
      search && h(Input, { placeholder: searchPlaceholder, 'aria-label': searchPlaceholder, leading: I.search(), onChange: onSearch ? (e) => onSearch(e.target.value, e) : undefined }),
      h('div', { id, role, 'aria-label': label, className: 'emcd-menu__items', onKeyDown: role === 'menu' ? keys : undefined },
        items ? items.map((it, i) => it.divider ? h('hr', { key: i, className: 'emcd-menu__line', role: 'separator' })
          : it.group ? h('div', { key: i, className: 'emcd-menu__group', role: 'presentation' }, it.group)
            : h(MenuItem, { key: it.value ?? i, ...it })) : children)));
});

/** Select — поле выбора одного значения (5+ вариантов). options: [{ value, label, description, leading, disabled }]. Без value — неуправляемый. На Compact — Sheet (в продукте). */
function Select({ size = 'm', labelPosition = 'above', label, hint, error, state = 'default', placeholder = 'Выберите …', options = [], value, defaultValue, onChange, open, defaultOpen = false, onOpenChange,
  leading, menuSize = 'm', className, ...rest }) {
  const id = useId();
  const [cur, setCur] = useControllable(value, defaultValue, onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [active, setActive] = React.useState(-1);
  const root = React.useRef(null);
  const btn = React.useRef(null);
  const isError = state === 'error' || !!error;
  const blocked = state === 'disabled' || state === 'skeleton';
  const msg = error || hint;
  const sel = options.find((o) => o.value === cur);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  React.useEffect(() => {
    if (!isOpen) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [isOpen, setOpen]);
  const openMenu = () => { setOpen(true); const i = options.indexOf(sel); setActive(i >= 0 ? i : enabled[0] ?? -1); };
  const choose = (o) => { if (o.disabled) return; setCur(o.value); setOpen(false); if (btn.current) btn.current.focus(); };
  const onKey = (e) => {
    if (blocked) return;
    if (!isOpen) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); } return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); setOpen(false); return; } // E-124 (меню открыто — проверено выше): Escape закрывает только меню, не окно
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const k = enabled.indexOf(active); const n = enabled.length;
      setActive(enabled[(k + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]);
    } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setActive(e.key === 'Home' ? enabled[0] : enabled[enabled.length - 1]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) choose(options[active]); }
  };
  return h('div', { ref: root, className: cx('emcd-field', size !== 'm' && 'emcd-field--' + size, labelPosition === 'on-border' && label && 'emcd-field--on-border', isError && 'emcd-field--error', state === 'disabled' && 'emcd-field--disabled', state === 'skeleton' && 'emcd-field--skeleton', className), 'aria-hidden': state === 'skeleton' || undefined },
    label && h('span', { className: 'emcd-field__label', id: id + '-l' }, label),
    h('div', { className: cx('emcd-select', isOpen && 'emcd-select--open') },
      h('button', { ref: btn, type: 'button', role: 'combobox', className: 'emcd-input emcd-select__trigger', disabled: blocked, 'aria-haspopup': 'listbox', 'aria-expanded': !!isOpen, 'aria-controls': id + '-lb',
        'aria-labelledby': label ? id + '-l ' + id + '-v' : undefined, 'aria-invalid': isError || undefined, 'aria-describedby': msg ? id + '-h' : undefined, 'aria-busy': state === 'loading' || undefined,
        'aria-activedescendant': isOpen && active >= 0 ? id + '-o' + active : undefined, onClick: () => (isOpen ? setOpen(false) : openMenu()), onKeyDown: onKey, ...rest },
      (sel && sel.leading) || leading ? h('span', { className: 'emcd-input__leading' }, (sel && sel.leading) || leading) : null,
      h('span', { id: id + '-v', className: cx('emcd-select__value', !sel && 'emcd-select__value--placeholder') }, sel ? sel.label : placeholder),
      state === 'loading' && SPINNER('emcd-field__spinner'),
      h('span', { className: 'emcd-select__chevron' }, I.chevronDown())),
      isOpen && !blocked && h(Menu, { size: menuSize, role: 'listbox', id: id + '-lb', label: typeof label === 'string' ? label : undefined, className: 'emcd-select__menu' },
        state === 'loading' ? h('div', { className: 'emcd-menu__empty' }, 'Загружаем варианты…')
          : options.map((o, i) => h(MenuItem, { key: o.value ?? i, id: id + '-o' + i, label: o.label, description: o.description, leading: o.leading, disabled: o.disabled, selected: o.value === cur,
            'data-active': i === active ? '' : undefined, onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setActive(i), onClick: () => choose(o) })))),
    msg && h('span', { className: 'emcd-field__row' }, h('span', { className: 'emcd-field__hint', id: id + '-h' }, msg)));
}

const PASSWORD_RULES = [
  { label: 'Минимум 8 символов', test: (v) => v.length >= 8 },
  { label: 'Цифра', test: (v) => /\d/.test(v) },
  { label: 'Заглавная и строчная буквы', test: (v) => /\p{Lu}/u.test(v) && /\p{Ll}/u.test(v) },
  { label: 'Спецсимвол: ! @ # $ %', test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
];
/** Password field — поле пароля + «глаз» + требования (отмечаются по мере ввода). showRequirements=false — вход. Ошибку показывать после отправки, не на каждый символ. */
const PasswordField = React.forwardRef(function PasswordField({ label = 'Пароль', placeholder = 'Придумайте пароль', showRequirements = true, requirements = PASSWORD_RULES,
  state = 'default', error, hint, value, defaultValue = '', onChange, visible, defaultVisible = false, onVisibleChange, size = 'm', className, ...inputProps }, ref) {
  const [val, setVal] = useControllable(value, defaultValue, onChange ? (v, e) => onChange(e) : undefined);
  const [shown, setShown] = useControllable(visible, defaultVisible, onVisibleChange);
  const disabled = state === 'disabled';
  const v = String(val ?? '');
  return h('div', { className: cx('emcd-password', disabled && 'emcd-password--disabled', className) },
    h(Input, { ref, size, label, placeholder, state, error, hint, type: shown ? 'text' : 'password', autoComplete: showRequirements ? 'new-password' : 'current-password', value: v,
      onChange: (e) => setVal(e.target.value, e),
      trailing: h(IconButton, { type: 'link', size: 's', label: shown ? 'Скрыть пароль' : 'Показать пароль', 'aria-pressed': !!shown, disabled, icon: shown ? I.eyeOff() : I.eye(), onClick: (e) => { e.preventDefault(); setShown(!shown); } }),
      ...inputProps }),
    showRequirements && h('ul', { className: 'emcd-password__reqs', 'aria-label': 'Требования к паролю', 'aria-live': 'polite' },
      requirements.map((r, i) => { const met = !!r.test(v); return h('li', { key: i, className: cx('emcd-password__req', met && 'emcd-password__req--met') },
        met ? I.check() : I.minus(), h('span', null, r.label), h('span', { className: 'emcd-sr' }, met ? ' — выполнено' : ' — не выполнено')); })));
});

// ───────────── Пачка 3 — экраны майнинга (атомы, молекулы, организмы, конструкции) ─────────────
// @icons:begin — генерирует scripts/icons-code.mjs из icons/svg и icons/symbols/coin; не править руками.
// Иконки: имя → { viewBox, body } (обводка currentColor; logo-* — заливка currentColor). Монеты: тикер → { viewBox, body } (цвета Symbols).
const ICONS = {
  "sort": {"viewBox":"0 0 20 20","body":"<path d=\"M10.8333 13.3333L14.1667 16.6667L17.5 13.3333M14.1667 16.6667L14.1667 3.33333M9.16667 6.66666L5.83333 3.33333L2.5 6.66666M5.83333 3.33333L5.83333 16.6667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "sort-line-down": {"viewBox":"0 0 20 20","body":"<path d=\"M9.16667 13.3333L5.83333 16.6667L2.5 13.3333M5.83333 16.6667L5.83334 3.33333M9.16666 3.33333H17.5M9.16666 6.66667H15M9.16666 10H12.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "sort-line-up": {"viewBox":"0 0 20 20","body":"<path d=\"M9.16667 6.66666L5.83333 3.33333L2.5 6.66666M5.83333 3.33333L5.83334 16.6667M9.16666 10H12.5M9.16666 13.3333H15M9.16666 16.6667H17.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "filter": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33334 16.6667C8.33326 16.8215 8.37634 16.9733 8.45774 17.1051C8.53914 17.2368 8.65564 17.3433 8.79417 17.4125L10.4608 18.2458C10.5879 18.3093 10.7291 18.3393 10.871 18.3329C11.013 18.3264 11.1509 18.2838 11.2717 18.2091C11.3925 18.1344 11.4922 18.03 11.5614 17.9059C11.6305 17.7818 11.6667 17.6421 11.6667 17.5V11.6667C11.6669 11.2537 11.8204 10.8554 12.0975 10.5492L18.1167 3.89167C18.2246 3.77213 18.2955 3.6239 18.3209 3.4649C18.3463 3.3059 18.3252 3.14294 18.2599 2.99573C18.1947 2.84851 18.0882 2.72335 17.9533 2.63538C17.8185 2.5474 17.661 2.50038 17.5 2.5H2.5C2.33884 2.50006 2.18115 2.54685 2.04604 2.6347C1.91093 2.72255 1.80419 2.84769 1.73876 2.99497C1.67332 3.14225 1.65199 3.30534 1.67736 3.46449C1.70272 3.62364 1.77369 3.77203 1.88167 3.89167L7.9025 10.5492C8.17962 10.8554 8.33315 11.2537 8.33334 11.6667V16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "info": {"viewBox":"0 0 20 20","body":"<path d=\"M10 13.3333V10M10 6.66666H10.0083M18.3334 10C18.3334 14.6024 14.6024 18.3333 10 18.3333C5.39765 18.3333 1.66669 14.6024 1.66669 10C1.66669 5.39762 5.39765 1.66666 10 1.66666C14.6024 1.66666 18.3334 5.39762 18.3334 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-down": {"viewBox":"0 0 20 20","body":"<path d=\"M5 7.5L10 12.5L15 7.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-up": {"viewBox":"0 0 20 20","body":"<path d=\"M15 12.5L10 7.5L5 12.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-left": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 15L7.5 10L12.5 5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-right": {"viewBox":"0 0 20 20","body":"<path d=\"M7.5 15L12.5 10L7.5 5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-right": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16666 10H15.8333M10 15.8333L15.8333 10L10 4.16667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-left": {"viewBox":"0 0 20 20","body":"<path d=\"M9.99999 4.16667L4.16666 10L9.99999 15.8333M4.16666 10L15.8333 10\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-new-tab": {"viewBox":"0 0 20 20","body":"<path d=\"M17.5 7.5V2.5H12.5M17.5 2.5L8.33334 11.6667M15 10.8333V15.8333C15 16.2754 14.8244 16.6993 14.5118 17.0118C14.1993 17.3244 13.7754 17.5 13.3333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V6.66667C2.5 6.22464 2.67559 5.80072 2.98816 5.48816C3.30072 5.17559 3.72464 5 4.16667 5H9.16667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "close": {"viewBox":"0 0 20 20","body":"<path d=\"M15 5L5 15M5 5L15 15\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "check": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6666 5L7.49998 14.1667L3.33331 10\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "plus": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16666 10H15.8333M10 4.16667V15.8333\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "minus": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16667 10H15.8333\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "menu": {"viewBox":"0 0 20 20","body":"<path d=\"M3.33325 4.16666H16.6666M3.33325 10H16.6666M3.33325 15.8333H16.6666\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "more-horizontal": {"viewBox":"0 0 20 20","body":"<path d=\"M10 10.8333C10.4602 10.8333 10.8333 10.4602 10.8333 10C10.8333 9.53977 10.4602 9.16667 10 9.16667C9.53976 9.16667 9.16666 9.53977 9.16666 10C9.16666 10.4602 9.53976 10.8333 10 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M15.8333 10.8333C16.2936 10.8333 16.6667 10.4602 16.6667 10C16.6667 9.53977 16.2936 9.16667 15.8333 9.16667C15.3731 9.16667 15 9.53977 15 10C15 10.4602 15.3731 10.8333 15.8333 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M4.16667 10.8333C4.62691 10.8333 5 10.4602 5 10C5 9.53977 4.62691 9.16667 4.16667 9.16667C3.70643 9.16667 3.33334 9.53977 3.33334 10C3.33334 10.4602 3.70643 10.8333 4.16667 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "more-vertical": {"viewBox":"0 0 20 20","body":"<path d=\"M10 10.8333C10.4602 10.8333 10.8333 10.4602 10.8333 10C10.8333 9.53977 10.4602 9.16667 10 9.16667C9.53977 9.16667 9.16667 9.53977 9.16667 10C9.16667 10.4602 9.53977 10.8333 10 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M10 4.99999C10.4602 4.99999 10.8333 4.6269 10.8333 4.16666C10.8333 3.70642 10.4602 3.33333 10 3.33333C9.53977 3.33333 9.16667 3.70642 9.16667 4.16666C9.16667 4.6269 9.53977 4.99999 10 4.99999Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M10 16.6667C10.4602 16.6667 10.8333 16.2936 10.8333 15.8333C10.8333 15.3731 10.4602 15 10 15C9.53977 15 9.16667 15.3731 9.16667 15.8333C9.16667 16.2936 9.53977 16.6667 10 16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "dots-grid": {"viewBox":"0 0 20 20","body":"<path d=\"M10 5C10.4603 5 10.8334 4.62691 10.8334 4.16667C10.8334 3.70643 10.4603 3.33334 10 3.33334C9.53978 3.33334 9.16669 3.70643 9.16669 4.16667C9.16669 4.62691 9.53978 5 10 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M15.8333 5C16.2936 5 16.6667 4.62691 16.6667 4.16667C16.6667 3.70643 16.2936 3.33334 15.8333 3.33334C15.3731 3.33334 15 3.70643 15 4.16667C15 4.62691 15.3731 5 15.8333 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M4.16665 5C4.62688 5 4.99998 4.62691 4.99998 4.16667C4.99998 3.70643 4.62688 3.33334 4.16665 3.33334C3.70641 3.33334 3.33331 3.70643 3.33331 4.16667C3.33331 4.62691 3.70641 5 4.16665 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M10 10.8333C10.4603 10.8333 10.8334 10.4602 10.8334 10C10.8334 9.53976 10.4603 9.16666 10 9.16666C9.53978 9.16666 9.16669 9.53976 9.16669 10C9.16669 10.4602 9.53978 10.8333 10 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M15.8333 10.8333C16.2936 10.8333 16.6667 10.4602 16.6667 10C16.6667 9.53976 16.2936 9.16666 15.8333 9.16666C15.3731 9.16666 15 9.53976 15 10C15 10.4602 15.3731 10.8333 15.8333 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M4.16665 10.8333C4.62688 10.8333 4.99998 10.4602 4.99998 10C4.99998 9.53976 4.62688 9.16666 4.16665 9.16666C3.70641 9.16666 3.33331 9.53976 3.33331 10C3.33331 10.4602 3.70641 10.8333 4.16665 10.8333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M10 16.6667C10.4603 16.6667 10.8334 16.2936 10.8334 15.8333C10.8334 15.3731 10.4603 15 10 15C9.53978 15 9.16669 15.3731 9.16669 15.8333C9.16669 16.2936 9.53978 16.6667 10 16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M15.8333 16.6667C16.2936 16.6667 16.6667 16.2936 16.6667 15.8333C16.6667 15.3731 16.2936 15 15.8333 15C15.3731 15 15 15.3731 15 15.8333C15 16.2936 15.3731 16.6667 15.8333 16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M4.16665 16.6667C4.62688 16.6667 4.99998 16.2936 4.99998 15.8333C4.99998 15.3731 4.62688 15 4.16665 15C3.70641 15 3.33331 15.3731 3.33331 15.8333C3.33331 16.2936 3.70641 16.6667 4.16665 16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "search": {"viewBox":"0 0 20 20","body":"<path d=\"M17.5 17.5L13.8834 13.8833M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "calendar": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66669 1.66667V4.16667M13.3333 1.66667V4.16667M2.5 7.5H17.5M4.16667 2.5H15.8333C16.7538 2.5 17.5 3.24619 17.5 4.16667V15.8333C17.5 16.7538 16.7538 17.5 15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V4.16667C2.5 3.24619 3.24619 2.5 4.16667 2.5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "list": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 4.16666H2.50833M2.5 10H2.50833M2.5 15.8333H2.50833M6.66669 4.16666H17.5M6.66669 10H17.5M6.66669 15.8333H17.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "folder": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6667 16.6667C17.1087 16.6667 17.5326 16.4911 17.8452 16.1785C18.1577 15.866 18.3333 15.442 18.3333 15V6.66667C18.3333 6.22464 18.1577 5.80072 17.8452 5.48816C17.5326 5.17559 17.1087 5 16.6667 5H10.0833C9.8046 5.00273 9.52963 4.93551 9.28359 4.80448C9.03755 4.67346 8.82831 4.48281 8.675 4.25L8.00001 3.25C7.84825 3.01956 7.64165 2.8304 7.39875 2.6995C7.15586 2.56859 6.88426 2.50005 6.60834 2.5H3.33334C2.89131 2.5 2.46739 2.67559 2.15483 2.98816C1.84227 3.30072 1.66667 3.72464 1.66667 4.16667V15C1.66667 15.442 1.84227 15.866 2.15483 16.1785C2.46739 16.4911 2.89131 16.6667 3.33334 16.6667H16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "folder-add": {"viewBox":"0 0 20 20","body":"<path d=\"M10 8.33333V13.3333M7.5 10.8333H12.5M16.6667 16.6667C17.1087 16.6667 17.5326 16.4911 17.8452 16.1785C18.1577 15.866 18.3333 15.442 18.3333 15V6.66667C18.3333 6.22464 18.1577 5.80072 17.8452 5.48816C17.5326 5.17559 17.1087 5 16.6667 5H10.0833C9.8046 5.00273 9.52963 4.93551 9.28359 4.80448C9.03755 4.67346 8.82831 4.48281 8.675 4.25L8.00001 3.25C7.84825 3.01956 7.64165 2.8304 7.39875 2.6995C7.15586 2.56859 6.88426 2.50005 6.60834 2.5H3.33334C2.89131 2.5 2.46739 2.67559 2.15483 2.98816C1.84227 3.30072 1.66667 3.72464 1.66667 4.16667V15C1.66667 15.442 1.84227 15.866 2.15483 16.1785C2.46739 16.4911 2.89131 16.6667 3.33334 16.6667H16.6667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "tuning": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33333 4.16667H2.5M10 15.8333H2.5M11.6667 2.5V5.83333M13.3333 14.1667V17.5M17.5 10H10M17.5 15.8333H13.3333M17.5 4.16667H11.6667M6.66669 8.33333V11.6667M6.66667 10H2.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "eye": {"viewBox":"0 0 20 20","body":"<path d=\"M1.71835 9.71C1.6489 9.8971 1.6489 10.1029 1.71835 10.29C2.39476 11.9301 3.54294 13.3325 5.01732 14.3193C6.4917 15.306 8.22588 15.8328 10 15.8328C11.7741 15.8328 13.5083 15.306 14.9827 14.3193C16.4571 13.3325 17.6053 11.9301 18.2817 10.29C18.3511 10.1029 18.3511 9.8971 18.2817 9.71C17.6053 8.06988 16.4571 6.66754 14.9827 5.68075C13.5083 4.69397 11.7741 4.16718 10 4.16718C8.22588 4.16718 6.4917 4.69397 5.01732 5.68075C3.54294 6.66754 2.39476 8.06988 1.71835 9.71Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "eye-off": {"viewBox":"0 0 20 20","body":"<path d=\"M8.94415 4.23C10.8853 3.99867 12.8488 4.40902 14.5349 5.39838C16.2209 6.38774 17.5368 7.90173 18.2817 9.70917C18.3511 9.89627 18.3511 10.1021 18.2817 10.2892C17.9754 11.0317 17.5707 11.7296 17.0783 12.3642M11.7367 11.7983C11.2652 12.2537 10.6336 12.5057 9.97815 12.5C9.32266 12.4943 8.69563 12.2314 8.23211 11.7679C7.76859 11.3044 7.50567 10.6773 7.49997 10.0218C7.49428 9.36635 7.74626 8.73484 8.20166 8.26334M14.5658 14.5825C13.4604 15.2373 12.2271 15.6467 10.9495 15.7828C9.6719 15.919 8.37997 15.7787 7.16137 15.3716C5.94277 14.9644 4.82601 14.2999 3.88686 13.4231C2.94771 12.5463 2.20814 11.4778 1.71835 10.29C1.6489 10.1029 1.6489 9.89709 1.71835 9.71C2.45721 7.91821 3.75724 6.41437 5.42335 5.42416M1.66669 1.66666L18.3334 18.3333\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "copy": {"viewBox":"0 0 20 20","body":"<path d=\"M3.33332 13.3333C2.41666 13.3333 1.66666 12.5833 1.66666 11.6667V3.33333C1.66666 2.41666 2.41666 1.66666 3.33332 1.66666H11.6667C12.5833 1.66666 13.3333 2.41666 13.3333 3.33333M8.33332 6.66666H16.6667C17.5871 6.66666 18.3333 7.41286 18.3333 8.33333V16.6667C18.3333 17.5871 17.5871 18.3333 16.6667 18.3333H8.33332C7.41285 18.3333 6.66666 17.5871 6.66666 16.6667V8.33333C6.66666 7.41286 7.41285 6.66666 8.33332 6.66666Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "link": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33331 10.8333C8.69119 11.3118 9.14778 11.7076 9.6721 11.9941C10.1964 12.2806 10.7762 12.4509 11.3722 12.4936C11.9681 12.5363 12.5663 12.4503 13.1261 12.2415C13.6859 12.0327 14.1942 11.7059 14.6166 11.2833L17.1166 8.78333C17.8756 7.99749 18.2956 6.94498 18.2861 5.85249C18.2766 4.76 17.8384 3.71495 17.0659 2.94242C16.2934 2.16989 15.2483 1.73168 14.1558 1.72219C13.0633 1.71269 12.0108 2.13267 11.225 2.89166L9.79165 4.31666M11.6666 9.16667C11.3088 8.68823 10.8522 8.29235 10.3279 8.00588C9.80353 7.71942 9.22373 7.54907 8.62777 7.50639C8.03182 7.46371 7.43366 7.54969 6.87386 7.75851C6.31406 7.96734 5.80572 8.29411 5.38332 8.71667L2.88332 11.2167C2.12432 12.0025 1.70435 13.055 1.71384 14.1475C1.72334 15.24 2.16154 16.285 2.93407 17.0576C3.70661 17.8301 4.75166 18.2683 5.84415 18.2778C6.93663 18.2873 7.98914 17.8673 8.77498 17.1083L10.2 15.6833\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "refresh": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5C12.0967 2.50789 14.1092 3.32602 15.6167 4.78333L17.5 6.66667M13.3333 6.66667H17.5L17.5 2.5M17.5 10C17.5 11.9891 16.7098 13.8968 15.3033 15.3033C13.8968 16.7098 11.9891 17.5 10 17.5C7.90329 17.4921 5.89081 16.674 4.38333 15.2167L2.5 13.3333M2.5 17.5V13.3333L6.66667 13.3333\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "chart-bar": {"viewBox":"0 0 20 20","body":"<path d=\"M5 15V12M10 15V5M15 15V9\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "file-excel": {"viewBox":"0 0 20 20","body":"<path d=\"M7.76603 8.53198L5.58663 11.4589M5.58585 8.53198L7.76525 11.4589M10.134 6.87167H17.0832M13.3206 3.37253V9.68009C13.3206 10.0751 13.6403 10.3948 14.0353 10.3948H17.0833M6.74531 13.834V14.491C6.74531 15.741 7.53054 16.6304 8.78851 16.6304H15.0462C16.3042 16.6304 17.0814 15.741 17.0814 14.491V5.50899C17.0814 4.25904 16.3042 3.36965 15.0462 3.36965H8.78851C7.53054 3.36965 6.74531 4.25904 6.74531 5.50899V6.16601M4.9534 6.16723H8.5454C9.80093 6.16723 10.5822 7.05341 10.5822 8.30817V11.6927C10.5822 12.9474 9.80093 13.8336 8.5454 13.8336H4.9534C3.69784 13.8336 2.91663 12.9474 2.91663 11.6927V8.30817C2.91663 7.05341 3.70105 6.16723 4.9534 6.16723Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "download": {"viewBox":"0 0 20 20","body":"<path d=\"M10 12.5V2.5M14.1666 8.33334L10 12.5L5.83331 8.33334M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "send": {"viewBox":"0 0 20 20","body":"<path d=\"M9.09462 10.9044C8.93536 10.7454 8.74555 10.6203 8.53665 10.5367L1.92831 7.88666C1.84941 7.855 1.78208 7.79996 1.73536 7.72893C1.68864 7.65791 1.66477 7.57428 1.66695 7.4893C1.66912 7.40431 1.69725 7.32202 1.74754 7.25347C1.79783 7.18493 1.86789 7.13341 1.94831 7.10583L17.7816 1.68916C17.8555 1.66249 17.9354 1.6574 18.012 1.67449C18.0886 1.69158 18.1588 1.73013 18.2143 1.78564C18.2698 1.84116 18.3084 1.91133 18.3255 1.98796C18.3426 2.06458 18.3375 2.14449 18.3108 2.21833L12.8941 18.0517C12.8666 18.1321 12.815 18.2021 12.7465 18.2524C12.678 18.3027 12.5957 18.3309 12.5107 18.333C12.4257 18.3352 12.3421 18.3113 12.271 18.2646C12.2 18.2179 12.145 18.1506 12.1133 18.0717L9.46331 11.4617C9.3793 11.2529 9.25388 11.0633 9.09462 10.9044ZM9.09462 10.9044L18.2116 1.78917\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "question": {"viewBox":"0 0 20 20","body":"<path d=\"M7.57501 7.5C7.77093 6.94306 8.15764 6.47342 8.66664 6.17428C9.17564 5.87513 9.77409 5.76578 10.356 5.86559C10.9379 5.96541 11.4657 6.26794 11.8459 6.71961C12.2261 7.17128 12.4342 7.74294 12.4333 8.33333C12.4333 10 9.93335 10.8333 9.93335 10.8333M10 14.1667H10.0083M18.3334 10C18.3334 14.6024 14.6024 18.3333 10 18.3333C5.39765 18.3333 1.66669 14.6024 1.66669 10C1.66669 5.39763 5.39765 1.66667 10 1.66667C14.6024 1.66667 18.3334 5.39763 18.3334 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "lightning": {"viewBox":"0 0 20 20","body":"<path d=\"M13.2617 3.33333C13.356 3.06614 13.3567 2.77483 13.2637 2.50718C13.1707 2.23952 12.9896 2.0114 12.75 1.8602C12.5103 1.709 12.2264 1.6437 11.9448 1.67501C11.6632 1.70631 11.4006 1.83236 11.2 2.0325L3.70002 9.5325C3.52514 9.70727 3.40601 9.92997 3.35771 10.1724C3.3094 10.4149 3.33409 10.6663 3.42864 10.8947C3.52319 11.1232 3.68337 11.3184 3.88891 11.4558C4.09444 11.5932 4.33611 11.6666 4.58335 11.6667H7.91835C7.98492 11.6668 8.05049 11.6828 8.10959 11.7134C8.16868 11.7441 8.21958 11.7884 8.25801 11.8427C8.29644 11.8971 8.3213 11.9599 8.33049 12.0258C8.33969 12.0917 8.33295 12.1589 8.31085 12.2217L6.73835 16.6667C6.64403 16.934 6.64334 17.2254 6.73642 17.4931C6.82949 17.7608 7.01079 17.989 7.25058 18.1401C7.49037 18.2913 7.7744 18.3564 8.05609 18.3249C8.33778 18.2934 8.60039 18.1671 8.80085 17.9667L16.3009 10.4667C16.4755 10.2918 16.5944 10.0691 16.6425 9.82669C16.6906 9.58428 16.6658 9.33305 16.5712 9.10474C16.4765 8.87644 16.3164 8.6813 16.1109 8.544C15.9054 8.4067 15.6638 8.33339 15.4167 8.33333H12.0859C12.0191 8.33343 11.9533 8.31749 11.894 8.28687C11.8348 8.25624 11.7837 8.21183 11.7451 8.15735C11.7066 8.10288 11.6817 8.03994 11.6725 7.97384C11.6634 7.90774 11.6702 7.8404 11.6925 7.7775L13.2617 3.33333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "trend-up": {"viewBox":"0 0 20 20","body":"<path d=\"M18.3333 10.8333V5.83333H13.3333M18.3333 5.83333L11.25 12.9167L7.08335 8.74999L1.66669 14.1667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "settings": {"viewBox":"0 0 20 20","body":"<path d=\"M8.05918 3.44666C8.10509 2.96361 8.32945 2.51503 8.68843 2.18856C9.0474 1.86209 9.5152 1.68118 10.0004 1.68118C10.4857 1.68118 10.9535 1.86209 11.3124 2.18856C11.6714 2.51503 11.8958 2.96361 11.9417 3.44666C11.9693 3.75871 12.0716 4.05951 12.2401 4.32361C12.4086 4.58771 12.6382 4.80733 12.9096 4.96389C13.1809 5.12045 13.486 5.20933 13.7989 5.22301C14.1119 5.23669 14.4235 5.17477 14.7075 5.04249C15.1484 4.84231 15.6481 4.81334 16.1092 4.96123C16.5703 5.10912 16.9599 5.42329 17.2021 5.84258C17.4443 6.26188 17.5219 6.7563 17.4197 7.22964C17.3175 7.70297 17.0428 8.12134 16.6492 8.40333C16.3928 8.5832 16.1836 8.82217 16.0391 9.10001C15.8946 9.37786 15.8192 9.68642 15.8192 9.99958C15.8192 10.3127 15.8946 10.6213 16.0391 10.8991C16.1836 11.177 16.3928 11.416 16.6492 11.5958C17.0428 11.8778 17.3175 12.2962 17.4197 12.7695C17.5219 13.2429 17.4443 13.7373 17.2021 14.1566C16.9599 14.5759 16.5703 14.89 16.1092 15.0379C15.6481 15.1858 15.1484 15.1568 14.7075 14.9567C14.4235 14.8244 14.1119 14.7625 13.7989 14.7761C13.486 14.7898 13.1809 14.8787 12.9096 15.0353C12.6382 15.1918 12.4086 15.4114 12.2401 15.6755C12.0716 15.9396 11.9693 16.2404 11.9417 16.5525C11.8958 17.0355 11.6714 17.4841 11.3124 17.8106C10.9535 18.1371 10.4857 18.318 10.0004 18.318C9.5152 18.318 9.0474 18.1371 8.68843 17.8106C8.32945 17.4841 8.10509 17.0355 8.05918 16.5525C8.03163 16.2403 7.92926 15.9394 7.76073 15.6752C7.5922 15.411 7.36249 15.1913 7.09104 15.0348C6.81959 14.8782 6.5144 14.7893 6.20133 14.7757C5.88825 14.7621 5.57651 14.8242 5.29251 14.9567C4.85158 15.1568 4.35195 15.1858 3.89084 15.0379C3.42974 14.89 3.04015 14.5759 2.79791 14.1566C2.55567 13.7373 2.47811 13.2429 2.58031 12.7695C2.68251 12.2962 2.95718 11.8778 3.35084 11.5958C3.60719 11.416 3.81645 11.177 3.96092 10.8991C4.10538 10.6213 4.1808 10.3127 4.1808 9.99958C4.1808 9.68642 4.10538 9.37786 3.96092 9.10001C3.81645 8.82217 3.60719 8.5832 3.35084 8.40333C2.95773 8.1212 2.68355 7.70299 2.58159 7.22998C2.47964 6.75697 2.55718 6.26294 2.79916 5.84392C3.04114 5.4249 3.43027 5.11081 3.89092 4.96269C4.35157 4.81458 4.85083 4.84302 5.29168 5.04249C5.57564 5.17477 5.8873 5.23669 6.20026 5.22301C6.51322 5.20933 6.81829 5.12045 7.08962 4.96389C7.36096 4.80733 7.59059 4.58771 7.75906 4.32361C7.92754 4.05951 8.02991 3.75871 8.05751 3.44666M12.5 10C12.5 11.3807 11.3807 12.5 10 12.5C8.61929 12.5 7.5 11.3807 7.5 10C7.5 8.61929 8.61929 7.5 10 7.5C11.3807 7.5 12.5 8.61929 12.5 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "user": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8334 17.5V15.8333C15.8334 14.9493 15.4822 14.1014 14.857 13.4763C14.2319 12.8512 13.3841 12.5 12.5 12.5H7.50002C6.61597 12.5 5.76812 12.8512 5.143 13.4763C4.51788 14.1014 4.16669 14.9493 4.16669 15.8333V17.5M13.3334 5.83333C13.3334 7.67428 11.841 9.16667 10 9.16667C8.15907 9.16667 6.66669 7.67428 6.66669 5.83333C6.66669 3.99238 8.15907 2.5 10 2.5C11.841 2.5 13.3334 3.99238 13.3334 5.83333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "users": {"viewBox":"0 0 20 20","body":"<path d=\"M13.3334 17.5V15.8333C13.3334 14.9493 12.9822 14.1014 12.357 13.4763C11.7319 12.8512 10.8841 12.5 10 12.5H5.00002C4.11597 12.5 3.26812 12.8512 2.643 13.4763C2.01788 14.1014 1.66669 14.9493 1.66669 15.8333V17.5M13.3333 2.60666C14.0481 2.79197 14.6811 3.20938 15.133 3.79338C15.585 4.37738 15.8301 5.0949 15.8301 5.83333C15.8301 6.57175 15.585 7.28928 15.133 7.87327C14.6811 8.45727 14.0481 8.87468 13.3333 9.05999M18.3333 17.5V15.8333C18.3328 15.0948 18.0869 14.3773 17.6345 13.7936C17.182 13.2099 16.5484 12.793 15.8333 12.6083M10.8334 5.83333C10.8334 7.67428 9.34097 9.16667 7.50002 9.16667C5.65907 9.16667 4.16669 7.67428 4.16669 5.83333C4.16669 3.99238 5.65907 2.5 7.50002 2.5C9.34097 2.5 10.8334 3.99238 10.8334 5.83333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "bell-notifications": {"viewBox":"0 0 20 20","body":"<path d=\"M8.55664 17.5C8.70293 17.7533 8.91332 17.9637 9.16668 18.11C9.42003 18.2563 9.70743 18.3333 9.99997 18.3333C10.2925 18.3333 10.5799 18.2563 10.8333 18.11C11.0866 17.9637 11.297 17.7533 11.4433 17.5M2.71833 12.7717C2.60947 12.891 2.53763 13.0394 2.51155 13.1988C2.48547 13.3582 2.50627 13.5217 2.57142 13.6695C2.63658 13.8173 2.74328 13.943 2.87855 14.0312C3.01381 14.1195 3.17182 14.1665 3.33333 14.1667H16.6667C16.8282 14.1667 16.9862 14.1199 17.1216 14.0318C17.2569 13.9437 17.3637 13.8181 17.4291 13.6704C17.4944 13.5227 17.5154 13.3592 17.4895 13.1998C17.4637 13.0404 17.392 12.892 17.2833 12.7725C16.175 11.63 15 10.4158 15 6.66667C15 5.34059 14.4732 4.06882 13.5355 3.13113C12.5979 2.19345 11.3261 1.66667 10 1.66667C8.67392 1.66667 7.40215 2.19345 6.46447 3.13113C5.52679 4.06882 5 5.34059 5 6.66667C5 10.4158 3.82417 11.63 2.71833 12.7717Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "calculator": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66669 5H13.3334M13.3333 11.6667V15M13.3333 8.33333H13.3416M10 8.33333H10.0083M6.66669 8.33333H6.67502M10 11.6667H10.0083M6.66669 11.6667H6.67502M10 15H10.0083M6.66669 15H6.67502M4.99998 1.66667H15C15.9205 1.66667 16.6666 2.41286 16.6666 3.33333V16.6667C16.6666 17.5871 15.9205 18.3333 15 18.3333H4.99998C4.07951 18.3333 3.33331 17.5871 3.33331 16.6667V3.33333C3.33331 2.41286 4.07951 1.66667 4.99998 1.66667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "history": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 10C2.5 11.4834 2.93987 12.9334 3.76398 14.1668C4.58809 15.4001 5.75943 16.3614 7.12987 16.9291C8.50032 17.4968 10.0083 17.6453 11.4632 17.3559C12.918 17.0665 14.2544 16.3522 15.3033 15.3033C16.3522 14.2544 17.0665 12.918 17.3559 11.4632C17.6453 10.0083 17.4968 8.50032 16.9291 7.12987C16.3614 5.75943 15.4001 4.58809 14.1668 3.76398C12.9334 2.93987 11.4834 2.5 10 2.5C7.90329 2.50789 5.89081 3.32602 4.38333 4.78333L2.5 6.66667M6.66667 6.66667H2.5V2.5M10 5.83334V10L13.3333 11.6667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "wallet": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8333 5.83333V3.33333C15.8333 3.11232 15.7455 2.90036 15.5893 2.74408C15.433 2.5878 15.221 2.5 15 2.5H4.16667C3.72464 2.5 3.30072 2.67559 2.98816 2.98816C2.67559 3.30072 2.5 3.72464 2.5 4.16667M15.8333 5.83333H4.16667C3.72464 5.83333 3.30072 5.65774 2.98816 5.34518C2.67559 5.03262 2.5 4.60869 2.5 4.16667M15.8333 5.83333H16.6667C16.8877 5.83333 17.0996 5.92113 17.2559 6.07741C17.4122 6.23369 17.5 6.44565 17.5 6.66667V10M2.5 4.16667V15.8333C2.5 16.2754 2.67559 16.6993 2.98816 17.0118C3.30072 17.3244 3.72464 17.5 4.16667 17.5H16.6667C16.8877 17.5 17.0996 17.4122 17.2559 17.2559C17.4122 17.0996 17.5 16.8877 17.5 16.6667V13.3333M17.5 10H15C14.558 10 14.134 10.1756 13.8215 10.4882C13.5089 10.8007 13.3333 11.2246 13.3333 11.6667C13.3333 12.1087 13.5089 12.5326 13.8215 12.8452C14.134 13.1577 14.558 13.3333 15 13.3333H17.5M17.5 10C17.721 10 17.933 10.0878 18.0893 10.2441C18.2455 10.4004 18.3333 10.6123 18.3333 10.8333V12.5C18.3333 12.721 18.2455 12.933 18.0893 13.0893C17.933 13.2455 17.721 13.3333 17.5 13.3333\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "devices": {"viewBox":"0 0 20 20","body":"<path d=\"M15 6.66667V5C15 4.55798 14.8244 4.13405 14.5119 3.82149C14.1993 3.50893 13.7754 3.33334 13.3334 3.33334H3.33335C2.89133 3.33334 2.4674 3.50893 2.15484 3.82149C1.84228 4.13405 1.66669 4.55798 1.66669 5V10.8333C1.66669 11.2754 1.84228 11.6993 2.15484 12.0118C2.4674 12.3244 2.89133 12.5 3.33335 12.5H10M8.33331 15.8333V12.5333M5.83331 15.8333H9.99998M15 10H16.6666C17.5871 10 18.3333 10.7462 18.3333 11.6667V16.6667C18.3333 17.5871 17.5871 18.3333 16.6666 18.3333H15C14.0795 18.3333 13.3333 17.5871 13.3333 16.6667V11.6667C13.3333 10.7462 14.0795 10 15 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "card": {"viewBox":"0 0 20 20","body":"<path d=\"M1.875 8.125H18.125M5.625 12.5H8.75M4.475 3.125H15.525C16.961 3.125 18.125 4.289 18.125 5.725V14.275C18.125 15.711 16.961 16.875 15.525 16.875H4.475C3.039 16.875 1.875 15.711 1.875 14.275V5.725C1.875 4.289 3.039 3.125 4.475 3.125Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "mining-coin": {"viewBox":"0 0 20 20","body":"<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M13.1688 12.0907L9.99964 6.75388L6.83146 12.0907H13.1688Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M18.125 10C18.125 5.51236 14.4876 1.875 10 1.875C5.51236 1.875 1.875 5.51236 1.875 10C1.875 14.4876 5.51236 18.125 10 18.125C14.4876 18.125 18.125 14.4876 18.125 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "exchange": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66665 9.16667L3.33331 5.83333L6.66665 2.5M3.33331 5.83333L16.6666 5.83334M13.3333 10.8333L16.6666 14.1667L13.3333 17.5M16.6666 14.1667L3.33331 14.1667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "coinhold-coins": {"viewBox":"0 0 20 20","body":"<path d=\"M16.0938 10C16.0938 11.6822 13.3649 13.0469 9.99942 13.0469C6.6339 13.0469 3.90625 11.6822 3.90625 10M16.0938 4.92188V14.9637C16.0938 16.7103 13.3649 18.125 9.99942 18.125C6.6339 18.125 3.90625 16.7103 3.90625 14.9637V4.92188M16.0938 4.92188C16.0938 6.60403 13.3649 7.96875 9.99942 7.96875C6.6339 7.96875 3.90625 6.60403 3.90625 4.92188M16.0938 4.92188C16.0938 3.23973 13.3649 1.875 9.99942 1.875C6.6339 1.875 3.90625 3.23973 3.90625 4.92188\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "percentage": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8333 4.16667L4.16667 15.8333M7.49999 5.41666C7.49999 6.56725 6.56725 7.49999 5.41666 7.49999C4.26607 7.49999 3.33333 6.56725 3.33333 5.41666C3.33333 4.26607 4.26607 3.33333 5.41666 3.33333C6.56725 3.33333 7.49999 4.26607 7.49999 5.41666ZM16.6667 14.5833C16.6667 15.7339 15.7339 16.6667 14.5833 16.6667C13.4327 16.6667 12.5 15.7339 12.5 14.5833C12.5 13.4327 13.4327 12.5 14.5833 12.5C15.7339 12.5 16.6667 13.4327 16.6667 14.5833Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "suitcase": {"viewBox":"0 0 20 20","body":"<path d=\"M13.3334 16.6667V3.33334C13.3334 2.89131 13.1578 2.46739 12.8452 2.15483C12.5326 1.84227 12.1087 1.66667 11.6667 1.66667H8.33335C7.89133 1.66667 7.4674 1.84227 7.15484 2.15483C6.84228 2.46739 6.66669 2.89131 6.66669 3.33334V16.6667M3.33335 5H16.6667C17.5872 5 18.3334 5.74619 18.3334 6.66667V15C18.3334 15.9205 17.5872 16.6667 16.6667 16.6667H3.33335C2.41288 16.6667 1.66669 15.9205 1.66669 15V6.66667C1.66669 5.74619 2.41288 5 3.33335 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "lock": {"viewBox":"0 0 20 20","body":"<path d=\"M5.83331 9.16666V5.83333C5.83331 4.72826 6.2723 3.66845 7.0537 2.88705C7.8351 2.10565 8.89491 1.66666 9.99998 1.66666C11.105 1.66666 12.1649 2.10565 12.9463 2.88705C13.7277 3.66845 14.1666 4.72826 14.1666 5.83333V9.16666M4.16667 9.16667H15.8333C16.7538 9.16667 17.5 9.91286 17.5 10.8333V16.6667C17.5 17.5871 16.7538 18.3333 15.8333 18.3333H4.16667C3.24619 18.3333 2.5 17.5871 2.5 16.6667V10.8333C2.5 9.91286 3.24619 9.16667 4.16667 9.16667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "web": {"viewBox":"0 0 20 20","body":"<path d=\"M18.3334 10C18.3334 14.6024 14.6024 18.3333 10 18.3333M18.3334 10C18.3334 5.39763 14.6024 1.66667 10 1.66667M18.3334 10H1.66669M10 18.3333C5.39765 18.3333 1.66669 14.6024 1.66669 10M10 18.3333C7.86022 16.0865 6.66669 13.1027 6.66669 10C6.66669 6.89729 7.86022 3.91347 10 1.66667M10 18.3333C12.1398 16.0865 13.3334 13.1027 13.3334 10C13.3334 6.89729 12.1398 3.91347 10 1.66667M1.66669 10C1.66669 5.39763 5.39765 1.66667 10 1.66667\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "gift": {"viewBox":"0 0 20 20","body":"<path d=\"M10 5.83334V17.5M10 5.83334C9.69856 4.59117 9.17953 3.52922 8.5106 2.78597C7.84168 2.04272 7.05389 1.65266 6.24999 1.66667C5.69746 1.66667 5.16755 1.88616 4.77685 2.27686C4.38615 2.66756 4.16666 3.19747 4.16666 3.75C4.16666 4.30254 4.38615 4.83244 4.77685 5.22314C5.16755 5.61384 5.69746 5.83334 6.24999 5.83334M10 5.83334C10.3014 4.59117 10.8205 3.52922 11.4894 2.78597C12.1583 2.04272 12.9461 1.65266 13.75 1.66667C14.3025 1.66667 14.8324 1.88616 15.2231 2.27686C15.6138 2.66756 15.8333 3.19747 15.8333 3.75C15.8333 4.30254 15.6138 4.83244 15.2231 5.22314C14.8324 5.61384 14.3025 5.83334 13.75 5.83334M16.6667 9.16667V15.8333C16.6667 16.2754 16.4911 16.6993 16.1785 17.0118C15.866 17.3244 15.442 17.5 15 17.5H5.00001C4.55798 17.5 4.13406 17.3244 3.8215 17.0118C3.50894 16.6993 3.33334 16.2754 3.33334 15.8333V9.16667M16.6667 9.16667C17.1269 9.16667 17.5 8.79357 17.5 8.33334V6.66667C17.5 6.20643 17.1269 5.83334 16.6667 5.83334H3.33333C2.8731 5.83334 2.5 6.20643 2.5 6.66667V8.33334C2.5 8.79357 2.87311 9.16667 3.33334 9.16667M16.6667 9.16667H3.33334\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "rocket": {"viewBox":"0 0 20 20","body":"<path d=\"M10 12.5V16.6667C10 16.6667 12.525 16.2083 13.3333 15C14.2333 13.65 13.3333 10.8333 13.3333 10.8333M10 12.5C11.1639 12.057 12.2806 11.4987 13.3333 10.8333M10 12.5L7.5 10M7.5 10C7.94345 8.84952 8.50184 7.74672 9.16667 6.70833C10.1377 5.15582 11.4897 3.87754 13.0942 2.99507C14.6986 2.11261 16.5022 1.65531 18.3333 1.66666C18.3333 3.93333 17.6833 7.91666 13.3333 10.8333M7.5 10L3.33331 10C3.33331 10 3.79165 7.475 4.99998 6.66667C6.34998 5.76667 9.16667 6.70833 9.16667 6.70833M3.74998 13.75C2.49998 14.8 2.08331 17.9167 2.08331 17.9167C2.08331 17.9167 5.19998 17.5 6.24998 16.25C6.84165 15.55 6.83331 14.475 6.17498 13.825C5.85107 13.5158 5.42439 13.3372 4.97683 13.3233C4.52928 13.3095 4.09238 13.4614 3.74998 13.75Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "home": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 17.5V10.8333C12.5 10.6123 12.4122 10.4004 12.2559 10.2441C12.0996 10.0878 11.8877 10 11.6667 10H8.33333C8.11232 10 7.90036 10.0878 7.74408 10.2441C7.5878 10.4004 7.5 10.6123 7.5 10.8333V17.5M2.5 8.33333C2.49994 8.09089 2.55278 7.85135 2.65482 7.63143C2.75687 7.41151 2.90566 7.2165 3.09083 7.06L8.92417 2.06083C9.22499 1.80659 9.60613 1.6671 10 1.6671C10.3939 1.6671 10.775 1.80659 11.0758 2.06083L16.9092 7.06C17.0943 7.2165 17.2431 7.41151 17.3452 7.63143C17.4472 7.85135 17.5001 8.09089 17.5 8.33333V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V8.33333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "asic": {"viewBox":"0 0 20 20","body":"<path d=\"M4.17 2.5H15.83C16.7523 2.5 17.5 3.24766 17.5 4.17V7.5C17.5 8.42234 16.7523 9.17 15.83 9.17H4.17C3.24766 9.17 2.5 8.42234 2.5 7.5V4.17C2.5 3.24766 3.24766 2.5 4.17 2.5ZM3.75 12.5H10.42C11.1104 12.5 11.67 13.0596 11.67 13.75V16.25C11.67 16.9404 11.1104 17.5 10.42 17.5H3.75C3.05963 17.5 2.5 16.9404 2.5 16.25V13.75C2.5 13.0596 3.05963 12.5 3.75 12.5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "qr-scan": {"viewBox":"0 0 20 20","body":"<path d=\"M14.1667 10V13.3333C14.1667 13.5543 14.0789 13.7663 13.9226 13.9226C13.7663 14.0789 13.5543 14.1667 13.3333 14.1667H10M14.1667 2.5H15.8333C16.2754 2.5 16.6993 2.67559 17.0118 2.98816C17.3244 3.30072 17.5 3.72464 17.5 4.16667V5.83333M14.1667 6.66666V5.83333M17.5 14.1667V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H14.1667M2.5 5.83333V4.16667C2.5 3.72464 2.67559 3.30072 2.98816 2.98816C3.30072 2.67559 3.72464 2.5 4.16667 2.5H5.83333M5.83334 14.1667H5.84168M5.83333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V14.1667M6.66668 5.83333H9.16668C9.62691 5.83333 10 6.20642 10 6.66666V9.16666C10 9.6269 9.62691 9.99999 9.16668 9.99999H6.66668C6.20644 9.99999 5.83334 9.6269 5.83334 9.16666V6.66666C5.83334 6.20642 6.20644 5.83333 6.66668 5.83333Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "edit": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 4.16666L15.8333 7.5M17.645 5.67667C18.0856 5.23619 18.3332 4.63872 18.3333 4.01571C18.3333 3.3927 18.0859 2.79518 17.6454 2.35459C17.205 1.91399 16.6075 1.66643 15.9845 1.66635C15.3615 1.66627 14.764 1.91369 14.3234 2.35417L3.20169 13.4783C3.00821 13.6713 2.86512 13.9088 2.78503 14.17L1.68419 17.7967C1.66266 17.8687 1.66103 17.9453 1.67949 18.0182C1.69794 18.0911 1.73579 18.1577 1.78902 18.2108C1.84225 18.264 1.90888 18.3017 1.98183 18.3201C2.05477 18.3384 2.13133 18.3367 2.20336 18.315L5.83086 17.215C6.09183 17.1356 6.32934 16.9934 6.52253 16.8008L17.645 5.67667Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "file-csv": {"viewBox":"0 0 20 20","body":"<path d=\"M4.0083 9.47559V5.59636C4.04152 4.20642 5.18289 3.09832 6.57605 3.10429L12.4016 3.10427C12.7829 3.10427 13.1477 3.25878 13.4114 3.53332L16.0004 6.225C16.2502 6.4856 16.3904 6.83243 16.3904 7.19251V9.47559M12.2678 3.30883V5.41707C12.2678 6.41224 13.0745 7.21898 14.0697 7.21898H16.2087\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/><path d=\"M5.18667 16.8957C3.77453 16.8957 2.91669 15.9719 2.91669 14.4344C2.91669 12.9002 3.79103 11.973 5.16027 11.973C6.05111 11.973 6.74068 12.369 7.06732 13.0552C7.13331 13.1806 7.1663 13.3093 7.1663 13.4281C7.1663 13.6887 6.99144 13.857 6.72749 13.857C6.50313 13.857 6.36125 13.758 6.25237 13.5271C6.03461 13.042 5.64528 12.7979 5.17017 12.7979C4.41791 12.7979 3.9329 13.4281 3.9329 14.4311C3.9329 15.4473 4.41131 16.0742 5.17347 16.0742C5.67498 16.0742 6.05111 15.8465 6.26557 15.3681C6.36785 15.1438 6.49323 15.0547 6.70439 15.0547C6.98484 15.0547 7.1696 15.2328 7.1696 15.4968C7.1696 15.609 7.14321 15.7145 7.09372 15.83C6.79677 16.4899 6.0874 16.8957 5.18667 16.8957Z\" fill=\"currentColor\"/><path d=\"M10.0974 16.8957C9.11413 16.8957 8.48395 16.5031 8.29258 15.9818C8.25959 15.896 8.23979 15.8036 8.23979 15.7145C8.23979 15.4506 8.42126 15.2757 8.67861 15.2757C8.88318 15.2757 9.01845 15.3549 9.13723 15.5661C9.2923 15.929 9.66513 16.094 10.1204 16.094C10.655 16.094 11.0179 15.8366 11.0179 15.4869C11.0179 15.1734 10.7935 14.9953 10.1963 14.8732L9.69153 14.7742C8.7413 14.5862 8.27609 14.1308 8.27609 13.4215C8.27609 12.5504 9.03495 11.973 10.0941 11.973C10.9651 11.973 11.6217 12.3393 11.8328 12.9596C11.8559 13.0255 11.8691 13.0948 11.8691 13.1806C11.8691 13.4182 11.6976 13.5798 11.4435 13.5798C11.2191 13.5798 11.0806 13.4908 10.9684 13.2862C10.81 12.9266 10.5032 12.7781 10.0941 12.7781C9.60244 12.7781 9.2758 13.009 9.2758 13.3588C9.2758 13.6524 9.50346 13.8339 10.0677 13.9461L10.5692 14.0484C11.5788 14.2496 12.0143 14.6554 12.0143 15.378C12.0143 16.3084 11.2851 16.8957 10.0974 16.8957Z\" fill=\"currentColor\"/><path d=\"M14.9387 16.8792C14.5494 16.8792 14.3185 16.7077 14.1733 16.3018L12.8469 12.7418C12.8139 12.6494 12.7974 12.557 12.7974 12.4613C12.7974 12.1809 13.0086 11.9895 13.322 11.9895C13.5893 11.9895 13.7477 12.1116 13.8302 12.3822L14.9453 15.7904H14.9684L16.0803 12.3723C16.1628 12.105 16.3113 11.9895 16.5719 11.9895C16.8755 11.9895 17.0834 12.1776 17.0834 12.4482C17.0834 12.5372 17.0669 12.6263 17.0339 12.7154L15.7009 16.3051C15.5557 16.7077 15.3248 16.8792 14.9387 16.8792Z\" fill=\"currentColor\"/>"},
  "device-mobile": {"viewBox":"0 0 20 20","body":"<path d=\"M10 15H10.0083M5.83332 1.66666H14.1667C15.0871 1.66666 15.8333 2.41286 15.8333 3.33333V16.6667C15.8333 17.5871 15.0871 18.3333 14.1667 18.3333H5.83332C4.91285 18.3333 4.16666 17.5871 4.16666 16.6667V3.33333C4.16666 2.41286 4.91285 1.66666 5.83332 1.66666Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>"},
  "nav-card": {"viewBox":"0 0 20 20","body":"<path d=\"M5.45524 15.5311H14.6984C16.2299 15.5311 17.4714 14.2896 17.4714 12.7581V7.21224C17.4714 5.68078 16.2299 4.43929 14.6984 4.43929H5.45524C3.92378 4.43929 2.68229 5.68078 2.68229 7.21224V12.7581C2.68229 14.2896 3.92378 15.5311 5.45524 15.5311Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M5.45492 7.67496H8.22787\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-dashboard": {"viewBox":"0 0 20 20","body":"<path d=\"M6.6 15.9583C5.19167 15.9583 4.05 14.8167 4.05 13.4083V6.60834C4.05 5.20001 5.19167 4.05833 6.6 4.05833C8.00833 4.05833 9.15 5.20001 9.15 6.60833V13.4083C9.15 14.8167 8.00833 15.9583 6.6 15.9583Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/><path d=\"M13.6125 10.8583C12.3215 10.8583 11.275 9.8118 11.275 8.52083V6.39583C11.275 5.10487 12.3215 4.05833 13.6125 4.05833C14.9035 4.05833 15.95 5.10487 15.95 6.39584V8.52083C15.95 9.8118 14.9035 10.8583 13.6125 10.8583Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/><path d=\"M13.8249 17.6583V13.4083M15.95 15.5376L11.7 15.5376\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-earn": {"viewBox":"0 0 20 20","body":"<path d=\"M13.7498 8.63092L9.99986 8.63092L6.24993 8.63092L2.5 8.63092L4.70786 4.16666L7.35386 4.16666L9.99986 4.16666L12.6461 4.16666M7.35386 4.16666L6.24993 8.63092M12.6461 4.16666L15.2924 4.16666L17.4997 8.63092L13.7498 8.63092M12.6461 4.16666L13.7498 8.63092M10.0001 16.6667L2.50027 8.63094L17.5 8.63094L10.0001 16.6667Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/>"},
  "nav-exchange": {"viewBox":"0 0 20 20","body":"<path d=\"M14.689 17.084V11.7118V9.59867M8.06613 17.0839V8.70361M11.3779 17.0834V10.9412M4.6582 17.0834V12.2838\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M15.9055 3.33334L10.9242 8.25594L7.79153 5.12302L6.00142 6.91314L4.43507 8.47949L3.31624 9.59831M15.9055 6.46583V3.33334H12.8977\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-faq": {"viewBox":"0 0 20 20","body":"<path d=\"M9.24999 11.2599L9.25984 12.0099L10.7597 11.9902L10.7499 11.2402L9.99993 11.2501L9.24999 11.2599ZM11.1675 9.9065L10.8056 9.24952L10.796 9.255L11.1675 9.9065ZM7.4637 8.2865V9.0365H8.9637V8.2865H8.2137H7.4637ZM9.31673 13.7044C9.31673 14.1186 9.65252 14.4544 10.0667 14.4544C10.4809 14.4544 10.8167 14.1186 10.8167 13.7044H10.0667H9.31673ZM10.8167 13.6809C10.8167 13.2667 10.4809 12.9309 10.0667 12.9309C9.65252 12.9309 9.31673 13.2667 9.31673 13.6809H10.0667H10.8167ZM9.99993 11.2501L10.7499 11.2402C10.7486 11.1412 10.7766 11.0698 10.8935 10.9647C11.0466 10.8269 11.2404 10.7283 11.5391 10.558L11.1675 9.9065L10.796 9.255C10.5927 9.37091 10.1978 9.57281 9.89021 9.84955C9.54634 10.1589 9.24154 10.6163 9.24999 11.2599L9.99993 11.2501ZM11.1675 9.9065L11.5294 10.5634C12.3223 10.1266 12.944 9.36604 12.944 8.2865H12.194H11.444C11.444 8.69729 11.2371 9.01189 10.8056 9.24959L11.1675 9.9065ZM12.194 8.2865H12.944C12.944 6.76658 11.7141 5.54599 10.2043 5.54599V6.29599V7.04599C10.8885 7.04599 11.444 7.59784 11.444 8.2865H12.194ZM10.2043 6.29599V5.54599C8.68573 5.54599 7.4637 6.76798 7.4637 8.2865H8.2137H8.9637C8.9637 7.59643 9.51413 7.04599 10.2043 7.04599V6.29599ZM10.0667 13.7044H10.8167V13.6809H10.0667H9.31673V13.7044H10.0667Z\" fill=\"currentColor\"/><path d=\"M11.4504 3.06674C12.7008 3.32832 13.8572 3.9232 14.7971 4.78836C15.7371 5.65353 16.4255 6.75678 16.7896 7.98129C17.1537 9.20579 17.1798 10.506 16.8652 11.7441C16.5507 12.9823 15.9072 14.1123 15.0028 15.0146C14.0984 15.9168 12.9668 16.5577 11.728 16.8693C10.4891 17.181 9.18896 17.1518 7.96531 16.7848C6.74167 16.4178 5.64004 15.7268 4.77709 14.7848C3.91414 13.8429 3.32199 12.6851 3.06335 11.4341\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.93727 9.45636C3.06705 7.76992 3.79602 6.18559 4.99235 4.98989C6.18868 3.79418 7.77339 3.06604 9.45989 2.93713\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-home": {"viewBox":"0 0 20 20","body":"<path d=\"M3.75 8.74997L3.85112 8.79987C4.17091 8.95768 4.37337 9.28336 4.37337 9.63997V15.1469C4.37337 15.6643 4.7928 16.0837 5.31019 16.0837H14.6784C15.1958 16.0837 15.6152 15.6643 15.6152 15.1469V9.64463C15.6152 9.2856 15.8204 8.95815 16.1435 8.80158L16.25 8.74997\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M8.1209 15.6155V12.3366C8.1209 11.8192 8.54033 11.3998 9.05772 11.3998H10.9314C11.4488 11.3998 11.8682 11.8192 11.8682 12.3366V15.6155\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.91666 9.16656L9.31955 3.71404C9.66661 3.41849 10.176 3.41566 10.5263 3.70734L17.0833 9.16656\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-loan": {"viewBox":"0 0 20 20","body":"<path d=\"M9.9998 5.97204L9.9998 9.86093M9.9998 9.86093L9.9998 13.7498M9.9998 9.86093H13.8887M9.9998 9.86093H6.11091\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M11.4504 3.06677C12.7008 3.32835 13.8572 3.92323 14.7971 4.78839C15.7371 5.65356 16.4255 6.75681 16.7896 7.98132C17.1537 9.20582 17.1798 10.506 16.8652 11.7441C16.5507 12.9823 15.9072 14.1123 15.0028 15.0146C14.0984 15.9168 12.9668 16.5577 11.728 16.8694C10.4891 17.181 9.18896 17.1518 7.96531 16.7848C6.74167 16.4179 5.64004 15.7268 4.77709 14.7849C3.91414 13.8429 3.32199 12.6851 3.06335 11.4341\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.97154 9.11764C3.16595 7.56881 3.86654 6.12758 4.96442 5.01793C6.0623 3.90828 7.49599 3.19237 9.04265 2.98146\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-mining": {"viewBox":"0 0 20 20","body":"<circle cx=\"10.0412\" cy=\"10.0411\" r=\"6.66667\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M10.0407 3.37482C13.3957 3.37482 14.3626 6.58423 12.2778 8.37482\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M4.12354 13.1111C2.57881 10.1329 4.98267 7.79693 7.53205 8.82318\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M15.3979 14.0088C13.4009 16.7048 10.2465 15.5714 10.0486 12.8303\" stroke-width=\"1.5\" stroke=\"currentColor\"/><circle cx=\"2.5\" cy=\"2.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"2.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"2.5\" cy=\"17.5\" r=\"0.833333\" fill=\"currentColor\"/>"},
  "nav-p2p": {"viewBox":"0 0 20 20","body":"<path d=\"M4.58333 8.75008H10.0001L10 10.4168L15 6.36171L9.99997 2.91669L10 4.58342H5H2.5\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M17.5 11.25L10 11.25L10.0001 9.58336L5.00024 13.75L10 17.0833L10.0001 15.4166L12.9167 15.4167L15.8333 15.4166\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-referrals": {"viewBox":"0 0 20 20","body":"<path d=\"M8.9309 12.1596C9.40917 12.7515 10.0712 13.1724 10.8036 13.3163C11.5403 13.4611 12.2936 13.3126 12.8995 12.8752C13.504 12.4389 13.8865 11.7697 13.9997 11.0256C14.1126 10.2844 13.9538 9.51213 13.5728 8.85232\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M6.86151 13.8936C7.89711 15.0693 9.1153 15.9754 10.3796 16.4706C11.6452 16.9662 12.9379 17.0394 14.0651 16.5839C15.2015 16.1246 16.0263 15.1854 16.4674 13.9619C16.9046 12.7493 16.9524 11.3029 16.6553 9.81745C16.3575 8.32805 15.7198 6.8294 14.8272 5.50236C13.9351 4.17612 12.8135 3.05876 11.5892 2.3019C10.3681 1.54702 9.06096 1.16249 7.83333 1.27935C6.58565 1.39812 5.52819 2.02692 4.82225 3.06589\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.77081 8.13511L5.44279 8.92724L7.61944 7.1868L7.69176 9.97279L10.0196 11.5051L7.39236 12.4348L6.65442 15.1222L4.95835 12.9108L2.17439 13.0395L3.75345 10.7431L2.77081 8.13511Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/>"},
  "nav-soon": {"viewBox":"0 0 20 20","body":"<path d=\"M5.83333 13.3333L4.88095 13.6328L4.16667 16.1328L6.66667 15.4185L6.97282 14.4661\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M2.91632 9.16627L5.1179 7.16566L7.91679 6.66647\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M11.662 17.537L13.5483 15.4662L13.8045 12.5\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M12.9167 8.75C12.9167 9.44036 12.357 10 11.6667 10C10.9763 10 10.4167 9.44036 10.4167 8.75C10.4167 8.05964 10.9763 7.5 11.6667 7.5C12.357 7.5 12.9167 8.05964 12.9167 8.75Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M8.12353 15.8039L4.58351 12.2639L6.49811 8.91341C7.10703 7.84781 7.85531 6.86814 8.72314 6.0003C10.6304 4.09305 13.2781 3.11818 15.9668 3.33325L16.9736 3.41379L17.0542 4.42079C17.2693 7.10939 16.2944 9.75709 14.3872 11.6643C13.5194 12.5322 12.5396 13.2805 11.474 13.8894L8.12353 15.8039Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/>"},
  "nav-wallet": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6663 12.9168H13.1356C11.985 12.9168 11.0522 11.984 11.0522 10.8334V9.01326C11.0522 7.86267 11.985 6.92993 13.1356 6.92993L16.6663 6.92993C17.1265 6.92993 17.4996 7.30303 17.4996 7.76326V12.0834C17.4996 12.5437 17.1265 12.9168 16.6663 12.9168Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.76286 10.1535V6.25002C2.76286 5.09943 3.6956 4.16669 4.84619 4.16669H15.4164C16.567 4.16669 17.4997 5.09943 17.4997 6.25002V14.0573C17.4997 15.2078 16.567 16.1406 15.4164 16.1406H4.84619C3.6956 16.1406 2.76286 15.2078 2.76286 14.0572V10.1535Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M14.7694 9.90988C14.7694 10.4186 14.357 10.8309 13.8483 10.8309C13.3396 10.8309 12.9272 10.4186 12.9272 9.90988C12.9272 9.4012 13.3396 8.98883 13.8483 8.98883C14.357 8.98883 14.7694 9.4012 14.7694 9.90988Z\" fill=\"currentColor\"/>"},
  "logo-emcd": {"viewBox":"0 0 24 24","body":"<path d=\"M16.7539 21.1553H1.72949L2.99707 17.2539H18.0264L16.7539 21.1553Z\" fill=\"currentColor\"/><path d=\"M21.7344 5.74707H11.5557L10.2549 9.55664H16.8281L15.5059 13.458H8.92285L8.92188 13.4609H4.20215L7.97559 1.8457H23L21.7344 5.74707Z\" fill=\"currentColor\"/>"},
};
const COINS = {
  "btc": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#FF8724\"/><path d=\"M16.8061 8.3457L16.2739 10.5771C16.6294 10.662 16.9871 10.7481 17.3354 10.8389L17.8637 8.62109L19.1889 8.9668L18.6469 11.2441C20.3201 11.8471 21.5436 12.7515 21.3032 14.4326C21.1291 15.6631 20.4766 16.2589 19.6108 16.4678C20.7998 17.1153 21.4049 18.1086 20.8286 19.8301C20.1132 21.9678 18.4135 22.1485 16.1538 21.7012L15.6059 24L14.2807 23.6543L14.8217 21.3857C14.4784 21.2966 14.1275 21.2022 13.7661 21.0996L13.2221 23.3789L11.8989 23.0332L12.4467 20.7295C12.1374 20.6466 11.8231 20.5587 11.5024 20.4746L9.77778 20.0244L10.436 18.4375C10.4503 18.4415 11.412 18.7094 11.3989 18.6895C11.7739 18.7865 11.9406 18.5309 12.0063 18.3604L12.8725 14.7256C12.9212 14.7378 12.969 14.7503 13.0131 14.7617C12.9604 14.7397 12.9124 14.7257 12.8754 14.7158L13.4936 12.1211C13.5098 11.8267 13.4126 11.4557 12.8764 11.3154C12.8944 11.3003 11.9168 11.0652 11.9135 11.0645L12.2661 9.58398L14.0932 10.0615L14.0922 10.0684C14.3669 10.1398 14.6497 10.2077 14.9379 10.2764L15.4819 8L16.8061 8.3457ZM14.2221 19.0889C15.1908 19.3251 18.179 20.2671 18.6206 18.5244C19.0813 16.7076 15.9762 16.2374 15.0073 16L14.2221 19.0889ZM15.1108 15.5752C15.8773 15.7958 18.2406 16.6962 18.6235 14.9248C19.0221 13.0773 16.5545 12.665 15.7875 12.4443L15.1108 15.5752Z\" fill=\"white\"/>"},
  "kas": {"viewBox":"0 0 32 32","body":"<path d=\"M32.0002 15.84C32.0002 17.9802 31.1183 20.041 30.3439 21.9136C29.5426 23.84 28.3663 25.6333 26.9237 27.0771C25.4799 28.5222 23.716 29.7792 21.7922 30.5818C19.9208 31.3574 17.837 32 15.6994 32C13.5618 32 11.4229 31.465 9.55285 30.6893C7.62901 29.8867 6.31957 28.1472 4.84885 26.7021C3.40501 25.2582 1.77429 23.8925 0.973006 21.9405C0.198606 20.0678 0.0373263 17.9802 0.0373263 15.84C0.0373263 13.6998 -0.203314 11.4253 0.545486 9.55264C1.34677 7.62624 3.03125 6.07488 4.50069 4.62976C5.94325 3.18464 7.57397 1.65888 9.49781 0.85632C11.3692 0.08064 13.5605 0 15.6981 0C17.8357 0 19.9208 0.37504 21.7653 1.15072C23.6892 1.95328 25.5605 3.05024 27.0031 4.49536C28.4469 5.94048 29.7295 7.73248 30.5039 9.65888C31.2783 11.5584 32.0002 13.6986 32.0002 15.84Z\" fill=\"#1EBD9E\"/><path d=\"M20.1615 6.71616L16.7669 7.22432L17.7563 13.8061L10.6472 8.32128L8.56209 11.0502L14.7893 15.84L8.56209 20.6554L10.6472 23.3843L17.7563 17.8995L16.7669 24.4813L20.1615 24.9894L21.5246 15.84L20.1615 6.71616Z\" fill=\"white\"/>"},
  "ltc": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#9B9AA9\"/><path d=\"M16.1001 16.9416L18.4635 16.0427L19.0514 13.7429L19.0313 13.6859L16.7049 14.5707L18.3811 8H13.6272L11.4351 16.5749L9.60477 17.271L9 19.6419L10.8289 18.9464L9.5369 24H22.1889L23 20.8548H15.1018L16.1001 16.9416Z\" fill=\"white\"/>"},
  "doge": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#C2A633\"/><path d=\"M18.3555 7.11111C19.0968 7.11111 19.7459 7.3056 20.3945 7.5574C21.7034 8.0496 22.8505 8.81644 23.7656 9.89236C24.5765 10.8539 25.1323 11.9651 25.4219 13.1785C25.9083 15.2846 25.9204 17.4136 25.3066 19.4969C24.4958 22.2099 22.7574 24.0762 19.873 24.7058C19.3751 24.8203 18.8424 24.8884 18.3213 24.8885H8.40527C8.27792 24.877 8.15051 24.8777 8 24.8777V20.6873H10.4785V11.1404H8.01172V7.12283H8.37109C11.7069 7.12283 15.0196 7.134 18.3555 7.11111ZM17.7305 11.1746C17.0354 11.0487 16.2822 11.1404 15.5293 11.1404V20.6765C16.0967 20.6765 16.6413 20.7106 17.1855 20.6648C17.8921 20.5961 18.53 20.3789 19.0049 19.7722C19.4103 19.2571 19.7696 18.7413 19.9434 18.1345C20.3254 16.8068 20.1746 15.4561 19.9082 14.117C19.7576 13.3157 19.3749 12.5831 18.8652 11.9763C18.5641 11.633 18.1474 11.2433 17.7305 11.1746Z\" fill=\"white\"/>"},
  "eth": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#4664F5\"/><path d=\"M16.0715 25.7396V20.3529L22.5422 16.4642L16.0715 25.7396ZM16.0715 19.2464L9.59982 15.5765L16.0715 12.7533V19.2464ZM22.5422 15.5365L16.0715 12.7396V5.33333L22.5422 15.5365Z\" fill=\"white\" fill-opacity=\"0.602\"/><path d=\"M16.0715 20.3519V25.7396L9.59982 16.4642L16.0715 20.3519ZM16.0705 12.7396L9.59982 15.5365L16.0705 5.33333V12.7396Z\" fill=\"white\"/><path d=\"M16.0714 19.2464L22.5425 15.5764L16.0714 12.7537V19.2464Z\" fill=\"white\" fill-opacity=\"0.2\"/>"},
  "usdt": {"viewBox":"0 0 32 32","body":"<path d=\"M16 0C24.8374 0 32 7.16407 32 16C32 24.8374 24.8374 32 16 32C7.16407 32 0 24.8366 0 16C0 7.16407 7.16407 0 16 0Z\" fill=\"#009393\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M9.05084 7H23.2291C23.5673 7 23.8799 7.17803 24.0486 7.46686L28.1794 14.5383C28.3935 14.905 28.3299 15.3679 28.0244 15.6652L16.6545 26.7312C16.2862 27.0896 15.6937 27.0896 15.3254 26.7312L3.97091 15.6802C3.65827 15.3759 3.59972 14.8995 3.82963 14.5305L8.24501 7.44417C8.41697 7.16819 8.72212 7 9.05084 7ZM21.3984 10.1571V12.1413H17.3596V13.5169C20.1962 13.6639 22.3243 14.2677 22.3401 14.9914L22.34 16.5001C22.3243 17.2239 20.1962 17.8276 17.3596 17.9746V21.3507H14.6778V17.9746C11.8412 17.8276 9.71301 17.2239 9.69722 16.5001L9.69733 14.9914C9.7131 14.2677 11.8412 13.6639 14.6778 13.5169V12.1413H10.639V10.1571H21.3984ZM16.0187 16.9382C19.0458 16.9382 21.576 16.4276 22.1952 15.7458C21.6701 15.1676 19.7708 14.7126 17.3596 14.5876V16.0279C16.9274 16.0503 16.4788 16.0621 16.0187 16.0621C15.5586 16.0621 15.1099 16.0503 14.6778 16.0279V14.5876C12.2665 14.7126 10.3673 15.1676 9.84217 15.7458C10.4614 16.4276 12.9915 16.9382 16.0187 16.9382Z\" fill=\"white\"/>"},
  "jkc": {"viewBox":"0 0 34 34","body":"<path d=\"M22.2018 32.13L24.469 30.5796L26.8835 28.9377C28.4187 27.9159 28.9168 27.0009 30.1216 25.1608C30.7214 24.2526 31.1315 23.5019 31.3517 22.9089C32.3108 20.3266 32.7022 18.0527 32.526 16.0871C32.3701 14.3249 31.7109 12.1171 30.5486 9.46364C30.4367 9.20609 30.2402 8.91635 29.9589 8.59441C29.3489 7.90308 28.9626 7.05417 28.3577 6.47468C26.7649 4.93614 24.9756 3.69244 22.9897 2.74356L20.1533 1.83365C18.1606 1.27788 16.268 1.16944 14.4753 1.50832C13.3671 1.71504 12.5775 1.80146 12.1065 1.76757C12.9455 1.49692 13.8058 1.29629 14.6786 1.16774C16.7759 0.862368 18.9129 0.974659 20.9666 1.49816C24.2559 2.34106 27.1919 4.20778 29.3503 6.82849C31.5086 9.44919 32.7774 12.6881 32.9733 16.077C33.1749 19.5608 32.2315 23.0152 30.2868 25.9134C28.3421 28.8116 25.5028 30.9947 22.2018 32.13Z\" fill=\"#9E793E\"/><path d=\"M20.1533 1.83363L15.8122 1.68113C15.6088 1.67435 15.5224 1.77094 15.5529 1.97088C15.5732 2.11321 15.6698 2.23182 15.8427 2.32671C15.4055 2.3301 15.1361 2.42837 15.0344 2.62154C14.9429 2.79776 14.9887 2.92992 15.1717 3.01803C15.3038 3.08242 15.4733 3.12478 15.68 3.14512C15.6088 3.34167 15.6088 3.48908 15.68 3.58736C15.7308 3.66191 15.8444 3.6975 16.0206 3.69411C19.1112 3.667 21.9646 4.45999 24.5808 6.07308C25.8889 7.18462 26.7243 7.94711 27.0869 8.36055C31.5551 13.5099 31.3161 21.1399 26.6548 26.1012C24.1165 28.7343 20.9852 30.0915 17.2609 30.1729C17.061 30.1763 16.9728 30.2779 16.9966 30.4779L17.0423 30.8998C17.0525 30.9777 17.0965 31.0116 17.1745 31.0015L17.3168 30.9862C17.4117 30.976 17.4744 31.0167 17.5049 31.1082C17.5659 31.2946 17.5557 31.442 17.4744 31.5504C17.3727 31.686 17.2423 31.725 17.083 31.6674C16.5713 31.4844 16.2324 31.5623 16.0663 31.9012C16.0386 31.9582 16.0245 32.0209 16.0252 32.0843C16.026 32.1476 16.0416 32.21 16.0707 32.2663C16.0999 32.3226 16.1418 32.3713 16.1931 32.4085C16.2444 32.4457 16.3037 32.4705 16.3662 32.4807C17.5761 32.6772 18.6283 32.6586 19.523 32.4248C21.2106 31.9876 22.8593 31.3725 24.469 30.5795L22.2018 32.1299C20.5558 32.6988 18.8266 32.9942 17.083 33.0043C13.4592 33.0208 9.93811 31.8094 7.09435 29.568L4.44596 26.1673L5.08137 26.274C5.14915 26.2842 5.21184 26.2706 5.26945 26.2333C5.33384 26.1927 5.3762 26.1435 5.39654 26.0859C5.4372 25.9775 5.41687 25.8809 5.33554 25.7962L5.04071 25.5014C4.86787 25.3285 4.88821 25.1811 5.10171 25.0591C5.21015 24.9981 5.33045 24.9829 5.46262 25.0134C5.56767 25.0405 5.68289 25.1387 5.80828 25.3082C5.94722 25.498 6.1065 25.6674 6.28611 25.8165C6.40133 25.908 6.52333 25.9182 6.6521 25.847C6.8046 25.7589 6.88255 25.7081 6.88593 25.6945C6.90966 25.6098 6.86391 25.4912 6.74869 25.3387C5.15932 23.241 4.25619 21.2145 4.0393 19.2591C3.73092 16.4938 4.06302 13.803 5.03562 11.1869C5.06454 11.107 5.0734 11.0209 5.06135 10.9369C5.0493 10.8529 5.01674 10.7737 4.96678 10.707C4.91682 10.6402 4.85113 10.588 4.77597 10.5555C4.70082 10.5229 4.6187 10.511 4.53746 10.5209C4.31041 10.5481 4.23416 10.7548 4.30871 11.1411C4.33921 11.2936 4.28499 11.4054 4.14605 11.4766C4.09861 11.5003 4.04608 11.5156 3.98847 11.5223C3.83597 11.5393 3.72583 11.4783 3.65806 11.3394L3.36323 10.7599C3.26834 10.5701 3.16328 10.5633 3.04806 10.7395L2.25507 11.9544C3.3395 9.2874 4.97462 6.76441 7.16043 4.38543C8.6434 3.22867 10.3177 2.3425 12.1065 1.76755C12.5775 1.80144 13.3671 1.71502 14.4753 1.5083C16.268 1.16942 18.1606 1.27786 20.1533 1.83363ZM14.0686 3.17561C14.1296 3.21628 14.194 3.23831 14.2618 3.2417C14.4177 3.25525 14.5244 3.18917 14.582 3.04345C14.6125 2.96551 14.6159 2.88248 14.5922 2.79437C14.5346 2.59104 14.4075 2.52157 14.2109 2.58596L11.6286 3.4247C11.5371 3.45519 11.4863 3.51619 11.4761 3.60769L11.4609 3.78052C11.4439 3.91608 11.5032 3.98216 11.6388 3.97877C11.9506 3.97538 12.1725 3.8788 12.3047 3.68903C12.3928 3.55686 12.5148 3.50094 12.6707 3.52128C13.013 3.56194 13.3468 3.45011 13.6721 3.18578C13.8009 3.08073 13.933 3.07734 14.0686 3.17561ZM13.2604 4.78701C12.4606 4.94968 11.7303 5.25128 11.0695 5.69184L7.31293 8.42664C5.85911 10.26 4.93057 12.3001 4.5273 14.5469C3.70381 19.1625 4.98987 23.1207 8.3855 26.4214C9.80204 27.7939 11.7388 28.8021 14.1957 29.446C16.3103 29.9984 18.4029 29.9238 20.4735 29.2223C21.7274 28.9038 22.9745 28.3175 24.2148 27.4635C27.0953 25.315 28.8474 22.6242 29.4709 19.3913C30.6553 13.271 27.6054 7.58281 21.8562 5.28009C21.3546 5.07676 21.1699 5.23773 21.3021 5.763C21.6274 7.04907 21.8714 7.99456 22.3797 9.19421C23.9183 12.8101 25.3281 16.4989 26.609 20.2605C25.8432 20.3859 25.0705 20.5367 24.2911 20.7129C23.7793 20.8315 23.0592 21.1213 22.1307 21.5821C21.2631 22.0125 20.3481 22.2955 19.3857 22.4311L19.65 21.9583C19.7147 21.843 19.7501 21.7136 19.7531 21.5815C19.7561 21.4494 19.7267 21.3187 19.6673 21.2011C19.608 21.0834 19.5206 20.9824 19.413 20.907C19.3053 20.8316 19.1807 20.7841 19.0502 20.7688L17.2355 20.5452C19.6178 20.1453 22.0409 20.0538 24.5046 20.2707C24.6808 20.2876 24.7841 20.208 24.8146 20.0317C24.8722 19.6827 24.8045 19.2049 24.6113 18.5983C24.5537 18.422 24.4317 18.3441 24.2453 18.3644L16.3866 19.2438C16.2476 19.2574 16.1239 19.2184 16.0155 19.1269C15.9613 19.0795 15.9392 19.0405 15.9494 19.01C15.9964 18.8726 16.0931 18.7484 16.2287 18.6514C16.3642 18.5545 16.5333 18.4885 16.717 18.461L24.1436 17.3274C24.6892 17.2427 24.8384 17.0123 24.591 16.6361C24.5469 16.565 24.4046 16.4599 24.164 16.321C23.9505 16.1956 23.7658 16.1363 23.6099 16.143C22.2578 16.1837 20.7074 16.1939 19.4823 16.5548C18.4487 16.8598 17.3981 17.1461 16.3307 17.4139C16.3062 17.4198 16.2809 17.4206 16.2561 17.4163C16.2313 17.412 16.2077 17.4027 16.1867 17.3888C16.1658 17.375 16.1478 17.357 16.1341 17.3359C16.1204 17.3149 16.1112 17.2912 16.107 17.2664L16.0867 17.1343C16.0528 16.9208 16.1409 16.7835 16.351 16.7225L22.9237 14.918C23.1541 14.857 23.2388 14.7113 23.1778 14.4808L23.0711 14.0996C23.0372 13.9742 22.9542 13.92 22.822 13.9369C20.931 14.2046 19.7093 14.4605 19.157 14.7045C17.9166 15.2467 16.9068 15.6601 16.1273 15.9448C16.107 15.955 16.09 15.9499 16.0765 15.9295L15.985 15.8025C15.907 15.694 15.9291 15.6093 16.0511 15.5483L20.9463 13.0677C21.2852 12.8948 21.2902 12.7135 20.9615 12.5238L20.7328 12.3916C20.4684 12.2391 20.199 12.2323 19.9245 12.3713L16.2646 14.2216C16.2547 14.2265 16.2438 14.2292 16.2328 14.2295C16.2218 14.2298 16.2108 14.2277 16.2006 14.2234C16.1905 14.219 16.1814 14.2125 16.174 14.2043C16.1666 14.1961 16.1611 14.1864 16.1578 14.1758L16.0663 13.8454C16.0494 13.781 16.0697 13.7319 16.1273 13.698C17.6726 12.7966 19.2095 11.9171 20.7379 11.0598C20.8531 10.992 20.9242 10.9157 20.9514 10.831C20.9785 10.7463 20.9869 10.6633 20.9768 10.5819C20.9497 10.3922 20.8412 10.3041 20.6514 10.3176C19.262 10.4227 17.9573 10.8632 16.7373 11.6393C17.9319 8.81805 17.144 4.41085 13.2604 4.78701ZM14.3482 31.0777C14.4397 31.1997 14.56 31.2743 14.7091 31.3014C14.7415 31.3075 14.7751 31.3047 14.8065 31.293C14.8378 31.2814 14.8656 31.2614 14.887 31.2353C15.0564 31.0387 14.9243 30.9083 14.4905 30.8439C14.4615 30.839 14.4316 30.8429 14.4048 30.8552C14.378 30.8674 14.3555 30.8874 14.3402 30.9126C14.3249 30.9378 14.3174 30.9669 14.3189 30.9964C14.3203 31.0258 14.3305 31.0541 14.3482 31.0777Z\" fill=\"#D7AF73\"/><path d=\"M20.1533 1.83363L22.9897 2.74354C22.922 3.18409 22.805 3.52636 22.639 3.77036C23.1609 4.33969 23.8573 4.78193 24.7282 5.0971L24.5808 6.07308C21.9646 4.45999 19.1112 3.667 16.0206 3.69411C15.8444 3.6975 15.7308 3.66192 15.68 3.58736C15.6088 3.48909 15.6088 3.34167 15.68 3.14512C15.9545 3.04684 16.0087 2.77404 15.8427 2.32671C15.6698 2.23182 15.5732 2.11321 15.5529 1.97088C15.5224 1.77094 15.6088 1.67436 15.8122 1.68114L20.1533 1.83363ZM17.3321 2.46396C16.8881 2.20302 16.6272 2.22844 16.5492 2.54021C16.5301 2.60907 16.5342 2.68245 16.5608 2.74935C16.5874 2.81625 16.635 2.87307 16.6966 2.91129C16.9813 3.08412 17.2168 3.04684 17.4032 2.79946C17.4223 2.77379 17.4356 2.74434 17.4423 2.71301C17.4491 2.68169 17.4491 2.64917 17.4424 2.61756C17.4357 2.58595 17.4224 2.55596 17.4034 2.5295C17.3844 2.50304 17.3601 2.48072 17.3321 2.46396ZM17.9166 2.56563C17.8624 2.75879 17.9946 2.93162 18.3131 3.08412C18.3335 3.09481 18.356 3.10106 18.3791 3.10247C18.4021 3.10388 18.4254 3.10043 18.4473 3.09232C18.4693 3.08421 18.4894 3.07163 18.5066 3.05535C18.5237 3.03907 18.5375 3.01945 18.547 2.9977C18.6893 2.67237 18.6588 2.45379 18.4555 2.34196C18.4065 2.31449 18.3519 2.2985 18.2958 2.2952C18.2397 2.2919 18.1836 2.30137 18.1317 2.32291C18.0798 2.34445 18.0335 2.37748 17.9963 2.41953C17.959 2.46157 17.9318 2.51153 17.9166 2.56563ZM19.8635 2.91129C19.8845 2.87732 19.8943 2.83783 19.8915 2.79853C19.8888 2.75923 19.8736 2.72217 19.8483 2.69271C19.7534 2.58088 19.6212 2.51649 19.4518 2.49954C19.413 2.496 19.3739 2.50004 19.3368 2.51143C19.2996 2.52283 19.2652 2.54135 19.2354 2.56592C19.2056 2.5905 19.1811 2.62065 19.1633 2.65462C19.1455 2.6886 19.1347 2.72573 19.1315 2.76387L19.101 3.04854C19.0979 3.0827 19.1023 3.11712 19.114 3.14938C19.1257 3.18164 19.1443 3.21093 19.1686 3.23519C19.1928 3.25944 19.2221 3.27806 19.2544 3.28973C19.2866 3.3014 19.321 3.30583 19.3552 3.3027C19.545 3.28914 19.7144 3.15867 19.8635 2.91129ZM20.3769 2.91637C20.3407 2.92719 20.3085 2.94826 20.2842 2.97713C20.2598 3.006 20.2443 3.04146 20.2395 3.07936C20.2347 3.11725 20.2408 3.156 20.257 3.19105C20.2733 3.22611 20.299 3.25603 20.3312 3.27728C20.5582 3.41962 20.7311 3.47214 20.8497 3.43487C21.2835 3.29592 21.2936 3.1214 20.8802 2.91129C20.7582 2.8469 20.5904 2.84859 20.3769 2.91637ZM22.1713 3.56703C22.0459 3.25865 21.8951 3.16884 21.7189 3.29762C21.6899 3.31872 21.6654 3.34541 21.6468 3.37612C21.6282 3.40684 21.6159 3.44096 21.6107 3.47647C21.6055 3.51199 21.6075 3.54819 21.6164 3.58294C21.6254 3.6177 21.6412 3.65031 21.663 3.67886C21.7884 3.84153 21.929 3.88219 22.0849 3.80086C22.1262 3.78002 22.1581 3.74432 22.1741 3.70094C22.1901 3.65756 22.1891 3.60971 22.1713 3.56703Z\" fill=\"#F4DEBA\"/><path d=\"M15.8427 2.3267C16.0087 2.77403 15.9545 3.04683 15.68 3.14511C15.4733 3.12477 15.3038 3.08241 15.1717 3.01802C14.9887 2.92991 14.9429 2.79775 15.0344 2.62153C15.1361 2.42836 15.4055 2.33009 15.8427 2.3267Z\" fill=\"#C29A5A\"/><path d=\"M17.3321 2.46396C17.3601 2.48071 17.3844 2.50304 17.4034 2.5295C17.4224 2.55595 17.4357 2.58595 17.4424 2.61756C17.4491 2.64917 17.4491 2.68168 17.4423 2.71301C17.4356 2.74434 17.4223 2.77379 17.4032 2.79945C17.2168 3.04684 16.9813 3.08412 16.6966 2.91128C16.635 2.87307 16.5874 2.81625 16.5608 2.74935C16.5342 2.68245 16.5301 2.60907 16.5492 2.54021C16.6272 2.22843 16.8881 2.20301 17.3321 2.46396Z\" fill=\"#C29A5A\"/><path d=\"M17.9166 2.56562C17.9318 2.51153 17.959 2.46157 17.9962 2.41953C18.0335 2.37748 18.0798 2.34445 18.1317 2.32291C18.1836 2.30137 18.2397 2.2919 18.2958 2.2952C18.3518 2.2985 18.4064 2.31449 18.4554 2.34196C18.6588 2.45379 18.6893 2.67237 18.5469 2.9977C18.5374 3.01945 18.5237 3.03907 18.5065 3.05535C18.4894 3.07163 18.4692 3.08421 18.4473 3.09232C18.4254 3.10042 18.4021 3.10388 18.379 3.10247C18.356 3.10106 18.3335 3.09481 18.3131 3.08412C17.9946 2.93162 17.8624 2.75879 17.9166 2.56562Z\" fill=\"#C29A5A\"/><path d=\"M14.0686 3.17563C13.933 3.07736 13.8009 3.08074 13.6721 3.1858C13.3468 3.45013 13.013 3.56196 12.6707 3.52129C12.5148 3.50096 12.3928 3.55688 12.3047 3.68904C12.1725 3.87882 11.9506 3.9754 11.6388 3.97879C11.5032 3.98218 11.4439 3.9161 11.4609 3.78054L11.4761 3.60771C11.4863 3.51621 11.5371 3.45521 11.6286 3.42471L14.2109 2.58597C14.4075 2.52158 14.5346 2.59106 14.5922 2.79439C14.6159 2.8825 14.6125 2.96552 14.582 3.04347C14.5244 3.18919 14.4176 3.25527 14.2618 3.24171C14.194 3.23833 14.1296 3.2163 14.0686 3.17563Z\" fill=\"#C29A5A\"/><path d=\"M19.8635 2.91129C19.7144 3.15868 19.545 3.28915 19.3552 3.30271C19.321 3.30583 19.2866 3.3014 19.2543 3.28973C19.2221 3.27807 19.1928 3.25945 19.1685 3.23519C19.1443 3.21094 19.1257 3.18164 19.114 3.14939C19.1023 3.11713 19.0979 3.0827 19.101 3.04854L19.1315 2.76388C19.1347 2.72574 19.1455 2.6886 19.1633 2.65463C19.1811 2.62065 19.2056 2.5905 19.2354 2.56593C19.2652 2.54135 19.2996 2.52283 19.3368 2.51144C19.3739 2.50004 19.413 2.496 19.4518 2.49955C19.6212 2.51649 19.7534 2.58088 19.8483 2.69271C19.8736 2.72218 19.8888 2.75924 19.8915 2.79853C19.8943 2.83783 19.8845 2.87732 19.8635 2.91129Z\" fill=\"#C29A5A\"/><path d=\"M20.3769 2.91639C20.5904 2.84861 20.7582 2.84692 20.8802 2.91131C21.2936 3.12141 21.2834 3.29594 20.8497 3.43488C20.7311 3.47216 20.5582 3.41963 20.3312 3.2773C20.299 3.25604 20.2733 3.22613 20.257 3.19107C20.2408 3.15601 20.2347 3.11726 20.2395 3.07937C20.2443 3.04148 20.2598 3.00602 20.2841 2.97715C20.3085 2.94828 20.3407 2.9272 20.3769 2.91639Z\" fill=\"#C29A5A\"/><path d=\"M26.8835 28.9376C27.0835 28.5242 27.1326 28.1463 27.0309 27.8041C26.9496 27.5363 26.8632 27.5363 26.7717 27.8041C26.6632 28.126 26.4531 28.2938 26.1414 28.3073C25.9753 28.3175 25.8499 28.3937 25.7652 28.5361L25.6076 28.8106C25.5093 28.9834 25.3636 29.0461 25.1705 28.9986C25.0823 28.9783 25.0027 28.9393 24.9315 28.8817C24.9015 28.8563 24.8786 28.8236 24.8649 28.7868C24.8512 28.75 24.8472 28.7102 24.8533 28.6714C24.8594 28.6326 24.8755 28.596 24.8999 28.5651C24.9242 28.5343 24.9562 28.5103 24.9925 28.4954C25.7415 28.1972 26.343 27.6922 26.7971 26.9806C26.7802 27.1602 26.8734 27.2754 27.0767 27.3262C27.179 27.3513 27.2866 27.3425 27.383 27.3012C27.4793 27.2599 27.5592 27.1884 27.6104 27.0975C27.8781 26.6197 28.2391 26.1961 28.6932 25.8267C28.8152 25.7284 28.9151 25.6115 28.9931 25.4759L29.8979 23.9103C29.9175 23.876 29.927 23.8368 29.9252 23.7973C29.9233 23.7577 29.9103 23.7197 29.8876 23.6879C29.865 23.656 29.8337 23.6317 29.7976 23.618C29.7614 23.6042 29.7221 23.6016 29.6844 23.6104C29.3015 23.6849 29.1286 23.9103 29.1659 24.2864C29.1829 24.4322 29.1252 24.5389 28.9931 24.6067L28.6932 24.7592C28.5407 24.8337 28.4475 24.954 28.4136 25.1201C28.356 25.4115 28.2035 25.6471 27.9561 25.8267C27.8273 25.9182 27.7528 26.0436 27.7324 26.2028C27.6816 26.5858 27.4783 26.7688 27.1224 26.7518L26.6548 26.1012C31.3161 21.1399 31.555 13.5099 27.0868 8.36055C26.7242 7.94711 25.8889 7.18462 24.5808 6.07307L24.7282 5.09709C24.9112 5.2767 25.1433 5.40547 25.4246 5.48342C25.5974 5.53425 25.7042 5.64777 25.7449 5.82399C25.8126 6.13916 26.0024 6.33232 26.3142 6.40349C26.4802 6.44076 26.6022 6.53565 26.6802 6.68815L26.9089 7.14056C27.0309 7.37778 27.158 7.38117 27.2902 7.15073L27.4376 6.89148C27.546 6.7051 27.4952 6.58649 27.2851 6.53565C26.8683 6.43399 26.6124 6.23743 26.5175 5.94599C26.4633 5.77316 26.3464 5.67489 26.1668 5.65116C26.0041 5.63083 25.8601 5.52408 25.7347 5.33092C25.6432 5.1852 25.5178 5.07675 25.3585 5.00559L22.639 3.77035C22.805 3.52636 22.922 3.18408 22.9897 2.74353C24.9756 3.69241 26.7649 4.93612 28.3577 6.47465C28.9626 7.05415 29.3489 7.90305 29.9589 8.59438C30.2402 8.91632 30.4367 9.20607 30.5486 9.46362C31.7109 12.1171 32.3701 14.3249 32.526 16.0871C32.7022 18.0527 32.3108 20.3266 31.3517 22.9089C31.1314 23.5019 30.7214 24.2526 30.1216 25.1608C28.9168 27.0009 28.4187 27.9159 26.8835 28.9376ZM28.1391 8.08605C28.1581 8.08982 28.1777 8.08952 28.1965 8.08517C28.2153 8.08082 28.2329 8.07253 28.2479 8.06088C28.263 8.04924 28.2751 8.03453 28.2836 8.01779C28.292 8.00106 28.2965 7.98271 28.2967 7.96405C28.3034 7.72006 28.2103 7.54045 28.0171 7.42523C27.9869 7.40732 27.9529 7.39712 27.9178 7.39551C27.8828 7.39391 27.8479 7.40096 27.8163 7.41603C27.7846 7.4311 27.7572 7.45374 27.7363 7.48194C27.7155 7.51014 27.7019 7.54304 27.6968 7.57772C27.6562 7.84205 27.8036 8.0115 28.1391 8.08605ZM28.3272 8.35038C28.2424 8.33683 28.2103 8.37241 28.2306 8.45713C28.3018 8.74857 28.4509 8.95868 28.6779 9.08746C28.8101 9.16201 28.949 9.12643 29.0947 8.98071C29.1212 8.95272 29.1412 8.9193 29.1533 8.88278C29.1655 8.84627 29.1696 8.80753 29.1652 8.76928C29.1609 8.73104 29.1482 8.6942 29.1281 8.66136C29.108 8.62851 29.081 8.60045 29.049 8.57913C28.8762 8.4673 28.6356 8.39105 28.3272 8.35038ZM29.7302 9.75336C29.7302 9.67922 29.7007 9.6081 29.6483 9.55567C29.5958 9.50324 29.5247 9.47378 29.4506 9.47378C29.3764 9.47378 29.3053 9.50324 29.2529 9.55567C29.2004 9.6081 29.171 9.67922 29.171 9.75336C29.171 9.82751 29.2004 9.89863 29.2529 9.95106C29.3053 10.0035 29.3764 10.0329 29.4506 10.0329C29.5247 10.0329 29.5958 10.0035 29.6483 9.95106C29.7007 9.89863 29.7302 9.82751 29.7302 9.75336ZM30.1063 11.5376C30.1334 11.602 30.1843 11.7968 30.2588 12.1222C30.2859 12.2476 30.3249 12.3424 30.3757 12.4068C30.4706 12.5254 30.574 12.561 30.6858 12.5136C30.7942 12.4661 30.84 12.3679 30.8231 12.2188C30.8129 12.1374 30.7739 12.0425 30.7061 11.9341C30.5265 11.6528 30.4232 11.48 30.3961 11.4156C30.3689 11.3478 30.3181 11.1513 30.2436 10.8259C30.2164 10.7005 30.1775 10.6074 30.1266 10.5464C30.0318 10.4277 29.9284 10.3905 29.8166 10.4345C29.7081 10.482 29.6624 10.5802 29.6793 10.7294C29.6861 10.8107 29.7251 10.9056 29.7962 11.014C29.9725 11.2953 30.0758 11.4698 30.1063 11.5376ZM31.2244 13.2627C31.2268 13.1872 31.1889 13.1136 31.1192 13.058C31.0494 13.0024 30.9534 12.9693 30.8523 12.9661C30.7513 12.963 30.6534 12.9899 30.5803 13.041C30.5072 13.0921 30.4647 13.1632 30.4623 13.2387C30.46 13.3141 30.4978 13.3878 30.5676 13.4434C30.6374 13.499 30.7334 13.532 30.8344 13.5352C30.9355 13.5383 31.0334 13.5114 31.1065 13.4603C31.1796 13.4092 31.222 13.3381 31.2244 13.2627ZM31.4076 14.3893C31.4076 14.3479 31.3995 14.3069 31.3836 14.2687C31.3678 14.2305 31.3446 14.1957 31.3153 14.1665C31.2861 14.1372 31.2513 14.114 31.2131 14.0981C31.1748 14.0823 31.1339 14.0741 31.0925 14.0741C31.0511 14.0741 31.0101 14.0823 30.9719 14.0981C30.9336 14.114 30.8989 14.1372 30.8696 14.1665C30.8403 14.1957 30.8171 14.2305 30.8013 14.2687C30.7855 14.3069 30.7773 14.3479 30.7773 14.3893C30.7773 14.4307 30.7855 14.4717 30.8013 14.5099C30.8171 14.5482 30.8403 14.5829 30.8696 14.6122C30.8989 14.6414 30.9336 14.6646 30.9719 14.6805C31.0101 14.6963 31.0511 14.7045 31.0925 14.7045C31.1761 14.7045 31.2562 14.6713 31.3153 14.6122C31.3744 14.5531 31.4076 14.4729 31.4076 14.3893ZM31.2246 15.3297C31.0111 15.4517 30.8891 15.5754 30.8586 15.7008C30.8078 15.9075 30.8874 16.0143 31.0976 16.021C31.4059 16.0278 31.5991 15.916 31.677 15.6855C31.694 15.6347 31.6838 15.5635 31.6465 15.472C31.6093 15.3873 31.5703 15.3348 31.5296 15.3145C31.4812 15.2912 31.4279 15.2804 31.3746 15.2831C31.3212 15.2857 31.2697 15.3018 31.2246 15.3297ZM31.245 16.5904C30.8485 16.7463 30.8536 16.9242 31.2602 17.1241C31.3207 17.1535 31.3891 17.1625 31.4551 17.1497C31.5211 17.1368 31.5812 17.1029 31.6262 17.0529C31.7719 16.8869 31.7431 16.7412 31.5398 16.6158C31.4972 16.5889 31.4483 16.5725 31.397 16.5681C31.3458 16.5637 31.2937 16.5713 31.245 16.5904ZM30.8637 18.3898C30.8502 18.5356 30.9146 18.6 31.0569 18.583L31.4839 18.5373C31.5268 18.5317 31.5681 18.5176 31.6055 18.4958C31.6429 18.474 31.6756 18.445 31.7016 18.4104C31.7276 18.3759 31.7465 18.3365 31.7571 18.2945C31.7678 18.2526 31.7699 18.209 31.7635 18.1662C31.7397 18.0171 31.6415 17.8764 31.4686 17.7443C31.4359 17.719 31.3984 17.7007 31.3583 17.6903C31.3182 17.68 31.2763 17.6778 31.2351 17.684C31.1939 17.6901 31.1542 17.7045 31.1184 17.7262C31.0825 17.7479 31.0513 17.7765 31.0264 17.8104C30.9383 17.9357 30.8841 18.1289 30.8637 18.3898ZM30.8485 19.1981C30.8116 19.2349 30.7859 19.2814 30.7745 19.3322C30.763 19.3831 30.7663 19.4361 30.7839 19.4852C30.8015 19.5342 30.8327 19.5772 30.8738 19.6092C30.915 19.6412 30.9643 19.6608 31.0162 19.6657C31.1653 19.6793 31.3043 19.6285 31.433 19.5132C31.6059 19.3675 31.5872 19.254 31.3771 19.1727C31.1433 19.0778 30.9671 19.0863 30.8485 19.1981ZM30.3587 22.1056C30.3901 22.1282 30.4262 22.1437 30.4648 22.1513C30.5034 22.1589 30.5437 22.1584 30.5836 22.1499C30.6235 22.1413 30.662 22.1249 30.6971 22.1015C30.7322 22.0781 30.763 22.0482 30.788 22.0135C30.8129 21.9788 30.8314 21.94 30.8424 21.8993C30.8534 21.8586 30.8567 21.8168 30.8521 21.7763C30.8475 21.7357 30.8351 21.6973 30.8156 21.6632C30.7961 21.629 30.7699 21.5998 30.7384 21.5772C30.707 21.5546 30.6709 21.5391 30.6323 21.5315C30.5938 21.5239 30.5534 21.5244 30.5135 21.5329C30.4737 21.5415 30.4351 21.5579 30.4 21.5813C30.365 21.6047 30.3341 21.6346 30.3091 21.6693C30.2842 21.704 30.2657 21.7428 30.2547 21.7835C30.2437 21.8242 30.2404 21.866 30.245 21.9065C30.2496 21.947 30.262 21.9855 30.2815 22.0196C30.301 22.0538 30.3273 22.083 30.3587 22.1056ZM30.3028 22.7184C30.2575 22.6667 30.1875 22.6403 30.1082 22.6452C30.0288 22.6501 29.9466 22.6857 29.8796 22.7443C29.8127 22.8029 29.7665 22.8797 29.7512 22.9577C29.7359 23.0357 29.7527 23.1086 29.798 23.1603C29.8433 23.2121 29.9133 23.2384 29.9926 23.2335C30.072 23.2287 30.1542 23.193 30.2211 23.1344C30.2881 23.0758 30.3343 22.9991 30.3496 22.921C30.3649 22.843 30.3481 22.7701 30.3028 22.7184Z\" fill=\"#E8C98B\"/><path d=\"M22.1713 3.56703C22.1891 3.60972 22.1901 3.65756 22.1741 3.70094C22.1581 3.74432 22.1262 3.78002 22.0849 3.80087C21.929 3.8822 21.7884 3.84153 21.663 3.67887C21.6412 3.65032 21.6254 3.6177 21.6164 3.58295C21.6075 3.54819 21.6055 3.51199 21.6107 3.47648C21.6159 3.44096 21.6282 3.40684 21.6468 3.37613C21.6653 3.34541 21.6899 3.31872 21.7189 3.29762C21.8951 3.16884 22.0459 3.25865 22.1713 3.56703Z\" fill=\"#C29A5A\"/><path d=\"M24.7282 5.0971C23.8573 4.78193 23.1609 4.33969 22.639 3.77036L25.3585 5.0056C25.5178 5.07676 25.6432 5.18521 25.7347 5.33093C25.8601 5.52409 26.0041 5.63084 26.1668 5.65117C26.3464 5.6749 26.4633 5.77317 26.5175 5.946C26.6124 6.23744 26.8683 6.434 27.2851 6.53566C27.4952 6.5865 27.546 6.7051 27.4376 6.89149L27.2902 7.15074C27.158 7.38118 27.0309 7.37779 26.9089 7.14057L26.6802 6.68816C26.6022 6.53566 26.4802 6.44077 26.3142 6.4035C26.0024 6.33233 25.8126 6.13917 25.7449 5.824C25.7042 5.64778 25.5974 5.53426 25.4246 5.48343C25.1433 5.40548 24.9112 5.27671 24.7282 5.0971Z\" fill=\"#C29A5A\"/><path d=\"M16.7373 11.6393C16.7136 11.8595 16.6627 12.0087 16.5848 12.0866C16.1917 12.4729 16.0104 12.3916 16.0409 11.8426C16.0578 11.5139 15.9494 11.0682 15.7156 10.5057C15.4885 8.43511 14.6701 6.52889 13.2603 4.78702C17.144 4.41086 17.9319 8.81805 16.7373 11.6393Z\" fill=\"#E5BC7F\"/><path d=\"M7.16043 4.38545C4.97462 6.76442 3.3395 9.28742 2.25507 11.9544C2.01107 12.9745 1.82807 13.9691 1.70607 14.9383C1.1808 19.0558 2.0941 22.7988 4.44596 26.1673L7.09434 29.568C4.8968 27.8358 3.19202 25.5577 2.15019 22.9612C1.10836 20.3647 0.765928 17.5405 1.15708 14.7706C1.73443 10.6624 3.8871 6.93855 7.16043 4.38545Z\" fill=\"#9E793E\"/><path d=\"M13.2603 4.78702C14.6701 6.52888 15.4885 8.43511 15.7156 10.5057C15.6071 11.6342 15.4902 12.6661 15.3648 13.6014C15.2428 14.4927 15.1598 15.389 15.1157 16.2905C15.1123 16.3616 15.0937 16.4243 15.0598 16.4785C15.0192 16.5362 14.9717 16.5887 14.9175 16.6361C14.7955 16.7446 14.7396 16.8801 14.7497 17.0428C14.7667 17.463 14.7091 17.8714 14.5769 18.2679C14.7091 13.6675 13.1892 9.81946 11.0695 5.69184C11.7303 5.25129 12.4606 4.94968 13.2603 4.78702Z\" fill=\"#EBD1B0\"/><path d=\"M24.2148 27.4635L22.9135 24.566C24.1877 24.6372 25.2111 23.7408 25.9838 21.877C26.5074 20.6163 27.3766 21.3686 27.9866 20.6062C28.112 20.4503 28.0866 20.3232 27.9104 20.2249C27.5071 20.0114 27.0733 20.0233 26.609 20.2605C25.3281 16.4989 23.9183 12.8101 22.3798 9.19421C21.8714 7.99456 21.6274 7.04907 21.3021 5.763C21.1699 5.23773 21.3546 5.07676 21.8562 5.28009C27.6054 7.58281 30.6553 13.271 29.4709 19.3913C28.8474 22.6242 27.0953 25.315 24.2148 27.4635Z\" fill=\"#E5BC7F\"/><path d=\"M11.0695 5.69185C13.1892 9.81947 14.7091 13.6675 14.5769 18.2679L14.3533 20.3876C14.3295 20.618 14.4346 20.7214 14.6684 20.6977L15.192 20.6367C15.3716 20.6163 15.4631 20.6977 15.4665 20.8807L15.4919 22.8022C13.7534 22.8598 12.0488 22.7598 10.3781 22.5022C10.2155 22.4785 10.0901 22.4209 10.002 22.3294C9.8732 22.1972 9.80373 22.0617 9.79357 21.9227C9.67496 21.7025 9.61734 21.5127 9.62073 21.3534C9.62412 21.1806 9.71223 21.0925 9.88506 21.0891L12.7368 21.0179C12.9198 21.0111 13.0282 20.9196 13.0621 20.7434C13.1265 20.4317 13.1045 20.1063 12.996 19.7674C12.7419 17.2732 11.9082 14.8129 10.495 12.3865C10.3527 12.1391 10.2087 12.0358 10.063 12.0764C9.89015 11.8358 9.68512 11.7189 9.4479 11.7257C9.25813 11.7291 9.07682 11.8324 8.90399 12.0358C8.73455 12.2391 8.57697 12.4611 8.43125 12.7017C8.31942 12.8949 8.19742 12.9016 8.06525 12.722C7.86192 12.434 7.7467 12.1036 7.71959 11.7308C7.19093 11.2767 6.8351 10.7328 6.6521 10.0991C6.60805 9.93639 6.63516 9.78558 6.73344 9.64664C7.02488 9.23659 7.21804 8.82993 7.31293 8.42665L11.0695 5.69185Z\" fill=\"#F9E9D3\"/><path d=\"M28.1391 8.08606C27.8036 8.0115 27.6562 7.84206 27.6968 7.57773C27.7019 7.54304 27.7155 7.51015 27.7363 7.48195C27.7572 7.45375 27.7846 7.43111 27.8163 7.41604C27.8479 7.40096 27.8828 7.39392 27.9178 7.39552C27.9528 7.39712 27.9869 7.40733 28.0171 7.42523C28.2102 7.54045 28.3034 7.72006 28.2967 7.96406C28.2964 7.98272 28.292 8.00106 28.2836 8.0178C28.2751 8.03453 28.263 8.04924 28.2479 8.06089C28.2329 8.07253 28.2153 8.08082 28.1965 8.08517C28.1777 8.08952 28.1581 8.08982 28.1391 8.08606Z\" fill=\"#9E793E\"/><path d=\"M28.3272 8.35038C28.6356 8.39104 28.8762 8.46729 29.049 8.57912C29.081 8.60045 29.1081 8.62851 29.1281 8.66136C29.1482 8.6942 29.1609 8.73103 29.1652 8.76928C29.1696 8.80753 29.1655 8.84626 29.1534 8.88278C29.1412 8.9193 29.1212 8.95272 29.0947 8.9807C28.949 9.12642 28.8101 9.16201 28.6779 9.08745C28.4509 8.95868 28.3018 8.74857 28.2306 8.45713C28.2103 8.3724 28.2425 8.33682 28.3272 8.35038Z\" fill=\"#9E793E\"/><path d=\"M7.3129 8.42663C7.21801 8.8299 7.02484 9.23656 6.7334 9.64661C6.63513 9.78555 6.60802 9.93636 6.65207 10.099C6.83507 10.7327 7.1909 11.2766 7.71956 11.7308C7.23495 11.7613 7.07059 11.9561 7.22648 12.3153C7.61959 13.2134 7.50775 13.8945 6.89098 14.3588C6.76899 14.4503 6.70121 14.5723 6.68765 14.7248L6.14883 20.3622C6.14073 20.4422 6.14917 20.5232 6.17365 20.6001C6.19812 20.677 6.23811 20.7483 6.29116 20.8095L7.2214 21.9227L9.14287 24.2254C9.25471 24.361 9.39704 24.4305 9.56987 24.4339L12.2233 24.4949L14.1957 29.446C11.7387 28.8021 9.80201 27.7939 8.38547 26.4214C4.98984 23.1207 3.70377 19.1625 4.52726 14.5469C4.93054 12.3001 5.85908 10.26 7.3129 8.42663Z\" fill=\"#E8C98B\"/><path d=\"M29.4506 10.033C29.605 10.033 29.7302 9.9078 29.7302 9.75339C29.7302 9.59898 29.605 9.47381 29.4506 9.47381C29.2962 9.47381 29.171 9.59898 29.171 9.75339C29.171 9.9078 29.2962 10.033 29.4506 10.033Z\" fill=\"#9E793E\"/><path d=\"M17.2355 20.5452C16.8017 20.4706 16.4509 20.5045 16.1832 20.6468C15.9765 20.7553 15.8867 20.9247 15.9138 21.1551L16.0561 22.4412C16.0765 22.6208 16.1781 22.7123 16.3611 22.7157L17.3219 22.7259C16.7864 22.8784 16.1764 22.9038 15.4919 22.8021L15.4665 20.8807C15.4631 20.6977 15.3716 20.6163 15.192 20.6367L14.6684 20.6977C14.4346 20.7214 14.3295 20.618 14.3532 20.3876L14.5769 18.2678C14.7091 17.8714 14.7667 17.463 14.7497 17.0428C14.7396 16.8801 14.7955 16.7446 14.9175 16.6361C14.9717 16.5887 15.0192 16.5361 15.0598 16.4785C15.0937 16.4243 15.1123 16.3616 15.1157 16.2905C15.1598 15.389 15.2428 14.4927 15.3648 13.6014C15.4902 12.6661 15.6071 11.6342 15.7156 10.5057C15.9494 11.0682 16.0578 11.5139 16.0409 11.8426C16.0104 12.3916 16.1917 12.4729 16.5848 12.0866C16.6627 12.0086 16.7136 11.8595 16.7373 11.6393C17.9573 10.8632 19.262 10.4227 20.6514 10.3176C20.8412 10.3041 20.9496 10.3922 20.9767 10.5819C20.9869 10.6633 20.9784 10.7463 20.9513 10.831C20.9242 10.9157 20.8531 10.992 20.7378 11.0598C19.2095 11.9171 17.6726 12.7966 16.1273 13.698C16.0697 13.7319 16.0494 13.781 16.0663 13.8454L16.1578 14.1758C16.1611 14.1864 16.1666 14.1961 16.174 14.2043C16.1814 14.2125 16.1905 14.219 16.2006 14.2234C16.2108 14.2277 16.2217 14.2298 16.2328 14.2295C16.2438 14.2292 16.2547 14.2265 16.2646 14.2216L19.9245 12.3713C20.199 12.2323 20.4684 12.2391 20.7328 12.3916L20.9615 12.5238C21.2902 12.7135 21.2851 12.8948 20.9462 13.0677L16.0511 15.5483C15.9291 15.6093 15.907 15.694 15.985 15.8025L16.0765 15.9295C16.09 15.9499 16.107 15.955 16.1273 15.9448C16.9067 15.6601 17.9166 15.2467 19.1569 14.7045C19.7093 14.4605 20.931 14.2046 22.822 13.9369C22.9541 13.92 23.0372 13.9742 23.0711 14.0996L23.1778 14.4808C23.2388 14.7113 23.1541 14.857 22.9236 14.918L16.351 16.7225C16.1409 16.7835 16.0528 16.9208 16.0866 17.1343L16.107 17.2664C16.1112 17.2912 16.1204 17.3149 16.1341 17.3359C16.1478 17.357 16.1657 17.375 16.1867 17.3888C16.2077 17.4027 16.2313 17.412 16.2561 17.4163C16.2808 17.4206 16.3062 17.4198 16.3306 17.4139C17.3981 17.1461 18.4487 16.8598 19.4823 16.5548C20.7073 16.1939 22.2577 16.1837 23.6099 16.143C23.7658 16.1363 23.9505 16.1956 24.164 16.321C24.4046 16.4599 24.5469 16.565 24.591 16.6361C24.8383 17.0123 24.6892 17.2427 24.1436 17.3274L16.717 18.461C16.5333 18.4885 16.3642 18.5545 16.2286 18.6514C16.0931 18.7484 15.9964 18.8726 15.9494 19.01C15.9392 19.0405 15.9613 19.0795 16.0155 19.1269C16.1239 19.2184 16.2476 19.2574 16.3866 19.2438L24.2453 18.3644C24.4317 18.3441 24.5537 18.422 24.6113 18.5983C24.8045 19.2049 24.8722 19.6827 24.8146 20.0317C24.7841 20.208 24.6808 20.2876 24.5045 20.2707C22.0408 20.0538 19.6178 20.1453 17.2355 20.5452Z\" fill=\"#C29A5A\"/><path d=\"M30.3961 11.4156C30.4232 11.48 30.5265 11.6528 30.7061 11.9341C30.7739 12.0425 30.8129 12.1374 30.8231 12.2187C30.84 12.3679 30.7943 12.4661 30.6858 12.5136C30.574 12.561 30.4706 12.5254 30.3757 12.4068C30.3249 12.3424 30.2859 12.2476 30.2588 12.1222C30.1843 11.7968 30.1334 11.602 30.1063 11.5376C30.0758 11.4698 29.9725 11.2953 29.7962 11.014C29.7251 10.9056 29.6861 10.8107 29.6793 10.7294C29.6624 10.5802 29.7081 10.482 29.8166 10.4345C29.9284 10.3905 30.0318 10.4277 30.1267 10.5464C30.1775 10.6074 30.2165 10.7005 30.2436 10.8259C30.3181 11.1513 30.369 11.3478 30.3961 11.4156Z\" fill=\"#C29A5A\"/><path d=\"M4.44595 26.1673C2.09409 22.7988 1.1808 19.0558 1.70607 14.9383C1.82807 13.9691 2.01107 12.9745 2.25506 11.9544L3.04805 10.7395C3.16328 10.5633 3.26833 10.5701 3.36322 10.7599L3.65805 11.3394C3.72582 11.4783 3.83596 11.5393 3.98846 11.5224C4.04607 11.5156 4.0986 11.5003 4.14604 11.4766C4.28498 11.4054 4.33921 11.2936 4.30871 11.1411C4.23415 10.7548 4.3104 10.5481 4.53745 10.521C4.61869 10.511 4.70081 10.5229 4.77597 10.5555C4.85112 10.588 4.91682 10.6402 4.96677 10.707C5.01673 10.7738 5.04929 10.8529 5.06134 10.9369C5.07339 11.021 5.06454 11.107 5.03561 11.1869C4.06301 13.8031 3.73091 16.4938 4.03929 19.2591C4.25618 21.2145 5.15931 23.241 6.74868 25.3387C6.8639 25.4912 6.90965 25.6098 6.88593 25.6945C6.88254 25.7081 6.80459 25.7589 6.65209 25.847C6.52332 25.9182 6.40132 25.908 6.2861 25.8165C6.10649 25.6674 5.94721 25.498 5.80827 25.3082C5.68288 25.1388 5.56766 25.0405 5.46261 25.0134C5.33044 24.9829 5.21014 24.9981 5.1017 25.0591C4.8882 25.1811 4.86787 25.3285 5.0407 25.5014L5.33553 25.7962C5.41686 25.8809 5.43719 25.9775 5.39653 26.0859C5.37619 26.1435 5.33383 26.1927 5.26944 26.2334C5.21183 26.2706 5.14914 26.2842 5.08136 26.274L4.44595 26.1673ZM3.77496 12.2747C3.77496 12.1938 3.74283 12.1162 3.68563 12.059C3.62843 12.0018 3.55086 11.9697 3.46997 11.9697C3.38908 11.9697 3.3115 12.0018 3.2543 12.059C3.1971 12.1162 3.16497 12.1938 3.16497 12.2747C3.16497 12.3556 3.1971 12.4332 3.2543 12.4904C3.3115 12.5475 3.38908 12.5797 3.46997 12.5797C3.55086 12.5797 3.62843 12.5475 3.68563 12.4904C3.74283 12.4332 3.77496 12.3556 3.77496 12.2747ZM3.41405 13.4083C3.42196 13.3672 3.42424 13.3282 3.4207 13.2946C3.41716 13.2609 3.40791 13.2337 3.39372 13.2151C3.36661 13.1812 3.31747 13.1456 3.2463 13.1083C3.12769 13.0473 3.03958 13.0778 2.98197 13.1998C2.86336 13.454 2.8515 13.6794 2.94639 13.8759C2.95964 13.9034 2.97995 13.927 3.00525 13.9441C3.03056 13.9612 3.05995 13.9713 3.09043 13.9734C3.12091 13.9755 3.15139 13.9694 3.17877 13.9559C3.20616 13.9423 3.22946 13.9217 3.2463 13.8962C3.31747 13.7912 3.37338 13.6285 3.41405 13.4083ZM2.53973 14.7909C2.61767 15.0146 2.82947 15.0823 3.17514 14.9942C3.20409 14.9874 3.23062 14.9728 3.25184 14.952C3.27306 14.9311 3.28816 14.9049 3.2955 14.876C3.30284 14.8472 3.30213 14.8169 3.29345 14.7885C3.28478 14.76 3.26847 14.7345 3.2463 14.7147C3.02942 14.5249 2.83795 14.4588 2.67189 14.5164C2.53634 14.5639 2.49228 14.6554 2.53973 14.7909ZM2.39231 15.8838C2.40248 16.0566 2.49398 16.1668 2.66681 16.2142C2.71825 16.2297 2.77297 16.2305 2.82487 16.2167C2.87677 16.2029 2.92379 16.1749 2.9607 16.1359C2.99762 16.0968 3.02295 16.0483 3.03389 15.9957C3.04483 15.9432 3.04093 15.8886 3.02264 15.8381C2.98197 15.7093 2.87183 15.633 2.69223 15.6093C2.48212 15.5822 2.38215 15.6737 2.39231 15.8838ZM2.39231 17.0733L2.3669 17.3275C2.35334 17.463 2.41603 17.5342 2.55498 17.541C2.64309 17.5443 2.71256 17.5359 2.76339 17.5155C2.90572 17.4512 2.95147 17.3461 2.90064 17.2004C2.84642 17.0411 2.74475 16.9479 2.59564 16.9208C2.57216 16.9165 2.54803 16.917 2.52478 16.9225C2.50153 16.9279 2.47967 16.9382 2.46056 16.9525C2.44146 16.9668 2.42553 16.985 2.41378 17.0057C2.40204 17.0265 2.39473 17.0495 2.39231 17.0733ZM3.17514 18.4559C3.18993 18.4475 3.20222 18.4353 3.21077 18.4206C3.21933 18.4058 3.22383 18.3891 3.22383 18.3721C3.22383 18.355 3.21933 18.3383 3.21077 18.3236C3.20222 18.3089 3.18993 18.2966 3.17514 18.2882C2.96503 18.173 2.76339 18.134 2.57023 18.1713C2.46517 18.1882 2.40248 18.2492 2.38215 18.3543C2.37198 18.4017 2.37198 18.4458 2.38215 18.4864C2.42281 18.6288 2.51601 18.6847 2.66173 18.6542C2.86845 18.6067 3.03958 18.5407 3.17514 18.4559ZM3.48013 20.8705C3.48013 20.8345 3.47303 20.7988 3.45924 20.7655C3.44544 20.7322 3.42522 20.7019 3.39973 20.6764C3.37425 20.6509 3.34399 20.6307 3.31068 20.6169C3.27738 20.6031 3.24168 20.596 3.20564 20.596C3.16959 20.596 3.13389 20.6031 3.10059 20.6169C3.06729 20.6307 3.03703 20.6509 3.01154 20.6764C2.98605 20.7019 2.96583 20.7322 2.95203 20.7655C2.93824 20.7988 2.93114 20.8345 2.93114 20.8705C2.93114 20.9433 2.96006 21.0131 3.01154 21.0646C3.06302 21.1161 3.13284 21.145 3.20564 21.145C3.27844 21.145 3.34826 21.1161 3.39973 21.0646C3.45121 21.0131 3.48013 20.9433 3.48013 20.8705ZM4.48154 24.3119L4.51712 24.566C4.52433 24.6112 4.54521 24.6531 4.57696 24.686C4.6087 24.7189 4.64977 24.7414 4.69465 24.7502C4.73952 24.7591 4.78603 24.754 4.82791 24.7356C4.86979 24.7172 4.90502 24.6864 4.92887 24.6474C5.1017 24.3559 5.04409 24.139 4.75603 23.9967C4.60015 23.9188 4.50357 23.7951 4.46629 23.6256C4.38157 23.2393 4.20704 22.9191 3.94271 22.6649C3.81393 22.5429 3.77496 22.3955 3.8258 22.2227C3.90374 21.9448 3.84274 21.7635 3.6428 21.6787C3.40897 21.5771 3.32425 21.6499 3.38863 21.8973C3.58519 22.6361 3.87832 23.2681 4.26804 23.7934C4.37987 23.9493 4.45104 24.1221 4.48154 24.3119Z\" fill=\"#E5BC7F\"/><path d=\"M7.71959 11.7308C7.7467 12.1036 7.86191 12.434 8.06525 12.722C8.19742 12.9016 8.31942 12.8948 8.43125 12.7017C8.57697 12.4611 8.73455 12.2391 8.90399 12.0358C9.07682 11.8324 9.25813 11.7291 9.4479 11.7257C9.68512 11.7189 9.89015 11.8358 10.063 12.0764L10.49 12.7169C10.5984 12.883 10.5645 13.0118 10.3883 13.1033L8.5075 14.0538C8.44285 14.0868 8.39167 14.1409 8.36288 14.2068C8.3341 14.2728 8.3295 14.3464 8.34992 14.4147L8.416 14.674C8.42955 14.7147 8.45497 14.7265 8.49225 14.7096C9.46146 14.286 10.0867 13.9878 10.368 13.8149C10.612 13.6624 10.8085 13.6302 10.9576 13.7183C11.1271 13.82 11.144 13.942 11.0085 14.0843C10.3747 14.7485 9.58176 15.2399 8.6295 15.5585C8.50411 15.5992 8.45836 15.6822 8.49225 15.8076L8.54816 15.9956C8.57528 16.0973 8.63797 16.1295 8.73625 16.0922L10.6272 15.3297C10.8509 15.2382 11.0864 15.2433 11.3338 15.345C11.4355 15.3857 11.532 15.4636 11.6235 15.5788C11.8167 15.8262 11.7625 15.9923 11.4609 16.077L9.25474 16.6819C9.23586 16.6872 9.2184 16.6967 9.20364 16.7096C9.18888 16.7226 9.17718 16.7386 9.16939 16.7566C9.16161 16.7746 9.15793 16.7941 9.15862 16.8137C9.15931 16.8333 9.16437 16.8526 9.17341 16.87L9.28523 17.0936C9.34962 17.219 9.45129 17.2631 9.59024 17.2258L11.7201 16.6412C11.8236 16.6125 11.9317 16.6161 12.0262 16.6513C12.1206 16.6865 12.1956 16.7511 12.2386 16.8344L12.3403 17.0377C12.3543 17.0669 12.3619 17.0988 12.3624 17.1311C12.3629 17.1634 12.3563 17.1953 12.3432 17.2244C12.33 17.2536 12.3107 17.2794 12.2864 17.2998C12.2622 17.3203 12.2337 17.3349 12.203 17.3427L9.14798 18.1815C9.01921 18.2187 8.97346 18.3001 9.01074 18.4254L9.04633 18.5525C9.07344 18.6576 9.14121 18.7016 9.24966 18.6847L12.0251 18.2628C12.1089 18.251 12.1905 18.257 12.2581 18.2798C12.3257 18.3027 12.3759 18.3412 12.4013 18.3899L12.5385 18.6644C12.5524 18.692 12.56 18.7224 12.5606 18.7533C12.5613 18.7843 12.5551 18.8149 12.5425 18.8432C12.5298 18.8714 12.511 18.8965 12.4875 18.9165C12.4639 18.9366 12.4362 18.9512 12.4064 18.9592L11.105 19.315C11.0102 19.3421 10.9542 19.4048 10.9373 19.5031C10.9237 19.5573 10.9237 19.6082 10.9373 19.6556C10.9712 19.8013 11.0644 19.8708 11.2169 19.864L12.996 19.7674C13.1045 20.1063 13.1265 20.4316 13.0621 20.7434C13.0282 20.9196 12.9198 21.0111 12.7368 21.0179L9.88507 21.0891C9.71223 21.0925 9.62412 21.1806 9.62073 21.3534C9.61735 21.5127 9.67496 21.7025 9.79357 21.9227C8.4143 21.4517 7.55692 21.4517 7.22142 21.9227L6.29119 20.8095C6.23815 20.7483 6.19815 20.6771 6.17367 20.6001C6.1492 20.5232 6.14076 20.4422 6.14886 20.3622L6.68768 14.7248C6.70123 14.5723 6.76902 14.4503 6.89101 14.3588C7.50779 13.8946 7.61962 13.2134 7.22651 12.3154C7.07063 11.9561 7.23499 11.7613 7.71959 11.7308Z\" fill=\"#C29A5A\"/><path d=\"M3.46997 12.5797C3.63842 12.5797 3.77497 12.4431 3.77497 12.2747C3.77497 12.1062 3.63842 11.9697 3.46997 11.9697C3.30153 11.9697 3.16498 12.1062 3.16498 12.2747C3.16498 12.4431 3.30153 12.5797 3.46997 12.5797Z\" fill=\"#C29A5A\"/><path d=\"M12.996 19.7674L11.2169 19.864C11.0644 19.8708 10.9712 19.8013 10.9373 19.6556C10.9237 19.6081 10.9237 19.5573 10.9373 19.5031C10.9542 19.4048 11.0101 19.3421 11.105 19.315L12.4063 18.9592C12.4362 18.9512 12.4639 18.9366 12.4875 18.9165C12.511 18.8964 12.5298 18.8714 12.5425 18.8432C12.5551 18.8149 12.5613 18.7842 12.5606 18.7533C12.56 18.7224 12.5524 18.692 12.5385 18.6644L12.4013 18.3899C12.3758 18.3412 12.3257 18.3027 12.2581 18.2798C12.1905 18.257 12.1089 18.251 12.0251 18.2628L9.24963 18.6847C9.14118 18.7016 9.07341 18.6576 9.0463 18.5525L9.01071 18.4254C8.97344 18.3001 9.01918 18.2187 9.14796 18.1814L12.203 17.3427C12.2337 17.3349 12.2622 17.3203 12.2864 17.2998C12.3106 17.2794 12.33 17.2536 12.3432 17.2244C12.3563 17.1952 12.3628 17.1634 12.3623 17.1311C12.3618 17.0988 12.3543 17.0669 12.3403 17.0377L12.2386 16.8344C12.1956 16.7511 12.1206 16.6864 12.0262 16.6513C11.9317 16.6161 11.8236 16.6125 11.7201 16.6412L9.59021 17.2258C9.45126 17.2631 9.3496 17.219 9.28521 17.0936L9.17338 16.87C9.16434 16.8525 9.15929 16.8333 9.15859 16.8137C9.1579 16.7941 9.16158 16.7746 9.16936 16.7566C9.17715 16.7386 9.18885 16.7225 9.20361 16.7096C9.21838 16.6967 9.23583 16.6872 9.25471 16.6819L11.4609 16.077C11.7625 15.9922 11.8167 15.8262 11.6235 15.5788C11.532 15.4636 11.4354 15.3856 11.3338 15.345C11.0864 15.2433 10.8509 15.2382 10.6272 15.3297L8.73622 16.0922C8.63794 16.1295 8.57525 16.0973 8.54814 15.9956L8.49222 15.8076C8.45833 15.6822 8.50408 15.5991 8.62947 15.5585C9.58173 15.2399 10.3747 14.7485 11.0084 14.0843C11.144 13.942 11.1271 13.82 10.9576 13.7183C10.8085 13.6302 10.612 13.6624 10.368 13.8149C10.0867 13.9877 9.46143 14.286 8.49222 14.7096C8.45494 14.7265 8.42953 14.7146 8.41597 14.674L8.34989 14.4147C8.32948 14.3463 8.33407 14.2728 8.36286 14.2068C8.39165 14.1409 8.44283 14.0867 8.50747 14.0538L10.3883 13.1033C10.5645 13.0118 10.5984 12.883 10.49 12.7169L10.063 12.0764C10.2087 12.0358 10.3527 12.1391 10.495 12.3865C11.9082 14.8129 12.7418 17.2732 12.996 19.7674Z\" fill=\"#E5BC7F\"/><path d=\"M30.8344 13.5352C31.0449 13.5418 31.2195 13.4198 31.2244 13.2626C31.2294 13.1055 31.0628 12.9728 30.8523 12.9661C30.6419 12.9595 30.4673 13.0815 30.4623 13.2387C30.4574 13.3958 30.624 13.5286 30.8344 13.5352Z\" fill=\"#C29A5A\"/><path d=\"M3.41404 13.4082C3.37337 13.6285 3.31746 13.7912 3.24629 13.8962C3.22944 13.9217 3.20614 13.9423 3.17876 13.9558C3.15138 13.9694 3.1209 13.9754 3.09041 13.9734C3.05993 13.9713 3.03054 13.9612 3.00524 13.9441C2.97994 13.927 2.95963 13.9034 2.94638 13.8759C2.85149 13.6794 2.86335 13.454 2.98196 13.1998C3.03957 13.0778 3.12768 13.0473 3.24629 13.1083C3.31746 13.1456 3.36659 13.1812 3.3937 13.2151C3.40789 13.2337 3.41715 13.2609 3.42069 13.2945C3.42423 13.3282 3.42195 13.3672 3.41404 13.4082Z\" fill=\"#C29A5A\"/><path d=\"M31.0925 14.7045C31.2665 14.7045 31.4076 14.5634 31.4076 14.3893C31.4076 14.2153 31.2665 14.0742 31.0925 14.0742C30.9184 14.0742 30.7773 14.2153 30.7773 14.3893C30.7773 14.5634 30.9184 14.7045 31.0925 14.7045Z\" fill=\"#C29A5A\"/><path d=\"M2.67189 14.5164C2.83794 14.4588 3.02941 14.5249 3.2463 14.7146C3.26847 14.7345 3.28478 14.76 3.29345 14.7885C3.30213 14.8169 3.30283 14.8472 3.29549 14.876C3.28816 14.9048 3.27306 14.9311 3.25184 14.9519C3.23062 14.9728 3.20409 14.9874 3.17513 14.9942C2.82947 15.0823 2.61767 15.0146 2.53972 14.7909C2.49228 14.6553 2.53634 14.5638 2.67189 14.5164Z\" fill=\"#C29A5A\"/><path d=\"M31.2246 15.3297C31.2697 15.3018 31.3213 15.2857 31.3746 15.2831C31.4279 15.2804 31.4812 15.2912 31.5296 15.3145C31.5703 15.3348 31.6093 15.3873 31.6466 15.4721C31.6838 15.5636 31.694 15.6347 31.6771 15.6855C31.5991 15.916 31.406 16.0278 31.0976 16.021C30.8875 16.0143 30.8078 15.9075 30.8587 15.7008C30.8892 15.5754 31.0112 15.4517 31.2246 15.3297Z\" fill=\"#C29A5A\"/><path d=\"M2.69222 15.6093C2.87183 15.633 2.98197 15.7093 3.02264 15.8381C3.04093 15.8886 3.04482 15.9432 3.03389 15.9957C3.02295 16.0483 2.99761 16.0968 2.9607 16.1359C2.92379 16.1749 2.87676 16.2029 2.82487 16.2167C2.77297 16.2305 2.71825 16.2297 2.66681 16.2142C2.49398 16.1668 2.40248 16.0566 2.39231 15.8838C2.38214 15.6737 2.48212 15.5822 2.69222 15.6093Z\" fill=\"#C29A5A\"/><path d=\"M31.245 16.5904C31.2937 16.5713 31.3458 16.5637 31.397 16.5681C31.4483 16.5725 31.4972 16.5889 31.5398 16.6158C31.7431 16.7412 31.7719 16.8869 31.6262 17.0529C31.5812 17.1029 31.5211 17.1368 31.4551 17.1497C31.3891 17.1625 31.3207 17.1535 31.2602 17.1241C30.8536 16.9242 30.8485 16.7463 31.245 16.5904Z\" fill=\"#C29A5A\"/><path d=\"M2.3923 17.0733C2.39472 17.0495 2.40203 17.0265 2.41377 17.0057C2.42552 16.9849 2.44145 16.9668 2.46055 16.9525C2.47966 16.9381 2.50152 16.9279 2.52477 16.9225C2.54802 16.917 2.57215 16.9164 2.59563 16.9208C2.74474 16.9479 2.84641 17.0411 2.90063 17.2004C2.95146 17.3461 2.90571 17.4511 2.76338 17.5155C2.71255 17.5358 2.64308 17.5443 2.55497 17.5409C2.41603 17.5342 2.35333 17.463 2.36689 17.3274L2.3923 17.0733Z\" fill=\"#C29A5A\"/><path d=\"M30.8637 18.3899C30.884 18.1289 30.9383 17.9358 31.0264 17.8104C31.0513 17.7765 31.0825 17.7479 31.1184 17.7262C31.1542 17.7045 31.1939 17.6902 31.2351 17.684C31.2763 17.6778 31.3182 17.68 31.3583 17.6904C31.3984 17.7007 31.4359 17.719 31.4686 17.7443C31.6415 17.8764 31.7397 18.0171 31.7635 18.1662C31.7699 18.209 31.7678 18.2526 31.7571 18.2946C31.7465 18.3365 31.7276 18.3759 31.7016 18.4104C31.6756 18.445 31.6429 18.474 31.6055 18.4958C31.5681 18.5176 31.5268 18.5317 31.4839 18.5373L31.0569 18.583C30.9145 18.6 30.8502 18.5356 30.8637 18.3899Z\" fill=\"#C29A5A\"/><path d=\"M3.17513 18.4559C3.03957 18.5407 2.86844 18.6067 2.66172 18.6542C2.516 18.6847 2.4228 18.6288 2.38214 18.4864C2.37197 18.4458 2.37197 18.4017 2.38214 18.3543C2.40247 18.2492 2.46516 18.1882 2.57022 18.1713C2.76338 18.134 2.96502 18.173 3.17513 18.2882C3.18992 18.2966 3.20221 18.3088 3.21077 18.3236C3.21932 18.3383 3.22382 18.355 3.22382 18.3721C3.22382 18.3891 3.21932 18.4058 3.21077 18.4205C3.20221 18.4353 3.18992 18.4475 3.17513 18.4559Z\" fill=\"#C29A5A\"/><path d=\"M30.8485 19.1981C30.9671 19.0862 31.1433 19.0778 31.3771 19.1727C31.5873 19.254 31.6059 19.3675 31.4331 19.5132C31.3043 19.6285 31.1653 19.6793 31.0162 19.6657C30.9644 19.6608 30.915 19.6412 30.8738 19.6092C30.8327 19.5772 30.8015 19.5342 30.7839 19.4852C30.7663 19.4361 30.763 19.3831 30.7745 19.3322C30.7859 19.2814 30.8116 19.2349 30.8485 19.1981Z\" fill=\"#9E793E\"/><path d=\"M22.9135 24.566L16.6763 24.5L12.2233 24.4949L9.56987 24.4339C9.39704 24.4305 9.25472 24.361 9.14289 24.2255L7.22141 21.9227C7.5569 21.4517 8.41428 21.4517 9.79354 21.9227C9.80371 22.0617 9.87318 22.1972 10.002 22.3294C10.0901 22.4209 10.2155 22.4785 10.3781 22.5022C12.0488 22.7598 13.7534 22.8598 15.4919 22.8021C16.1764 22.9038 16.7864 22.8784 17.3219 22.7259L19.3857 22.4311C20.3481 22.2955 21.2631 22.0125 22.1306 21.5822C23.0592 21.1213 23.7793 20.8315 24.291 20.7129C25.0705 20.5367 25.8431 20.3859 26.609 20.2605C27.0733 20.0233 27.5071 20.0114 27.9103 20.2249C28.0865 20.3232 28.112 20.4503 27.9866 20.6062C27.3766 21.3687 26.5073 20.6163 25.9838 21.877C25.2111 23.7409 24.1877 24.6372 22.9135 24.566Z\" fill=\"#956F48\"/><path d=\"M17.2355 20.5452L19.0502 20.7688C19.1807 20.7841 19.3053 20.8316 19.413 20.907C19.5206 20.9824 19.608 21.0834 19.6673 21.2011C19.7267 21.3187 19.7561 21.4494 19.7531 21.5815C19.7501 21.7136 19.7147 21.843 19.65 21.9583L19.3857 22.4311L17.3219 22.7259L16.3612 22.7157C16.1782 22.7123 16.0765 22.6208 16.0562 22.4412L15.9138 21.1552C15.8867 20.9247 15.9765 20.7553 16.1832 20.6468C16.451 20.5045 16.8017 20.4706 17.2355 20.5452Z\" fill=\"#F4DEBA\"/><path d=\"M3.20561 21.145C3.35721 21.145 3.48011 21.0221 3.48011 20.8705C3.48011 20.7189 3.35721 20.596 3.20561 20.596C3.05401 20.596 2.93112 20.7189 2.93112 20.8705C2.93112 21.0221 3.05401 21.145 3.20561 21.145Z\" fill=\"#9E793E\"/><path d=\"M30.3091 21.6693C30.2043 21.8153 30.2265 22.0106 30.3587 22.1056C30.4909 22.2006 30.6831 22.1594 30.788 22.0134C30.8928 21.8675 30.8706 21.6722 30.7384 21.5772C30.6062 21.4822 30.414 21.5234 30.3091 21.6693Z\" fill=\"#9E793E\"/><path d=\"M4.26805 23.7934C3.87833 23.2681 3.5852 22.6361 3.38865 21.8973C3.32426 21.6499 3.40898 21.5771 3.64281 21.6787C3.84275 21.7635 3.90375 21.9448 3.82581 22.2227C3.77497 22.3955 3.81395 22.5429 3.94272 22.6649C4.20705 22.9191 4.38158 23.2393 4.4663 23.6256C4.50358 23.7951 4.60016 23.9188 4.75605 23.9967C5.0441 24.139 5.10171 24.3559 4.92888 24.6474C4.90504 24.6864 4.8698 24.7172 4.82792 24.7356C4.78604 24.754 4.73953 24.7591 4.69466 24.7502C4.64979 24.7414 4.60871 24.7189 4.57697 24.686C4.54522 24.6531 4.52434 24.6112 4.51713 24.566L4.48155 24.3119C4.45105 24.1221 4.37988 23.9493 4.26805 23.7934Z\" fill=\"#C29A5A\"/><path d=\"M30.2212 23.1344C30.3606 23.0124 30.3972 22.8261 30.3028 22.7184C30.2085 22.6107 30.0191 22.6223 29.8796 22.7443C29.7402 22.8664 29.7037 23.0526 29.798 23.1604C29.8923 23.2681 30.0818 23.2565 30.2212 23.1344Z\" fill=\"#9E793E\"/><path d=\"M26.7971 26.9806C26.9022 26.8755 27.0106 26.7993 27.1224 26.7518C27.4783 26.7688 27.6816 26.5858 27.7324 26.2028C27.7528 26.0436 27.8273 25.9182 27.9561 25.8267C28.2035 25.6471 28.356 25.4115 28.4136 25.1201C28.4475 24.9541 28.5407 24.8337 28.6932 24.7592L28.9931 24.6067C29.1252 24.5389 29.1828 24.4322 29.1659 24.2864C29.1286 23.9103 29.3015 23.6849 29.6844 23.6104C29.7221 23.6016 29.7614 23.6042 29.7975 23.618C29.8336 23.6318 29.865 23.6561 29.8876 23.6879C29.9103 23.7197 29.9233 23.7578 29.9252 23.7973C29.927 23.8368 29.9175 23.876 29.8979 23.9103L28.9931 25.4759C28.9151 25.6115 28.8152 25.7284 28.6932 25.8267C28.2391 26.1961 27.8781 26.6197 27.6104 27.0975C27.5592 27.1884 27.4793 27.2599 27.383 27.3012C27.2866 27.3425 27.179 27.3513 27.0767 27.3262C26.8733 27.2754 26.7802 27.1602 26.7971 26.9806Z\" fill=\"#C29A5A\"/><path d=\"M16.6763 24.5L17.9115 24.6016C18.0844 24.6152 18.2098 24.7016 18.2877 24.8609L20.4735 29.2223C18.4029 29.9238 16.3103 29.9984 14.1957 29.446L12.2234 24.4949L16.6763 24.5Z\" fill=\"#F9E9D3\"/><path d=\"M22.9135 24.566L24.2148 27.4635C22.9745 28.3175 21.7274 28.9038 20.4735 29.2223L18.2877 24.8609C18.2098 24.7016 18.0844 24.6152 17.9116 24.6016L16.6763 24.5L22.9135 24.566Z\" fill=\"#EBD1B0\"/><path d=\"M27.1224 26.7518C27.0106 26.7993 26.9022 26.8755 26.7971 26.9806C26.343 27.6922 25.7415 28.1972 24.9925 28.4954C24.9562 28.5103 24.9242 28.5343 24.8999 28.5651C24.8755 28.596 24.8594 28.6326 24.8533 28.6714C24.8472 28.7102 24.8512 28.75 24.8649 28.7868C24.8786 28.8237 24.9015 28.8563 24.9315 28.8817C25.0027 28.9393 25.0823 28.9783 25.1705 28.9986C25.3636 29.0461 25.5093 28.9834 25.6076 28.8106L25.7652 28.5361C25.8499 28.3937 25.9753 28.3175 26.1414 28.3073C26.4531 28.2938 26.6632 28.126 26.7717 27.8041C26.8632 27.5364 26.9496 27.5364 27.0309 27.8041C27.1326 28.1463 27.0835 28.5242 26.8835 28.9376L24.469 30.5795C22.8593 31.3725 21.2106 31.9876 19.5229 32.4248C18.6283 32.6586 17.576 32.6772 16.3662 32.4807C16.3037 32.4704 16.2444 32.4457 16.1931 32.4085C16.1417 32.3713 16.0998 32.3226 16.0707 32.2663C16.0416 32.21 16.026 32.1476 16.0252 32.0842C16.0245 32.0209 16.0385 31.9582 16.0663 31.9012C16.2324 31.5623 16.5713 31.4844 17.083 31.6674C17.2422 31.725 17.3727 31.686 17.4744 31.5504C17.5557 31.442 17.5659 31.2946 17.5049 31.1082C17.4744 31.0167 17.4117 30.976 17.3168 30.9862L17.1745 31.0015C17.0965 31.0116 17.0525 30.9777 17.0423 30.8998L16.9966 30.4779C16.9728 30.2779 17.0609 30.1763 17.2609 30.1729C20.9852 30.0915 24.1165 28.7343 26.6548 26.1012L27.1224 26.7518ZM22.1459 30.1576C22.0747 30.1237 22.0036 30.1102 21.9324 30.117C21.7664 30.1305 21.6664 30.2169 21.6325 30.3762C21.6122 30.4643 21.6223 30.5524 21.663 30.6405C21.7545 30.8405 21.8968 30.8913 22.09 30.793L24.6469 29.4968C24.735 29.4527 24.7773 29.3816 24.774 29.2833L24.7638 29.1003C24.757 28.958 24.6842 28.8987 24.5452 28.9224C24.2199 28.9766 24.0047 29.1139 23.8996 29.3341C23.8285 29.4866 23.7099 29.5646 23.5438 29.568C23.1812 29.5815 22.8525 29.7527 22.5577 30.0814C22.439 30.2102 22.3018 30.2356 22.1459 30.1576ZM20.6819 30.605C20.6785 30.6083 20.6751 30.6117 20.6718 30.6151C20.526 30.8557 20.5565 31.037 20.7633 31.159C20.9124 31.2505 21.0174 31.2149 21.0784 31.0523C21.1293 30.9133 21.1377 30.7659 21.1038 30.61C21.0666 30.4338 20.9734 30.3982 20.8243 30.5033L20.6819 30.605ZM18.2064 31.0167C18.1183 31.2234 18.1064 31.3776 18.1708 31.4793C18.1917 31.5133 18.2219 31.5406 18.2578 31.5579C18.2938 31.5753 18.3339 31.5819 18.3735 31.5771C18.4132 31.5723 18.4506 31.5562 18.4813 31.5307C18.512 31.5053 18.5348 31.4715 18.547 31.4335C18.6215 31.2133 18.6012 31.0523 18.4859 30.9506C18.4647 30.9324 18.4394 30.9195 18.4122 30.9129C18.385 30.9063 18.3566 30.9062 18.3294 30.9127C18.3021 30.9191 18.2768 30.9319 18.2554 30.95C18.2341 30.968 18.2172 30.9909 18.2064 31.0167ZM19.2179 31.0319C18.9943 31.2149 19.0248 31.3285 19.3094 31.3725C19.5026 31.4064 19.6992 31.3776 19.8991 31.2861C19.9362 31.2698 19.968 31.2433 19.9906 31.2097C20.0132 31.1761 20.0258 31.1367 20.0268 31.0962C20.0279 31.0557 20.0174 31.0157 19.9966 30.9809C19.9758 30.9461 19.9455 30.918 19.9093 30.8998C19.6924 30.7913 19.4619 30.8354 19.2179 31.0319Z\" fill=\"#F4DEBA\"/><path d=\"M22.5577 30.0814C22.8525 29.7527 23.1812 29.5815 23.5438 29.568C23.7099 29.5646 23.8285 29.4867 23.8996 29.3342C24.0047 29.1139 24.2199 28.9766 24.5452 28.9224C24.6842 28.8987 24.757 28.958 24.7638 29.1003L24.774 29.2833C24.7773 29.3816 24.735 29.4528 24.6469 29.4968L22.09 30.7931C21.8968 30.8913 21.7545 30.8405 21.663 30.6406C21.6223 30.5524 21.6122 30.4643 21.6325 30.3762C21.6664 30.217 21.7664 30.1305 21.9324 30.117C22.0036 30.1102 22.0747 30.1238 22.1459 30.1576C22.3018 30.2356 22.439 30.2102 22.5577 30.0814Z\" fill=\"#D7AF73\"/><path d=\"M20.6819 30.605L20.8243 30.5033C20.9734 30.3983 21.0666 30.4338 21.1038 30.6101C21.1377 30.7659 21.1292 30.9134 21.0784 31.0523C21.0174 31.215 20.9124 31.2505 20.7633 31.159C20.5565 31.0371 20.526 30.8557 20.6718 30.6151C20.6751 30.6117 20.6785 30.6084 20.6819 30.605Z\" fill=\"#C29A5A\"/><path d=\"M14.3482 31.0777C14.3305 31.0541 14.3203 31.0258 14.3189 30.9964C14.3174 30.9669 14.3249 30.9378 14.3402 30.9126C14.3555 30.8874 14.378 30.8674 14.4048 30.8552C14.4316 30.8429 14.4615 30.839 14.4905 30.8439C14.9243 30.9083 15.0564 31.0387 14.887 31.2353C14.8656 31.2614 14.8378 31.2814 14.8065 31.293C14.7751 31.3046 14.7415 31.3075 14.7091 31.3014C14.56 31.2742 14.4397 31.1997 14.3482 31.0777Z\" fill=\"#C29A5A\"/><path d=\"M18.2064 31.0167C18.2172 30.9909 18.234 30.968 18.2554 30.95C18.2768 30.9319 18.3021 30.9191 18.3294 30.9127C18.3566 30.9062 18.385 30.9063 18.4122 30.9129C18.4394 30.9195 18.4647 30.9324 18.4859 30.9506C18.6012 31.0523 18.6215 31.2133 18.5469 31.4335C18.5348 31.4716 18.512 31.5053 18.4813 31.5307C18.4506 31.5562 18.4132 31.5723 18.3735 31.5771C18.3339 31.5819 18.2938 31.5753 18.2578 31.5579C18.2219 31.5406 18.1917 31.5133 18.1708 31.4793C18.1064 31.3776 18.1183 31.2234 18.2064 31.0167Z\" fill=\"#C29A5A\"/><path d=\"M19.2179 31.032C19.4619 30.8354 19.6924 30.7913 19.9093 30.8998C19.9455 30.918 19.9758 30.9461 19.9966 30.9809C20.0174 31.0157 20.0279 31.0557 20.0269 31.0962C20.0258 31.1367 20.0132 31.1761 19.9906 31.2097C19.968 31.2434 19.9362 31.2699 19.8991 31.2861C19.6992 31.3776 19.5026 31.4064 19.3094 31.3725C19.0248 31.3285 18.9943 31.215 19.2179 31.032Z\" fill=\"#C29A5A\"/>"},
  "bel": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#232323\"/><path d=\"M21.3629 3.43054C21.8195 3.75385 22.1177 4.18595 22.2576 4.72684C22.3122 4.93834 22.3494 5.13663 22.3692 5.3217C22.3731 5.35883 22.3873 5.39418 22.41 5.4239C22.4327 5.45362 22.4632 5.47657 22.4981 5.49024C23.6586 5.94465 24.3669 6.78407 24.623 8.00849C24.8354 9.02223 24.4942 10.1896 23.6035 10.7969C23.0615 11.1662 22.4468 11.3315 21.8065 11.4653C21.8 11.4666 21.794 11.4698 21.7893 11.4745C21.7846 11.4793 21.7814 11.4852 21.7801 11.4918C21.7788 11.4983 21.7794 11.505 21.7819 11.5112C21.7844 11.5174 21.7887 11.5227 21.7942 11.5264C22.2965 11.8856 22.6809 12.1687 22.9475 12.3758C23.2587 12.6181 23.6415 12.9632 24.0959 13.411C24.7018 14.0086 25.2248 14.6742 25.6649 15.4079C25.7739 15.5888 25.7252 15.745 25.593 15.9102C25.4335 16.1085 25.279 16.2118 25.3898 16.4803C25.593 16.9738 25.72 17.2867 25.7706 17.4189C26.322 18.8482 26.5134 20.2905 26.3448 21.7457C26.111 23.7608 25.0361 25.3479 23.3813 26.4831C21.8099 27.5615 20.0627 28.1961 18.1399 28.3866C17.1303 28.4869 16.1259 28.5183 15.1267 28.4808C13.8158 28.4318 12.5994 28.2398 11.4774 27.905C9.86635 27.4247 8.49156 26.5712 7.35306 25.3446C6.01683 23.9053 5.44537 22.1871 5.6387 20.1899C5.94991 16.9722 7.35141 14.3374 9.84322 12.2857C10.9828 11.3477 12.2221 10.6603 13.5611 10.2235C13.5947 10.2124 13.6253 10.1941 13.6509 10.1698C13.6765 10.1455 13.6963 10.1159 13.709 10.0831C13.861 9.6887 14.0304 9.31361 14.2171 8.95779C14.2477 8.89913 14.2725 8.77355 14.265 8.67854C14.1967 7.83471 14.2121 7.03743 14.3113 6.2867C14.3834 5.74086 14.5534 5.21347 14.8211 4.70453C15.482 3.49167 16.4644 2.77894 17.7681 2.56633C19.0515 2.35648 20.2497 2.64455 21.3629 3.43054ZM15.1003 9.4122C14.598 9.52897 14.3281 9.85972 14.2906 10.4045C14.3138 10.5719 14.3598 10.6945 14.4286 10.7721C13.9902 10.9473 13.5696 11.1188 13.167 11.2868C12.6476 11.5039 12.2381 11.698 11.9385 11.8693C10.3819 12.7599 9.11148 13.9532 8.12721 15.4492C6.95649 17.2288 6.38311 19.3968 6.47564 21.4912C6.49657 21.9517 6.61004 22.3942 6.81603 22.8189C7.01487 23.3245 7.19223 23.6916 7.34811 23.9202C8.33624 25.3727 9.66283 26.3861 11.3279 26.9606C12.6443 27.4145 13.9998 27.6367 15.3944 27.6274C16.5605 27.6191 17.339 27.599 17.7301 27.567C19.4684 27.4238 21.0729 26.9031 22.5435 26.0047C23.0585 25.6907 23.4931 25.3545 23.8473 24.9959C25.1339 23.6949 25.685 22.0624 25.5005 20.0982C25.3804 18.8209 25.0105 17.5995 24.3909 16.434C24.3716 16.3982 24.3342 16.3735 24.2785 16.3597C24.4195 16.2027 24.5669 16.049 24.7205 15.8987C24.8406 15.7808 24.9095 15.669 24.9271 15.5632C24.9574 15.382 24.9172 15.2118 24.8065 15.0526C24.7299 14.9436 24.4834 14.6318 24.067 14.1174C23.9712 13.9984 23.758 13.8662 23.6415 13.6935C23.6052 13.6396 23.5625 13.5936 23.5135 13.5556C23.4242 13.4873 23.3546 13.4239 23.3044 13.3655C22.983 12.9954 22.7013 12.7905 22.2353 12.4485C22.0784 12.3334 21.9341 12.2488 21.8024 12.1948C21.5755 12.1017 21.4152 12.0379 21.3216 12.0031C21.2378 11.9718 21.1781 11.8993 21.1423 11.7859C21.0073 11.3612 21.0073 10.9988 21.1423 10.6986C21.5609 10.6358 21.9484 10.554 22.3047 10.4532C22.9921 10.2582 23.5366 9.88891 23.7465 9.17095C23.8797 8.71599 23.8624 8.26213 23.6944 7.80938C23.3628 6.91543 22.7278 6.38254 21.7892 6.21069C21.7176 6.19747 21.6523 6.16359 21.5934 6.10906C21.5449 6.06445 21.5143 6.00359 21.5017 5.92648C21.478 5.78382 21.4725 5.64557 21.4852 5.51172C21.5358 4.92568 21.3397 4.47154 20.8969 4.14933C20.123 3.58586 19.2241 3.33304 18.2002 3.39088C17.4128 3.43549 16.7709 3.70814 16.2446 4.25343C15.49 5.03611 15.1102 5.98486 15.1053 7.09967C15.1009 8.02667 15.1055 8.73444 15.1193 9.223C15.1204 9.26321 15.1141 9.32627 15.1003 9.4122Z\" fill=\"#694B3E\"/><path d=\"M21.4849 5.51175C21.3053 5.46493 21.1356 5.51285 20.9759 5.65551C20.3557 6.20796 19.9454 6.88379 19.7449 7.68299C19.7405 7.70048 19.7414 7.71887 19.7473 7.73588C19.7533 7.7529 19.7641 7.7678 19.7784 7.77877C19.7927 7.78974 19.8099 7.79629 19.8278 7.79762C19.8458 7.79896 19.8638 7.79501 19.8796 7.78627C20.215 7.599 20.5788 7.50316 20.971 7.49875C21.6793 7.48994 22.029 7.85154 22.0202 8.58355C22.0164 8.87712 21.9048 9.09414 21.6856 9.23459C21.4703 9.37174 21.1626 9.52596 20.7628 9.69726C20.4532 9.82945 20.2266 10.05 20.0828 10.359C20.0305 10.4714 19.9492 10.5 19.8391 10.445C19.2046 10.1252 18.4098 9.75922 17.6249 9.52954C17.1308 9.38413 16.7576 9.27865 16.5054 9.21311C16.2806 9.15417 16.1242 9.14619 16.0361 9.18915C15.8865 9.26268 15.8229 9.4304 15.6965 9.54772L15.1 9.41222C15.1138 9.3263 15.1201 9.26323 15.119 9.22302C15.1052 8.73446 15.1006 8.02669 15.105 7.0997C15.1099 5.98488 15.4897 5.03613 16.2443 4.25345C16.7706 3.70816 17.4125 3.43552 18.1999 3.3909C19.2238 3.33307 20.1227 3.58588 20.8966 4.14935C21.3394 4.47157 21.5355 4.9257 21.4849 5.51175Z\" fill=\"#FCC17B\"/><path d=\"M21.4849 5.51173C21.4723 5.64557 21.4778 5.78382 21.5015 5.92648C21.5141 6.00359 21.5447 6.06445 21.5932 6.10907C21.6521 6.1636 21.7174 6.19747 21.789 6.21069C22.7275 6.38254 23.3626 6.91543 23.6942 7.80938C23.8622 8.26213 23.8795 8.71599 23.7462 9.17095C23.5364 9.88892 22.9919 10.2582 22.3045 10.4532C21.9482 10.554 21.5607 10.6358 21.1421 10.6986L19.6549 10.6416C19.0507 10.4681 18.4379 10.2747 17.8166 10.0616C17.452 9.93711 16.7453 9.76581 15.6966 9.5477C15.823 9.43038 15.8866 9.26266 16.0362 9.18913C16.1243 9.14616 16.2807 9.15415 16.5054 9.21309C16.7577 9.27863 17.1309 9.38411 17.6249 9.52952C18.4098 9.7592 19.2046 10.1252 19.8391 10.4449C19.9493 10.5 20.0305 10.4714 20.0829 10.359C20.2266 10.05 20.4533 9.82943 20.7628 9.69724C21.1627 9.52594 21.4703 9.37172 21.6857 9.23457C21.9049 9.09411 22.0165 8.8771 22.0203 8.58353C22.0291 7.85152 21.6794 7.48992 20.971 7.49873C20.5789 7.50314 20.2151 7.59897 19.8796 7.78625C19.8639 7.79499 19.8459 7.79893 19.8279 7.7976C19.8099 7.79627 19.7927 7.78972 19.7784 7.77875C19.7641 7.76778 19.7534 7.75287 19.7474 7.73586C19.7415 7.71884 19.7406 7.70046 19.745 7.68297C19.9455 6.88376 20.3558 6.20793 20.976 5.65548C21.1357 5.51283 21.3054 5.46491 21.4849 5.51173Z\" fill=\"#EEA45E\"/><path d=\"M15.1003 9.41219L15.6968 9.54769C16.7455 9.76581 17.4522 9.9371 17.8168 10.0616C18.4381 10.2747 19.0509 10.4681 19.6551 10.6416C19.5923 10.6664 19.5267 10.7509 19.4585 10.8952C19.4094 10.9988 19.3855 11.0894 19.3866 11.167C19.3899 11.3455 19.402 11.5231 19.4229 11.6999C19.4236 11.7062 19.4226 11.7125 19.4202 11.7183C19.4177 11.7241 19.4138 11.7292 19.4089 11.733C19.4039 11.7369 19.3981 11.7395 19.3918 11.7405C19.3856 11.7415 19.3793 11.7409 19.3734 11.7388C18.7135 11.508 18.0396 11.316 17.3516 11.1629C17.1809 11.1249 17.0162 11.0825 16.8576 11.0357C16.6373 10.9701 16.4731 10.9239 16.3652 10.8969C15.9609 10.7955 15.2694 10.6314 14.2906 10.4045C14.328 9.85972 14.5979 9.52896 15.1003 9.41219Z\" fill=\"#D14030\"/><path d=\"M19.6551 10.6415L21.1422 10.6985C21.0073 10.9987 21.0073 11.3611 21.1422 11.7858C21.178 11.8993 21.2378 11.9717 21.3215 12.0031C21.4152 12.0378 21.5754 12.1017 21.8024 12.1948C21.934 12.2487 22.0783 12.3333 22.2353 12.4484C22.7013 12.7904 22.983 12.9953 23.3044 13.3655C23.3545 13.4239 23.4242 13.4872 23.5134 13.5555C23.5624 13.5935 23.6051 13.6395 23.6415 13.6935C23.758 13.8662 23.9711 13.9984 24.067 14.1173C24.4834 14.6318 24.7299 14.9435 24.8064 15.0526C24.9171 15.2118 24.9573 15.382 24.927 15.5632C24.9094 15.6689 24.8406 15.7807 24.7205 15.8986C24.5668 16.049 24.4195 16.2026 24.2785 16.3596C24.1639 16.3541 24.0929 16.3233 24.0653 16.2671C23.4936 15.0873 22.6947 14.0804 21.6685 13.2465L21.1117 12.7351C20.9497 12.5858 20.9059 12.6147 20.9803 12.8218C21.0222 12.9375 21.0475 13.0105 21.0563 13.0408C21.123 13.2672 21.0894 13.2829 20.9555 13.0879C20.858 12.9458 20.7622 12.7334 20.6333 12.5963C20.348 12.2923 20.0092 12.1725 19.6171 12.2369C19.2536 11.9345 18.868 11.7315 18.4604 11.628C17.8044 11.4622 17.1498 11.2901 16.4965 11.1116C15.7777 10.915 15.0884 10.8018 14.4286 10.7721C14.3597 10.6944 14.3137 10.5718 14.2906 10.4044C15.2694 10.6313 15.9609 10.7955 16.3652 10.8968C16.4731 10.9238 16.6373 10.9701 16.8576 11.0356C17.0162 11.0824 17.1809 11.1248 17.3516 11.1628C18.0396 11.316 18.7135 11.5079 19.3734 11.7387C19.3793 11.7408 19.3856 11.7414 19.3918 11.7404C19.3981 11.7394 19.4039 11.7369 19.4089 11.733C19.4138 11.7291 19.4177 11.724 19.4202 11.7182C19.4226 11.7125 19.4236 11.7061 19.4229 11.6999C19.402 11.5231 19.3899 11.3454 19.3866 11.167C19.3855 11.0893 19.4094 10.9987 19.4585 10.8952C19.5267 10.7508 19.5923 10.6663 19.6551 10.6415Z\" fill=\"#B42C28\"/><path d=\"M19.6171 12.2369C19.8016 12.4303 19.9759 12.6663 20.1401 12.945C20.5956 13.7188 20.8765 14.4993 20.9828 15.2864C21.0307 15.6417 21.0759 15.9975 21.1183 16.3539C21.1662 16.7496 21.3876 16.6868 21.7115 16.6488C21.9247 16.624 22.1398 16.5855 22.3568 16.5331C22.592 17.0839 22.7558 17.6017 22.8484 18.0864C23.1474 19.6551 22.8563 21.0618 21.9751 22.3066C21.6765 22.7285 21.2968 23.124 20.8357 23.493C19.7887 24.3308 18.6108 24.8777 17.3021 25.1339C16.5635 25.2782 15.9281 25.3779 15.3961 25.4329C14.658 25.5089 13.921 25.4759 13.1852 25.3338C12.5528 25.2115 12.0673 25.0981 11.7286 24.9934C11.5011 24.9229 10.9475 24.7398 10.0679 24.444C9.37997 24.2132 8.61821 23.8353 7.78265 23.3104C7.78045 23.3088 7.66451 23.2237 7.43482 23.0551C7.23874 22.9108 7.03247 22.8321 6.816 22.8189C6.61 22.3942 6.49654 21.9516 6.47561 21.4912C6.38308 19.3967 6.95646 17.2288 8.12718 15.4492C9.11145 13.9532 10.3819 12.7599 11.9384 11.8693C12.2381 11.698 12.6476 11.5038 13.167 11.2868C13.5696 11.1188 13.9902 10.9472 14.4286 10.7721C15.0884 10.8018 15.7778 10.915 16.4966 11.1116C17.1498 11.2901 17.8044 11.4622 18.4604 11.628C18.868 11.7316 19.2536 11.9345 19.6171 12.2369ZM12.3234 21.1475C12.5085 21.0648 12.6771 21.1169 12.8439 21.2326C13.8905 21.9607 14.6833 22.5005 15.2226 22.8519C15.309 22.9086 15.3787 22.9406 15.4316 22.9477C15.4523 22.9505 15.4734 22.949 15.4936 22.9435C15.5137 22.9379 15.5325 22.9283 15.5489 22.9152C15.5653 22.9022 15.5788 22.886 15.5888 22.8676C15.5987 22.8492 15.6048 22.8289 15.6067 22.8081C15.6861 21.907 15.7343 20.9954 15.7513 20.0734C15.7541 19.917 15.7929 19.8043 15.8678 19.7355C15.9978 19.6165 16.0782 19.5452 16.1091 19.5215C17.1716 18.7047 17.7758 18.2417 17.9217 18.1327C18.0787 18.0153 18.2145 17.884 18.3291 17.7386C18.3362 17.7293 18.3414 17.7188 18.3443 17.7075C18.3472 17.6962 18.3478 17.6845 18.346 17.6729C18.3442 17.6614 18.3401 17.6504 18.3339 17.6405C18.3277 17.6306 18.3196 17.6221 18.3101 17.6155C18.1867 17.5301 18.0449 17.453 17.8846 17.3841C17.2071 17.0939 16.4453 16.7661 15.5993 16.401C15.417 16.3222 15.2832 16.166 15.1978 15.9325C14.7213 14.6222 14.4793 13.9571 14.4716 13.9372C14.411 13.7869 14.3137 13.7511 14.1799 13.8298C14.1292 13.8601 14.0854 13.8935 14.0485 13.9298C12.8831 15.0925 12.2199 15.751 12.0591 15.9052C11.9192 16.0407 11.7525 16.1173 11.5592 16.1349C10.2836 16.2528 9.49894 16.3249 9.20536 16.3514C9.06601 16.3641 9.01396 16.4384 9.04921 16.5745C9.05417 16.5926 9.07703 16.6428 9.11779 16.7248C9.44992 17.3896 9.768 18.0522 10.0721 18.7127C10.1216 18.8195 10.1307 18.9388 10.0993 19.0704C9.73799 20.5856 9.51271 21.5239 9.42348 21.8853C9.39098 22.0163 9.4009 22.1317 9.45322 22.2314C9.46589 22.2557 9.48544 22.2708 9.51188 22.2769C9.59946 22.2978 9.73496 22.2692 9.91837 22.1909C10.7732 21.828 11.5749 21.4801 12.3234 21.1475Z\" fill=\"#FCC17B\"/><path d=\"M21.6686 13.2465C21.6317 13.3253 21.6284 13.3941 21.6587 13.453C22.1159 14.3442 22.3951 15.2754 22.4965 16.2464C22.5086 16.3654 22.462 16.4609 22.3568 16.5331C22.1398 16.5854 21.9247 16.624 21.7116 16.6488C21.3877 16.6868 21.1663 16.7496 21.1184 16.3538C21.076 15.9975 21.0308 15.6416 20.9829 15.2864C20.8766 14.4993 20.5957 13.7188 20.1402 12.9449C19.976 12.6662 19.8017 12.4302 19.6172 12.2369C20.0093 12.1724 20.3481 12.2922 20.6334 12.5963C20.7623 12.7334 20.8581 12.9458 20.9556 13.0879C21.0895 13.2828 21.123 13.2671 21.0564 13.0408C21.0476 13.0105 21.0223 12.9375 20.9804 12.8218C20.906 12.6147 20.9498 12.5858 21.1118 12.7351L21.6686 13.2465Z\" fill=\"#D14030\"/><path d=\"M24.2784 16.3598C24.334 16.3735 24.3714 16.3983 24.3907 16.4341C25.0104 17.5996 25.3802 18.821 25.5003 20.0983C25.6848 22.0625 25.1337 23.695 23.8471 24.996C23.4929 25.3546 23.0583 25.6908 22.5433 26.0048C21.0727 26.9031 19.4682 27.4239 17.7299 27.5671C17.3389 27.5991 16.5603 27.6192 15.3943 27.6274C13.9996 27.6368 12.6441 27.4146 11.3277 26.9607C9.66266 26.3862 8.33606 25.3727 7.34793 23.9203C7.19205 23.6917 7.0147 23.3246 6.81586 22.819C7.03232 22.8322 7.2386 22.911 7.43468 23.0553C7.66436 23.2238 7.78031 23.3089 7.78251 23.3106C8.61807 23.8355 9.37982 24.2133 10.0678 24.4441C10.9474 24.7399 11.501 24.923 11.7284 24.9935C12.0672 25.0982 12.5527 25.2116 13.185 25.3339C13.9209 25.476 14.6579 25.5091 15.3959 25.4331C15.928 25.378 16.5633 25.2783 17.302 25.134C18.6107 24.8779 19.7885 24.3309 20.8356 23.4931C21.2966 23.1241 21.6764 22.7286 21.9749 22.3067C22.8562 21.0619 23.1473 19.6552 22.8482 18.0865C22.7557 17.6018 22.5918 17.0841 22.3566 16.5333C22.4618 16.4611 22.5084 16.3656 22.4963 16.2466C22.3949 15.2755 22.1157 14.3444 21.6585 13.4532C21.6282 13.3943 21.6315 13.3254 21.6684 13.2467C22.6945 14.0806 23.4935 15.0874 24.0652 16.2672C24.0927 16.3234 24.1638 16.3543 24.2784 16.3598Z\" fill=\"#EEA45E\"/><path d=\"M12.8439 21.2326C12.677 21.117 12.5084 21.0649 12.3234 21.1475C11.5748 21.4802 10.7732 21.828 9.91835 22.191C9.73493 22.2692 9.59944 22.2979 9.51186 22.2769C9.48542 22.2709 9.46587 22.2557 9.4532 22.2315C9.40087 22.1318 9.39096 22.0164 9.42346 21.8853C9.51269 21.524 9.73796 20.5857 10.0993 19.0705C10.1307 18.9388 10.1216 18.8196 10.072 18.7127C9.76798 18.0523 9.44989 17.3897 9.11776 16.7249C9.077 16.6428 9.05415 16.5927 9.04919 16.5745C9.01394 16.4385 9.06599 16.3641 9.20534 16.3515C9.49892 16.325 10.2835 16.2529 11.5591 16.135C11.7525 16.1174 11.9191 16.0408 12.059 15.9053C12.2198 15.7511 12.883 15.0926 14.0485 13.9299C14.0854 13.8935 14.1292 13.8602 14.1798 13.8299C14.3137 13.7512 14.4109 13.787 14.4715 13.9373C14.4792 13.9571 14.7213 14.6222 15.1977 15.9326C15.2831 16.1661 15.4169 16.3223 15.5992 16.401C16.4453 16.7662 17.207 17.0939 17.8845 17.3842C18.0448 17.4531 18.1866 17.5302 18.31 17.6155C18.3196 17.6222 18.3277 17.6307 18.3339 17.6406C18.34 17.6505 18.3441 17.6615 18.3459 17.673C18.3477 17.6845 18.3471 17.6963 18.3442 17.7076C18.3413 17.7189 18.3361 17.7294 18.329 17.7387C18.2144 17.8841 18.0787 18.0154 17.9217 18.1327C17.7757 18.2418 17.1715 18.7048 16.109 19.5216C16.0782 19.5453 15.9977 19.6166 15.8678 19.7356C15.7929 19.8044 15.754 19.9171 15.7513 20.0735C15.7342 20.9955 15.686 21.9071 15.6067 22.8082C15.6048 22.829 15.5986 22.8492 15.5887 22.8677C15.5788 22.8861 15.5652 22.9023 15.5488 22.9153C15.5325 22.9283 15.5137 22.9379 15.4935 22.9435C15.4733 22.9491 15.4523 22.9506 15.4315 22.9478C15.3787 22.9407 15.309 22.9087 15.2225 22.852C14.6833 22.5006 13.8904 21.9608 12.8439 21.2326Z\" fill=\"#694B3E\"/>"},
  "lky": {"viewBox":"0 0 33 33","body":"<path d=\"M16 31.9725C24.8214 31.9725 31.9725 24.8214 31.9725 16C31.9725 7.17864 24.8214 0.0275116 16 0.0275116C7.17865 0.0275116 0.0275269 7.17864 0.0275269 16C0.0275269 24.8214 7.17865 31.9725 16 31.9725Z\" fill=\"url(#emcd-coin-lky-1)\" stroke-width=\"0.055026\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-2)\"/><path d=\"M16 0.0275116C7.1787 0.0275116 0.0275269 7.17869 0.0275269 16C0.0275269 24.8213 7.1787 31.9725 16 31.9725C24.8213 31.9725 31.9725 24.8213 31.9725 16C31.9725 7.17869 24.8214 0.0275116 16 0.0275116ZM16 30.739C7.85992 30.739 1.26102 24.1401 1.26102 16C1.26102 7.85991 7.85992 1.26101 16 1.26101C24.1401 1.26101 30.739 7.85991 30.739 16C30.739 24.1401 24.1401 30.739 16 30.739Z\" fill=\"url(#emcd-coin-lky-3)\" stroke-width=\"0.055026\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-4)\"/><path d=\"M16 26.3607C21.7221 26.3607 26.3607 21.7221 26.3607 16C26.3607 10.278 21.7221 5.63939 16 5.63939C10.278 5.63939 5.6394 10.278 5.6394 16C5.6394 21.7221 10.278 26.3607 16 26.3607Z\" fill=\"url(#emcd-coin-lky-5)\"/><path d=\"M16 30.739C24.1402 30.739 30.739 24.1402 30.739 16C30.739 7.85993 24.1402 1.26106 16 1.26106C7.85992 1.26106 1.26105 7.85993 1.26105 16C1.26105 24.1402 7.85992 30.739 16 30.739Z\" stroke-width=\"0.146736\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-6)\"/><path d=\"M15.8365 2.03839L15.269 2.95879L14.2825 2.99062V3.06802L15.0531 3.70697L14.8427 4.62636L14.8323 4.75283L15.7025 4.22238L16.534 4.72614L16.5639 4.67542L16.577 4.62819L16.4098 3.68633L17.1723 3.05243V2.97503L16.2428 2.97439L15.8365 2.03839Z\" fill=\"#4F260F\"/><path d=\"M12.2286 2.55646L11.9186 3.59242L10.9739 3.87846L10.994 3.95321L11.9036 4.37095L11.9384 5.31345L11.961 5.43827L12.6644 4.70073L13.5979 4.9721L13.6137 4.91543L13.614 4.86636L13.2088 3.99989L13.7812 3.19018L13.7612 3.11544L12.8632 3.35544L12.2286 2.55646Z\" fill=\"#4F260F\"/><path d=\"M8.87755 3.99072L8.84628 5.07152L8.00787 5.59234L8.04657 5.65938L9.03328 5.82739L9.31079 6.72881L9.36508 6.84354L9.85353 5.94909L10.8255 5.96963L10.826 5.91076L10.8138 5.86325L10.198 5.13122L10.5414 4.20091L10.5028 4.13397L9.69744 4.59811L8.87755 3.99072Z\" fill=\"#4F260F\"/><path d=\"M6.01202 6.2433L6.26157 7.29539L5.58649 8.0155L5.64124 8.07025L6.63785 7.97717L7.13923 8.77605L7.22131 8.87281L7.46168 7.88234L8.40584 7.65068L8.39107 7.59363L8.36686 7.55099L7.58265 7.00321L7.67363 6.01576L7.61888 5.9611L6.96122 6.61793L6.01202 6.2433Z\" fill=\"#4F260F\"/><path d=\"M3.82709 9.16087L4.34048 10.1125L3.87477 10.9829L3.94172 11.0215L4.88038 10.6736L5.57141 11.3156L5.67578 11.3878L5.65156 10.3689L6.50355 9.90069L6.47457 9.84952L6.44018 9.81448L5.54087 9.48836L5.37313 8.5111L5.30618 8.4724L4.84085 9.27706L3.82709 9.16087Z\" fill=\"#4F260F\"/><path d=\"M2.4718 12.5445L3.21391 13.3309L2.98941 14.292L3.06406 14.312L3.88064 13.7332L4.71429 14.1743L4.83379 14.217L4.54673 13.2392L5.2485 12.5664L5.20723 12.5244L5.16495 12.4996L4.2119 12.4173L3.797 11.5167L3.72226 11.4966L3.48106 12.3943L2.4718 12.5445Z\" fill=\"#4F260F\"/><path d=\"M2.03839 16.1637L2.95879 16.7312L2.99062 17.7177H3.06802L3.70697 16.9471L4.62636 17.1575L4.75283 17.1679L4.22238 16.2976L4.72614 15.4661L4.67542 15.4362L4.62819 15.4232L3.68633 15.5904L3.05243 14.8278H2.97503L2.97439 15.7574L2.03839 16.1637Z\" fill=\"#4F260F\"/><path d=\"M2.55646 19.7716L3.59242 20.0815L3.87846 21.0262L3.95321 21.0062L4.37095 20.0965L5.31345 20.0618L5.43827 20.039L4.70073 19.3357L4.9721 18.4022L4.91543 18.3865L4.86636 18.3861L3.99989 18.7913L3.19018 18.2189L3.11544 18.2389L3.35544 19.1369L2.55646 19.7716Z\" fill=\"#4F260F\"/><path d=\"M3.99072 23.1225L5.07152 23.1538L5.59234 23.9922L5.65938 23.9536L5.82739 22.9668L6.72881 22.6893L6.84354 22.635L5.94909 22.1465L5.96963 21.1746L5.91076 21.1741L5.86325 21.1864L5.13122 21.8021L4.20092 21.4587L4.13397 21.4974L4.59811 22.3027L3.99072 23.1225Z\" fill=\"#4F260F\"/><path d=\"M6.24332 25.9881L7.29541 25.7385L8.01552 26.4136L8.07027 26.359L7.97719 25.3623L8.77607 24.861L8.87283 24.7788L7.88236 24.5385L7.6507 23.5944L7.59365 23.6091L7.55101 23.6333L7.00323 24.4175L6.01578 24.3266L5.96112 24.3812L6.61795 25.039L6.24332 25.9881Z\" fill=\"#4F260F\"/><path d=\"M9.16088 28.173L10.1125 27.6597L10.9829 28.1254L11.0215 28.0584L10.6736 27.1198L11.3156 26.4288L11.3878 26.3244L10.3689 26.3486L9.9007 25.4966L9.84953 25.5256L9.81449 25.56L9.48837 26.4592L8.51111 26.6269L8.47241 26.694L9.27707 27.1592L9.16088 28.173Z\" fill=\"#4F260F\"/><path d=\"M12.5445 29.5284L13.3309 28.7862L14.292 29.0108L14.312 28.936L13.7332 28.1194L14.1743 27.2858L14.217 27.1664L13.2392 27.4534L12.5664 26.7517L12.5244 26.7928L12.4996 26.8351L12.4173 27.7882L11.5167 28.2032L11.4966 28.2779L12.3943 28.5191L12.5445 29.5284Z\" fill=\"#4F260F\"/><path d=\"M16.1637 29.9617L16.7312 29.0413L17.7177 29.0095V28.9322L16.9471 28.2932L17.1575 27.3738L17.1679 27.2474L16.2976 27.7777L15.4661 27.274L15.4362 27.3247L15.4232 27.372L15.5904 28.3138L14.8278 28.9478V29.0251L15.7574 29.0257L16.1637 29.9617Z\" fill=\"#4F260F\"/><path d=\"M19.7716 29.4436L20.0815 28.4078L21.0262 28.1216L21.0062 28.047L20.0965 27.6292L20.0618 26.6867L20.039 26.5618L19.3357 27.2995L18.4022 27.028L18.3865 27.0848L18.3861 27.1338L18.7913 28.0003L18.2189 28.8099L18.2389 28.8847L19.1369 28.6447L19.7716 29.4436Z\" fill=\"#4F260F\"/><path d=\"M23.1225 28.0095L23.1538 26.9286L23.9922 26.4078L23.9536 26.3408L22.9668 26.1727L22.6893 25.2713L22.635 25.1566L22.1465 26.0511L21.1746 26.0306L21.1741 26.0894L21.1864 26.1368L21.8021 26.869L21.4587 27.7992L21.4974 27.8662L22.3027 27.402L23.1225 28.0095Z\" fill=\"#4F260F\"/><path d=\"M25.9881 25.7568L25.7385 24.7047L26.4136 23.9846L26.359 23.9299L25.3623 24.0229L24.861 23.2241L24.7788 23.1274L24.5385 24.1178L23.5944 24.3495L23.6091 24.4065L23.6333 24.4491L24.4175 24.9969L24.3266 25.9843L24.3812 26.0391L25.039 25.3823L25.9881 25.7568Z\" fill=\"#4F260F\"/><path d=\"M28.173 22.8392L27.6597 21.8876L28.1254 21.0173L28.0584 20.9786L27.1198 21.3265L26.4288 20.6846L26.3244 20.6124L26.3486 21.6312L25.4966 22.0994L25.5256 22.1507L25.56 22.1856L26.4592 22.5117L26.6269 23.4891L26.694 23.5278L27.1592 22.7231L28.173 22.8392Z\" fill=\"#4F260F\"/><path d=\"M29.5284 19.4556L28.7862 18.6693L29.0108 17.7081L28.936 17.6881L28.1194 18.267L27.2858 17.8258L27.1664 17.7831L27.4534 18.761L26.7517 19.4338L26.7928 19.4757L26.8351 19.5006L27.7882 19.5829L28.2032 20.4835L28.2779 20.5035L28.5191 19.6058L29.5284 19.4556Z\" fill=\"#4F260F\"/><path d=\"M29.9617 15.8365L29.0413 15.269L29.0095 14.2825H28.9322L28.2932 15.0531L27.3738 14.8427L27.2474 14.8323L27.7777 15.7025L27.274 16.534L27.3247 16.5639L27.372 16.577L28.3138 16.4098L28.9478 17.1723H29.0251L29.0257 16.2428L29.9617 15.8365Z\" fill=\"#4F260F\"/><path d=\"M29.4436 12.2286L28.4078 11.9186L28.1216 10.9739L28.047 10.994L27.6292 11.9036L26.6867 11.9384L26.5618 11.961L27.2995 12.6644L27.028 13.5979L27.0848 13.6137L27.1338 13.614L28.0003 13.2088L28.8099 13.7812L28.8847 13.7612L28.6447 12.8632L29.4436 12.2286Z\" fill=\"#4F260F\"/><path d=\"M28.0095 8.87757L26.9286 8.8463L26.4078 8.00789L26.3408 8.04659L26.1727 9.0333L25.2713 9.31081L25.1566 9.3651L26.0511 9.85355L26.0306 10.8255L26.0894 10.826L26.1368 10.8138L26.869 10.198L27.7992 10.5414L27.8662 10.5028L27.402 9.69746L28.0095 8.87757Z\" fill=\"#4F260F\"/><path d=\"M25.7568 6.012L24.7047 6.26155L23.9846 5.58647L23.9299 5.64122L24.0229 6.63783L23.2241 7.13921L23.1274 7.22129L24.1178 7.46166L24.3495 8.40582L24.4065 8.39105L24.4491 8.36684L24.9969 7.58263L25.9843 7.67361L26.039 7.61885L25.3823 6.9612L25.7568 6.012Z\" fill=\"#4F260F\"/><path d=\"M22.8392 3.82711L21.8876 4.3405L21.0173 3.87479L20.9786 3.94174L21.3265 4.8804L20.6846 5.57143L20.6124 5.6758L21.6312 5.65158L22.0994 6.50357L22.1507 6.47459L22.1856 6.4402L22.5117 5.54089L23.4891 5.37315L23.5278 5.3062L22.7231 4.84087L22.8392 3.82711Z\" fill=\"#4F260F\"/><path d=\"M19.4556 2.47182L18.6693 3.21393L17.7081 2.98943L17.6881 3.06408L18.267 3.88066L17.8258 4.71431L17.7831 4.83381L18.761 4.54675L19.4338 5.24852L19.4757 5.20725L19.5006 5.16497L19.5829 4.21192L20.4835 3.79702L20.5035 3.72228L19.6058 3.48108L19.4556 2.47182Z\" fill=\"#4F260F\"/><path d=\"M15.0531 3.62956L14.2825 2.99062L15.269 2.88139L15.7371 1.96099L16.1434 2.89698L17.1723 2.97503L16.3611 3.6302L16.5639 4.67542L15.7025 4.14506L14.8323 4.67542L15.0531 3.62956ZM11.9411 5.36352L12.6444 4.62599L13.6137 4.91543L13.1472 3.95834L13.7612 3.11553L12.7472 3.30647L12.1125 2.50749L11.8986 3.51768L10.974 3.87846L11.8836 4.2962L11.9411 5.36352ZM8.99467 5.76035L9.32648 6.7765L9.81492 5.88205L10.826 5.91076L10.1279 5.10701L10.5028 4.13397L9.57272 4.58087L8.75283 3.97338L8.80767 5.00448L8.00787 5.59234L8.99467 5.76035ZM6.58315 7.92241L7.16661 8.81805L7.40689 7.82768L8.39103 7.59363L7.5086 6.99798L7.61893 5.96111L6.83618 6.63352L5.88708 6.25898L6.20696 7.24073L5.58663 8.0155L6.58315 7.92241ZM3.87477 10.9828L4.81333 10.6349L5.60874 11.349L5.58452 10.3301L6.47457 9.84933L5.46796 9.50239L5.30618 8.47231L4.72419 9.32439L3.71043 9.20828L4.27353 10.0738L3.87477 10.9828ZM2.98941 14.2919L3.80599 13.7131L4.75913 14.1969L4.47208 13.219L5.20732 12.5243L4.14523 12.4497L3.72235 11.4965L3.38073 12.4702L2.37146 12.6204L3.13935 13.3107L2.98941 14.2919ZM2.99069 17.7176L3.62963 16.947L4.67549 17.1678L4.14514 16.2976L4.67549 15.4362L3.63028 15.639L2.9751 14.8278L2.89705 15.8567L1.96106 16.263L2.88146 16.7311L2.99069 17.7176ZM5.36359 20.059L4.62606 19.3557L4.9155 18.3864L3.95841 18.8529L3.1156 18.2389L3.30654 19.2529L2.50756 19.8876L3.51775 20.1015L3.87853 21.0261L4.29627 20.1164L5.36359 20.059ZM5.88212 22.1852L5.91083 21.174L5.10708 21.8722L4.13404 21.4973L4.58094 22.4274L3.97345 23.2472L5.00455 23.1924L5.59241 23.9922L5.76042 23.0054L6.77657 22.6736L5.88212 22.1852ZM8.81813 24.8335L7.82775 24.5932L7.59371 23.609L6.99805 24.4915L5.96118 24.3811L6.63359 25.1639L6.25905 26.113L7.24081 25.7931L8.01557 26.4134L7.92249 25.4168L8.81813 24.8335ZM10.3303 26.4156L9.8495 25.5255L9.50256 26.5321L8.47247 26.6939L9.32455 27.2759L9.20844 28.2896L10.074 27.7265L10.983 28.1252L10.6351 27.1866L11.3492 26.3912L10.3303 26.4156ZM14.197 27.241L13.2191 27.5281L12.5244 26.7928L12.4498 27.8549L11.4966 28.2778L12.4703 28.6194L12.6205 29.6287L13.3108 28.8608L14.292 29.0107L13.7132 28.1941L14.197 27.241ZM17.1679 27.3247L16.2976 27.855L15.4363 27.3247L15.6391 28.3699L14.8279 29.0251L15.8568 29.1031L16.2631 30.0391L16.7312 29.1187L17.7177 29.0095L16.9471 28.3705L17.1679 27.3247ZM20.0591 26.6366L19.3558 27.3741L18.3865 27.0847L18.853 28.0418L18.239 28.8846L19.253 28.6936L19.8877 29.4926L20.1016 28.4824L21.0262 28.1216L20.1165 27.7039L20.0591 26.6366ZM23.0055 26.2397L22.6737 25.2236L22.1852 26.118L21.1741 26.0893L21.8723 26.8931L21.4974 27.8661L22.4274 27.4192L23.2473 28.0267L23.1925 26.9956L23.9923 26.4078L23.0055 26.2397ZM25.417 24.0777L24.8336 23.182L24.5933 24.1724L23.6091 24.4065L24.4916 25.0021L24.3812 26.039L25.164 25.3666L26.1131 25.7411L25.7932 24.7594L26.4135 23.9846L25.417 24.0777ZM28.1254 21.0173L27.1868 21.3652L26.3914 20.6511L26.4156 21.67L25.5256 22.1508L26.5322 22.4977L26.694 23.5278L27.276 22.6757L28.2897 22.7918L27.7266 21.9263L28.1254 21.0173ZM29.0108 17.7081L28.1942 18.287L27.241 17.8032L27.5281 18.7811L26.7928 19.4758L27.8549 19.5504L28.2778 20.5036L28.6194 19.5299L29.6287 19.3797L28.8608 18.6894L29.0108 17.7081ZM28.3699 16.3611L29.0251 17.1723L29.1031 16.1434L30.0391 15.7371L29.1187 15.269L29.0095 14.2825L28.3705 15.0531L27.3247 14.8323L27.855 15.7025L27.3247 16.5639L28.3699 16.3611ZM26.6366 11.9411L27.3741 12.6444L27.0847 13.6137L28.0418 13.1472L28.8846 13.7612L28.6936 12.7472L29.4926 12.1125L28.4824 11.8986L28.1216 10.974L27.7039 11.8836L26.6366 11.9411ZM26.118 9.81494L26.0893 10.826L26.8931 10.1279L27.8661 10.5028L27.4192 9.57274L28.0267 8.75285L26.9956 8.80769L26.4078 8.00789L26.2397 8.99469L25.2236 9.3265L26.118 9.81494ZM23.182 7.16663L24.1724 7.40691L24.4065 8.39105L25.0021 7.50862L26.039 7.61895L25.3666 6.8362L25.7411 5.8871L24.7594 6.20698L23.9846 5.58665L24.0777 6.58327L23.182 7.16663ZM21.6699 5.58454L22.1507 6.47459L22.4976 5.46798L23.5277 5.3062L22.6756 4.72421L22.7917 3.71045L21.9262 4.27355L21.0172 3.87489L21.3651 4.81345L20.651 5.60885L21.6699 5.58454ZM18.781 4.47201L19.4757 5.20725L19.5503 4.14516L20.5035 3.72228L19.5298 3.38066L19.3796 2.37139L18.6893 3.13928L17.7081 2.98943L18.2869 3.80601L17.8031 4.75915L18.781 4.47201Z\" fill=\"url(#emcd-coin-lky-7)\" stroke-width=\"0.009171\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-8)\"/><mask id=\"emcd-coin-lky-0\" style=\"mask-type:luminance\" maskUnits=\"userSpaceOnUse\" x=\"5\" y=\"5\" width=\"22\" height=\"22\"><path d=\"M16 26.3607C21.7221 26.3607 26.3607 21.7221 26.3607 16C26.3607 10.278 21.7221 5.63939 16 5.63939C10.278 5.63939 5.6394 10.278 5.6394 16C5.6394 21.7221 10.278 26.3607 16 26.3607Z\" fill=\"white\"/></mask><g mask=\"url(#emcd-coin-lky-0)\"><path d=\"M9.49542 13.7718L9.90307 9.42854H14.6589L13.9299 13.6115L9.49542 13.7718Z\" fill=\"url(#emcd-coin-lky-9)\" stroke-width=\"0.036684\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-10)\"/><path d=\"M8.46283 11.6767L8.75428 7.45979L9.91524 9.42844L9.49548 13.7717L8.46283 11.6767Z\" fill=\"url(#emcd-coin-lky-11)\" stroke-width=\"0.036684\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-12)\"/><path d=\"M9.91517 9.42853L8.75421 7.45989L13.1384 7.62753L14.6589 9.42853H9.91517Z\" fill=\"url(#emcd-coin-lky-13)\" stroke-width=\"0.036684\" stroke-miterlimit=\"10\" stroke=\"#FACC6E\"/><path d=\"M12.8842 10.9338L13.0116 10.4418C12.8793 10.3671 12.4628 10.1479 12.0493 10.1934C11.2504 10.2813 11.0941 11.2874 11.4762 11.6166C11.7128 11.8204 11.8536 11.8268 12.1557 11.9908C12.386 12.1159 12.4801 12.1553 12.4845 12.3226C12.488 12.4568 12.3888 12.5427 12.302 12.5966C12.0592 12.7472 11.6824 12.5542 11.6207 12.5239C11.5553 12.4918 11.4685 12.4481 11.4403 12.3769C11.4113 12.3036 11.4627 12.2466 11.4774 12.2316C11.4467 12.2083 11.416 12.185 11.3853 12.1617C11.3312 12.3564 11.277 12.5511 11.2229 12.7458C11.3283 12.801 11.5405 12.8986 11.8089 12.9277C12.2193 12.9723 12.4707 12.8223 12.5548 12.7774C12.754 12.6712 12.937 12.3898 12.9789 12.1686C13.0077 12.0164 12.9794 11.8324 12.8466 11.6481C12.69 11.4307 12.4802 11.3159 12.2901 11.2269C12.0358 11.1077 11.8565 11.0677 11.8006 11.0174C11.6479 10.8806 11.7594 10.7381 11.905 10.6684C12.1455 10.5534 12.5683 10.6763 12.8842 10.9338Z\" fill=\"#543A14\"/><path d=\"M12.2431 9.89433L12.4609 9.93688L12.123 13.2143L11.9173 13.2288L12.2431 9.89433Z\" fill=\"#716027\"/><path d=\"M12.1713 9.85645L12.3891 9.89891L12.0512 13.1764L11.8455 13.1908L12.1713 9.85645Z\" fill=\"url(#emcd-coin-lky-14)\"/><path d=\"M12.8185 10.8818L12.9458 10.3898C12.8135 10.3151 12.397 10.0959 11.9835 10.1414C11.1846 10.2293 11.0284 11.2354 11.4104 11.5646C11.647 11.7684 11.7878 11.7748 12.0899 11.9388C12.3202 12.0639 12.4144 12.1033 12.4188 12.2706C12.4223 12.4048 12.323 12.4907 12.2363 12.5446C11.9934 12.6952 11.6167 12.5022 11.555 12.4719C11.4896 12.4398 11.4027 12.3961 11.3746 12.3249C11.3456 12.2516 11.397 12.1946 11.4116 12.1796C11.3809 12.1563 11.3503 12.133 11.3195 12.1097C11.2654 12.3044 11.2112 12.4991 11.1571 12.6938C11.2625 12.749 11.4747 12.8466 11.7432 12.8757C12.1536 12.9203 12.4049 12.7703 12.489 12.7254C12.6882 12.6192 12.8713 12.3378 12.9131 12.1166C12.9419 11.9644 12.9136 11.7804 12.7809 11.5961C12.6242 11.3787 12.4145 11.2639 12.2244 11.1749C11.97 11.0557 11.7908 11.0157 11.7348 10.9654C11.5821 10.8286 11.6936 10.6861 11.8393 10.6164C12.0797 10.5014 12.5026 10.6243 12.8185 10.8818Z\" fill=\"url(#emcd-coin-lky-15)\"/><path d=\"M12.1196 8.18334L12.0626 7.98579C11.9096 7.96268 11.4337 7.89628 11.0565 7.93297C10.3278 8.00368 10.5435 8.40289 11.0265 8.51377C11.3256 8.58237 11.4619 8.57842 11.809 8.62859C12.0735 8.66683 12.1775 8.67784 12.2423 8.74286C12.2943 8.79495 12.2309 8.83301 12.1678 8.85795C11.9912 8.92775 11.5626 8.86969 11.4929 8.86071C11.419 8.85117 11.3205 8.83805 11.268 8.81164C11.2138 8.7844 11.242 8.75983 11.2506 8.75331C11.2129 8.74561 11.1753 8.738 11.1376 8.73029C11.1566 8.80862 11.1756 8.88694 11.1946 8.96535C11.3149 8.98204 11.5523 9.01038 11.8183 9.00946C12.2251 9.00808 12.4101 8.93811 12.474 8.91683C12.6251 8.86639 12.6974 8.74827 12.6571 8.66023C12.6294 8.59961 12.5359 8.52927 12.3426 8.46342C12.1147 8.38583 11.8735 8.35071 11.6602 8.32466C11.375 8.2899 11.1897 8.28238 11.1183 8.26542C10.9233 8.2191 10.9779 8.15839 11.0912 8.12464C11.2785 8.06879 11.7256 8.0974 12.1196 8.18334Z\" fill=\"#543A14\"/><path d=\"M11.1321 7.80869L11.3547 7.81529L12.2206 9.10795L12.03 9.12299L11.1321 7.80869Z\" fill=\"#716027\"/><path d=\"M11.1321 7.74239L11.3547 7.74899L12.2206 9.04164L12.03 9.05668L11.1321 7.74239Z\" fill=\"url(#emcd-coin-lky-16)\"/><path d=\"M11.2758 7.75385L11.3924 7.80301L12.2582 9.09566L12.1738 9.06815L11.2758 7.75385Z\" fill=\"#FEE392\"/><path d=\"M12.1196 8.11234L12.0626 7.9148C11.9096 7.89169 11.4337 7.82529 11.0565 7.86197C10.3278 7.93268 10.5435 8.3319 11.0265 8.44277C11.3256 8.51137 11.4619 8.50743 11.809 8.55759C12.0735 8.59584 12.1775 8.60684 12.2423 8.67187C12.2943 8.72396 12.2309 8.76202 12.1678 8.78696C11.9912 8.85675 11.5626 8.7987 11.4929 8.78971C11.419 8.78017 11.3205 8.76706 11.268 8.74065C11.2138 8.71341 11.242 8.68883 11.2506 8.68232C11.2129 8.67462 11.1753 8.667 11.1376 8.6593C11.1566 8.73762 11.1756 8.81594 11.1946 8.89435C11.3149 8.91105 11.5523 8.93938 11.8183 8.93847C12.2251 8.93709 12.4101 8.86712 12.474 8.84584C12.6251 8.7954 12.6974 8.67728 12.6571 8.58923C12.6294 8.52861 12.5359 8.45827 12.3426 8.39243C12.1147 8.31484 11.8735 8.27971 11.6602 8.25367C11.375 8.21891 11.1897 8.21139 11.1183 8.19442C10.9233 8.14811 10.9779 8.0874 11.0912 8.05365C11.2785 7.9978 11.7256 8.02641 12.1196 8.11234Z\" fill=\"url(#emcd-coin-lky-17)\"/><path d=\"M12.535 8.54549C12.5763 8.5996 12.5831 8.7058 12.521 8.77587C12.4551 8.85033 12.3474 8.88555 12.2972 8.89518L12.474 8.84593C12.6252 8.79549 12.6974 8.67737 12.6572 8.58933C12.6133 8.49312 12.5001 8.4182 12.3427 8.375C12.1422 8.31988 11.8391 8.27861 11.8579 8.28311C12.0342 8.3252 12.4068 8.3772 12.535 8.54549Z\" fill=\"#FEE392\"/><path d=\"M9.30955 9.92342L9.3609 9.50421C9.32431 9.42791 9.20885 9.20175 9.0866 9.20717C8.85054 9.21762 8.77598 10.0836 8.87833 10.4031C8.9417 10.6009 8.98269 10.6181 9.06633 10.7866C9.13007 10.915 9.15648 10.9573 9.153 11.1038C9.15015 11.2213 9.1187 11.2881 9.09183 11.328C9.01653 11.4395 8.91189 11.2395 8.89465 11.2079C8.8764 11.1744 8.85228 11.1289 8.84614 11.0645C8.83972 10.998 8.85641 10.9524 8.86118 10.9405C8.85283 10.9175 8.84458 10.8946 8.83623 10.8718C8.81486 11.0374 8.7934 11.2029 8.77203 11.3686C8.80129 11.4255 8.86053 11.5284 8.93821 11.5762C9.05688 11.6493 9.13475 11.5391 9.16061 11.5069C9.22187 11.4307 9.2835 11.1999 9.30203 11.0102C9.31477 10.8796 9.31184 10.7165 9.27827 10.5445C9.23865 10.3415 9.1806 10.2238 9.12759 10.1301C9.05661 10.0049 9.00534 9.95497 8.9904 9.90646C8.94968 9.77421 8.98636 9.65893 9.03093 9.61023C9.10457 9.52971 9.22462 9.67214 9.30955 9.92342Z\" fill=\"#543A14\"/><path d=\"M9.15182 8.96192L9.21427 9.01713L9.02177 11.8527L8.96124 11.8483L9.15182 8.96192Z\" fill=\"#716027\"/><path d=\"M9.13188 8.92276L9.19434 8.97806L9.00184 11.8136L8.94122 11.8092L9.13188 8.92276Z\" fill=\"#75461C\"/><path d=\"M9.29185 9.87242L9.3432 9.45321C9.30661 9.37691 9.19115 9.15075 9.0689 9.15616C8.83284 9.16662 8.75828 10.0326 8.86063 10.3521C8.924 10.5499 8.96499 10.5671 9.04863 10.7356C9.11237 10.864 9.13878 10.9063 9.1353 11.0528C9.13245 11.1703 9.101 11.2372 9.07413 11.277C8.99883 11.3885 8.89419 11.1885 8.87695 11.1569C8.8587 11.1234 8.83458 11.0779 8.82844 11.0135C8.82202 10.947 8.83871 10.9014 8.84348 10.8895C8.83513 10.8666 8.82688 10.8436 8.81853 10.8208C8.79716 10.9864 8.7757 11.152 8.75433 11.3176C8.78359 11.3745 8.84283 11.4774 8.92051 11.5252C9.03919 11.5983 9.11705 11.4881 9.14291 11.4559C9.20417 11.3797 9.2658 11.1489 9.28433 10.9592C9.29707 10.8286 9.29414 10.6655 9.26057 10.4935C9.22095 10.2905 9.1629 10.1728 9.10989 10.0791C9.03891 9.95395 8.98764 9.90397 8.9727 9.85545C8.93198 9.72321 8.96866 9.60793 9.01323 9.55923C9.08687 9.47871 9.20692 9.62113 9.29185 9.87242Z\" fill=\"#A57630\"/><path d=\"M9.7556 9.42854L9.44415 13.3097L9.86345 9.50044L9.7556 9.42854Z\" fill=\"#FEE583\"/><path d=\"M8.8976 9.44917C8.9141 9.45064 8.83413 9.74668 8.9396 10.158C8.96244 10.2469 9.00847 10.382 9.10239 10.6515C9.13137 10.7347 9.16585 10.8488 9.16585 10.9833C9.16585 11.1787 9.09826 11.1948 9.0878 11.2548C9.13082 11.1267 9.16567 11.0399 9.08138 10.8248C9.01379 10.6523 8.95501 10.5945 8.90292 10.4836C8.69813 10.0478 8.87458 9.44715 8.8976 9.44917Z\" fill=\"url(#emcd-coin-lky-18)\"/><path d=\"M8.76623 11.1913C8.78466 11.1758 8.71955 11.38 8.89719 11.4607C8.98028 11.4985 9.04411 11.4675 9.06777 11.4607C9.14646 11.4381 9.21872 11.2797 9.22817 11.2547C9.19277 11.3762 9.15068 11.5066 9.04218 11.5394C8.99761 11.5529 8.95616 11.5668 8.86693 11.5035C8.74578 11.4174 8.75412 11.2015 8.76623 11.1913Z\" fill=\"url(#emcd-coin-lky-19)\"/><path d=\"M9.70947 17.4758L10.6668 21.3369L14.1362 20.3063L13.126 16.4664L9.70947 17.4758Z\" fill=\"url(#emcd-coin-lky-20)\"/><path d=\"M8.75421 16.4663L9.70956 17.4757L13.1261 16.4663L12.2193 15.4062L8.75421 16.4663Z\" fill=\"url(#emcd-coin-lky-21)\"/><path d=\"M8.75415 16.4664L9.57972 20.0583L10.6668 21.3369L9.70949 17.4758L8.75415 16.4664Z\" fill=\"url(#emcd-coin-lky-22)\"/><path d=\"M12.1856 20.2927L12.3933 20.2082L11.7091 17.2914L11.507 17.3214L12.1856 20.2927Z\" fill=\"#B1742A\"/><path d=\"M12.7056 19.2222L12.8831 19.6439C12.7621 19.7398 12.3799 20.0269 11.9717 20.0722C11.1832 20.1597 10.9219 19.2754 11.2588 18.8951C11.4674 18.6595 11.604 18.6242 11.8808 18.4113C12.0918 18.249 12.1793 18.1933 12.1655 18.0398C12.1544 17.9167 12.0484 17.8592 11.958 17.8283C11.7049 17.7419 11.3585 17.9969 11.3015 18.0375C11.2413 18.0805 11.1613 18.1385 11.1416 18.2093C11.1212 18.2823 11.1775 18.3234 11.1935 18.3341C11.1661 18.3618 11.1387 18.3895 11.1113 18.4171C11.0374 18.251 10.9636 18.0848 10.8897 17.9187C10.9864 17.8463 11.1828 17.7128 11.4413 17.6299C11.8366 17.5032 12.0979 17.5872 12.1848 17.6104C12.3905 17.6654 12.5994 17.8836 12.6643 18.0765C12.7088 18.2092 12.7012 18.3828 12.5916 18.5787C12.4624 18.8097 12.2704 18.9583 12.0946 19.0794C11.8596 19.2414 11.6892 19.3155 11.64 19.373C11.506 19.5299 11.6301 19.6363 11.7796 19.6693C12.0265 19.7237 12.4255 19.5233 12.7056 19.2222Z\" fill=\"#B1742A\"/><path d=\"M12.2584 20.3957L12.4663 20.3112L11.782 17.3944L11.5798 17.4243L12.2584 20.3957Z\" fill=\"#C08B2C\"/><path d=\"M12.7785 19.3252L12.956 19.7469C12.835 19.8428 12.4528 20.1299 12.0446 20.1752C11.2561 20.2627 10.9949 19.3784 11.3317 18.998C11.5403 18.7625 11.6769 18.7272 11.9537 18.5143C12.1647 18.3519 12.2522 18.2963 12.2384 18.1428C12.2273 18.0197 12.1213 17.9622 12.0309 17.9313C11.7778 17.8449 11.4314 18.0999 11.3744 18.1405C11.3142 18.1835 11.2342 18.2415 11.2145 18.3123C11.1941 18.3853 11.2504 18.4264 11.2664 18.4371C11.239 18.4648 11.2116 18.4924 11.1842 18.5201C11.1103 18.354 11.0365 18.1878 10.9626 18.0217C11.0593 17.9493 11.2557 17.8158 11.5142 17.7329C11.9095 17.6062 12.1709 17.6902 12.2577 17.7134C12.4634 17.7684 12.6723 17.9866 12.7372 18.1794C12.7817 18.3121 12.7741 18.4858 12.6645 18.6816C12.5353 18.9127 12.3433 19.0613 12.1676 19.1824C11.9325 19.3443 11.7621 19.4185 11.7129 19.476C11.5789 19.6329 11.703 19.7393 11.8525 19.7723C12.0994 19.8266 12.4984 19.6263 12.7785 19.3252Z\" fill=\"#C08B2C\"/><path d=\"M9.87547 20.0231L9.93114 20.0574L9.37639 17.6973L9.31622 17.6272L9.87547 20.0231Z\" fill=\"url(#emcd-coin-lky-23)\"/><path d=\"M9.91485 19.5047L10.0198 19.8814C9.99281 19.8943 9.90577 19.9239 9.78252 19.7715C9.54435 19.4774 9.35918 18.7376 9.42109 18.622C9.45942 18.5505 9.49831 18.5873 9.56076 18.5623C9.60836 18.5433 9.62944 18.5436 9.60725 18.4295C9.58946 18.338 9.54939 18.2497 9.51729 18.1871C9.42751 18.0123 9.34809 18.0353 9.33488 18.0381C9.32085 18.0411 9.3025 18.046 9.30451 18.0869C9.30662 18.1291 9.3291 18.1834 9.33534 18.1981C9.32993 18.2051 9.32452 18.2123 9.31911 18.2193C9.27655 18.0692 9.23391 17.919 9.19135 17.7689C9.21346 17.7616 9.25977 17.7563 9.33158 17.8145C9.44136 17.9037 9.53343 18.0807 9.56351 18.1362C9.63468 18.2678 9.72592 18.5155 9.76875 18.6803C9.79819 18.7937 9.81599 18.9124 9.80424 19.0007C9.7904 19.1049 9.74721 19.1229 9.70594 19.1287C9.65073 19.1366 9.6057 19.1119 9.5969 19.1301C9.57287 19.1799 9.62441 19.3109 9.67531 19.4015C9.75941 19.5511 9.86156 19.5899 9.91485 19.5047Z\" fill=\"#B1742A\"/><path d=\"M9.91045 20.1284L9.96612 20.1627L9.41137 17.8026L9.3512 17.7324L9.91045 20.1284Z\" fill=\"#C08B2C\"/><path d=\"M9.94976 19.61L10.0547 19.9867C10.0277 19.9996 9.94068 20.0291 9.81742 19.8768C9.57925 19.5827 9.39409 18.8429 9.45599 18.7273C9.49432 18.6558 9.53321 18.6926 9.59566 18.6676C9.64326 18.6486 9.66435 18.6489 9.64216 18.5348C9.62437 18.4433 9.58429 18.355 9.55219 18.2924C9.46241 18.1175 9.38299 18.1406 9.36978 18.1434C9.35575 18.1464 9.33741 18.1513 9.33943 18.1922C9.34154 18.2344 9.364 18.2887 9.37024 18.3033C9.36483 18.3104 9.35942 18.3176 9.35401 18.3246C9.31145 18.1745 9.26881 18.0243 9.22626 17.8741C9.24836 17.8669 9.29467 17.8616 9.36648 17.9198C9.47626 18.009 9.56833 18.186 9.59842 18.2415C9.66958 18.373 9.76083 18.6208 9.80366 18.7856C9.8331 18.899 9.85089 19.0177 9.83915 19.106C9.82531 19.2102 9.78211 19.2281 9.74084 19.234C9.68563 19.2419 9.6406 19.2171 9.6318 19.2354C9.60777 19.2852 9.65931 19.4162 9.71021 19.5068C9.79431 19.6564 9.89648 19.6953 9.94976 19.61Z\" fill=\"url(#emcd-coin-lky-24)\"/><path d=\"M11.116 16.7629L11.3038 16.7051L11.0758 15.9347L10.8996 15.9753L11.116 16.7629Z\" fill=\"#DD9C4B\"/><path d=\"M11.691 16.3598L11.7911 16.4589C11.6761 16.5067 11.3145 16.6527 10.9604 16.7301C10.2763 16.8796 10.1612 16.6545 10.4954 16.4874C10.7023 16.384 10.8233 16.3521 11.0857 16.2448C11.2858 16.163 11.3674 16.1325 11.3743 16.0886C11.3799 16.0533 11.2964 16.0526 11.2229 16.0574C11.0173 16.071 10.6903 16.2018 10.6367 16.2229C10.58 16.2452 10.5047 16.2751 10.4792 16.2995C10.4528 16.3247 10.4959 16.3282 10.5082 16.329C10.4815 16.3415 10.4547 16.3542 10.4279 16.3668C10.3851 16.3283 10.3423 16.2899 10.2995 16.2515C10.391 16.2146 10.575 16.1437 10.8059 16.0784C11.159 15.9786 11.372 15.9631 11.4433 15.9564C11.6123 15.9409 11.764 15.9739 11.7958 16.0217C11.8177 16.0547 11.79 16.108 11.6725 16.1842C11.5339 16.2739 11.3517 16.3485 11.1868 16.4124C10.9662 16.4978 10.8116 16.5468 10.7626 16.5717C10.629 16.6398 10.722 16.6524 10.8456 16.639C11.0499 16.6169 11.415 16.494 11.691 16.3598Z\" fill=\"#B1742A\"/><path d=\"M11.1657 16.7826L11.3534 16.7247L11.1255 15.9543L10.9492 15.9949L11.1657 16.7826Z\" fill=\"#C08B2C\"/><path d=\"M11.7406 16.3793L11.8407 16.4785C11.7257 16.5262 11.3641 16.6722 11.01 16.7496C10.3259 16.8991 10.2108 16.674 10.545 16.507C10.7519 16.4035 10.8729 16.3716 11.1353 16.2643C11.3354 16.1825 11.417 16.1521 11.424 16.1081C11.4296 16.0728 11.346 16.0721 11.2725 16.077C11.0669 16.0905 10.7399 16.2213 10.6863 16.2424C10.6296 16.2648 10.5543 16.2947 10.5288 16.3191C10.5025 16.3442 10.5455 16.3478 10.5579 16.3485C10.5311 16.3611 10.5043 16.3737 10.4775 16.3863C10.4347 16.3479 10.3919 16.3094 10.3491 16.271C10.4406 16.2341 10.6246 16.1633 10.8555 16.098C11.2086 15.9981 11.4216 15.9826 11.4929 15.976C11.6619 15.9604 11.8136 15.9934 11.8455 16.0413C11.8673 16.0742 11.8396 16.1276 11.7221 16.2037C11.5835 16.2934 11.4013 16.368 11.2364 16.432C11.0159 16.5173 10.8612 16.5663 10.8123 16.5913C10.6786 16.6593 10.7716 16.672 10.8953 16.6586C11.0995 16.6364 11.4646 16.5136 11.7406 16.3793Z\" fill=\"url(#emcd-coin-lky-25)\"/><path d=\"M10.7839 17.2913L9.97363 17.4758L10.3062 19.2239L10.7839 19.8466V17.2913Z\" fill=\"url(#emcd-coin-lky-26)\"/><path d=\"M17.5446 14.1295L22.7338 11.8137L24.7924 19.3831L20.2678 23.1785L17.5446 14.1295Z\" fill=\"url(#emcd-coin-lky-27)\"/><path d=\"M11.6262 15.1802L17.5446 14.1295L20.2678 23.1785L14.0708 22.664L11.6262 15.1802Z\" fill=\"url(#emcd-coin-lky-28)\"/><path d=\"M16.4939 13.1217L22.7339 11.8137L17.5446 14.1296L11.6263 15.1803L16.4939 13.1217Z\" fill=\"url(#emcd-coin-lky-29)\"/><path d=\"M23.7201 15.4405C23.7201 15.6949 23.5594 15.9308 23.0174 16.2044C21.14 17.1523 19.9638 17.7874 19.721 18.268C19.3485 19.0056 19.6567 20.1336 20.2678 23.1785L17.5445 14.1295L22.7337 11.8137L23.7201 15.4405Z\" fill=\"url(#emcd-coin-lky-30)\"/><path d=\"M20.5748 14.17L20.858 14.0714L22.4715 19.8353L22.2374 20.0201L20.5748 14.17Z\" fill=\"#784D1E\"/><path d=\"M21.9686 15.386L21.817 14.4611C21.6148 14.4388 20.9885 14.3957 20.5282 14.7946C19.6388 15.5653 20.072 17.3755 20.7252 17.63C21.1298 17.7877 21.2999 17.6885 21.7573 17.7283C22.1061 17.7587 22.2415 17.7513 22.3494 18.0287C22.436 18.2511 22.3716 18.4727 22.3022 18.6308C22.108 19.0729 21.5445 19.0428 21.4531 19.0401C21.3561 19.0373 21.2267 19.0315 21.1498 18.934C21.0704 18.8335 21.0961 18.6979 21.1043 18.6611C21.0538 18.646 21.0032 18.6308 20.9527 18.6156C21.0083 18.9846 21.0638 19.3535 21.1195 19.7225C21.2778 19.7329 21.5883 19.7312 21.9232 19.5709C22.4351 19.3256 22.6398 18.8778 22.7116 18.737C22.8816 18.4034 22.9249 17.7882 22.8385 17.3844C22.7791 17.1065 22.6328 16.8198 22.3628 16.6141C22.0444 16.3716 21.7263 16.3424 21.4471 16.3412C21.0737 16.3397 20.8374 16.4121 20.7405 16.3716C20.4762 16.2611 20.5204 15.9348 20.6495 15.7044C20.8628 15.3238 21.4376 15.2002 21.9686 15.386Z\" fill=\"#6C481C\"/><path d=\"M22.3628 16.6142L20.6323 17.5826C20.0251 17.2798 19.6389 15.5653 20.5281 14.7946C20.7007 14.645 20.8967 14.5575 21.0848 14.5078L21.1898 15.3327C20.9531 15.388 20.756 15.514 20.6493 15.7043C20.5202 15.9347 20.476 16.2609 20.7403 16.3715C20.8372 16.412 21.0736 16.3396 21.4469 16.3411C21.7261 16.3423 22.0444 16.3716 22.3628 16.6142Z\" fill=\"#A3863F\"/><path d=\"M21.1194 19.7226C21.2807 19.733 21.5906 19.7305 21.9231 19.571C22.4137 19.3354 22.6216 18.9134 22.7115 18.737C22.8815 18.4035 22.9248 17.7883 22.8384 17.3845C22.779 17.1066 22.6327 16.8199 22.3627 16.6142C22.3281 16.5878 22.2329 16.5169 22.0926 16.455C21.827 16.3378 21.584 16.3331 21.4469 16.3413C21.6149 16.3776 22.0386 16.4295 22.345 16.7987C22.7769 17.3188 22.854 18.3287 22.3862 18.8927C21.9808 19.3815 21.6686 19.3312 21.5797 19.4086C21.4532 19.5188 21.1585 19.5895 21.1194 19.7226Z\" fill=\"url(#emcd-coin-lky-31)\"/><path d=\"M13.5662 18.9575L13.5017 18.5555L17.9846 18.3895L18.1172 18.7562L13.5662 18.9575Z\" fill=\"url(#emcd-coin-lky-32)\"/><path d=\"M14.5529 17.5506L13.8377 17.4375C13.8127 17.6934 13.7554 18.4946 14.0436 19.2281C14.6001 20.645 16.0053 20.6887 16.2258 19.9233C16.3624 19.4493 16.2929 19.1945 16.3412 18.612C16.378 18.168 16.3776 17.9892 16.5945 17.9418C16.7684 17.9038 16.9359 18.062 17.0544 18.2055C17.386 18.607 17.3411 19.3306 17.3355 19.4488C17.3295 19.5741 17.3201 19.7406 17.2423 19.8081C17.1622 19.8776 17.0591 19.7987 17.0312 19.7757C17.0176 19.8365 17.0041 19.8973 16.9904 19.958C17.2755 20.0094 17.5607 20.0609 17.8458 20.1124C17.8599 19.9097 17.8706 19.5047 17.7607 19.0148C17.5925 18.2657 17.2569 17.8487 17.1516 17.708C16.9024 17.3746 16.4323 17.1117 16.1192 17.0885C15.9038 17.0725 15.6783 17.1668 15.5101 17.4494C15.3117 17.7827 15.277 18.1872 15.2652 18.5505C15.2496 19.0363 15.296 19.3684 15.2611 19.481C15.1661 19.7881 14.9177 19.621 14.7459 19.3755C14.4623 18.97 14.3898 18.1798 14.5529 17.5506Z\" fill=\"url(#emcd-coin-lky-33)\"/><path d=\"M16.5997 17.3233C16.5665 17.2848 16.398 17.0976 16.1306 17.0873C15.9627 17.0808 15.8382 17.1473 15.7977 17.1694C15.6973 17.2241 15.6027 17.3117 15.5215 17.4482C15.4067 17.6409 15.302 17.8835 15.2653 18.5506C15.2522 18.7889 15.3275 19.5057 15.2113 19.5854C15.3127 19.4798 15.4344 19.1462 15.4704 18.9017C15.5191 18.5704 15.4936 18.2991 15.6398 17.8627C15.6512 17.8287 15.8383 17.293 16.2384 17.2415C16.3907 17.2219 16.5218 17.2793 16.5997 17.3233Z\" fill=\"url(#emcd-coin-lky-34)\"/><path d=\"M15.3262 20.1706C15.1092 20.1173 14.7795 19.8088 14.6035 19.5044C14.2005 18.8074 14.2028 18.0733 14.1969 17.4943L13.8378 17.4375C13.8128 17.6934 13.7555 18.4946 14.0437 19.2281C14.6002 20.645 16.0053 20.6887 16.2259 19.9233C16.1255 19.9857 16.015 20.34 15.3262 20.1706Z\" fill=\"url(#emcd-coin-lky-35)\"/><path d=\"M17.3133 14.2745H17.4924L19.0276 19.52L17.3133 14.2745Z\" fill=\"#FEE16E\"/><path d=\"M18.1705 17.3274L18.4015 18.4743L18.7182 19.4072L19.1376 20.1775L18.1705 17.3274Z\" fill=\"#FAF179\"/><path d=\"M22.7498 11.8137L24.7602 19.1984L24.7924 19.3831L24.5258 19.6067L24.6722 19.2942L22.7498 11.9454V11.8137Z\" fill=\"#8E5E25\"/><path d=\"M15.4525 26.2455L18.435 24.0915L20.0919 25.6104L17.9655 26.356L15.4525 26.2455Z\" fill=\"url(#emcd-coin-lky-36)\"/></g><path d=\"M16 26.3607C21.7221 26.3607 26.3607 21.7221 26.3607 16C26.3607 10.278 21.7221 5.63939 16 5.63939C10.278 5.63939 5.6394 10.278 5.6394 16C5.6394 21.7221 10.278 26.3607 16 26.3607Z\" stroke-width=\"0.137565\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-37)\"/><defs><linearGradient id=\"emcd-coin-lky-1\" x1=\"8.42587\" y1=\"1.19764\" x2=\"22.9804\" y2=\"29.642\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FDF5B6\"/><stop offset=\"0.03\" stop-color=\"#FDEB90\"/><stop offset=\"0.05\" stop-color=\"#FDE372\"/><stop offset=\"0.08\" stop-color=\"#FDDE5D\"/><stop offset=\"0.1\" stop-color=\"#FDDB50\"/><stop offset=\"0.12\" stop-color=\"#FDDA4C\"/><stop offset=\"0.15\" stop-color=\"#F9D148\"/><stop offset=\"0.25\" stop-color=\"#E8AB37\"/><stop offset=\"0.34\" stop-color=\"#DD942C\"/><stop offset=\"0.39\" stop-color=\"#DA8C29\"/><stop offset=\"0.45\" stop-color=\"#DD9129\"/><stop offset=\"0.53\" stop-color=\"#E6A02B\"/><stop offset=\"0.61\" stop-color=\"#F5B92D\"/><stop offset=\"0.64\" stop-color=\"#FDC52F\"/><stop offset=\"0.67\" stop-color=\"#FCCB42\"/><stop offset=\"0.81\" stop-color=\"#FAE28E\"/><stop offset=\"0.9\" stop-color=\"#F8F1BE\"/><stop offset=\"0.95\" stop-color=\"#F8F7D1\"/></linearGradient><linearGradient id=\"emcd-coin-lky-2\" x1=\"27.3137\" y1=\"27.3137\" x2=\"4.6863\" y2=\"4.68629\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-3\" x1=\"8.10268\" y1=\"2.99415\" x2=\"24.6853\" y2=\"30.3035\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#F7F4B6\"/><stop offset=\"0.03\" stop-color=\"#F9EA90\"/><stop offset=\"0.07\" stop-color=\"#FAE372\"/><stop offset=\"0.1\" stop-color=\"#FCDE5D\"/><stop offset=\"0.13\" stop-color=\"#FCDB50\"/><stop offset=\"0.16\" stop-color=\"#FDDA4C\"/><stop offset=\"0.2\" stop-color=\"#FCE37D\"/><stop offset=\"0.23\" stop-color=\"#FBEAA3\"/><stop offset=\"0.26\" stop-color=\"#FBEEBA\"/><stop offset=\"0.28\" stop-color=\"#FBF0C3\"/><stop offset=\"0.3\" stop-color=\"#FAEEBD\"/><stop offset=\"0.34\" stop-color=\"#FAEAAE\"/><stop offset=\"0.37\" stop-color=\"#FAE395\"/><stop offset=\"0.41\" stop-color=\"#FADA72\"/><stop offset=\"0.45\" stop-color=\"#FACE45\"/><stop offset=\"0.46\" stop-color=\"#FAC930\"/><stop offset=\"0.57\" stop-color=\"#E3A02A\"/><stop offset=\"0.63\" stop-color=\"#D98E28\"/><stop offset=\"0.78\" stop-color=\"#FFD038\"/><stop offset=\"0.89\" stop-color=\"#DB8F28\"/><stop offset=\"1\" stop-color=\"#DBB73B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-4\" x1=\"27.3137\" y1=\"27.3137\" x2=\"4.6863\" y2=\"4.68629\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-5\" x1=\"16.7145\" y1=\"7.33336\" x2=\"14.5048\" y2=\"34.14\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D6AB41\"/><stop offset=\"0.06\" stop-color=\"#E3B546\"/><stop offset=\"0.15\" stop-color=\"#F0BE4B\"/><stop offset=\"0.23\" stop-color=\"#F5C24D\"/><stop offset=\"0.33\" stop-color=\"#F6C24D\"/><stop offset=\"0.4\" stop-color=\"#F6C751\"/><stop offset=\"0.48\" stop-color=\"#F8D660\"/><stop offset=\"0.57\" stop-color=\"#FAEF77\"/><stop offset=\"0.58\" stop-color=\"#FBF179\"/><stop offset=\"0.66\" stop-color=\"#FAF28F\"/><stop offset=\"0.85\" stop-color=\"#F8F5BE\"/><stop offset=\"0.95\" stop-color=\"#F8F7D1\"/></linearGradient><linearGradient id=\"emcd-coin-lky-6\" x1=\"26.474\" y1=\"26.474\" x2=\"5.52611\" y2=\"5.52612\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-7\" x1=\"10.3171\" y1=\"3.95302\" x2=\"22.4858\" y2=\"29.7487\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.11\" stop-color=\"#FDE379\"/><stop offset=\"0.15\" stop-color=\"#FED554\"/><stop offset=\"0.17\" stop-color=\"#FFD046\"/><stop offset=\"0.22\" stop-color=\"#FDDD74\"/><stop offset=\"0.28\" stop-color=\"#FBEAA1\"/><stop offset=\"0.31\" stop-color=\"#FBEFB3\"/><stop offset=\"0.36\" stop-color=\"#F2D995\"/><stop offset=\"0.45\" stop-color=\"#E6B866\"/><stop offset=\"0.52\" stop-color=\"#DCA044\"/><stop offset=\"0.59\" stop-color=\"#D7922F\"/><stop offset=\"0.63\" stop-color=\"#D58D28\"/><stop offset=\"0.65\" stop-color=\"#DC972B\"/><stop offset=\"0.71\" stop-color=\"#EEAE31\"/><stop offset=\"0.77\" stop-color=\"#F8BC35\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-8\" x1=\"1.95024\" y1=\"16\" x2=\"30.0498\" y2=\"16\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF8BD\"/><stop offset=\"1\" stop-color=\"#6E441B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-9\" x1=\"9.21377\" y1=\"11.6002\" x2=\"14.9291\" y2=\"11.6002\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#EBAD24\"/><stop offset=\"0.07\" stop-color=\"#F1C52E\"/><stop offset=\"0.16\" stop-color=\"#F7DB38\"/><stop offset=\"0.24\" stop-color=\"#FBE93E\"/><stop offset=\"0.32\" stop-color=\"#FDEE40\"/><stop offset=\"0.55\" stop-color=\"#FDEB3F\"/><stop offset=\"0.7\" stop-color=\"#FDE23C\"/><stop offset=\"0.82\" stop-color=\"#FED439\"/><stop offset=\"0.89\" stop-color=\"#FFC936\"/></linearGradient><linearGradient id=\"emcd-coin-lky-10\" x1=\"9.47515\" y1=\"11.6006\" x2=\"14.6806\" y2=\"11.6006\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-11\" x1=\"8.46283\" y1=\"10.6157\" x2=\"9.91524\" y2=\"10.6157\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9E702A\"/><stop offset=\"0.1\" stop-color=\"#9E702A\"/><stop offset=\"0.29\" stop-color=\"#AC792C\"/><stop offset=\"0.46\" stop-color=\"#B17C2D\"/><stop offset=\"0.66\" stop-color=\"#C88F33\"/><stop offset=\"0.98\" stop-color=\"#F4B441\"/></linearGradient><linearGradient id=\"emcd-coin-lky-12\" x1=\"8.44421\" y1=\"10.6187\" x2=\"9.93413\" y2=\"10.6187\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-13\" x1=\"10.9676\" y1=\"9.72412\" x2=\"12.3374\" y2=\"7.35149\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D3A84A\"/><stop offset=\"0.07\" stop-color=\"#D0A547\"/><stop offset=\"0.48\" stop-color=\"#C2993E\"/><stop offset=\"0.85\" stop-color=\"#BE953B\"/><stop offset=\"0.94\" stop-color=\"#BE9538\"/><stop offset=\"0.99\" stop-color=\"#BF9633\"/></linearGradient><linearGradient id=\"emcd-coin-lky-14\" x1=\"11.8455\" y1=\"11.5236\" x2=\"12.3891\" y2=\"11.5236\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#F2A936\"/><stop offset=\"0.28\" stop-color=\"#F8BF43\"/><stop offset=\"0.39\" stop-color=\"#FBCD4C\"/><stop offset=\"0.5\" stop-color=\"#FDD24F\"/><stop offset=\"0.67\" stop-color=\"#FCCF4E\"/><stop offset=\"0.77\" stop-color=\"#FAC64A\"/><stop offset=\"0.86\" stop-color=\"#F8B845\"/><stop offset=\"0.91\" stop-color=\"#F6AC41\"/></linearGradient><linearGradient id=\"emcd-coin-lky-15\" x1=\"11.1571\" y1=\"11.5095\" x2=\"12.9458\" y2=\"11.5095\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#F2A936\"/><stop offset=\"0.28\" stop-color=\"#F8BF43\"/><stop offset=\"0.39\" stop-color=\"#FBCD4C\"/><stop offset=\"0.5\" stop-color=\"#FDD24F\"/><stop offset=\"0.67\" stop-color=\"#FCCF4E\"/><stop offset=\"0.77\" stop-color=\"#FAC64A\"/><stop offset=\"0.86\" stop-color=\"#F8B845\"/><stop offset=\"0.91\" stop-color=\"#F6AC41\"/></linearGradient><linearGradient id=\"emcd-coin-lky-16\" x1=\"7.52716\" y1=\"8.57104\" x2=\"8.0441\" y2=\"8.54621\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#96712D\"/><stop offset=\"0.2\" stop-color=\"#B88F41\"/><stop offset=\"0.25\" stop-color=\"#D0A54F\"/><stop offset=\"0.3\" stop-color=\"#DFB258\"/><stop offset=\"0.33\" stop-color=\"#E5B75C\"/><stop offset=\"0.37\" stop-color=\"#DEB259\"/><stop offset=\"0.46\" stop-color=\"#D2AA54\"/><stop offset=\"0.58\" stop-color=\"#CBA651\"/><stop offset=\"0.91\" stop-color=\"#CAA551\"/></linearGradient><linearGradient id=\"emcd-coin-lky-17\" x1=\"10.6769\" y1=\"7.60161\" x2=\"12.414\" y2=\"9.06723\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#96712D\"/><stop offset=\"0.2\" stop-color=\"#B88F41\"/><stop offset=\"0.25\" stop-color=\"#D0A54F\"/><stop offset=\"0.3\" stop-color=\"#DFB258\"/><stop offset=\"0.33\" stop-color=\"#E5B75C\"/><stop offset=\"0.37\" stop-color=\"#DEB259\"/><stop offset=\"0.46\" stop-color=\"#D2AA54\"/><stop offset=\"0.58\" stop-color=\"#CBA651\"/><stop offset=\"0.91\" stop-color=\"#CAA551\"/></linearGradient><linearGradient id=\"emcd-coin-lky-18\" x1=\"8.71216\" y1=\"9.74851\" x2=\"9.28425\" y2=\"10.9774\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9F702B\"/><stop offset=\"0.43\" stop-color=\"#FFDB89\"/><stop offset=\"0.47\" stop-color=\"#F8D382\"/><stop offset=\"0.67\" stop-color=\"#D3A659\"/><stop offset=\"0.78\" stop-color=\"#C5954A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-19\" x1=\"8.75972\" y1=\"11.3708\" x2=\"9.22817\" y2=\"11.3708\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9F702B\"/><stop offset=\"0.43\" stop-color=\"#FFDB89\"/><stop offset=\"0.47\" stop-color=\"#F8D382\"/><stop offset=\"0.67\" stop-color=\"#D3A659\"/><stop offset=\"0.78\" stop-color=\"#C5954A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-20\" x1=\"9.97176\" y1=\"18.0228\" x2=\"14.4288\" y2=\"20.0582\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#F18121\"/><stop offset=\"0.25\" stop-color=\"#DD9D32\"/><stop offset=\"0.35\" stop-color=\"#E3A232\"/><stop offset=\"0.61\" stop-color=\"#F1AE33\"/><stop offset=\"0.85\" stop-color=\"#F6B234\"/><stop offset=\"0.94\" stop-color=\"#F8B333\"/><stop offset=\"0.98\" stop-color=\"#FDB732\"/></linearGradient><linearGradient id=\"emcd-coin-lky-21\" x1=\"8.51577\" y1=\"16.441\" x2=\"13.3548\" y2=\"16.441\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BA772A\"/><stop offset=\"0.11\" stop-color=\"#C17829\"/><stop offset=\"0.26\" stop-color=\"#C67929\"/><stop offset=\"0.54\" stop-color=\"#C67B29\"/><stop offset=\"0.72\" stop-color=\"#C68429\"/><stop offset=\"0.85\" stop-color=\"#C7912B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-22\" x1=\"8.54551\" y1=\"19.0596\" x2=\"10.6434\" y2=\"18.7753\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D39229\"/><stop offset=\"0.03\" stop-color=\"#D6942A\"/><stop offset=\"0.18\" stop-color=\"#E49C30\"/><stop offset=\"0.32\" stop-color=\"#E99F32\"/><stop offset=\"0.51\" stop-color=\"#EAA132\"/><stop offset=\"0.63\" stop-color=\"#EEAA33\"/><stop offset=\"0.73\" stop-color=\"#F6B834\"/><stop offset=\"0.8\" stop-color=\"#FFC936\"/></linearGradient><linearGradient id=\"emcd-coin-lky-23\" x1=\"9.31622\" y1=\"18.8423\" x2=\"9.93114\" y2=\"18.8423\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#9D5D26\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.26\" stop-color=\"#B7792A\"/><stop offset=\"0.42\" stop-color=\"#A26325\"/><stop offset=\"0.58\" stop-color=\"#955522\"/><stop offset=\"0.72\" stop-color=\"#915122\"/><stop offset=\"0.82\" stop-color=\"#935322\"/><stop offset=\"0.89\" stop-color=\"#9C5C23\"/><stop offset=\"0.95\" stop-color=\"#AA6A26\"/><stop offset=\"1\" stop-color=\"#BF7F2A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-24\" x1=\"9.12262\" y1=\"18.3812\" x2=\"10.5876\" y2=\"19.987\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#9D5D26\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.26\" stop-color=\"#B7792A\"/><stop offset=\"0.42\" stop-color=\"#A26325\"/><stop offset=\"0.58\" stop-color=\"#955522\"/><stop offset=\"0.72\" stop-color=\"#915122\"/><stop offset=\"0.82\" stop-color=\"#935322\"/><stop offset=\"0.89\" stop-color=\"#9C5C23\"/><stop offset=\"0.95\" stop-color=\"#AA6A26\"/><stop offset=\"1\" stop-color=\"#BF7F2A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-25\" x1=\"10.3489\" y1=\"16.3854\" x2=\"11.8522\" y2=\"16.3854\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#8A481F\"/><stop offset=\"0.09\" stop-color=\"#9B5A23\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.52\" stop-color=\"#C1842C\"/><stop offset=\"0.85\" stop-color=\"#C5892D\"/><stop offset=\"0.91\" stop-color=\"#C5862C\"/><stop offset=\"0.95\" stop-color=\"#C77D2A\"/><stop offset=\"0.98\" stop-color=\"#C97529\"/></linearGradient><linearGradient id=\"emcd-coin-lky-26\" x1=\"9.44455\" y1=\"16.8566\" x2=\"11.5446\" y2=\"19.5414\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#E4E649\"/><stop offset=\"0.05\" stop-color=\"#E8E347\"/><stop offset=\"0.22\" stop-color=\"#F6DE44\"/><stop offset=\"0.37\" stop-color=\"#FBDC43\"/><stop offset=\"0.61\" stop-color=\"#F9D941\"/><stop offset=\"0.76\" stop-color=\"#F5D03B\"/><stop offset=\"0.88\" stop-color=\"#EEC232\"/><stop offset=\"0.99\" stop-color=\"#E4AD25\"/><stop offset=\"1\" stop-color=\"#E4AC24\"/></linearGradient><linearGradient id=\"emcd-coin-lky-27\" x1=\"29.0566\" y1=\"21.3408\" x2=\"11.5567\" y2=\"12.4362\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.12\" stop-color=\"#FDE379\"/><stop offset=\"0.2\" stop-color=\"#FED554\"/><stop offset=\"0.24\" stop-color=\"#FFD046\"/><stop offset=\"0.34\" stop-color=\"#F1B238\"/><stop offset=\"0.41\" stop-color=\"#EAA131\"/><stop offset=\"0.46\" stop-color=\"#DD972F\"/><stop offset=\"0.57\" stop-color=\"#BB7F2B\"/><stop offset=\"0.67\" stop-color=\"#956427\"/><stop offset=\"0.7\" stop-color=\"#B27E2B\"/><stop offset=\"0.73\" stop-color=\"#D29B30\"/><stop offset=\"0.76\" stop-color=\"#E9B034\"/><stop offset=\"0.79\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-28\" x1=\"26.9203\" y1=\"16.2894\" x2=\"2.59217\" y2=\"22.6967\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.11\" stop-color=\"#FDE379\"/><stop offset=\"0.13\" stop-color=\"#FED554\"/><stop offset=\"0.15\" stop-color=\"#FFD046\"/><stop offset=\"0.21\" stop-color=\"#FDCC44\"/><stop offset=\"0.26\" stop-color=\"#F9C240\"/><stop offset=\"0.31\" stop-color=\"#F1B238\"/><stop offset=\"0.34\" stop-color=\"#EAA131\"/><stop offset=\"0.39\" stop-color=\"#DD972F\"/><stop offset=\"0.47\" stop-color=\"#BB7F2B\"/><stop offset=\"0.56\" stop-color=\"#956427\"/><stop offset=\"0.6\" stop-color=\"#B27E2B\"/><stop offset=\"0.66\" stop-color=\"#D29B30\"/><stop offset=\"0.72\" stop-color=\"#E9B034\"/><stop offset=\"0.77\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-29\" x1=\"17.0938\" y1=\"17.1087\" x2=\"17.2659\" y2=\"9.90489\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.38\" stop-color=\"#FDF59F\"/><stop offset=\"0.41\" stop-color=\"#FBF28C\"/><stop offset=\"0.46\" stop-color=\"#F8F075\"/><stop offset=\"0.5\" stop-color=\"#F7EE67\"/><stop offset=\"0.54\" stop-color=\"#F7ED62\"/><stop offset=\"0.6\" stop-color=\"#F7DA53\"/><stop offset=\"0.67\" stop-color=\"#F7CF4A\"/><stop offset=\"0.74\" stop-color=\"#F8CC48\"/></linearGradient><linearGradient id=\"emcd-coin-lky-30\" x1=\"18.2611\" y1=\"18.8498\" x2=\"25.4611\" y2=\"15.8412\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.1\" stop-color=\"#FDF2AA\"/><stop offset=\"0.38\" stop-color=\"#FAEA5F\"/><stop offset=\"0.59\" stop-color=\"#FAD759\"/><stop offset=\"0.81\" stop-color=\"#FBC956\"/><stop offset=\"0.82\" stop-color=\"#F9C755\"/><stop offset=\"0.89\" stop-color=\"#F1BC4E\"/><stop offset=\"0.97\" stop-color=\"#EFB94C\"/></linearGradient><linearGradient id=\"emcd-coin-lky-31\" x1=\"21.9547\" y1=\"19.8246\" x2=\"22.1777\" y2=\"14.9145\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.12\" stop-color=\"#FDE379\"/><stop offset=\"0.2\" stop-color=\"#FED554\"/><stop offset=\"0.24\" stop-color=\"#FFD046\"/><stop offset=\"0.34\" stop-color=\"#F1B238\"/><stop offset=\"0.41\" stop-color=\"#EAA131\"/><stop offset=\"0.46\" stop-color=\"#DD972F\"/><stop offset=\"0.57\" stop-color=\"#BB7F2B\"/><stop offset=\"0.67\" stop-color=\"#956427\"/><stop offset=\"0.7\" stop-color=\"#B27E2B\"/><stop offset=\"0.73\" stop-color=\"#D29B30\"/><stop offset=\"0.76\" stop-color=\"#E9B034\"/><stop offset=\"0.79\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-32\" x1=\"13.4096\" y1=\"18.7619\" x2=\"18.0209\" y2=\"18.5629\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.02\" stop-color=\"#FFDB79\"/><stop offset=\"0.34\" stop-color=\"#AB7D2C\"/></linearGradient><linearGradient id=\"emcd-coin-lky-33\" x1=\"15.7301\" y1=\"17.201\" x2=\"15.9809\" y2=\"21.2318\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.22\" stop-color=\"#B1812C\"/><stop offset=\"0.55\" stop-color=\"#DCA646\"/><stop offset=\"0.69\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-34\" x1=\"15.8258\" y1=\"17.1728\" x2=\"16.0116\" y2=\"20.1599\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-35\" x1=\"13.6061\" y1=\"17.509\" x2=\"16.2505\" y2=\"21.1954\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.03\" stop-color=\"#C99037\"/><stop offset=\"0.21\" stop-color=\"#FFDB6D\"/><stop offset=\"0.45\" stop-color=\"#FFD471\"/><stop offset=\"0.63\" stop-color=\"#E7B557\"/><stop offset=\"0.87\" stop-color=\"#CC933A\"/><stop offset=\"0.94\" stop-color=\"#E7AC55\"/><stop offset=\"1\" stop-color=\"#F9BD67\"/></linearGradient><linearGradient id=\"emcd-coin-lky-36\" x1=\"17.3044\" y1=\"27.3766\" x2=\"18.3067\" y2=\"24.2729\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#E4E649\"/><stop offset=\"0.02\" stop-color=\"#E8E347\"/><stop offset=\"0.08\" stop-color=\"#F6DE44\"/><stop offset=\"0.14\" stop-color=\"#FBDC43\"/><stop offset=\"0.46\" stop-color=\"#FAD941\"/><stop offset=\"0.66\" stop-color=\"#FAD03D\"/><stop offset=\"0.83\" stop-color=\"#F9C235\"/><stop offset=\"0.94\" stop-color=\"#F8B42E\"/></linearGradient><linearGradient id=\"emcd-coin-lky-37\" x1=\"8.62538\" y1=\"8.62537\" x2=\"23.3748\" y2=\"23.3748\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF8BD\"/><stop offset=\"1\" stop-color=\"#6E441B\"/></linearGradient></defs>"},
  "pep": {"viewBox":"0 0 32 32","body":"<path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#208241\"/><path d=\"M16 30.7173C24.128 30.7173 30.7171 24.1282 30.7171 16.0002C30.7171 7.87216 24.128 1.28308 16 1.28308C7.87192 1.28308 1.28284 7.87216 1.28284 16.0002C1.28284 24.1282 7.87192 30.7173 16 30.7173Z\" fill=\"#269B4D\"/><path d=\"M0.999634 16C0.999634 7.71528 7.71528 0.99939 16 0.99939C24.2845 0.99939 31.0001 7.71528 31.0001 16C31.0001 24.2845 24.2845 30.9996 16 31.0001C7.71528 30.9999 0.999634 24.2845 0.999634 16ZM5.75355 5.75356C3.13076 8.3761 1.50982 11.9975 1.50933 16C1.50957 20.002 3.13076 23.6222 5.75355 26.247C8.37659 28.8688 11.9975 30.4904 16 30.4904C20.0025 30.4904 23.6229 28.869 26.2467 26.247C28.8692 23.6222 30.4904 20.002 30.4904 16C30.4904 11.9975 28.8695 8.3761 26.2467 5.75356C23.6229 3.13076 20.0025 1.50908 16 1.50908C11.9975 1.50933 8.37659 3.13076 5.75355 5.75356Z\" fill=\"#16532A\"/><path d=\"M28.8068 18.2692C28.808 15.0883 28.0153 13.0475 27.016 11.7995L27.0147 11.798C26.289 10.8999 25.4945 10.4262 24.8369 10.2267C24.7799 9.92245 24.7014 9.58759 24.5939 9.23792C24.1946 7.93628 23.3474 6.33781 21.555 5.61525C20.6438 5.252 19.7815 5.08407 18.9871 5.08185C18.9811 5.08185 18.9742 5.08136 18.9673 5.08136C18.3141 5.08136 17.7101 5.19594 17.1708 5.39769C16.8009 5.07395 16.364 4.7954 15.8568 4.59364C14.9483 4.23138 14.087 4.06419 13.2933 4.06123C13.2859 4.06123 13.2775 4.06074 13.2678 4.06074C11.4703 4.05777 10.0652 4.92652 9.30686 6.08988C9.23648 6.09506 9.16413 6.10198 9.09079 6.11087C8.14573 6.2336 7.15721 6.57512 6.37712 7.30978C6.3623 7.32163 6.34822 7.33497 6.3344 7.35053C6.04869 7.40782 5.78174 7.5024 5.53874 7.65229C5.04535 7.94739 4.74803 8.49116 4.75173 9.05839C4.75173 9.05839 4.75124 9.06679 4.75173 9.08531C4.75223 9.16532 4.75815 9.24483 4.76729 9.32262C4.74556 9.3488 4.72407 9.37473 4.70284 9.4014C4.35934 9.84614 4.14968 10.3346 4.08572 10.8191C4.07041 10.9421 4.06177 11.072 4.06177 11.2122C4.06177 11.6424 4.1445 12.2025 4.4796 12.7423C4.53911 12.8386 4.60628 12.9322 4.68061 13.0218C4.65839 13.1186 4.64678 13.2177 4.64555 13.3164C4.6448 13.3226 4.64456 13.3448 4.64678 13.3742C4.66777 13.975 5.02584 14.5023 5.56097 14.7895C5.59208 14.8697 5.62789 14.9478 5.66641 15.0236C4.92632 15.8212 4.69791 16.8008 4.69889 17.5397C4.69889 17.5446 4.69938 17.5513 4.69963 17.5589C4.70308 17.7071 4.71123 17.8489 4.72728 17.9857C4.44552 18.1943 4.22623 18.4889 4.11116 18.8411C4.04967 19.0263 4.01855 19.2201 4.01855 19.4135C4.01979 19.7743 4.12449 20.1291 4.32551 20.4307C4.29513 20.5657 4.28007 20.7008 4.28007 20.8344C4.27982 21.4451 4.58974 22.0484 5.14536 22.384C5.43256 22.5707 5.73259 22.7433 6.04424 22.9036C6.97052 25.1023 9.7131 27.5105 15.3212 27.511C15.34 27.511 15.3582 27.511 15.3767 27.5105H15.4074C16.3154 27.5105 17.2975 27.4508 18.3638 27.3224C19.9506 27.1265 22.4717 26.582 24.6841 25.2387C26.8769 23.9224 28.7915 21.6802 28.8061 18.34L28.8068 18.3371V18.2729V18.2692Z\" fill=\"#212121\"/><path d=\"M11.3911 12.9122C11.434 12.5981 11.5358 11.9462 11.9845 11.3372C12.026 11.2797 12.0749 11.2244 12.123 11.1683C12.1282 11.0824 12.1104 11.0073 12.0455 10.9421C10.2895 9.73505 7.68049 9.34611 6.50109 9.46045C5.69704 9.54046 5.19969 10.4181 5.13425 10.9493C5.06387 11.5251 5.18191 12.6208 6.49812 12.9592C8.0593 13.3609 10.8416 13.535 11.2355 13.1407C11.2933 13.0831 11.3422 13.0295 11.3869 12.9774C11.3891 12.9564 11.3884 12.9332 11.3911 12.9122Z\" fill=\"white\"/><path d=\"M10.3183 11.5335C10.3183 12.2092 9.75379 12.7559 9.05692 12.7559C8.36053 12.7559 7.79602 12.2092 7.79602 11.5335C7.79602 10.8589 8.36053 10.3109 9.05692 10.3109C9.75379 10.3109 10.3183 10.8589 10.3183 11.5335Z\" fill=\"#212121\"/><path d=\"M9.8385 11.2503C9.8385 11.4651 9.66367 11.6397 9.44858 11.6397C9.23324 11.6397 9.05865 11.4651 9.05865 11.2503C9.05865 11.0345 9.23324 10.8601 9.44858 10.8601C9.66367 10.8601 9.8385 11.0345 9.8385 11.2503Z\" fill=\"white\"/><path d=\"M21.5928 13.8178C21.5928 13.3291 20.7969 13.3017 20.2842 13.0456C19.4328 12.6206 17.9795 10.9957 14.8297 10.7759C12.3388 10.6013 12.0067 12.3895 11.9286 12.9831C11.8188 13.818 12.323 15.2528 15.5864 15.4419C18.0771 15.5874 19.5434 14.4013 20.3472 14.2442C21.1515 14.0862 21.5928 14.1492 21.5928 13.8178Z\" fill=\"white\"/><path d=\"M18.0114 13.3147C18.0114 14.1415 17.3192 14.8127 16.466 14.8127C15.6131 14.8127 14.9211 14.1413 14.9211 13.3147C14.9211 12.4875 15.6131 11.8173 16.466 11.8173C17.3192 11.8173 18.0114 12.4877 18.0114 13.3147Z\" fill=\"#212121\"/><path d=\"M17.3656 12.9786C17.3656 13.2241 17.1668 13.4234 16.922 13.4234C16.6754 13.4234 16.4766 13.2241 16.4766 12.9786C16.4766 12.7332 16.6754 12.5339 16.922 12.5339C17.1668 12.5339 17.3656 12.7332 17.3656 12.9786Z\" fill=\"white\"/><path d=\"M6.44546 8.92159C6.59881 8.90554 6.76352 8.89961 6.93934 8.89961C8.31285 8.90702 10.5067 9.31399 12.2002 10.403C12.2346 10.3331 12.2694 10.2637 12.3099 10.1995C12.3408 10.1524 12.3761 10.1091 12.4101 10.0644C11.1846 8.87739 9.74685 8.51241 7.83229 8.32473C7.61622 8.3025 7.41891 8.29238 7.2379 8.29238C6.14888 8.31608 5.81278 8.60575 5.80859 9.07643C5.80859 9.0868 5.81303 9.10137 5.81303 9.11199C6.0012 9.01444 6.21185 8.94505 6.44546 8.92159ZM24.3454 11.1535C24.2842 11.9434 24.1222 12.2385 24.0721 12.2329C24.021 12.2277 23.9935 12.0138 23.9493 11.6333C23.9032 11.2537 23.8422 10.705 23.6903 10.0523C23.536 9.40461 23.2856 8.64008 22.7978 7.95036C22.5502 7.61229 22.2447 7.2967 21.8693 7.05321C21.7728 6.99666 21.6804 6.9327 21.5762 6.88529L21.4234 6.80899L21.2628 6.74429C21.1596 6.69761 21.0354 6.66477 20.9184 6.62575C20.7991 6.59069 20.6825 6.54278 20.56 6.51611C20.117 6.39535 19.6649 6.32423 19.2142 6.29633C18.764 6.28275 18.3158 6.32399 17.8906 6.43882C17.232 6.60871 16.6351 6.97839 16.2094 7.48783C16.383 7.4587 16.5573 7.46363 16.7275 7.45153C16.8149 7.44808 16.9018 7.43993 16.9885 7.4424C17.0737 7.44758 17.1584 7.45277 17.2421 7.45795C17.4108 7.47129 17.5772 7.47425 17.7365 7.49747C17.8955 7.52414 18.0508 7.55056 18.2025 7.57599C18.2785 7.58958 18.3538 7.60316 18.4272 7.61625C18.5003 7.6323 18.5702 7.65403 18.6405 7.6728C18.7796 7.71132 18.9151 7.7491 19.0468 7.78614C19.31 7.85158 19.5404 7.95728 19.7545 8.03827C20.1869 8.19607 20.5072 8.3835 20.7302 8.50969C20.9507 8.63859 21.0643 8.72601 21.048 8.76132C21.0315 8.79688 20.8882 8.77565 20.6445 8.70971C20.399 8.64674 20.0612 8.51734 19.6283 8.41264C18.7801 8.17681 17.5686 7.89505 16.2654 8.04395C15.6701 8.10742 15.0979 8.30374 14.5973 8.60452C14.4746 8.6828 14.357 8.76824 14.2402 8.85492L14.0829 8.99642C14.6465 8.83467 15.2342 8.79293 15.8049 8.82306C16.5954 8.87862 17.3233 9.06309 17.9545 9.293C18.5872 9.51969 19.129 9.78664 19.5683 10.0331C20.4467 10.5272 20.9287 10.9223 20.8946 10.9779C20.8534 11.0461 20.303 10.7631 19.4038 10.366C18.9537 10.1667 18.4131 9.94369 17.7997 9.75132C17.1875 9.55624 16.4985 9.39844 15.7725 9.34683C15.111 9.31102 14.4388 9.3777 13.8446 9.63032C13.5503 9.75577 13.2722 9.9232 13.0458 10.1363C12.9295 10.2405 12.8324 10.3603 12.7507 10.4838C12.6993 10.5613 12.6623 10.6435 12.6346 10.7221C13.0989 10.4166 13.7199 10.2138 14.4978 10.2208C14.6176 10.2208 14.7403 10.2247 14.867 10.2343C16.5287 10.3492 17.7693 10.8433 18.6845 11.3612C19.5903 11.8748 20.2175 12.4163 20.526 12.5603C20.786 12.7189 21.3228 12.7235 21.8246 13.1258C21.9955 13.2698 22.1417 13.5432 22.1343 13.8175C22.1469 14.0168 22.0296 14.2951 21.8493 14.4245C21.6755 14.5588 21.5226 14.5927 21.3853 14.6258C21.109 14.6823 20.8238 14.7011 20.4497 14.7754C20.2341 14.805 19.6701 15.1056 18.9317 15.4066C18.1852 15.7066 17.2127 15.9955 16.0096 15.9955C16.0084 15.9955 16.0071 15.9955 16.0056 15.9955C15.8592 15.9955 15.7088 15.9916 15.5542 15.9825C13.9827 15.8899 12.9509 15.5234 12.283 14.989C11.9713 14.7426 11.7548 14.4576 11.6095 14.1677C11.5745 14.3331 11.5683 14.5122 11.5957 14.687C11.6419 15.009 11.7748 15.3244 11.9723 15.5977C12.1701 15.8704 12.4301 16.1017 12.7245 16.283C12.7941 16.3341 12.8764 16.3682 12.9514 16.4114L13.0668 16.4734L13.1912 16.5285L13.4399 16.6374C13.5241 16.6727 13.6108 16.7008 13.694 16.7327C13.8782 16.8055 14.0671 16.852 14.2496 16.9105C14.4373 16.9507 14.6188 17.0033 14.8025 17.0268C15.1673 17.0942 15.5256 17.1135 15.8669 17.1145C16.5511 17.1085 17.1692 17.0023 17.6836 16.8804C18.7102 16.6262 19.3379 16.3825 19.3715 16.4623C19.3996 16.5235 18.8329 16.8959 17.792 17.2609C17.2712 17.4367 16.622 17.5938 15.8795 17.6293C15.5093 17.6432 15.1162 17.6333 14.7161 17.5686C14.5139 17.5444 14.3143 17.4918 14.1096 17.4491C13.9098 17.3888 13.7029 17.3382 13.5044 17.2587C13.4117 17.2241 13.3189 17.1922 13.2288 17.1552L12.9603 17.0374L12.8255 16.9786L12.6919 16.9068C12.6033 16.8566 12.5102 16.8171 12.4264 16.7571C12.08 16.5433 11.7646 16.264 11.5197 15.9259C11.2732 15.5883 11.1026 15.19 11.0411 14.765C11.0077 14.5539 11.01 14.3344 11.0463 14.1158C11.0623 14.0025 11.0954 13.8891 11.1401 13.7782C11.0418 13.8047 10.9418 13.8239 10.8337 13.8452C10.5561 13.8876 10.2356 13.9039 9.8802 13.9044C8.7855 13.9029 7.37446 13.7434 6.36174 13.4841C6.14863 13.4323 5.96144 13.3589 5.79155 13.2725C5.65425 13.4691 5.8234 13.8254 6.11085 13.9679C6.20888 14.0168 6.32075 14.036 6.41804 14.0867C6.50028 14.1296 6.48472 14.163 6.53361 14.3287C6.56942 14.4467 6.61832 14.565 6.67462 14.6756C6.70722 14.7386 6.74352 14.8003 6.78747 14.8564C6.86477 14.9559 6.9428 15.053 7.0401 15.133C7.17567 15.2419 7.3305 15.3253 7.48336 15.4063C7.64215 15.4918 7.80587 15.5698 7.9733 15.637C8.06837 15.6735 8.16517 15.7069 8.26346 15.735C8.41434 15.7787 8.56942 15.8103 8.72549 15.8294C8.96577 15.8597 9.20802 15.8642 9.44978 15.8639C9.61449 15.8637 9.78192 15.8568 9.94613 15.8708C10.0138 15.876 10.0824 15.8849 10.1417 15.92C10.1432 15.9205 10.1548 15.9264 10.1548 15.9276C10.2677 15.9513 8.48274 16.8487 6.67931 15.5068C5.96984 16.1054 5.75673 16.9243 5.75475 17.5461C5.75253 17.6511 5.75994 17.7503 5.77154 17.8412C6.05281 17.8486 6.33803 17.9323 6.59041 18.1012C8.05084 19.0947 10.6158 19.7289 13.2149 19.7224C13.2268 19.7224 13.2399 19.7224 13.2527 19.7224C13.2641 19.7224 13.2678 19.7224 13.2683 19.7224C15.1238 19.7227 17.0075 19.4214 18.5423 18.8529C19.4468 18.5203 20.3393 18.0817 20.9944 17.4866C21.2542 17.2532 21.5179 16.97 21.8679 16.708C22.2143 16.447 22.6726 16.2193 23.2285 16.1733C23.2994 16.1664 23.3688 16.164 23.4362 16.164C23.9698 16.1608 24.4566 16.3613 24.8045 16.6808C25.1549 16.9996 25.3745 17.4192 25.4742 17.8629C25.51 18.0227 25.5246 18.1837 25.5246 18.342C25.5246 18.3699 25.5224 18.3976 25.5214 18.4247C25.5239 18.4665 25.5246 18.5089 25.5246 18.5499C25.5209 19.0505 25.3848 19.5276 25.1255 19.9276C23.999 21.6296 22.1983 22.7384 20.201 23.4589C18.1923 24.1775 15.9271 24.5141 13.6868 24.5161C11.5772 24.5089 9.48929 24.2124 7.64585 23.5738C8.78081 25.0616 11.0991 26.4793 15.4387 26.486C16.301 26.486 17.2433 26.4292 18.2726 26.3047C19.7567 26.1257 22.1676 25.5923 24.1817 24.364C26.198 23.1283 27.8086 21.2397 27.812 18.2729C27.8098 12.6598 25.2547 11.3204 24.3454 11.1535ZM12.7149 9.73033C12.8149 9.63921 12.9216 9.55698 13.0317 9.48141C13.0423 9.45894 13.0492 9.43326 13.0616 9.41227C13.106 9.33621 13.1406 9.25003 13.1947 9.18162L13.3461 8.96703C13.4001 8.90085 13.4592 8.83813 13.516 8.77343L13.6026 8.67736L13.6975 8.59192L13.8888 8.42054C14.0244 8.31905 14.1625 8.21904 14.3049 8.12767C14.5828 7.96024 14.8779 7.82516 15.1821 7.71996C15.2347 7.61131 15.2989 7.49475 15.3184 7.4624C15.5661 7.05346 15.893 6.69465 16.2728 6.40943C16.3684 6.33732 16.4679 6.27089 16.5694 6.20842C16.2699 5.94024 15.9224 5.71132 15.5098 5.54611C14.6983 5.22311 13.9607 5.0863 13.3051 5.0863C11.8466 5.08754 10.7862 5.76095 10.2079 6.62995C12.0007 6.92653 12.4064 7.3772 12.3788 7.44116C12.3464 7.5187 11.9898 7.4303 11.4248 7.32683C10.8606 7.22904 10.0753 7.13199 9.22802 7.23324C8.61634 7.31053 8.01627 7.51204 7.52139 7.84664C7.63573 7.85232 7.75376 7.86047 7.87724 7.87233C9.80982 8.05951 11.3895 8.44919 12.7149 9.73033Z\" fill=\"#269B4D\"/><path d=\"M24.8428 18.0049C24.6865 17.3046 24.1334 16.7455 23.2888 16.8194C22.4455 16.8942 21.9973 17.456 21.4318 17.9682C20.6791 18.649 19.7131 19.1137 18.7693 19.4619C17.1409 20.0635 15.1881 20.3729 13.2592 20.3722C10.5428 20.3788 7.87285 19.7459 6.22968 18.6396C5.81284 18.3608 5.24882 18.4744 4.97076 18.8915C4.77321 19.1881 4.77642 19.5572 4.94311 19.8469C6.61912 20.9428 9.86297 21.9479 13.3582 21.9449C16.7142 21.9449 20.2939 21.032 23.0199 18.4643C23.1244 18.3657 23.2881 18.3709 23.3866 18.4746C23.4847 18.5793 23.4792 18.7433 23.3748 18.8421C20.524 21.5256 16.8043 22.4633 13.3595 22.4633H13.358C10.0546 22.4603 7.00534 21.6096 5.13227 20.564C4.99546 20.949 5.1298 21.3908 5.48614 21.6247C7.61998 23.0204 10.629 23.6528 13.6901 23.6605C15.8637 23.659 18.0615 23.3296 19.984 22.6418C21.9008 21.9506 23.5706 20.9026 24.5855 19.3636C24.8206 19.007 24.9429 18.4561 24.8428 18.0049Z\" fill=\"#C07A4E\"/>"},
};
// @icons:end

/** Icon — иконка DS по имени (`icons/svg/<name>.svg`, реестр — scripts/icons-code.mjs). size: sm 16 · md 20 · lg 24 · xl 32 (`icon/size/*`); цвет — currentColor.
 *  label — смысловая иконка (role=img + aria-label); без label — декоративная (aria-hidden). Имени нет в реестре — пустой квадрат того же размера. */
function Icon({ name, size = 'md', label, className, ...rest }) {
  const ic = ICONS[name];
  return h('svg', { className: cx('emcd-icon', size !== 'md' && 'emcd-icon--' + size, className), viewBox: ic ? ic.viewBox : '0 0 20 20', fill: 'none',
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, focusable: 'false', 'data-icon': name,
    dangerouslySetInnerHTML: { __html: ic ? ic.body : '' }, ...rest });
}
// Слот иконки: строка — имя иконки DS, иначе — узел как есть
const icon = (x, k) => (typeof x === 'string' ? h(Icon, { key: k, name: x }) : x);

const COIN_ALIAS = { bitcoin: 'btc', kaspa: 'kas', litecoin: 'ltc', dogecoin: 'doge', tether: 'usdt' };
const coinKey = (c) => { const k = String(c ?? '').trim().toLowerCase().replace(/^[a-z]+-([a-z0-9]+)$/, '$1'); return COIN_ALIAS[k] || k; };
function CoinGlyph({ coin }) {
  const s = COINS[coinKey(coin)];
  if (s) return h('svg', { className: 'emcd-coin__glyph', viewBox: s.viewBox, 'aria-hidden': true, focusable: 'false', dangerouslySetInnerHTML: { __html: s.body } });
  // Монеты нет в Symbols — нейтральный круг с первой буквой тикера
  return h('span', { className: 'emcd-coin__glyph emcd-coin__fallback', 'aria-hidden': true }, (String(coin ?? '?').trim()[0] || '?').toUpperCase());
}
/** Coin — монета из Symbols (`symbol/coin/*`). coin — тикер (btc, kas, ltc, doge) или имя файла (bitcoin-btc); нет в Symbols — нейтральный круг с буквой.
 *  size: xs 16 · s 20 · m 24 · l 32 · xl 40 (`size/media/*`). network + networkCoin — монета сети в правом нижнем углу (не у XS). Декоративна: название — текстом рядом (или label). */
function Coin({ coin = 'btc', size = 'xs', network = false, networkCoin = 'usdt', skeleton = false, label, className, ...rest }) {
  return h('span', { className: cx('emcd-coin', size !== 'xs' && 'emcd-coin--' + size, skeleton && 'emcd-coin--skeleton', className), 'data-coin': coinKey(coin),
    role: label && !skeleton ? 'img' : undefined, 'aria-label': skeleton ? undefined : label, 'aria-hidden': label && !skeleton ? undefined : true, ...rest },
  !skeleton && h(CoinGlyph, { coin }),
  !skeleton && network && size !== 'xs' && h('span', { className: 'emcd-coin__network' }, h(CoinGlyph, { coin: networkCoin })));
}

/** Avatar group (Person, 26.11) — аватары внахлёст 20 % размера. people — [{ name, src, initials }]; size: xs (20) · s (24) · m (32) · l (40);
 *  count — сколько показать (2–4, по умолчанию все до 4); showMore + more — «+N» (по умолчанию, когда людей больше count). label — имя группы («Участники, 8»). Монеты — CoinStack. */
function AvatarGroup({ people = [], size = 'xs', count, showMore, more, label, className, ...rest }) {
  pendingDefault('AvatarGroup', arguments[0], 'size', 'xs', 'm');
  const shown = people.slice(0, Math.max(1, Math.min(4, count ?? people.length)));
  const hidden = people.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('span', { className: cx('emcd-avatar-group', size !== 'xs' && 'emcd-avatar-group--' + size, className),
    role: label ? 'group' : undefined, 'aria-label': label, ...rest },
  shown.map((p, i) => h(Avatar, { key: i, size, name: p.name, src: p.src, alt: p.name || '', initials: p.initials, className: 'emcd-avatar-group__item' })),
  moreOn && h('span', { className: 'emcd-avatar-group__more', 'aria-label': label ? 'и ещё ' + hidden : undefined }, more ?? '+' + hidden));
}

const STACK_COIN = { s: 'm', m: 'l', l: 'xl' };
/** Coin stack — монеты внахлёст. coins — тикеры по значимости; size: s (монеты 24) · m (32) · l (40); count — сколько показать (2–4, по умолчанию все до 4).
 *  showMore + more — кружок «+N» со скрытыми (по умолчанию — когда монет больше count). Декоративна: список монет — текстом рядом (или label). */
function CoinStack({ coins = [], size = 's', count, showMore, more, label, className, ...rest }) {
  const shown = coins.slice(0, Math.max(1, Math.min(4, count ?? coins.length)));
  const hidden = coins.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('span', { className: cx('emcd-coin-stack', size !== 's' && 'emcd-coin-stack--' + size, className),
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, ...rest },
  shown.map((c, i) => h(Coin, { key: i, coin: c, size: STACK_COIN[size] || 'm', className: 'emcd-coin-stack__coin' })),
  moreOn && h('span', { className: 'emcd-coin-stack__more' }, more ?? '+' + hidden));
}

/** Nav item — пункт сайдбара Web: иконка 20 + подпись 16. selected — текущий раздел (aria-current="page", плашка + полоса border-accent); collapsed — только иконка, подпись в Tooltip и aria-label.
 *  counter — Counter Danger (число или true): только то, что требует действия; badge — метка справа (true + badgeLabel → Badge S, или свой узел Badge). Badge и Counter вместе не включаем. */
function NavItem({ label, children, icon: ic = 'dots-grid', href, selected = false, collapsed = false, counter = false, badge = false, badgeLabel, badgeTone = 'neutral',
  disabled, onClick, className, ...rest }) {
  const text = label ?? children;
  const name = typeof text === 'string' ? text : undefined;
  const tag = href ? 'a' : 'button';
  const badgeNode = !collapsed && !counter && badge ? (badge === true ? h(Badge, { size: 's', tone: badgeTone, label: badgeLabel, className: 'emcd-nav-item__badge' }) : badge) : null;
  const item = h(tag, { href: disabled ? undefined : href, type: tag === 'button' ? 'button' : undefined, disabled: tag === 'button' ? disabled : undefined, 'aria-disabled': tag === 'a' && disabled ? true : undefined,
    'aria-current': selected ? 'page' : undefined, 'aria-label': collapsed ? name : undefined, onClick,
    className: cx('emcd-nav-item', collapsed && 'emcd-nav-item--collapsed', className), ...rest },
  h('span', { className: 'emcd-nav-item__icon' }, icon(ic)),
  !collapsed && h('span', { className: 'emcd-nav-item__label' }, text),
  badgeNode,
  counter !== false && counter != null && h(Counter, { tone: 'danger', value: counter === true ? undefined : counter, className: 'emcd-nav-item__counter' }));
  return collapsed && name ? h(Tooltip, { text: name, placement: 'end' }, item) : item;
}

/** Key-value row — «название — значение» в сводке (dt + dd; ряд строк оборачивать в <dl class="emcd-kv-list">). label — название (Key в Figma: `key` занят в React и Vue).
 *  emphasis: default | total (итог: одна, последней, линия сверху, Medium) | muted (второстепенная); leader — точечная линия от названия к значению.
 *  skeleton — загрузка: название остаётся, значение — плашка высотой строки. */
function KeyValueRow({ emphasis = 'default', leader = false, label, value, children, skeleton = false, className, ...rest }) {
  return h('div', { className: cx('emcd-kv', emphasis !== 'default' && 'emcd-kv--' + emphasis, leader && 'emcd-kv--leader', skeleton && 'emcd-kv--skeleton', className), 'aria-busy': skeleton || undefined, ...rest },
    h('dt', { className: 'emcd-kv__key' }, h('span', { className: 'emcd-kv__key-text' }, label)),
    h('dd', { className: 'emcd-kv__value' }, skeleton ? h('span', { className: 'emcd-kv__bone', 'aria-hidden': true }) : value ?? children));
}

/** Search — поле поиска (лупа, текст, крестик «Очистить», когда введено). size: s 32 · m 40. text / placeholder — подсказка. Esc очищает.
 *  Без value — неуправляемое; onChange(value, event). Draft-набор: правила — по Input. */
const Search = React.forwardRef(function Search({ size = 'm', text, placeholder, value, defaultValue = '', onChange, onClear, clearLabel = 'Очистить', label, disabled = false, className, ...inputProps }, ref) {
  const [val, setVal] = useControllable(value, defaultValue, onChange);
  const ph = placeholder ?? text ?? 'Поиск';
  const clear = (e) => { setVal('', e); if (onClear) onClear(e); };
  return h('div', { role: 'search', className: cx('emcd-search', size === 's' && 'emcd-search--s', disabled && 'emcd-search--disabled', className) },
    h(Icon, { name: 'search', className: 'emcd-search__icon' }),
    h('input', { ref, type: 'search', className: 'emcd-search__input', value: val ?? '', placeholder: ph, 'aria-label': label ?? ph, disabled,
      onChange: (e) => setVal(e.target.value, e), onKeyDown: (e) => { if (e.key === 'Escape' && val) { e.preventDefault(); clear(e); } }, ...inputProps }),
    !!val && !disabled && h(IconButton, { type: 'link', size: 's', label: clearLabel, className: 'emcd-search__clear', icon: h(Icon, { name: 'close' }), onClick: clear }));
});

/** Select compact — компактный селектор без лейбла «на месте» («KAS ▾»): монета, сеть, валюта. Высота 36, ширина по содержимому до 200.
 *  options: [{ value, label, coin, leading, disabled }] — список (Menu listbox); без options — только кнопка (свой Menu / Sheet через onOpenChange).
 *  text — подпись (по умолчанию — выбранная опция); leading — Coin / Coin stack (по умолчанию — монета опции); label — что выбирается (доступное имя «Монета: KAS»). */
function SelectCompact({ text, label = 'Значение', options, value, defaultValue, onChange, open, defaultOpen = false, onOpenChange, leading, showLeading = true,
  disabled = false, menuSize = 'm', className, ...rest }) {
  const id = useId();
  const [cur, setCur] = useControllable(value, defaultValue ?? (options && options[0] ? options[0].value : undefined), onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [active, setActive] = React.useState(-1);
  const root = React.useRef(null);
  const btn = React.useRef(null);
  const list = options || [];
  const sel = list.find((o) => o.value === cur);
  const enabled = list.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  React.useEffect(() => {
    if (!isOpen) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [isOpen, setOpen]);
  const shownText = text ?? (sel ? sel.label : '');
  const lead = showLeading ? (leading ?? (sel && (sel.leading ?? (sel.coin ? h(Coin, { coin: sel.coin, size: 'm' }) : null)))) : null;
  const openMenu = () => { setOpen(true); const i = list.indexOf(sel); setActive(i >= 0 ? i : enabled[0] ?? -1); };
  const choose = (o) => { if (o.disabled) return; setCur(o.value); setOpen(false); if (btn.current) btn.current.focus(); };
  const onKey = (e) => {
    if (disabled) return;
    if (!isOpen) { if (['ArrowDown', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); } return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); setOpen(false); return; } // E-124 (меню открыто — проверено выше): Escape закрывает только меню, не окно
    if (!enabled.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const k = enabled.indexOf(active); const n = enabled.length; setActive(enabled[(k + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (list[active]) choose(list[active]); }
  };
  return h('div', { ref: root, className: cx('emcd-select-compact', isOpen && 'emcd-select-compact--open', className) },
    h('button', { ref: btn, type: 'button', className: 'emcd-select-compact__trigger', disabled, 'aria-haspopup': 'listbox', 'aria-expanded': !!isOpen,
      'aria-controls': options ? id + '-lb' : undefined, 'aria-label': typeof shownText === 'string' ? `${label}: ${shownText}` : label,
      'aria-activedescendant': isOpen && active >= 0 ? id + '-o' + active : undefined, onClick: () => (isOpen ? setOpen(false) : openMenu()), onKeyDown: onKey, ...rest },
    h('span', { className: 'emcd-select-compact__value' }, lead && h('span', { className: 'emcd-select-compact__leading' }, lead), h('span', { className: 'emcd-select-compact__text' }, shownText)),
    h(Icon, { name: 'chevron-down', size: 'sm', className: 'emcd-select-compact__chevron' })),
    isOpen && options && !disabled && h(Menu, { size: menuSize, role: 'listbox', id: id + '-lb', label, className: 'emcd-select-compact__menu' },
      list.map((o, i) => h(MenuItem, { key: o.value ?? i, id: id + '-o' + i, label: o.label, description: o.description, disabled: o.disabled, selected: o.value === cur,
        leading: o.leading ?? (o.coin ? h(Coin, { coin: o.coin, size: 'm' }) : undefined),
        'data-active': i === active ? '' : undefined, onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setActive(i), onClick: () => choose(o) }))));
}

// ───────── Даты (Calendar, Date range panel, Date range field): строки ISO «ГГГГ-ММ-ДД», арифметика в UTC — без часовых поясов; на входе — ISO или Date
const pad2 = (v) => String(v).padStart(2, '0');
const toISO = (d) => (d == null || d === '' ? null : typeof d === 'string' ? d.slice(0, 10) : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`);
const isoUTC = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const fromUTC = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`; };
const addDays = (s, n) => fromUTC(isoUTC(s) + n * 864e5);
const addMonths = (s, n) => {
  const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  return fromUTC(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), Math.min(d, last)));
};
const monthStart = (s) => s.slice(0, 8) + '01';
const weekday = (s) => new Date(isoUTC(s)).getUTCDay(); // 0 — воскресенье
const fmtDay = (s, locale, opt) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opt }).format(new Date(isoUTC(s)));
const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// Первый день недели по локали (CLDR, Intl.Locale weekInfo): ru — понедельник; нет данных — понедельник, кроме en-US / he / ja / pt-BR
function weekStartOf(locale) {
  try { const l = new Intl.Locale(locale); const w = (typeof l.getWeekInfo === 'function' && l.getWeekInfo()) || l.weekInfo; if (w && w.firstDay) return w.firstDay % 7; } catch (e) { /* старый движок */ }
  return /^(en-US|he|ja|pt-BR)/.test(locale) ? 0 : 1;
}
const fullDate = (s, locale) => fmtDay(s, locale, { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
const shortDate = (s, locale) => fmtDay(s, locale, { day: '2-digit', month: '2-digit', year: '2-digit' });
const normRange = (r) => (r ? { from: toISO(r.from), to: toISO(r.to) } : { from: null, to: null });

/** Date cell — ячейка дня в Calendar (вне Calendar не используется): число и одно смысловое состояние.
 *  state: default | today (обводка `border/accent`) | selected | range-start | range-middle | range-end | outside (соседний месяц); disabled — недоступен (зачёркнут, не нажимается).
 *  Hover / Pressed / Focus — из платформы. label — полная дата для озвучки («14 октября 2026»). */
const DateCell = React.forwardRef(function DateCell({ day, children, state = 'default', disabled = false, label, onClick, className, ...rest }, ref) {
  return h('button', { ref, type: 'button', className: cx('emcd-date-cell', state !== 'default' && 'emcd-date-cell--' + state, disabled && 'emcd-date-cell--disabled', className),
    'aria-label': label, 'aria-disabled': disabled || undefined, 'aria-current': state === 'today' ? 'date' : undefined,
    onClick: disabled ? undefined : onClick, ...rest }, day ?? children);
});

/** Calendar — выбор даты (mode single) или периода (mode range): шапка «Месяц ГГГГ» + стрелки, дни недели по локали (ru — с понедельника), сетка 6 × 7 из Date cell.
 *  value: single — ISO «ГГГГ-ММ-ДД» (или Date); range — { from, to }. Без value — неуправляемый (defaultValue). onChange(value) — выбрана дата или обе даты периода
 *  (Range: первый выбор — начало, второй — конец; раньше начала — меняются местами). month / defaultMonth / onMonthChange — показанный месяц (ISO).
 *  today — «сегодня» (обводка, aria-current=date); min / max / isDateDisabled(iso) — недоступные даты. Клавиатура (role=grid): стрелки — дни, PageUp / PageDown — месяцы
 *  (+ Shift — годы), Home / End — неделя, Enter / Space — выбрать, Esc — onEscape. RTL: сетка справа налево, стрелки листания отражены. plain — без своей подложки (внутри панели). */
function Calendar({ mode = 'single', value, defaultValue, onChange, month, defaultMonth, onMonthChange, today, min, max, isDateDisabled, locale = 'ru', weekStart,
  prevLabel = 'Предыдущий месяц', nextLabel = 'Следующий месяц', selectedLabel = 'выбрано', onEscape, plain = false, months = 1, label, className, ...rest }) {
  const range = mode === 'range';
  const two = Number(months) === 2;
  const [raw, setVal] = useControllable(value, defaultValue ?? (range ? { from: null, to: null } : null), onChange);
  const val = range ? normRange(raw) : toISO(raw);
  const t = toISO(today ?? new Date());
  const lo = toISO(min); const hi = toISO(max);
  const off = (d) => (lo && d < lo) || (hi && d > hi) || (isDateDisabled ? !!isDateDisabled(d) : false);
  const [view, setView] = useControllable(month == null ? undefined : monthStart(toISO(month)), monthStart((range ? val.to || val.from : val) || t), onMonthChange);
  const [anchor, setAnchor] = React.useState(null); // Range: выбрано начало, ждём конец
  const [hover, setHover] = React.useState(null);
  const [focus, setFocus] = React.useState(null);
  const grid = React.useRef(null); const moveFocus = React.useRef(false);
  const ws = weekStart ?? weekStartOf(locale);
  const first = monthStart(view);
  const shown = two ? [first, addMonths(first, 1)] : [first];
  const inView = (d) => !!d && shown.some((m) => d.slice(0, 7) === m.slice(0, 7));
  // диапазон для показа: черновик (начало + наведение) или выбранный
  let a = range ? (anchor || val.from) : null; let b = range ? (anchor ? (hover && hover !== anchor ? hover : null) : val.to) : null;
  if (a && b && b < a) [a, b] = [b, a];
  const stateOf = (d) => {
    if (range) {
      if (a && d === a) return b && b !== a ? 'range-start' : 'selected';
      if (b && d === b) return 'range-end';
      if (a && b && d > a && d < b) return 'range-middle';
    } else if (d === val) return 'selected';
    if (!inView(d)) return 'outside';
    return d === t ? 'today' : 'default';
  };
  const tab = [focus, range ? anchor || val.from : val, t].find(inView) || first;
  const go = (m) => setView(monthStart(m));
  const select = (d) => {
    if (off(d)) return;
    setFocus(d); if (!inView(d)) go(d);
    if (!range) { setVal(d); return; }
    if (!anchor) { setAnchor(d); return; }
    const [from, to] = d < anchor ? [d, anchor] : [anchor, d];
    setAnchor(null); setHover(null); setVal({ from, to });
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { if (onEscape) onEscape(e); return; }
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const f = tab; const dow = (weekday(f) - ws + 7) % 7;
    const next = { ArrowLeft: addDays(f, rtl ? 1 : -1), ArrowRight: addDays(f, rtl ? -1 : 1), ArrowUp: addDays(f, -7), ArrowDown: addDays(f, 7),
      PageUp: addMonths(f, e.shiftKey ? -12 : -1), PageDown: addMonths(f, e.shiftKey ? 12 : 1), Home: addDays(f, -dow), End: addDays(f, 6 - dow) }[e.key];
    if (!next) return;
    e.preventDefault(); moveFocus.current = true; setFocus(next); if (!inView(next)) go(next);
    if (anchor) setHover(next);
  };
  React.useEffect(() => {
    if (!moveFocus.current || !grid.current) return;
    moveFocus.current = false; const el = grid.current.querySelector(`[data-date="${tab}"]`); if (el) el.focus();
  });
  const names = Array.from({ length: 7 }, (_, i) => capital(fmtDay(addDays('2024-01-07', (ws + i) % 7), locale, { weekday: 'short' })));
  const titleOf = (m) => `${capital(fmtDay(m, locale, { month: 'long' }))} ${m.slice(0, 4)}`;
  const nav = (dir, hidden) => h(IconButton, { size: 's', type: 'tertiary', label: dir < 0 ? prevLabel : nextLabel, icon: h(Icon, { name: dir < 0 ? 'chevron-left' : 'chevron-right' }),
    className: cx('emcd-calendar__nav', hidden && 'emcd-calendar__nav--hidden'), tabIndex: hidden ? -1 : undefined, 'aria-hidden': hidden || undefined, onClick: () => go(addMonths(first, dir)) });
  // Months=2 (01.12, legacy DateRange.Panel): два месяца рядом, общая навигация — «назад» у первого, «вперёд» у второго; дни чужого месяца не показываются
  const renderMonth = (m, idx) => {
    const own = (d) => d.slice(0, 7) === m.slice(0, 7);
    const start = addDays(m, -((weekday(m) - ws + 7) % 7));
    const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    const title = titleOf(m);
    return [h('div', { key: 'h', className: 'emcd-calendar__head' }, nav(-1, two && idx === 1), h('span', { className: 'emcd-calendar__month', 'aria-live': 'polite' }, title), nav(1, two && idx === 0)),
      h('div', { key: 'g', ref: two ? undefined : grid, role: 'grid', 'aria-label': label ?? title, 'aria-multiselectable': range || undefined, className: 'emcd-calendar__grid', onKeyDown, onMouseLeave: () => setHover(null) },
        h('div', { role: 'row', className: 'emcd-calendar__row emcd-calendar__weekdays' }, names.map((nm, i) => h('span', { key: i, role: 'columnheader', className: 'emcd-calendar__weekday' }, nm))),
        Array.from({ length: 6 }, (_, w) => h('div', { key: w, role: 'row', className: 'emcd-calendar__row' }, days.slice(w * 7, w * 7 + 7).map((d) => {
          if (two && !own(d)) return h('div', { key: d, role: 'gridcell', className: 'emcd-calendar__cell' });
          const st = stateOf(d); const sel = st === 'selected' || st === 'range-start' || st === 'range-end';
          return h('div', { key: d, role: 'gridcell', 'aria-selected': sel || undefined, className: 'emcd-calendar__cell' },
            h(DateCell, { day: Number(d.slice(8)), state: st, disabled: off(d), 'data-date': d, tabIndex: d === tab ? 0 : -1,
              label: fullDate(d, locale) + (sel ? `, ${selectedLabel}` : ''), 'aria-current': d === t ? 'date' : undefined,
              onClick: () => select(d), onMouseEnter: anchor ? () => setHover(d) : undefined, onFocus: () => { if (d !== focus) setFocus(d); } }));
        }))))];
  };
  if (!two) return h('div', { className: cx('emcd-calendar', plain && 'emcd-calendar--plain', className), ...rest }, ...renderMonth(first, 0));
  return h('div', { ref: grid, className: cx('emcd-calendar-pair', plain && 'emcd-calendar-pair--plain', className), ...rest },
    shown.map((m, i) => h('div', { key: m, className: cx('emcd-calendar', 'emcd-calendar--plain') }, ...renderMonth(m, i))));
}

const DATE_PRESETS = [{ value: 'today', label: 'Сегодня', days: 1 }, { value: '7d', label: '7 дней', days: 7 }, { value: '30d', label: '30 дней', days: 30 },
  { value: 'quarter', label: 'Квартал', months: 3 }, { value: 'year', label: 'Год', months: 12 }, { value: 'custom', label: 'Свой период' }];
// Пресет → диапазон до «сегодня» включительно: days — N дней, months — N месяцев; range(today) — свой расчёт; «Свой период» — ручной выбор (null)
const presetRange = (p, t) => (p.range ? normRange(p.range(t)) : p.days ? { from: addDays(t, 1 - p.days), to: t } : p.months ? { from: addDays(addMonths(t, -p.months), 1), to: t } : null);

/** Date range panel — панель выбора периода (months: 1 — Compact и узкие места, 2 — два месяца рядом, Web; showToday — «Сегодня» Tertiary S слева в футере, onToday): слева пресеты (Menu item, выбранный с галочкой; presets=false — без них, мобильный в Sheet), справа Calendar Mode=Range, внизу «Сбросить» и «Применить».
 *  value / defaultValue / onChange({ from, to }) — период в календаре (черновик); preset / defaultPreset / onPresetChange — выбранный пресет; presetItems — [{ value, label, days | months | range(today) }].
 *  onApply({ from, to }) — «Применить» (Web — только по кнопке; applyOnSelect — сразу по второй дате, по умолчанию при presets=false); onReset — «Сбросить» (showReset); onClose — Esc.
 *  role=dialog «Период»; пресеты — listbox (↑ / ↓); календарь — grid. today / min / max / isDateDisabled / locale — как у Calendar. RTL: пресеты справа, кнопки меняются местами. */
function DateRangePanel({ presets = true, presetItems = DATE_PRESETS, preset, defaultPreset, onPresetChange, value, defaultValue, onChange, onApply, onReset, onClose, showReset = true,
  months = 1, showToday = true, todayLabel = 'Сегодня', onToday,
  applyOnSelect, resetLabel = 'Сбросить', applyLabel = 'Применить', label = 'Период', presetsLabel = 'Быстрый выбор', today, min, max, isDateDisabled, locale = 'ru', weekStart, className, ...rest }) {
  const id = useId();
  const t = toISO(today ?? new Date());
  const [raw, setRange] = useControllable(value, defaultValue ?? { from: null, to: null }, onChange);
  const r = normRange(raw);
  const match = (x) => { const p = presetItems.find((q) => { const pr = presetRange(q, t); return pr && x.from && pr.from === x.from && pr.to === x.to; }); return p ? p.value : x.from ? 'custom' : undefined; };
  const [pre, setPre] = useControllable(preset, defaultPreset ?? match(r), onPresetChange);
  const two = Number(months) === 2;
  const viewFor = (d) => monthStart(two ? addMonths(d, -1) : d); // Months=2: месяц даты — справа
  const [view, setView] = React.useState(() => viewFor(r.to || r.from || t));
  const instant = applyOnSelect ?? !presets;
  const choose = (p) => { setPre(p.value); const pr = presetRange(p, t); if (pr) { setRange(pr); setView(viewFor(pr.to)); } };
  const listKeys = (e) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); const i = presetItems.findIndex((p) => p.value === pre);
    choose(presetItems[i < 0 ? (d > 0 ? 0 : presetItems.length - 1) : (i + d + presetItems.length) % presetItems.length]);
  };
  const done = !!(r.from && r.to);
  return h('div', { role: 'dialog', 'aria-label': label, className: cx('emcd-date-panel', !presets && 'emcd-date-panel--compact', className),
    onKeyDown: (e) => { if (e.key === 'Escape' && onClose) { e.stopPropagation(); onClose(e); } }, ...rest },
  presets && h(MenuCtx.Provider, { value: { size: 'm', role: 'listbox' } },
    h('div', { role: 'listbox', 'aria-label': presetsLabel, tabIndex: 0, className: 'emcd-date-panel__presets', 'aria-activedescendant': pre != null ? `${id}-p-${pre}` : undefined, onKeyDown: listKeys },
      presetItems.map((p) => h(MenuItem, { key: p.value, id: `${id}-p-${p.value}`, label: p.label, title: typeof p.label === 'string' ? p.label : undefined, selected: p.value === pre, onClick: () => choose(p) })))),
  h('div', { className: 'emcd-date-panel__column' },
    h(Calendar, { mode: 'range', plain: true, months, value: r, onChange: (x) => { setRange(x); setPre(match(x)); if (instant && onApply) onApply(x); }, month: view, onMonthChange: setView,
      today: t, min, max, isDateDisabled, locale, weekStart }),
    h('div', { className: 'emcd-date-panel__footer' },
      // «Сегодня» (01.12, legacy): Tertiary S слева — показать текущий месяц (выбор не меняет)
      showToday && h(Button, { type: 'tertiary', size: 's', label: todayLabel, className: 'emcd-date-panel__today', onClick: (e) => { setView(viewFor(t)); if (onToday) onToday(e); } }),
      showReset && h(Button, { type: 'link', size: 's', label: resetLabel, className: 'emcd-date-panel__reset', disabled: !r.from && !r.to,
        onClick: () => { setRange({ from: null, to: null }); setPre(undefined); if (onReset) onReset(); } }),
      h(Button, { type: 'primary', size: 's', label: applyLabel, disabled: !done, onClick: () => { if (onApply) onApply(r); } }))));
}

/** Date range field — поле периода на базе Input (size: Figma / legacy DateRange.Field — l 56; без size — m, NM-21; подпись на рамке): «ДД.ММ.ГГ → ДД.ММ.ГГ» + иконка календаря. state: default | error | disabled | readonly | loading | skeleton (в disabled, readonly, loading, skeleton панель не открывается — 07.12, E-147); hint — ограничение периода до выбора, error — после.
 *  Две схемы: панель продукта — onOpen(event) по нажатию, Enter, Space или ↓ (from / to — готовые строки дат); встроенная — panel (true или props Date range panel):
 *  поповер с Date range panel, value / defaultValue / onChange({ from, to } ISO) — применённый период, open / defaultOpen / onOpenChange; формат дат — formatDate(iso) или локаль (дд.мм.гг).
 *  Esc и «Применить» закрывают панель и возвращают фокус на поле; клик вне — закрывает без применения. Не помещается в экран — поповер выравнивается по концу поля. */
function DateRangeField({ label = 'Период', from, to, placeholder = 'ДД.ММ.ГГ → ДД.ММ.ГГ', hint, error, state = 'default', labelPosition = 'on-border', onOpen,
  panel = false, value, defaultValue, onChange, open, defaultOpen = false, onOpenChange, formatDate, locale = 'ru', className, ...rest }) {
  const id = useId();
  const builtIn = !!panel;
  const [raw, setRange] = useControllable(value, defaultValue ?? { from: null, to: null }, onChange);
  const r = normRange(raw);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const fmt = (s) => (s ? (formatDate ? formatDate(s) : shortDate(s, locale)) : null);
  const f = from ?? (builtIn ? fmt(r.from) : null); const tt = to ?? (builtIn ? fmt(r.to) : null);
  const val = f || tt ? `${f || '…'} → ${tt || '…'}` : '';
  const off = ['disabled', 'skeleton', 'readonly', 'loading'].includes(state); // 07.12 E-147: Read-only и Loading тоже не открывают панель
  const root = React.useRef(null); const input = React.useRef(null); const pop = React.useRef(null);
  const shown = builtIn && isOpen && !off;
  const close = (refocus = true) => { setOpen(false); if (refocus && input.current) input.current.focus(); };
  const trigger = (e) => { if (off) return; if (onOpen) onOpen(e); if (builtIn) setOpen(!isOpen); };
  React.useEffect(() => {
    if (!shown) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) close(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  });
  // открыли — фокус в панель (пресеты или день); выходит за край экрана — по концу поля (в RTL — тоже)
  useIsoLayoutEffect(() => {
    const p = pop.current; if (!shown || !p) return;
    p.classList.remove('emcd-date-range__popover--end');
    const pr = p.getBoundingClientRect(); if (pr.right > document.documentElement.clientWidth - 8 || pr.left < 8) p.classList.add('emcd-date-range__popover--end');
    const el = p.querySelector('[role="listbox"], [role="grid"] [tabindex="0"]'); if (el) el.focus();
  }, [shown]);
  const panelProps = panel === true ? {} : panel || {};
  return h('div', { ref: root, role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-date-range', shown && 'emcd-date-range--open', className) },
    h(Input, { ref: input, label, labelPosition, state, hint, error, value: val, placeholder, readOnly: true, 'aria-haspopup': 'dialog',
      'aria-expanded': builtIn ? shown : undefined, 'aria-controls': shown ? id : undefined,
      onClick: off ? undefined : trigger,
      onKeyDown: (e) => {
        if (off) return;
        if (e.key === 'Escape' && shown) { e.preventDefault(); close(); return; }
        if ((onOpen || builtIn) && ['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); trigger(e); }
      },
      trailing: h(Icon, { name: 'calendar' }), ...rest }),
    shown && h('div', { ref: pop, className: 'emcd-date-range__popover' },
      h(DateRangePanel, { id, locale, ...panelProps, defaultValue: r,
        onApply: (x) => { setRange(x); close(); if (panelProps.onApply) panelProps.onApply(x); },
        onClose: (e) => { close(); if (panelProps.onClose) panelProps.onClose(e); } })));
}

/** Page indicator — точки карусели (2–5), текущая вытянутая. selected — номер с 1. onSelect(n) — точки кликабельны (есть свайп или стрелки), иначе декоративны. Озвучивается «Слайд 3 из 5». */
function PageIndicator({ count = 2, selected = 1, onSelect, label = 'Слайд', className, ...rest }) {
  const n = Math.max(1, Number(count) || 1);
  const cur = Math.min(n, Math.max(1, Number(selected) || 1));
  return h('div', { className: cx('emcd-page-indicator', className), role: onSelect ? 'group' : 'img', 'aria-label': `${label} ${cur} из ${n}`, ...rest },
    Array.from({ length: n }, (_, i) => (onSelect
      ? h('button', { key: i, type: 'button', className: 'emcd-page-dot', 'aria-current': i + 1 === cur ? 'true' : undefined, 'aria-label': `${label} ${i + 1} из ${n}`, onClick: (e) => onSelect(i + 1, e) })
      : h('span', { key: i, className: 'emcd-page-dot', 'aria-current': i + 1 === cur ? 'true' : undefined }))));
}

const SERIES_DASH = { 5: '4 2', 6: '2 2', 7: '6 2 2 2', 8: '1 2' };
const seriesN = (s) => Math.min(8, Math.max(1, Number(s) || 1));
/** Legend swatch (Figma Marker) — маркер серии или статуса. Умолчание = Figma Marker (03.12): Dot · Success · M — `<LegendSwatch />` = точка 8 цвета `status/success/solid`.
 *  marker: dot — точка (статусы, столбцы, области) · bar — вертикальная полоска (легенда и тултип, как legacy) · line (линии; серии 5–8 пунктиром).
 *  series 1 — `border/accent` (основная, бренд), 2–8 — `data/2…8`; tone (success | warning | danger | info | neutral) — `status/<tone>/solid`; без series и tone — success.
 *  size = Figma Size: s 6 · m 8 (по умолчанию) · l 12 (легенда и тултип графика: точка 8 в поле 12). Декоративен. */
function LegendSwatch({ marker = 'bar', series = 1, tone, size, className, ...rest }) {
  const p = arguments[0];
  pendingDefault('LegendSwatch', p, 'marker', 'bar', 'dot');
  if (p && p.series === undefined && p.tone === undefined) nextMajor('LegendSwatch.series', 'без series и tone сейчас серия 1 (border/accent), в следующем major будет tone «success» — задайте series явно.');
  if (p && p.size === undefined && !tone) nextMajor('LegendSwatch.size', 'без size сейчас поле 12 (как l), в следующем major будет «m» (8) — задайте size явно.');
  const s = seriesN(series);
  return h('span', { className: cx('emcd-legend-swatch', size && 'emcd-legend-swatch--size-' + size, marker === 'line' && 'emcd-legend-swatch--line', marker === 'bar' && 'emcd-legend-swatch--bar', tone ? 'emcd-legend-swatch--' + tone : 'emcd-legend-swatch--s' + s, className), 'aria-hidden': true, ...rest },
    marker === 'line' ? h('svg', { viewBox: '0 0 12 12', focusable: 'false' }, h('line', { x1: 0, y1: 6, x2: 12, y2: 6, strokeDasharray: SERIES_DASH[s] })) : h('span', { className: 'emcd-legend-swatch__dot' }));
}

/** Legend item — маркер серии + подпись (+ значение при showValue). selected — серия выбрана / закреплена; onClick — кнопка «скрыть / показать серию» (aria-pressed). skeleton — полоса. */
function LegendItem({ label, children, value, showValue = false, selected = false, marker = 'bar', series = 1, tone, skeleton = false, onClick, className, ...rest }) {
  if (skeleton) return h('span', { className: cx('emcd-legend-item', 'emcd-legend-item--skeleton', className), 'aria-hidden': true, ...rest }, h('span', { className: 'emcd-legend-item__bone' }));
  const text = label ?? children;
  return h(onClick ? 'button' : 'span', { type: onClick ? 'button' : undefined, 'aria-pressed': onClick ? !!selected : undefined, onClick,
    className: cx('emcd-legend-item', selected && 'emcd-legend-item--selected', onClick && 'emcd-legend-item--interactive', className), title: typeof text === 'string' ? text : undefined, ...rest },
  h(LegendSwatch, { marker, series, tone, size: tone ? 'm' : 'l' }), h('span', { className: 'emcd-legend-item__label' }, text),
  showValue && value != null && h('span', { className: 'emcd-legend-item__value' }, value));
}

/** Chart metric — показатель над графиком: подпись (text-tertiary) + крупное значение (heading-lg, display) + единица. tone: default | danger | warning | success — смысл значения.
 *  icon — true (lightning), имя иконки DS или узел: иконка слева от значения цвета тона. role=group с aria-label «Подпись: значение единица».
 *  skeleton — загрузка: подпись остаётся, строка значения — плашка той же высоты; тон не применяется. */
function ChartMetric({ tone = 'default', label, value, unit, showUnit = true, icon: ic = false, skeleton = false, className, ...rest }) {
  if (skeleton) {
    return h('div', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, 'aria-busy': true, className: cx('emcd-chart-metric', 'emcd-chart-metric--skeleton', className), ...rest },
      h('span', { className: 'emcd-chart-metric__label', title: typeof label === 'string' ? label : undefined }, label),
      h('span', { className: 'emcd-chart-metric__value-row', 'aria-hidden': true }, h('span', { className: 'emcd-chart-metric__bone' })));
  }
  const iconNode = ic === true ? h(Icon, { name: 'lightning' }) : icon(ic || null);
  const aria = typeof label === 'string' && value != null && typeof value !== 'object' ? `${label}: ${value}${showUnit && unit ? ' ' + unit : ''}` : undefined;
  return h('div', { role: 'group', 'aria-label': aria, className: cx('emcd-chart-metric', tone !== 'default' && 'emcd-chart-metric--' + tone, className), ...rest },
    h('span', { className: 'emcd-chart-metric__label', title: typeof label === 'string' ? label : undefined }, label),
    h('span', { className: 'emcd-chart-metric__value-row', 'aria-hidden': aria ? true : undefined },
      iconNode && h('span', { className: 'emcd-chart-metric__icon' }, iconNode),
      h('span', { className: 'emcd-chart-metric__value' }, value),
      showUnit && unit != null && h('span', { className: 'emcd-chart-metric__unit' }, unit)));
}

const SORT_NEXT = { none: 'descending', descending: 'ascending', ascending: 'descending' };
const SORT_ICON = { none: 'sort', descending: 'sort-line-down', ascending: 'sort-line-up' };
/** Table header cell — заголовок колонки (`th scope=col`, `aria-sort`). align: start (текст) | end (числа). sortable — кнопка сортировки: None → Descending → Ascending (onSort(sort)).
 *  sort: none | ascending | descending (без sort — неуправляемый от defaultSort). showFilter / showInfo — иконки перед / после подписи. skeleton — полоса. */
function TableHeaderCell({ align = 'start', sort, defaultSort = 'none', onSort, sortable = true, label, children, showFilter = false, showInfo = false, infoLabel = 'Пояснение', onInfo,
  selectAll = false, selectStatus = 'off', onSelectAll, selectLabel = 'Выбрать все', skeleton = false, width, className, style, ...rest }) {
  const [cur, set] = useControllable(sort, defaultSort, onSort);
  const text = label ?? children;
  const active = sortable && cur && cur !== 'none';
  // 27.11 / 01.12: стрелка — только у активной колонки (Descending / Ascending); у Sort=None иконки нет, колонка сортируется по клику на подпись
  const inner = [
    showFilter && h(Icon, { key: 'f', name: 'filter', size: 'sm', className: 'emcd-th__filter' }),
    active && h(Icon, { key: 's', name: SORT_ICON[cur], size: 'sm', className: 'emcd-th__sort' }),
    h('span', { key: 'l', className: 'emcd-th__label', title: typeof text === 'string' ? text : undefined }, text)];
  // «i» (Show info) — отдельная остановка Tab после кнопки сортировки: открывает Tooltip (onInfo / title)
  const info = showInfo && h('button', { type: 'button', className: 'emcd-th__info', 'aria-label': infoLabel, title: infoLabel, onClick: onInfo }, h(Icon, { name: 'info', size: 'sm' }));
  return h('th', { scope: 'col', 'aria-sort': sortable && !skeleton ? cur : undefined, style: width != null ? { width, ...style } : style,
    className: cx('emcd-th', align === 'end' && 'emcd-th--end', active && 'emcd-th--sorted', skeleton && 'emcd-th--skeleton', className), ...rest },
  skeleton ? h('span', { className: 'emcd-th__bone', 'aria-hidden': true })
    : h('span', { className: 'emcd-th__row' },
      selectAll && h(Checkbox, { status: selectStatus, onChange: onSelectAll, label: selectLabel, className: 'emcd-th__select' }),
      sortable ? h('button', { type: 'button', className: 'emcd-th__button', onClick: (e) => set(SORT_NEXT[cur] || 'descending', e) }, ...inner)
        : h('span', { className: 'emcd-th__content' }, ...inner),
      info));
}

/** Table cell — ячейка (`td`). align: start | end (числа, суммы, действия). Содержимое — children (атом DS: Coin, Amount, Status, Icon button…) или primary + secondary (две строки текста).
 *  skeleton — одна полоса; disabled — текст text-disabled (атомы гасить их disabled). */
function TableCell({ align = 'start', primary, secondary, children, content, skeleton = false, disabled = false, className, ...rest }) {
  const slot = children ?? content;
  const body = skeleton ? h('span', { className: 'emcd-td__bone', 'aria-hidden': true })
    : slot != null ? slot
      : [h('span', { key: 'p', className: 'emcd-td__primary', title: typeof primary === 'string' ? primary : undefined }, primary),
        secondary != null && h('span', { key: 's', className: 'emcd-td__secondary', title: typeof secondary === 'string' ? secondary : undefined }, secondary)];
  return h('td', { className: cx('emcd-td', align === 'end' && 'emcd-td--end', skeleton && 'emcd-td--skeleton', disabled && 'emcd-td--disabled', className), 'aria-busy': skeleton || undefined, ...rest },
    h('div', { className: 'emcd-td__content' }, body));
}

/** Table row — строка (`tr`) из Table cell. density: compact 48 | regular 64 (одна на таблицу). selected — accent-subtle. onClick — строка открывает детали: Hover / Pressed, Tab + Enter. */
function TableRow({ density = 'compact', selected = false, onClick, children, className, ...rest }) {
  return h('tr', { className: cx('emcd-tr', density === 'regular' && 'emcd-tr--regular', selected && 'emcd-tr--selected', onClick && 'emcd-tr--interactive', className),
    'data-selected': selected ? '' : undefined, tabIndex: onClick ? 0 : undefined, onClick,
    onKeyDown: onClick ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onClick(e); } : undefined, ...rest }, children);
}

/** Table — таблица Web (паттерн, не набор Figma): шапка из Table header cell + строки Table row. columns: [{ key, label, align, sortable, width, render(row), th — свойства Table header cell (selectAll, selectStatus, onSelectAll) }];
 *  rows: [{ id, selected, …значения по key }]; sort: { key, dir } (dir — ascending | descending), onSort(sort) — данные сортирует продукт. onRowClick(row) — строки открывают детали.
 *  skeletonRows — строки-скелетоны при загрузке. Без columns — children внутри tbody. На Compact таблицу заменяют List item / Transaction. */
function Table({ columns = [], rows = [], density = 'compact', sort, defaultSort = null, onSort, onRowClick, skeletonRows = 0, label, caption, children, className, ...rest }) {
  const [cur, set] = useControllable(sort, defaultSort, onSort);
  return h('div', { className: cx('emcd-table-wrap', className), ...rest },
    h('table', { className: 'emcd-table', 'aria-label': caption ? undefined : label },
      caption && h('caption', { className: 'emcd-table__caption' }, caption),
      columns.length > 0 && h('colgroup', null, columns.map((c, i) => h('col', { key: c.key ?? i, style: c.width != null ? { width: c.width } : undefined }))),
      columns.length > 0 && h('thead', null, h('tr', { className: 'emcd-table__head' }, columns.map((c, i) => h(TableHeaderCell, { key: c.key ?? i, label: c.label, align: c.align, sortable: !!c.sortable,
        sort: c.sortable ? (cur && cur.key === c.key ? cur.dir : 'none') : undefined, onSort: (dir) => set({ key: c.key, dir }), ...(c.th || {}) })))),
      h('tbody', null,
        columns.length ? rows.map((r, ri) => h(TableRow, { key: r.id ?? ri, density, selected: !!r.selected, onClick: onRowClick ? (e) => onRowClick(r, e) : undefined },
          columns.map((c, ci) => h(TableCell, { key: c.key ?? ci, align: c.align }, c.render ? c.render(r) : r[c.key])))) : children,
        Array.from({ length: skeletonRows }, (_, i) => h(TableRow, { key: 'sk' + i, density }, columns.map((c, ci) => h(TableCell, { key: ci, align: c.align, skeleton: true })))))));
}

/** Promo card — промо: заголовок, описание, одно действие, картинка справа. size: s (сайдбар 222) · m (мобильный, 335) · l (дашборд Web, 545); tone: neutral | accent (главная акция: градиентная обводка, Primary);
 *  align: start | center (анонс без картинки и закрытия, бейдж над заголовком). Действие — Button S: в S — Link, в M / L — Primary (Accent) / Secondary (Neutral).
 *  showMedia + media (src или узел) — картинка со свечением, обрезается краем; showClose — крестик (onClose), закрытая не возвращается; showBadge — Badge S Accent («Новое»). */
function PromoCard({ size = 's', tone = 'neutral', align = 'start', title, description, showDescription = true, showAction = true, actionLabel = 'Подробнее', onAction,
  showMedia = false, media, showClose = true, onClose, closeLabel = 'Скрыть', showBadge = false, badgeLabel = 'Новое', className, children, ...rest }) {
  pendingDefault('PromoCard', arguments[0], 'size', 's', 'm');
  const [shown, setShown] = React.useState(true);
  if (!shown) return null;
  const center = align === 'center';
  const withMedia = showMedia && !center;
  const badge = showBadge && h(Badge, { size: 's', tone: 'accent', label: badgeLabel, className: 'emcd-promo__badge' });
  return h('section', { 'aria-label': typeof title === 'string' ? title : undefined,
    className: cx('emcd-promo', size !== 's' && 'emcd-promo--' + size, tone === 'accent' && 'emcd-promo--accent', center && 'emcd-promo--center', withMedia && 'emcd-promo--media', className), ...rest },
  withMedia && h('div', { className: 'emcd-promo__media', 'aria-hidden': true }, h('span', { className: 'emcd-promo__glow' }),
    typeof media === 'string' ? h('img', { className: 'emcd-promo__image', src: media, alt: '' }) : media ?? h('span', { className: 'emcd-promo__image emcd-promo__image--placeholder' })),
  h('div', { className: 'emcd-promo__column' },
    h('div', { className: 'emcd-promo__text' },
      center && badge,
      h('div', { className: 'emcd-promo__title-row' }, h('p', { className: 'emcd-promo__title' }, title), !center && badge),
      showDescription && description != null && h('p', { className: 'emcd-promo__desc' }, description), children),
    showAction && h(Button, { type: size === 's' ? 'link' : tone === 'accent' ? 'primary' : 'secondary', size: 's', label: actionLabel, onClick: onAction, className: 'emcd-promo__action' })),
  showClose && !center && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-promo__close', icon: h(Icon, { name: 'close' }), onClick: (e) => { setShown(false); if (onClose) onClose(e); } }));
}

/** Sidebar nav item (служебный `_Sidebar nav item`, 30.11 — перенос 1:1 legacy DS Web «Sidebar item») — пункт Sidebar layout="full": 36, иконка icon/nav 24 в рамке 32, подпись label/lg,
 *  lock — замок 16 после подписи; badge — текст бейджа (badgeTone neutral — surface/level-2 + text/tertiary, accent — action/primary + text/on-accent).
 *  selected — как legacy: полоска 2 × 20 и фиолетовое свечение слева за краем, подложка surface/hover с обводкой 0.5 border/subtle, radius/control-sm; иконка — icon/accent (Active — позже).
 *  Hover / Pressed — слой state/layer 6 / 10 %. href — ссылка, иначе кнопка (onClick). Только внутри Sidebar layout="full"; в layout="sidebar" — Nav item. */
function SidebarNavItem({ label, children, icon: ic = 'nav-wallet', selected = false, lock = false, lockLabel = 'недоступно', badge, badgeTone = 'neutral', href, onClick, className, ...rest }) {
  const tag = href ? 'a' : 'button';
  return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick, 'aria-current': selected ? 'page' : undefined,
    className: cx('emcd-side-item', selected && 'emcd-side-item--selected', className), ...rest },
  selected && h('span', { className: 'emcd-side-item__mark', 'aria-hidden': true }),
  h('span', { className: 'emcd-side-item__icon', 'aria-hidden': true }, icon(ic)),
  h('span', { className: 'emcd-side-item__text' }, h('span', { className: 'emcd-side-item__label' }, label ?? children),
    lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-side-item__lock', label: lockLabel })),
  badge != null && h('span', { className: cx('emcd-side-item__badge', badgeTone === 'accent' && 'emcd-side-item__badge--accent') }, badge));
}

/** Sidebar layout="full" (30.11 — перенос 1:1 legacy DS Web «sidebar / default»): панель 250, шапка (платформа onPlatform, логотип, язык), баланс (balance: { label, currency, value, cents, hideLabel, onHide }),
 *  круглые кнопки (hotkeys: [{ icon, label, onClick }]), основная навигация items и вторая secondaryItems ([{ label, icon, selected, lock, badge, badgeTone, href, onClick }] → Sidebar nav item), промо, аккаунт. */
function SidebarFull({ logo, platformLabel = 'Платформа', showPlatform, onPlatform, language, onLanguage, balance, hotkeys = [], items = [], secondaryItems = [], promo, account, label = 'Основная навигация', className, ...rest }) {
  const navList = (list, k) => h('div', { key: k, className: 'emcd-sidebar-full__nav' }, list.map((it, i) => h(SidebarNavItem, { key: it.key ?? i, ...it })));
  return h('aside', { className: cx('emcd-sidebar-full', className), ...rest },
    h('div', { className: 'emcd-sidebar-full__panel' },
      h('div', { className: 'emcd-sidebar-full__header' },
        h('span', { className: 'emcd-sidebar-full__brand' },
          (showPlatform ?? !!onPlatform) && h('button', { type: 'button', className: 'emcd-sidebar-full__chip emcd-sidebar-full__platform', 'aria-label': platformLabel, onClick: onPlatform }, h(Icon, { name: 'chevron-down', size: 'sm' })),
          h('span', { className: 'emcd-sidebar-full__logo' }, logo ?? 'EMCD')),
        language != null && h('button', { type: 'button', className: 'emcd-sidebar-full__chip emcd-sidebar-full__language', onClick: onLanguage }, language)),
      balance && h('div', { className: 'emcd-sidebar-full__balance' },
        h('span', { className: 'emcd-sidebar-full__balance-label' }, balance.label ?? 'Баланс'),
        h('span', { className: 'emcd-sidebar-full__balance-value' }, balance.currency != null && h('span', { className: 'emcd-sidebar-full__currency' }, balance.currency),
          h('span', { className: 'emcd-sidebar-full__amount' }, balance.value), balance.cents != null && h('span', { className: 'emcd-sidebar-full__cents' }, balance.cents)),
        h('button', { type: 'button', className: 'emcd-sidebar-full__hide', onClick: balance.onHide }, balance.hideLabel ?? 'Скрыть баланс')),
      hotkeys.length > 0 && h('div', { className: 'emcd-sidebar-full__hotkeys' }, hotkeys.map((k, i) => h('button', { key: i, type: 'button', className: 'emcd-sidebar-full__hotkey', 'aria-label': k.label, title: k.label, onClick: k.onClick }, icon(k.icon)))),
      h('nav', { className: 'emcd-sidebar-full__navs', 'aria-label': label }, navList(items, 'p'),
        secondaryItems.length > 0 && h('hr', { key: 'd', className: 'emcd-sidebar-full__divider' }), secondaryItems.length > 0 && navList(secondaryItems, 's')),
      h('span', { className: 'emcd-sidebar-full__spacer' }),
      (promo || account) && h('div', { className: 'emcd-sidebar-full__footer' }, promo && promo !== true ? promo : null,
        account && h('button', { type: 'button', className: 'emcd-sidebar-full__account', onClick: account.onClick },
          h('span', { className: 'emcd-sidebar-full__account-icon', 'aria-hidden': true }, h(Icon, { name: 'user', size: 'lg' })),
          h('span', { className: 'emcd-sidebar-full__account-text' }, h('span', { className: 'emcd-sidebar-full__account-name' }, account.name), h('span', { className: 'emcd-sidebar-full__account-link' }, account.link ?? 'Профиль')),
          h(Icon, { name: 'chevron-down', size: 'sm', className: 'emcd-sidebar-full__account-chevron' })))));
}

/** Sidebar — основная навигация Web (Large+). layout: sidebar — плавающая панель L1 (ниже); full (30.11) — перенос 1:1 legacy «sidebar / default» (SidebarFull выше: баланс, круглые кнопки, Sidebar nav item).
 *  layout=sidebar: плавающая панель L1. collapsed — рейка 72 (только иконки, подписи в Tooltip), иначе 240.
 *  Header: header (свой узел) или logo + language (Button Tertiary XS, onLanguage) + cta (узел, Button Primary S); onCollapsedChange — кнопка «свернуть» (aria-expanded).
 *  Nav: nav (узел) или items — [{ label, icon, href, selected, counter, badge, badgeLabel, badgeTone, onClick } | { divider: true }]; Selected — ровно один.
 *  promo — true / false или узел (Promo card S с картинкой); при collapsed скрыт. Footer: footer (узел) + account — { name, link: 'Профиль', src, onClick } (Avatar M + имя + ссылка + шеврон). */
function Sidebar({ layout = 'sidebar', ...all }) {
  if (layout === 'full') return h(SidebarFull, all);
  return h(SidebarPanel, all);
}
function SidebarPanel({ collapsed = false, onCollapsedChange, collapseLabel = 'Свернуть меню', expandLabel = 'Развернуть меню', header, logo, language, onLanguage, cta,
  nav, items, promo = true, footer, account, label = 'Основная навигация', className, ...rest }) {
  const head = header ?? [
    h('div', { key: 'b', className: 'emcd-sidebar__brand' },
      onCollapsedChange && h(IconButton, { type: 'tertiary', size: 'xs', label: collapsed ? expandLabel : collapseLabel, 'aria-expanded': !collapsed, className: 'emcd-sidebar__toggle',
        icon: h(Icon, { name: collapsed ? 'chevron-right' : 'chevron-left' }), onClick: () => onCollapsedChange(!collapsed) }),
      !collapsed && h('span', { className: 'emcd-sidebar__logo' }, logo ?? 'EMCD'),
      !collapsed && language != null && h(Button, { type: 'tertiary', size: 'xs', label: language, className: 'emcd-sidebar__language', onClick: onLanguage })),
    !collapsed && cta ? h('div', { key: 'c', className: 'emcd-sidebar__cta' }, cta) : null];
  const navBody = nav ?? (items || []).map((it, i) => (it.divider ? h('hr', { key: 'd' + i, className: 'emcd-sidebar__divider' })
    : h(NavItem, { key: it.key ?? i, ...it, collapsed })));
  const acc = account && h('button', { type: 'button', className: 'emcd-sidebar__account', onClick: account.onClick, 'aria-label': collapsed ? account.name : undefined },
    h(Avatar, { size: 'm', name: account.name, src: account.src }),
    !collapsed && h('span', { className: 'emcd-sidebar__account-text' }, h('span', { className: 'emcd-sidebar__account-name' }, account.name),
      h('span', { className: 'emcd-sidebar__account-link' }, account.link ?? 'Профиль')),
    !collapsed && h(Icon, { name: 'chevron-down', className: 'emcd-sidebar__account-chevron' }));
  return h('aside', { className: cx('emcd-sidebar', collapsed && 'emcd-sidebar--collapsed', className), ...rest },
    h('div', { className: 'emcd-sidebar__header' }, head),
    h('nav', { className: 'emcd-sidebar__nav', 'aria-label': label }, navBody),
    !collapsed && promo && promo !== true && h('div', { className: 'emcd-sidebar__promo' }, promo),
    (footer || acc) && h('div', { className: 'emcd-sidebar__footer' }, footer, acc));
}

// Геометрия графика: шкала «круглых» делений 0…max (по умолчанию 4 интервала) и подписи с нужным числом знаков
function chartScale(max, ticks = 4, fixed) {
  if (fixed && fixed.length) { const m = Math.max(...fixed); return { max: m || 1, ticks: fixed, digits: Math.max(0, ...fixed.map((t) => (String(t).split('.')[1] || '').length)) }; }
  const raw = (Number(max) > 0 ? Number(max) : 1) / ticks; // нет данных — шкала 0…1
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw - 1e-12) || 10 * p;
  const digits = step >= 1 ? 0 : (String(+step.toFixed(6)).split('.')[1] || '').length;
  return { max: step * ticks, ticks: Array.from({ length: ticks + 1 }, (_, i) => +(i * step).toFixed(6)), digits };
}
/** Chart crosshair — перекрестие выбранной точки графика: target line — вертикальная линия `border/default` + точки серий (`point` цвета серии, обводка `surface/current`, ореол 0.24);
 *  bar — полоса на ширину столбца (`status/neutral/subtle`). x — положение по X в % ширины области; points: [{ y (%), series (цвет 1–8) }]; band — ширина полосы, %.
 *  Неинтерактивен: положение и видимость выставляет Chart plot (наведение, касание, стрелки). Без анимации движения. */
function ChartCrosshair({ target = 'line', x = 50, points = [], band = 4, className, style, ...rest }) {
  const bar = target === 'bar';
  return h('div', { className: cx('emcd-chart-crosshair', bar && 'emcd-chart-crosshair--bar', className), 'aria-hidden': true,
    style: { left: x + '%', ...(bar ? { width: band + '%' } : null), ...style }, ...rest },
  bar ? h('span', { className: 'emcd-chart-crosshair__band' }) : h('span', { className: 'emcd-chart-crosshair__line' }),
  !bar && points.map((p, i) => h('span', { key: i, className: cx('emcd-chart-crosshair__point', 'emcd-chart-crosshair__point--s' + seriesN(p.series)), style: { top: p.y + '%' } })));
}

/** Chart tooltip — значения серий в выбранной точке: шапка (date — слева, time — справа; showDate=false — без шапки) и строки «маркер — серия — значение».
 *  rows: [{ label, value, series, marker, tone }] — 1–4 (Figma Rows = длина); больше четырёх — первые 4 и «+N» (moreLabel). tone: danger | warning — значение вне нормы.
 *  Шрифт — текста (моно только у подписей осей, 17.11). role=status + aria-live=polite; live=false — без них (озвучивает Chart plot). Показ и положение — у графика. */
const ChartTooltip = React.forwardRef(function ChartTooltip({ rows = [], date, time, showDate = true, showFiat = true, showMore, moreLabel, live = true, className, ...rest }, ref) {
  const list = rows.slice(0, 4);
  const more = rows.length - list.length;
  const moreOn = showMore ?? more > 0;
  const foot = showDate && (date != null || time != null);
  // 01.12 (legacy widget Graph tooltip): строки — Marker Bar + серия + значение, под ними единица и фиат (showFiat); «+N»; разделитель и дата / время — внизу
  return h('div', { ref, role: live ? 'status' : undefined, 'aria-live': live ? 'polite' : undefined, className: cx('emcd-chart-tooltip', className), ...rest },
    list.map((r, i) => h('div', { key: i, className: 'emcd-chart-tooltip__group' },
      h('div', { className: 'emcd-chart-tooltip__row' },
        h('span', { className: 'emcd-chart-tooltip__label' }, h(LegendSwatch, { marker: r.marker ?? 'bar', series: r.series ?? i + 1, size: 'l' }), h('span', { className: 'emcd-chart-tooltip__series' }, r.label)),
        h('span', { className: cx('emcd-chart-tooltip__value', r.tone && r.tone !== 'default' && 'emcd-chart-tooltip__value--' + r.tone) }, r.value)),
      showFiat && (r.fiat != null || r.unit != null) && h('div', { className: 'emcd-chart-tooltip__fiat' },
        h('span', { className: 'emcd-chart-tooltip__unit' }, r.unit), h('span', { className: 'emcd-chart-tooltip__fiat-value' }, r.fiat)))),
    moreOn && h('div', { className: 'emcd-chart-tooltip__more' }, moreLabel ?? `+${Math.max(more, 0)}`),
    foot && h('div', { className: 'emcd-chart-tooltip__divider', 'aria-hidden': true }),
    foot && h('div', { className: 'emcd-chart-tooltip__header' },
      h('span', { className: 'emcd-chart-tooltip__date' }, date), time != null && h('span', { className: 'emcd-chart-tooltip__time' }, time)));
});

// Layout-эффект в браузере, обычный — при SSR (без предупреждения React)
const useIsoLayoutEffect = typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;
// Тултип у выбранной точки: справа от перекрестия, не помещается — слева, иначе прижат к краю области; если накрывает точку — в другую половину по высоте
function placeTooltip(box, tip, xPct, yPct) {
  if (!box || !tip) return;
  const bw = box.clientWidth; const bh = box.clientHeight; const tw = tip.offsetWidth; const th = tip.offsetHeight; const gap = 12;
  const px = (xPct / 100) * bw;
  let left = px + gap;
  if (left + tw > bw) left = px - gap - tw >= 0 ? px - gap - tw : Math.max(0, Math.min(bw - tw, px - tw / 2));
  const covers = left < px + gap && left + tw > px - gap;
  const top = covers && yPct != null && yPct < 50 ? Math.max(0, bh - th) : 0;
  tip.style.left = left + 'px'; tip.style.top = top + 'px'; tip.style.visibility = 'visible';
}

const CHART_KIND = { bars: ['bar'], line: ['line'], area: ['area'], 'line-bars': ['line', 'bar'], 'multi-line': ['line'], 'dual-area': ['area', 'area'], 'stacked-bars': ['stack'] };
const chartValue = (s, i, v, valueFormat) => (v == null || v === '' ? '—' : s.format ? s.format(v) : valueFormat ? valueFormat(v, i) : `${v}${s.unit ? ' ' + s.unit : ''}`);
/** Chart plot — область графика (SVG): серии, сетка пунктиром, подписи осей (моно, text-tertiary). type: bars | line | area | line-bars | multi-line | dual-area | stacked-bars.
 *  series: [{ name, data: number[], unit, format, marker }] — серия 1 — `border/accent` (бренд), остальные — `data/2…8` (вторая ось Line + Bars и Dual area — `data/4`); line-bars и dual-area: серия 2 — по правой оси.
 *  labels — подписи X по точкам (показывается не больше xTicks, по умолчанию 6); yLeft / yRight — { ticks: [...] } вместо автошкалы; format(v, axis) — подпись деления.
 *  state: default | skeleton | empty | disabled (emptyText — «Нет данных за период»); label — aria-label «что и за какой период».
 *  Hover (interactive, по умолчанию вкл.): указатель / касание → ближайшая точка: Chart crosshair (линии — точки серий, столбцы — полоса) + Chart tooltip (dates / times — шапка, иначе labels;
 *  значение — series.format(v) | valueFormat(v, i) | «v unit»). Клавиатура: график в фокусе, ← / → — по точкам, Home / End — края, Enter — закрепить, Esc — скрыть; aria-live озвучивает точку.
 *  index / defaultIndex / onIndexChange(k | null) — выбранная точка (управляемо). Тултип: справа от перекрестия, у края — слева или прижат к границе. */
/** Sparkline — 🟠 draft: мини-график тренда без осей, сетки и подсказки (строка таблицы, плитка, List item). type — любой вид Chart plot.
 *  data — одна серия (число[]) или series: [{ data }]; width — 80 по умолчанию ('fill' — на ширину контейнера); label — смысл для читалки, без него — aria-hidden. */
function Sparkline({ type = 'line', data, series, width = 80, height = 24, label, className, style, ...rest }) {
  const ss = series || [{ data: data || [] }];
  const fill = width === 'fill';
  return h('span', { className: cx('emcd-sparkline', fill && 'emcd-sparkline--fill', className), style: { ...(fill ? {} : { '--sparkline-w': width + 'px' }), ...style },
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, ...rest },
  h(ChartPlot, { type, series: ss, height, interactive: false, xTicks: 0 }));
}

function ChartPlot({ type = 'bars', series = [], labels = [], xTicks = 6, yLeft, yRight, format, height = 200, state = 'default', emptyText = 'Нет данных за период', label,
  interactive = true, index, defaultIndex = null, onIndexChange, dates, times, valueFormat, className, style, ...rest }) {
  const W = 1000; const H = Number(height) || 200;
  const kinds = CHART_KIND[type] || CHART_KIND.bars;
  const n = Math.max(1, ...series.map((s) => (s.data || []).length), labels.length);
  const slot = W / n;
  const dual = type === 'line-bars' || type === 'dual-area';
  const kindOf = (i) => (type === 'stacked-bars' ? 'stack' : kinds[Math.min(i, kinds.length - 1)]);
  const axisOf = (i) => (dual && i === 1 ? 'right' : 'left');
  const colorOf = (i) => (dual && i === 1 ? 4 : i + 1);
  const maxOf = (axis) => (type === 'stacked-bars'
    ? Math.max(0, ...Array.from({ length: n }, (_, k) => series.reduce((a, s) => a + (Number((s.data || [])[k]) || 0), 0)))
    : Math.max(0, ...series.filter((_, i) => axisOf(i) === axis).flatMap((s) => (s.data || []).map(Number).filter(Number.isFinite))));
  const L = chartScale(maxOf('left'), 4, yLeft && yLeft.ticks);
  const R = dual ? chartScale(maxOf('right'), 4, yRight && yRight.ticks) : null;
  const fmt = (v, axis, sc) => (format ? format(v, axis) : v === 0 ? '0' : v.toFixed(sc.digits));
  const y = (v, sc) => H - (Math.max(0, Number(v) || 0) / sc.max) * H;
  const x = (k) => (k + 0.5) * slot;
  const skeleton = state === 'skeleton';
  const empty = state === 'empty' || (!skeleton && !series.some((s) => (s.data || []).length));
  const live = interactive && !skeleton && !empty && state !== 'disabled';
  const bars = series.map((s, i) => [s, i]).filter(([, i]) => kindOf(i) === 'bar');
  const marks = [];
  // Skeleton: столбцы — «пила»; линии и области — силуэт. Составные типы — по базовому (Line + Bars как Line, 19.11): данных нет, колонки осей (и правая у Line + Bars) и строка X сохраняют место
  if (skeleton) {
    if (kinds[0] === 'bar' || kinds[0] === 'stack') { const m = n > 1 ? Math.min(n, 24) : 12; for (let k = 0; k < m; k++) { const w = W / m; const v = 0.35 + 0.25 * ((k % 4) / 3); marks.push(h('rect', { key: 'k' + k, className: 'emcd-chart-plot__bone', x: k * w + w * 0.3, y: H * (1 - v), width: w * 0.4, height: H * v })); } }
    else marks.push(h('path', { key: 'k', className: 'emcd-chart-plot__bone', d: `M0 ${H * 0.55} C ${W * 0.2} ${H * 0.25}, ${W * 0.35} ${H * 0.75}, ${W * 0.55} ${H * 0.45} S ${W * 0.85} ${H * 0.3}, ${W} ${H * 0.5} L ${W} ${H} L 0 ${H} Z` }));
  } else if (!empty) {
    const bw = slot * (type === 'stacked-bars' ? 0.5 : 0.45) / Math.max(1, bars.length);
    const base = new Array(n).fill(0);
    series.forEach((s, i) => {
      const kind = kindOf(i); const sc = axisOf(i) === 'right' ? R : L; const d = s.data || [];
      const cls = cx('emcd-chart-plot__series', 'emcd-chart-plot__series--' + colorOf(i));
      if (kind === 'bar') { const j = bars.findIndex(([, bi]) => bi === i); d.forEach((v, k) => { const top = y(v, sc); marks.push(h('rect', { key: `b${i}-${k}`, className: cls + ' emcd-chart-plot__bar', x: x(k) - (bw * bars.length) / 2 + j * bw, y: top, width: bw, height: H - top })); }); }
      else if (kind === 'stack') d.forEach((v, k) => { const top = y(base[k] + (Number(v) || 0), sc); const bot = y(base[k], sc); base[k] += Number(v) || 0; marks.push(h('rect', { key: `s${i}-${k}`, className: cls + ' emcd-chart-plot__bar', x: x(k) - bw / 2, y: top, width: bw, height: bot - top })); });
      else {
        const pts = d.map((v, k) => `${x(k).toFixed(1)} ${y(v, sc).toFixed(1)}`);
        if (!pts.length) return;
        if (kind === 'area') marks.push(h('path', { key: `a${i}`, className: cls + ' emcd-chart-plot__area', d: `M${x(0).toFixed(1)} ${H} L${pts.join(' L')} L${x(d.length - 1).toFixed(1)} ${H} Z` }));
        marks.push(h('path', { key: `l${i}`, className: cx(cls, 'emcd-chart-plot__line', i >= 4 && 'emcd-chart-plot__line--dash-' + (i + 1)), d: 'M' + pts.join(' L') }));
      }
    });
  }
  // линии — поверх столбцов и областей
  const isLine = (el) => (/__line/.test(el.props.className) ? 1 : 0);
  marks.sort((a, b) => isLine(a) - isLine(b));
  // подписи X: только непустые, не больше xTicks — равномерно
  const filled = labels.map((t, k) => (t != null && t !== '' ? k : -1)).filter((k) => k >= 0);
  const step = Math.max(1, Math.ceil(filled.length / Math.max(1, xTicks)));
  const xl = filled.filter((_, j) => j % step === 0).map((k) => h('span', { key: k, className: 'emcd-chart-plot__x', style: { left: ((k + 0.5) / n) * 100 + '%' } }, labels[k]));
  const axis = (sc, side) => h('div', { className: 'emcd-chart-plot__axis emcd-chart-plot__axis--' + side, 'aria-hidden': true },
    !skeleton && !empty && sc.ticks.map((t) => h('span', { key: t, className: 'emcd-chart-plot__tick', style: { top: (1 - t / sc.max) * 100 + '%' } }, fmt(t, side, sc))));

  // ── Hover: выбранная точка k (Chart crosshair + Chart tooltip)
  const [cur, setCur] = useControllable(index, defaultIndex, onIndexChange);
  const [pinned, setPinned] = React.useState(false);
  const [say, setSay] = React.useState('');
  const root = React.useRef(null); const box = React.useRef(null); const tip = React.useRef(null);
  const k = live && cur != null && cur >= 0 && cur < n ? Math.floor(cur) : null;
  const bandKind = kinds[0] === 'bar' || kinds[0] === 'stack';
  const xPct = k == null ? 0 : ((k + 0.5) / n) * 100;
  const points = k == null || bandKind ? [] : series.map((s, i) => [s, i]).filter(([, i]) => kindOf(i) === 'line' || kindOf(i) === 'area')
    .map(([s, i]) => ({ v: (s.data || [])[k], i })).filter((p) => p.v != null && Number.isFinite(Number(p.v)))
    .map((p) => ({ series: colorOf(p.i), y: (y(p.v, axisOf(p.i) === 'right' ? R : L) / H) * 100 }));
  const rows = k == null ? [] : series.map((s, i) => ({ label: s.name ?? `Серия ${i + 1}`, value: chartValue(s, i, (s.data || [])[k], valueFormat), series: colorOf(i), marker: s.marker }));
  const date = k == null ? null : (dates ? dates[k] : labels[k]);
  const time = k == null || !times ? undefined : times[k];
  const summary = (j) => [dates ? dates[j] : labels[j], times && times[j], ...series.map((s, i) => `${s.name ?? `Серия ${i + 1}`} ${chartValue(s, i, (s.data || [])[j], valueFormat)}`)].filter((t) => t != null && t !== '').join(', ');
  const pick = (e) => { const r = box.current && box.current.getBoundingClientRect(); return r && r.width ? Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))) : null; };
  const show = (j, speak) => { if (j !== cur) setCur(j); if (speak) setSay(j == null ? '' : summary(j)); };
  useIsoLayoutEffect(() => { if (k != null) placeTooltip(box.current, tip.current, xPct, points.length ? Math.min(...points.map((p) => p.y)) : null); });
  // касание: перекрестие остаётся до тапа вне графика; закреплённое (Enter) — до клика вне
  React.useEffect(() => {
    if (k == null) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) { setPinned(false); show(null); } };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  });
  const onKeyDown = (e) => {
    if (!live) return;
    if (e.key === 'Escape') { if (k != null) { e.preventDefault(); e.stopPropagation(); setPinned(false); show(null, true); } return; }
    if (e.key === 'Enter') { if (k != null) { e.preventDefault(); setPinned(!pinned); } return; }
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? (k == null ? (d > 0 ? 0 : n - 1) : Math.min(n - 1, Math.max(0, k + d))) : null;
    if (j == null) return;
    e.preventDefault(); show(j, true);
  };
  const hover = live ? {
    onPointerMove: (e) => { if (!pinned) { const j = pick(e); if (j != null) show(j); } },
    onPointerDown: (e) => { const j = pick(e); if (j != null) { setPinned(false); show(j, e.pointerType !== 'mouse'); } },
    onPointerLeave: (e) => { if (!pinned && e.pointerType === 'mouse') show(null); },
  } : null;
  const crosshair = k != null && h(ChartCrosshair, { key: 'ch', target: bandKind ? 'bar' : 'line', x: xPct, points, band: (bandKind ? 70 : 0) / n });

  return h('div', { ref: root, role: live ? 'group' : 'img', 'aria-roledescription': live ? 'график' : undefined, 'aria-label': label, 'aria-busy': skeleton || undefined,
    tabIndex: live ? 0 : undefined, onKeyDown: live ? onKeyDown : undefined, onBlur: live ? (e) => { if (!pinned && !(root.current && root.current.contains(e.relatedTarget))) show(null); } : undefined,
    style: { '--emcd-chart-h': H + 'px', ...style },
    className: cx('emcd-chart-plot', R && 'emcd-chart-plot--dual', live && 'emcd-chart-plot--interactive', skeleton && 'emcd-chart-plot--skeleton', empty && 'emcd-chart-plot--empty', state === 'disabled' && 'emcd-chart-plot--disabled', className), ...rest },
  axis(L, 'left'),
  h('div', { ref: box, className: 'emcd-chart-plot__area-box', ...hover },
    bandKind && crosshair,
    h('svg', { className: 'emcd-chart-plot__svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': true, focusable: 'false' },
      !(skeleton && kinds[0] !== 'bar' && kinds[0] !== 'stack') && L.ticks.map((t) => h('line', { key: 'g' + t, className: 'emcd-chart-plot__grid', x1: 0, x2: W, y1: y(t, L), y2: y(t, L) })),
      marks),
    !bandKind && crosshair,
    k != null && h(ChartTooltip, { ref: tip, live: false, 'aria-hidden': true, className: 'emcd-chart-plot__tooltip', rows, date, time }),
    empty && h('span', { className: 'emcd-chart-plot__empty' }, emptyText)),
  R ? axis(R, 'right') : null,
  h('div', { className: 'emcd-chart-plot__x-row', 'aria-hidden': true }, !skeleton && !empty && xl),
  live && h('span', { className: 'emcd-chart-plot__live', role: 'status', 'aria-live': 'polite' }, say));
}

/** Chart card — виджет графика: Top — шапка 01.12 (title Label/LG + value Display/MD + caption; tabs [{ value, label, counter }] — Tabs S, tab / defaultTab / onTabChange) или Chart metric × 1–3 + период — ряд Chip, выбранный белый; в конце Top — легенда над графиком), Content (Chart plot — children; hover — у Chart plot, карточка его не обрезает), Bottom — итог за период (sum).
 *  metrics: [{ label, value, unit, icon, tone }]; periods: [{ value, label }] — период (без period — неуправляемый, onPeriodChange(value)); periodSize: s (Web) | m (Compact).
 *  legend: [{ label, series, marker, value, showValue }] — над графиком (19.11, по продукту); showBottom=false — без итога. top / bottom — свои узлы вместо собранных. label — имя группы. */
function ChartCard({ label, title, value, caption, tabs, tab, defaultTab, onTabChange, tabsLabel, metrics = [], periods, period, defaultPeriod, onPeriodChange, periodSize = 's', periodLabel = 'Период', trailing, legend = [], sum, showBottom = true, top, bottom, children, content, className, ...rest }) {
  const [cur, set] = useControllable(period, defaultPeriod ?? (periods && periods[0] ? periods[0].value : undefined), onPeriodChange);
  // Шапка 01.12 (как legacy .stat card / bar widget): заголовок Label/LG, значение Display/MD, подпись Body/MD; под ними — Tabs S
  const statNode = title != null || value != null ? h('div', { className: 'emcd-chart-card__stat' },
    title != null && h('span', { className: 'emcd-chart-card__title' }, title), value != null && h('span', { className: 'emcd-chart-card__value' }, value),
    caption != null && h('span', { className: 'emcd-chart-card__caption' }, caption)) : null;
  const tabsNode = tabs && tabs.length ? h(Tabs, { size: 's', items: tabs, value: tab, defaultValue: defaultTab, onChange: onTabChange, label: tabsLabel ?? (typeof title === 'string' ? title : label), className: 'emcd-chart-card__tabs' }) : null;
  const headNode = (metrics.length || periods || trailing) ? h('div', { className: 'emcd-chart-card__top' },
    metrics.length > 0 && h('div', { className: 'emcd-chart-card__metrics' }, metrics.map((m, i) => h(ChartMetric, { key: i, ...m }))),
    periods && h('div', { className: cx('emcd-chart-card__periods', periodSize === 'm' && 'emcd-chart-card__periods--m'), role: 'group', 'aria-label': periodLabel },
      periods.map((p) => h(Chip, { key: p.value, size: periodSize, label: p.label, selected: p.value === cur, onClick: (e) => set(p.value, e) }))),
    !periods && trailing ? h('div', { className: 'emcd-chart-card__periods' }, trailing) : null) : null;
  const legendNode = legend.length > 0 ? h('ul', { className: 'emcd-legend emcd-chart-card__legend' }, legend.map((l, i) => h('li', { key: i }, h(LegendItem, { ...l })))) : null;
  const topNode = top ?? ((statNode || tabsNode || headNode || legendNode) ? h('div', { className: 'emcd-chart-card__head' }, statNode, tabsNode, headNode, legendNode) : null);
  const bottomNode = bottom ?? (sum != null ? h('div', { className: 'emcd-chart-card__bottom' }, h('span', { className: 'emcd-chart-card__sum' }, sum)) : null);
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-chart-card', className), ...rest },
    topNode, h('div', { className: 'emcd-chart-card__content' }, children ?? content), showBottom && bottomNode);
}

/** Top bar (draft) — верхняя панель корневых экранов. platform: mobile-web — логотип, аккаунт (имя + шеврон), баланс (копейки text-tertiary) и «Меню»;
 *  app (19.11) — в начале Select compact аккаунта (без leading), в конце Select compact монеты (Coin stack) + Icon button Tertiary M «+» (addLabel «Подключить»); без логотипа, баланса и меню.
 *  mobile-web: onAccount / onBalance / onMenu — нажатия; showBalance=false — без баланса.
 *  app: account — имя; accountOptions + onAccountChange — список аккаунтов (без списка onAccount — открыть свой Sheet); coin — подпись монеты («BTC»), coins — тикеры Coin stack (по умолчанию [coin]);
 *  coinOptions + onCoinChange (или onCoin); onAdd — «Подключить». */
/** Sheet — шторка Compact (App и мобильный веб): грабер, шапка (title heading/md Bold, headerActions, закрытие), body, footer (кнопки L на всю ширину).
 *  role=dialog, aria-modal; Esc / onClose закрывают. fullHeight — во всю высоту (поток формы: «Выгрузить историю»), иначе по контенту до 90 %, прокручивается только Body.
 *  Контроллер слоёв как у Modal (фокус, возврат на триггер, блокировка прокрутки, Escape / фон только у верхнего слоя); свайп вниз за грабер или шапку закрывает.
 *  dismissible (по умолчанию true) — false: Escape, фон и свайп не закрывают (шторка возвращается). open=false — уход за motion/duration/exit (05.12), затем снятие;
 *  свайп, после которого onClose шторку не закрыл, — шторка возвращается на место. */
function Sheet({ open = true, title, showGrabber = true, showClose = true, dismissible = true, onClose, closeLabel = 'Закрыть', headerActions, footer, fullHeight = false, scrim = true, children, className, ...rest }) {
  const id = useId();
  const ref = React.useRef(null);
  const opts = { dismissible, onDismiss: (e) => { if (onClose) onClose(e); } };
  useOverlay(ref, open, opts, scrim); // стек слоёв, фокус, прокрутка (E-110, E-112); dismissible=false — без Escape, фона и свайпа (E-111)
  useSwipe(ref, open, opts); // свайп вниз за грабер / шапку (E-113)
  // 05.12 (E-126): уход — open=false не снимает шторку сразу: слой снят (фокус, стек, прокрутка), шторка уезжает за motion/duration/exit и только потом пропадает
  const [shown, setShown] = React.useState(open);
  const exiting = !open && shown;
  useIsoLayoutEffect(() => {
    if (open) { if (!shown) setShown(true); return undefined; }
    if (!shown) return undefined;
    return overlayExit(ref.current, () => setShown(false));
  }, [open, shown]);
  if (!open && !shown) return null;
  const panel = h('section', { ref, tabIndex: -1, role: 'dialog', 'aria-modal': true, 'aria-labelledby': title ? id : undefined, 'aria-hidden': exiting || undefined, className: cx('emcd-sheet', fullHeight && 'emcd-sheet--full', exiting && 'emcd-sheet--exit', className), ...rest },
    showGrabber && h('span', { className: 'emcd-sheet__grabber', 'aria-hidden': true }),
    (title != null || showClose || headerActions) && h('div', { className: 'emcd-sheet__header' },
      h('h2', { id, className: 'emcd-sheet__title' }, title),
      headerActions && h('div', { className: 'emcd-sheet__actions' }, headerActions),
      showClose && h(IconButton, { type: 'link', size: 'm', label: closeLabel, icon: h(Icon, { name: 'close' }), onClick: onClose, className: 'emcd-sheet__close' })),
    h('div', { className: 'emcd-sheet__body' }, children),
    footer && h('div', { className: 'emcd-sheet__footer' }, footer));
  return scrim ? h('div', { className: cx('emcd-sheet-scrim', exiting && 'emcd-sheet-scrim--exit'), onClick: (e) => { if (e.target === e.currentTarget) overlayScrimDismiss(ref.current, e); } }, panel) : panel;
}

function TopBar({ platform = 'mobile-web', level = 'root', title, onBack, backLabel = 'Назад', action, logo, account, onAccount, balance, cents, showBalance = true, onBalance, onMenu, menuLabel = 'Меню',
  accountOptions, accountValue, onAccountChange, coin, coins, coinOptions, coinValue, onCoinChange, onCoin, onAdd, addLabel = 'Подключить', addIcon = 'plus', className, ...rest }) {
  if (level === 'inner') {
    // Level=Inner (20.11): вложенный экран — «Назад» · заголовок по центру · место под одно действие (держит заголовок по центру)
    return h('header', { className: cx('emcd-top-bar', 'emcd-top-bar--inner', className), 'data-platform-variant': platform, ...rest },
      h(IconButton, { type: 'link', size: 'm', label: backLabel, icon: h(Icon, { name: 'chevron-left' }), onClick: onBack, className: 'emcd-top-bar__back' }),
      h('h1', { className: 'emcd-top-bar__title' }, title),
      h('div', { className: 'emcd-top-bar__slot' }, action));
  }
  if (platform === 'app') {
    const stack = coins && coins.length ? coins : coin ? [String(coin).toLowerCase()] : [];
    return h('header', { className: cx('emcd-top-bar', 'emcd-top-bar--app', className), 'data-platform-variant': platform, ...rest },
      account != null && h(SelectCompact, { label: 'Аккаунт', text: accountOptions ? undefined : account, options: accountOptions, value: accountValue, onChange: onAccountChange,
        showLeading: false, onOpenChange: accountOptions ? undefined : (o) => { if (o && onAccount) onAccount(); }, open: accountOptions ? undefined : false, className: 'emcd-top-bar__select' }),
      h('div', { className: 'emcd-top-bar__end' },
        coin != null && h(SelectCompact, { label: 'Монета', text: coinOptions ? undefined : coin, options: coinOptions, value: coinValue, onChange: onCoinChange,
          leading: stack.length ? h(CoinStack, { coins: stack, size: 's' }) : undefined, onOpenChange: coinOptions ? undefined : (o) => { if (o && onCoin) onCoin(); },
          open: coinOptions ? undefined : false, className: 'emcd-top-bar__select' }),
        h(IconButton, { type: 'tertiary', size: 'm', label: addLabel, className: 'emcd-top-bar__add', icon: h(Icon, { name: addIcon }), onClick: onAdd })));
  }
  return h('header', { className: cx('emcd-top-bar', className), 'data-platform-variant': platform, ...rest },
    h('span', { className: 'emcd-top-bar__logo' }, logo ?? h(Icon, { name: 'logo-emcd', label: 'EMCD' })),
    account != null && h('button', { type: 'button', className: 'emcd-top-bar__account', onClick: onAccount },
      h('span', { className: 'emcd-top-bar__name' }, account), h(Icon, { name: 'chevron-down', size: 'sm' })),
    showBalance && balance != null && h('button', { type: 'button', className: 'emcd-top-bar__balance', onClick: onBalance, 'aria-label': `Баланс ${balance}${cents ?? ''}` },
      h('span', { className: 'emcd-top-bar__amount' }, balance, cents != null && h('span', { className: 'emcd-top-bar__cents' }, cents)), h(Icon, { name: 'chevron-down', size: 'sm' })),
    h(IconButton, { type: 'link', size: 'm', label: menuLabel, className: 'emcd-top-bar__menu', icon: h(Icon, { name: 'menu' }), onClick: onMenu }));
}

const SUMMARY = [{ tone: 'danger', label: 'Отключённые' }, { tone: 'warning', label: 'Нестабильные' }, { tone: 'neutral', label: 'Активные' }];
/** Status summary (draft) — сводка воркеров: 3 × Stat card Align=Center (Отключённые → Нестабильные → Активные) со стрелкой-ссылкой. layout: column (Web, колонка у графика) | row (Compact, ряд + «Все воркеры»).
 *  offline / unstable / active — числа (или items: [{ tone, label, value }]); onItem(item) — переход в «Воркеры» с фильтром; showAllLink + onAllLink — ссылка «Все воркеры» (только row).
 *  skeleton — загрузка: плитки Stat card Skeleton, тон neutral (до данных неизвестен), та же высота; «Все воркеры» остаётся. */
function StatusSummary({ layout = 'column', offline, unstable, active, items, onItem, showAllLink = true, allLinkLabel = 'Все воркеры', onAllLink, skeleton = false, className, ...rest }) {
  const list = items ?? SUMMARY.map((d, i) => ({ ...d, value: [offline, unstable, active][i] }));
  return h('div', { className: cx('emcd-status-summary', layout === 'row' && 'emcd-status-summary--row', className), 'aria-busy': skeleton || undefined, ...rest },
    h('div', { className: 'emcd-status-summary__tiles' }, list.map((it, i) => skeleton
      ? h(StatCard, { key: i, tone: 'neutral', align: 'center', delta: false, skeleton: true, className: 'emcd-status-summary__tile' })
      : h(StatCard, { key: i, tone: it.tone, align: 'center', label: it.label, value: it.value, delta: false, info: false,
      link: true, linkLabel: `${it.label}, ${it.value ?? ''}`.replace(/, $/, ''), onLink: (e) => { if (onItem) onItem(it, e); }, className: 'emcd-status-summary__tile' }))),
    layout === 'row' && showAllLink && h(Button, { type: 'link', size: 's', label: allLinkLabel, iconRight: h(Icon, { name: 'chevron-right', size: 'sm' }), onClick: onAllLink, className: 'emcd-status-summary__all' }));
}

/** Promo carousel (draft) — промо внизу мобильного дашборда: слайды (Promo card M, ширина 311, следующая подглядывает) с прокруткой scroll-snap + Page indicator, синхронный с прокруткой.
 *  slides — массив узлов (или children); index / defaultIndex / onIndexChange — текущий слайд (с 0). Регион «Промо», слайд — группа «1 из 3». */
function PromoCarousel({ slides, children, label = 'Промо', index, defaultIndex = 0, onIndexChange, className, ...rest }) {
  const list = slides ?? React.Children.toArray(children);
  const [cur, set] = useControllable(index, defaultIndex, onIndexChange);
  const track = React.useRef(null);
  const raf = React.useRef(0);
  const go = (i, smooth = true) => {
    const t = track.current; const el = t && t.children[i];
    if (el) t.scrollTo({ left: el.offsetLeft - t.firstElementChild.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
  };
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const t = track.current; if (!t || !t.children.length) return;
      const x0 = t.firstElementChild.offsetLeft;
      let best = 0; let dist = Infinity;
      [...t.children].forEach((el, i) => { const d = Math.abs(el.offsetLeft - x0 - t.scrollLeft); if (d < dist) { dist = d; best = i; } });
      if (best !== cur) set(best);
    });
  };
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return h('section', { className: cx('emcd-promo-carousel', className), 'aria-roledescription': 'карусель', 'aria-label': label, ...rest },
    h('div', { ref: track, className: 'emcd-promo-carousel__track', onScroll },
      list.map((s, i) => h('div', { key: i, className: 'emcd-promo-carousel__slide', role: 'group', 'aria-roledescription': 'слайд', 'aria-label': `${i + 1} из ${list.length}`,
        onFocus: () => { if (i !== cur) set(i); } }, s))),
    list.length > 1 && h(PageIndicator, { count: list.length, selected: cur + 1, onSelect: (k) => { set(k - 1); go(k - 1); }, className: 'emcd-promo-carousel__dots' }));
}

/** Action bar (draft) — нижняя панель действий Compact: 1–2 Button M поровну, подложка surface-level-0, прилипает к низу (над safe area).
 *  actions — [{ label, type, iconLeft, onClick }]: одно — Primary, два — Tertiary (переопределяется type); или свои Button в children. На экранах с Tab bar и на Web не используем. */
function ActionBar({ actions, badge = false, badgeText = 'A', badgeLabel = 'Автодействие включено', children, className, ...rest }) {
  const list = actions ? actions.slice(0, 2) : null;
  const bid = useId();
  // badge (19.11) — бейдж автодействия (Badge S Neutral Subtle, «A») над последней кнопкой, справа сверху: top −высота / 2, конец −4
  const btns = list ? list.map((a, i) => {
    const withBadge = badge && i === list.length - 1;
    // бейдж автодействия входит в доступное имя кнопки: aria-describedby → скрытый текст badgeLabel; сам бейдж — aria-hidden
    const b = h(Button, { key: i, size: 'm', type: list.length === 1 ? 'primary' : 'tertiary', ...a, iconLeft: icon(a.iconLeft), 'aria-describedby': withBadge ? bid : a['aria-describedby'] });
    return withBadge
      ? h('span', { key: i, className: 'emcd-action-bar__slot' }, b, h(Badge, { size: 's', tone: 'neutral', label: badgeText, className: 'emcd-action-bar__badge', 'aria-hidden': true }), h('span', { id: bid, className: 'emcd-sr' }, badgeLabel))
      : b;
  }) : children;
  return h('div', { className: cx('emcd-action-bar', className), ...rest }, btns);
}

// ───────────── Пачка 5 (19.11): App — Floating button, Tab bar ─────────────
/** Floating button — плавающая кнопка главного действия Compact (одна на экран; справа снизу над Tab bar — позиционирует продукт).
 *  layout: icon — круг 56, только Primary, label → aria-label; extended — иконка + подпись. size (только extended): l 56 (поля 20, зазор 8) · m 40 (поля 16, зазор 6).
 *  type (только extended): primary — главное; secondary — нейтральное («Выгрузить»: action-secondary-default, text-primary, icon-primary). loading — Spinner M 24, нажатие блокируется. */
const FloatingButton = React.forwardRef(function FloatingButton({ layout = 'icon', size = 'l', type = 'primary', label, icon: ic = 'plus', loading = false, disabled, htmlType = 'button', onClick, className, ...rest }, ref) {
  pendingDefault('FloatingButton', arguments[0], 'layout', 'icon', 'extended');
  if (layout === 'extended') pendingDefault('FloatingButton', arguments[0], 'size', 'l', 'm');
  const ext = layout === 'extended';
  const m = ext && size === 'm';
  const sec = ext && type === 'secondary';
  return h('button', { ref, type: htmlType, disabled, 'aria-busy': loading || undefined, 'aria-label': ext ? undefined : label,
    className: cx('emcd-fab', ext && 'emcd-fab--extended', m && 'emcd-fab--m', sec && 'emcd-fab--secondary', loading && 'emcd-fab--loading', className),
    onClick: loading ? undefined : onClick, ...rest },
  loading ? h(Spinner, { size: 'l', label: typeof label === 'string' ? label : 'Загрузка', className: 'emcd-fab__icon' }) : h('span', { className: 'emcd-fab__icon', 'aria-hidden': true }, icon(ic)),
  ext && h('span', { className: 'emcd-fab__label' }, label));
});

/** Tab bar item — пункт нижней навигации Compact. type: item — раздел (иконка 24 + подпись); action — центральная мультикнопка App («E» → шит быстрых действий):
 *  плашка 56 × 40 action-secondary-default, обводка border-accent, только иконка / логотип, без подписи и без selected — label обязателен (aria-label).
 *  selected — текущий раздел (aria-current="page", icon-accent + text-accent). badgeDot — в разделе есть то, что требует действия (без числа; badgeLabel — в доступное имя). */
function TabBarItem({ type = 'item', selected = false, label, icon: icProp, badgeDot = false, badgeLabel = 'есть уведомления', href, onClick, className, ...rest }) {
  const action = type === 'action';
  const ic = icProp ?? (action ? 'logo-emcd' : 'dots-grid');
  const tag = href ? 'a' : 'button';
  return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick,
    'aria-current': !action && selected ? 'page' : undefined, 'aria-label': action ? label : undefined,
    className: cx('emcd-tab-bar-item', action && 'emcd-tab-bar-item--action', !action && selected && 'emcd-tab-bar-item--selected', className), ...rest },
  action ? h('span', { className: 'emcd-tab-bar-item__plate', 'aria-hidden': true }, icon(ic))
    : [h('span', { key: 'i', className: 'emcd-tab-bar-item__icon', 'aria-hidden': true }, icon(ic), badgeDot && h('span', { className: 'emcd-tab-bar-item__dot' })),
      h('span', { key: 'l', className: 'emcd-tab-bar-item__label' }, label),
      badgeDot && h('span', { key: 'b', className: 'emcd-sr' }, ', ' + badgeLabel)]);
}

/** @deprecated 02.12 — старый набор «Tab bar · deprecated» (Figma 66:371, в архиве); новый — TabBar (Home · Mining · Earn · Assets, 1:1 legacy App). Оставлен для WL-экранов со своими пунктами.
 *  TabBarDeprecated — нижняя навигация Compact: 3–5 Tab bar item (порядок как в Sidebar), ровно один selected; Action — одна, по центру (items[].type = 'action').
 *  items: [{ value, label, icon, badgeDot, href, type }]; value / defaultValue / onChange(value) — выбранный раздел (Action не выбирается: onAction(item)).
 *  safeArea (по умолчанию вкл.) — нижнее поле os-safe-area-bottom / env(safe-area-inset-bottom). nav aria-label «Основная навигация». */
function TabBarDeprecated({ items, value, defaultValue, onChange, onAction, safeArea = true, label = 'Основная навигация', children, className, ...rest }) {
  const first = items && items.find((it) => it.type !== 'action');
  const [own, setOwn] = React.useState(defaultValue ?? (first ? first.value ?? first.label : undefined));
  const cur = value !== undefined ? value : own;
  const body = items ? items.slice(0, 5).map((it, i) => {
    const { value: _v, ...p } = it;
    const v = it.value ?? it.label;
    if (it.type === 'action') return h(TabBarItem, { key: i, ...p, onClick: (e) => { if (it.onClick) it.onClick(e); if (onAction) onAction(it); } });
    return h(TabBarItem, { key: i, ...p, selected: v === cur, onClick: (e) => { if (value === undefined) setOwn(v); if (onChange) onChange(v); if (it.onClick) it.onClick(e); } });
  }) : children;
  return h('nav', { 'aria-label': label, className: cx('emcd-tab-bar-deprecated', !safeArea && 'emcd-tab-bar-deprecated--no-safe-area', className), ...rest },
    h('div', { className: 'emcd-tab-bar-deprecated__items' }, body));
}

const TAB_BAR = [['home', 'Home', 'nav-dashboard'], ['mining', 'Mining', 'nav-mining'], ['earn', 'Earn', 'nav-earn'], ['assets', 'Assets', 'nav-wallet']];
/** Tab bar (02.12; Figma «Tab bar», набор 2681:1078, перенос 1:1 legacy DS App «--2.0-- tabbar») — нижняя навигация App: 375 × 90 — ряд 56 (5 слотов) + Home indicator 34.
 *  Четыре раздела Home · Mining · Earn · Assets (selected / defaultSelected / onChange(value)) и центральная кнопка со знаком EMCD (onAction, actionLabel — доступное имя);
 *  showAction — центральная кнопка (D4: только pool App; по умолчанию пока true, в следующем major — false, NM-19).
 *  Выбранный — иконка Active (в коде пока форма Default цвета icon/accent) и подпись text/primary; остальные — подпись text/tertiary. labels / hrefs — { home, mining, earn, assets }.
 *  safeArea — нижнее поле env(safe-area-inset-bottom); homeIndicator — полоса iOS (только для макетов). nav aria-label «Основная навигация». */
function TabBar({ selected, defaultSelected = 'home', onChange, showAction = true, onAction, actionLabel = 'Быстрые действия', labels = {}, hrefs = {}, safeArea = true, homeIndicator = false,
  label = 'Основная навигация', className, ...rest }) {
  // showAction (05.12, E-114, решение D4): центральная кнопка EMCD — только pool App. Сейчас по умолчанию true (как было), в major — false (NM-19)
  pendingDefault('TabBar', arguments[0], 'showAction', 'true', 'false');
  const [cur, set] = useControllable(selected, defaultSelected, onChange);
  const item = ([v, word, ic]) => {
    const on = v === cur; const tag = hrefs[v] ? 'a' : 'button';
    return h(tag, { key: v, href: hrefs[v], type: tag === 'button' ? 'button' : undefined, 'aria-current': on ? 'page' : undefined, className: cx('emcd-tab-bar__item', on && 'emcd-tab-bar__item--selected'),
      onClick: (e) => set(v, e) },
    h('span', { className: 'emcd-tab-bar__icon', 'aria-hidden': true }, h(Icon, { name: ic, size: 'lg' })), h('span', { className: 'emcd-tab-bar__label' }, labels[v] ?? word));
  };
  return h('nav', { 'aria-label': label, className: cx('emcd-tab-bar', !safeArea && 'emcd-tab-bar--no-safe-area', homeIndicator && 'emcd-tab-bar--indicator', className), ...rest },
    h('div', { className: 'emcd-tab-bar__items' }, item(TAB_BAR[0]), item(TAB_BAR[1]),
      showAction && h('span', { key: 'action', className: 'emcd-tab-bar__slot' }, h('button', { type: 'button', className: 'emcd-tab-bar__action', 'aria-label': actionLabel, onClick: onAction }, h(Icon, { name: 'logo-emcd', size: 'lg' }))),
      item(TAB_BAR[2]), item(TAB_BAR[3])),
    homeIndicator && h('span', { className: 'emcd-tab-bar__home-indicator', 'aria-hidden': true }));
}

// ───────────── Пачка 02.12 — новые наборы (Chart gauge, Chart axis, Tooltip tour, Empty state, …) ─────────────
const GAUGE_LABEL = { danger: 'Сбой', warning: 'Риск', success: 'Норма', neutral: 'Выкл', info: 'Инфо' };
// Доли дуги: доля от суммы, но не меньше min (8 % дуги, иначе малое значение не видно); остальное — пропорционально
function gaugeShares(counts, min = 0.08) {
  const total = counts.reduce((a, c) => a + c, 0);
  if (!total) return counts.map(() => 0);
  let sh = counts.map((c) => (c > 0 ? c / total : 0));
  for (let k = 0; k < 4; k++) {
    const small = sh.map((x) => x > 0 && x < min); const fixed = small.filter(Boolean).length * min;
    const rest = sh.reduce((a, x, i) => a + (small[i] ? 0 : x), 0);
    sh = sh.map((x, i) => (x <= 0 ? 0 : small[i] ? min : (x / rest) * (1 - fixed)));
  }
  return sh;
}
const arcPt = (cx, cy, r, f) => { const a = Math.PI * (1 - f); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }; // f: 0 — слева, 1 — справа, через верх
const arcPath = (cx, cy, r, f0, f1) => { const [x0, y0] = arcPt(cx, cy, r, f0); const [x1, y1] = arcPt(cx, cy, r, f1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };

/** Chart gauge (draft) — полукольцо. type: segments — распределение одного множества по 2–5 статусам с итогом в центре (segments: [{ tone, label, count, value }],
 *  порядок — от плохого к хорошему: danger → warning → success → neutral; линия 16, скруглённые концы, зазор 10°, сегмент не меньше 8 % дуги; легенда — Legend item со значением, 2 колонки (showLegend);
 *  onSegment(segment) — клик по пункту легенды (фильтр списка ниже)); value — одно значение на шкале (percent 0–100, tone — статус, badge — подпись Badge, scale — до 4 подписей порогов: [min, t1, t2, max]).
 *  state: default | empty — серая дуга control/track, «—», emptyCaption, значения 0. label — доступное имя (role=img / group). */
function ChartGauge({ type = 'segments', state = 'default', segments = [], value, caption, showLegend = true, tone = 'success', percent = 0, badge, scale = [], emptyCaption = 'Нет данных',
  label, onSegment, className, ...rest }) {
  const empty = state === 'empty';
  if (type === 'value') {
    const p = empty ? 0 : Math.min(100, Math.max(0, Number(percent) || 0)) / 100;
    const [min, t1, t2, max] = scale;
    return h('div', { role: 'img', 'aria-label': label ?? [caption, value, badge].filter((x) => typeof x === 'string').join(', '), className: cx('emcd-gauge', 'emcd-gauge--value', 'emcd-gauge--' + tone, empty && 'emcd-gauge--empty', className), ...rest },
      h('svg', { className: 'emcd-gauge__svg', viewBox: '0 0 306 217', 'aria-hidden': true, focusable: 'false' },
        h('path', { className: 'emcd-gauge__track', d: arcPath(153, 189, 138, 0, 1) }),
        p > 0 && h('path', { className: 'emcd-gauge__value-arc', d: arcPath(153, 189, 138, 0, Math.min(p, 0.9999)) })),
      t1 != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--t1' }, t1), t2 != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--t2' }, t2),
      h('span', { className: 'emcd-gauge__center' }, h('span', { className: 'emcd-gauge__number' }, empty ? '—' : value),
        !empty && badge != null && h(Badge, { size: 's', tone, label: badge })),
      min != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--min' }, min), max != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--max' }, max));
  }
  const counts = segments.map((sg) => (empty ? 0 : Math.max(0, Number(sg.count) || 0)));
  const live = segments.map((sg, i) => [sg, i]).filter(([, i]) => counts[i] > 0);
  const GAP = 10 / 180; const avail = 1 - GAP * Math.max(0, live.length - 1);
  const shares = gaugeShares(live.map(([, i]) => counts[i]));
  let f = 0;
  const arcs = live.map(([sg, i], j) => { const f0 = f; const f1 = f + shares[j] * avail; f = f1 + GAP; return h('path', { key: i, className: 'emcd-gauge__segment emcd-gauge__segment--' + (sg.tone || 'neutral'), d: arcPath(153, 153, 137, f0, f1) }); });
  const legend = showLegend && segments.length > 0 && h('ul', { className: 'emcd-gauge__legend', style: { gridTemplateRows: `repeat(${Math.ceil(segments.length / 2)}, auto)` } }, segments.map((sg, i) => h('li', { key: i },
    h(LegendItem, { label: sg.label ?? GAUGE_LABEL[sg.tone] ?? '', tone: sg.tone || 'neutral', value: empty ? '0' : sg.value ?? String(counts[i]), showValue: true, onClick: onSegment ? () => onSegment(sg) : undefined }))));
  return h('div', { role: 'group', 'aria-label': label ?? caption, className: cx('emcd-gauge', empty && 'emcd-gauge--empty', className), ...rest },
    h('div', { className: 'emcd-gauge__arc' },
      h('svg', { className: 'emcd-gauge__svg', viewBox: '0 0 306 161', 'aria-hidden': true, focusable: 'false' }, empty || !arcs.length ? h('path', { className: 'emcd-gauge__track emcd-gauge__track--round', d: arcPath(153, 153, 137, 0, 1) }) : arcs),
      h('span', { className: 'emcd-gauge__center' }, h('span', { className: 'emcd-gauge__total' }, empty ? '—' : value), h('span', { className: 'emcd-gauge__caption' }, empty ? emptyCaption : caption))),
    legend);
}

/** Chart axis (draft) — подписи осей графика рядом с Chart plot. position: left — ось Y основной серии (текст по правому краю), right — вторая ось Y (по левому краю),
 *  bottom — ось X (подписи по краям и равномерно). labels — сверху вниз (Y) или слева направо (X); подпись Y центрирована на линии сетки. height — высота оси Y (как у Chart plot, по умолчанию 140).
 *  Body/SM, text/tertiary, табличные цифры; единицы — у каждой подписи. Декоративна (aria-hidden): значения озвучивает график. */
function ChartAxis({ position = 'left', labels = [], height = 140, className, style, ...rest }) {
  const y = position !== 'bottom'; const n = labels.length;
  return h('div', { 'aria-hidden': true, className: cx('emcd-chart-axis', 'emcd-chart-axis--' + position, className), style: y ? { height, ...style } : style, ...rest },
    labels.map((t, i) => h('span', { key: i, className: 'emcd-chart-axis__label', style: y ? { top: (n > 1 ? (i / (n - 1)) * 100 : 50) + '%' } : undefined }, t)));
}

/** Tooltip tour — подсказка онбординга (состав legacy base tooltip tour, 01.12): заголовок + крестик (showClose, onClose), текст, картинка (media — узел 120 по высоте; showMedia),
 *  внизу точки шагов (Page indicator: step из total; showProgress) и «Далее» (Button Secondary S, onNext; на последнем шаге — doneLabel «Готово»).
 *  «Шаг N из M» (showStep) и «Пропустить» (showSkip, onSkip) — по умолчанию выключены. placement: top — уголок снизу (подсказка над элементом) | bottom — уголок сверху.
 *  tone: neutral | accent (бренд-подложка, «Далее» — Secondary). role=dialog с именем по заголовку; Esc — onSkip ?? onClose. */
function TooltipTour({ placement = 'top', tone = 'neutral', title, description, step = 1, total = 4, stepLabel, showStep = false, showSkip = false, skipLabel = 'Пропустить', onSkip,
  showClose = true, onClose, closeLabel = 'Закрыть', showMedia = true, media, showProgress = true, nextLabel = 'Далее', doneLabel = 'Готово', onNext, className, ...rest }) {
  const id = useId();
  const last = Number(step) >= Number(total);
  return h('div', { role: 'dialog', 'aria-labelledby': id + '-t', className: cx('emcd-tour', 'emcd-tour--' + placement, tone === 'accent' && 'emcd-tour--accent', className),
    onKeyDown: (e) => { if (e.key === 'Escape') { const f = onSkip ?? onClose; if (f) { e.stopPropagation(); f(e); } } }, ...rest },
  showStep && h('span', { className: 'emcd-tour__step' }, stepLabel ?? `Шаг ${step} из ${total}`),
  h('div', { className: 'emcd-tour__header' }, h('p', { id: id + '-t', className: 'emcd-tour__title' }, title),
    showClose && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-tour__close', icon: CLOSE, onClick: onClose })),
  description != null && h('p', { className: 'emcd-tour__desc' }, description),
  showMedia && h('div', { className: 'emcd-tour__media' }, media),
  h('div', { className: 'emcd-tour__footer' },
    showProgress && h(PageIndicator, { count: total, selected: step, label: 'Шаг', className: 'emcd-tour__progress' }),
    showSkip && !last && h(Button, { type: 'link', size: 's', label: skipLabel, onClick: onSkip }),
    h('span', { className: 'emcd-tour__spacer' }),
    h(Button, { type: 'secondary', size: 's', label: last ? doneLabel : nextLabel, onClick: onNext })),
  TIP_ARROW);
}

/** Empty state — пустое состояние: иллюстрация (слот), заголовок, текст, действия. size: l — страница / раздел (иллюстрация 200, до двух кнопок Primary M + Secondary M);
 *  m — внутри карточки / таблицы (96, одна Secondary S); s — строка списка / поиска, без иллюстрации (Button Link S). layout: vertical | horizontal (только L и M).
 *  illustration — слот «media (заменить)» (30.11): растр, вектор или видео передаёт продукт; без него — заглушка surface/disabled того же размера (showIllustration=false — без слота).
 *  actions — узлы кнопок (слот Actions); showText / showActions; dashed — пунктирная рамка border/default. Заголовок — уровень раздела (titleLevel, по умолчанию 3). */
function EmptyState({ size = 'l', layout = 'vertical', title, text, showText = true, illustration, showIllustration = true, actions, showActions = true, dashed = false,
  titleLevel = 3, className, children, ...rest }) {
  pendingDefault('EmptyState', arguments[0], 'size', 'l', 'm');
  const horiz = layout === 'horizontal' && size !== 's';
  const media = size !== 's' && showIllustration && h('div', { className: 'emcd-empty__media', 'aria-hidden': true }, illustration ?? h('span', { className: 'emcd-empty__placeholder' }));
  const body = [h('div', { key: 't', className: 'emcd-empty__text' }, h('h' + Math.min(6, Math.max(1, titleLevel)), { className: 'emcd-empty__title' }, title),
    showText && text != null && h('p', { className: 'emcd-empty__desc' }, text)), children,
    showActions && actions != null && h('div', { key: 'a', className: 'emcd-empty__actions' }, actions)];
  return h('div', { className: cx('emcd-empty', 'emcd-empty--' + size, horiz && 'emcd-empty--horizontal', dashed && 'emcd-empty--dashed', className), ...rest },
    media, horiz ? h('div', { className: 'emcd-empty__column' }, ...body) : body);
}

// ───────────── Пачка 02.12 — новые draft-страницы (Text block, Stepper vertical, Period grid, Time picker wheel) и виджеты ─────────────
/** Text block (draft, 1:1 legacy DS Web baseTextComp) — «заголовок + описание»: size m — Label/LG 16 + Body/MD 14; s — Label/MD 14 + Body/SM 12; зазор 2.
 *  order: title-first | description-first (бывший invert). Заголовок text/primary, описание text/secondary; showDescription. */
function TextBlock({ size = 'm', order = 'title-first', title, description, showDescription = true, className, children, ...rest }) {
  const t = h('span', { key: 't', className: 'emcd-text-block__title' }, title ?? children);
  const d = showDescription && description != null && h('span', { key: 'd', className: 'emcd-text-block__desc' }, description);
  return h('div', { className: cx('emcd-text-block', size === 's' && 'emcd-text-block--s', className), ...rest }, order === 'description-first' ? [d, t] : [t, d]);
}

const STEP_GLYPH = { check: 'M5 10.5l3 3 7-7' };
/** Stepper vertical (draft, 1:1 legacy DS Web «Stepper vertical» + «Step text vertical») — вертикальные шаги: символ 24 (circle) + подпись (showLabels — Leading Text) и линия между шагами.
 *  steps: [{ label, state: default | active | success, icon }]; type: numbered (номер) | icon (узел icon шага) | bullet (точка 8) | checked (галочка на заливке);
 *  trail: line | dotted; spacing — зазор 8 между символом и линией (линия 44 вместо 60). Активный шаг — aria-current="step". */
function StepperVertical({ steps = [], type = 'numbered', showLabels = false, trail = 'line', spacing = false, label = 'Шаги', className, ...rest }) {
  return h('ol', { 'aria-label': label, className: cx('emcd-stepper-v', trail === 'dotted' && 'emcd-stepper-v--dotted', spacing && 'emcd-stepper-v--spacing', className), ...rest },
    steps.map((st, i) => h('li', { key: i, className: 'emcd-stepper-v__item', 'aria-current': st.state === 'active' ? 'step' : undefined },
      h(StepTextVertical, { type, state: st.state, index: i + 1, label: st.label, icon: st.icon, showLabel: showLabels }),
      i < steps.length - 1 && h('span', { className: 'emcd-stepper-v__trail', 'aria-hidden': true }))));
}
/** Step text vertical (draft) — символ шага 24 + подпись Label/MD (зазор 10): state default (surface/level-2, border/subtle, text/tertiary) | active (border/accent, подпись text/accent) | success (status/success/solid, подпись text/success). */
function StepTextVertical({ type = 'numbered', state = 'default', index = 1, label, icon: ic, showLabel = true, className, ...rest }) {
  const sym = type === 'checked' ? h('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true }, h('path', { d: STEP_GLYPH.check, stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    : type === 'bullet' ? h('span', { className: 'emcd-step-v__dot' }) : type === 'icon' ? icon(ic ?? 'lightning') : index;
  return h('span', { className: cx('emcd-step-v', 'emcd-step-v--' + state, 'emcd-step-v--' + type, className), ...rest },
    h('span', { className: 'emcd-step-v__symbol', 'aria-hidden': type !== 'numbered' || undefined }, sym),
    showLabel && label != null && h('span', { className: 'emcd-step-v__label' }, label),
    state !== 'default' && h('span', { className: 'emcd-sr' }, state === 'success' ? ', выполнено' : ', текущий шаг'));
}

/** Period grid (draft, 1:1 legacy DS Web «Period grid» + «Period grid item») — сетка месяцев / кварталов / лет / часов для выбора периода.
 *  items: [{ value, label, disabled }]; mode single (value) | range (value: { from, to } — подложка диапазона surface/level-1 с краями 12); today — обводка border/accent.
 *  size: desktop (ячейка 36 в 40, Label/MD, radius/sm) | mobile (42 в 48, Label/LG, 10); columns — по умолчанию 4. onChange(value | { from, to }). role=grid. */
function PeriodGrid({ items = [], mode = 'single', value, defaultValue, onChange, today, size = 'desktop', columns = 4, label = 'Период', className, ...rest }) {
  const [cur, set] = useControllable(value, defaultValue ?? (mode === 'range' ? { from: null, to: null } : null), onChange);
  const [anchor, setAnchor] = React.useState(null);
  const idx = (v) => items.findIndex((it) => it.value === v);
  const r = mode === 'range' && cur ? [idx(anchor ?? cur.from), idx(anchor ? anchor : cur.to)].sort((a, b) => a - b) : null;
  const pick = (it, e) => {
    if (it.disabled) return;
    if (mode !== 'range') { set(it.value, e); return; }
    if (!anchor) { setAnchor(it.value); set({ from: it.value, to: null }, e); return; }
    const [a, b] = [idx(anchor), idx(it.value)].sort((x, y) => x - y); setAnchor(null); set({ from: items[a].value, to: items[b].value }, e);
  };
  const rows = []; for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return h('div', { role: 'grid', 'aria-label': label, className: cx('emcd-period-grid', size === 'mobile' && 'emcd-period-grid--mobile', className), style: { '--cols': columns }, ...rest },
    rows.map((row, ri) => h('div', { key: ri, role: 'row', className: 'emcd-period-grid__row' }, row.map((it, ci) => {
      const i = ri * columns + ci;
      const sel = mode === 'range' ? r && r[0] >= 0 && (i === r[0] || i === r[1]) : it.value === cur;
      const inR = mode === 'range' && r && r[0] >= 0 && r[1] >= 0 && r[0] !== r[1] && i >= r[0] && i <= r[1];
      const part = inR ? (i === r[0] || ci === 0 ? 'left' : i === r[1] || ci === row.length - 1 ? 'right' : 'center') : null;
      return h('div', { key: it.value ?? i, role: 'gridcell', 'aria-selected': sel || undefined, className: cx('emcd-period-grid__cell', part && 'emcd-period-grid__cell--' + part, inR && i === r[0] && i === r[1] && 'emcd-period-grid__cell--single') },
        h('button', { type: 'button', disabled: it.disabled, 'aria-current': it.value === today ? 'date' : undefined, className: cx('emcd-period-item', sel && 'emcd-period-item--selected', it.value === today && 'emcd-period-item--today'),
          onClick: (e) => pick(it, e) }, it.label ?? it.value));
    }))));
}

/** Time picker wheel (draft, 1:1 legacy DS Web) — выбор времени: две колонки (hours, minutes — массивы значений), выбранное — плашка text/primary с текстом surface/level-0.
 *  value / defaultValue / onChange({ h, m }); 88 × 172, surface/level-2, обводка border/subtle, radius/control; колонки прокручиваются (scroll-snap), края гаснут. */
function TimePickerWheel({ hours = Array.from({ length: 24 }, (_, i) => pad2(i)), minutes = ['00', '10', '20', '30', '40', '50'], value, defaultValue, onChange, label = 'Время', className, ...rest }) {
  const [cur, set] = useControllable(value, defaultValue ?? { h: hours[0], m: minutes[0] }, onChange);
  const col = (list, key, name) => h('div', { role: 'listbox', 'aria-label': name, className: 'emcd-time-wheel__col' }, list.map((v) => h('button', { key: v, type: 'button', role: 'option', 'aria-selected': cur[key] === v,
    className: cx('emcd-period-item', 'emcd-time-wheel__item', cur[key] === v && 'emcd-period-item--selected'), onClick: (e) => set({ ...cur, [key]: v }, e) }, v)));
  return h('div', { role: 'group', 'aria-label': label, className: cx('emcd-time-wheel', className), ...rest }, col(hours, 'h', 'Часы'), h('span', { className: 'emcd-time-wheel__sep', 'aria-hidden': true }), col(minutes, 'm', 'Минуты'));
}

/** Stacked bar widget (draft, виджет; 1:1 legacy DS Web «bar widget» type=horizont) — итоговая сумма и её разбивка: заголовок Label/LG, сумма Display/MD, подпись Body/MD text/tertiary,
 *  полоса из сегментов (до 6, ширина — доля share, зазор 4, высота 16, radius/xs) и легенда Legend item с маркером Bar. segments: [{ label, share, series }] — series 1–8 (по умолчанию 4, 5, 8, 6, 7, 3 как Figma). */
const SBW_SERIES = [4, 5, 8, 6, 7, 3];
/** @deprecated 03.12 — доли одного итога собирать из частей (docs/patterns.md §7.10: Card + Section header + сумма + StatusBar + LegendItem); удаление — следующий major (NM-14). */
function StackedBarWidget({ title, value, caption, segments = [], label, className, ...rest }) {
  nextMajor('StackedBarWidget', 'компонент устарел (03.12) и будет удалён в следующем major — соберите Card + SectionHeader + сумму + StatusBar + LegendItem (docs/patterns.md §7.10).');
  const list = segments.slice(0, 6);
  const total = list.reduce((a, sg) => a + (Number(sg.share) || 0), 0) || 1;
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-sbw', className), ...rest },
    h('div', { className: 'emcd-sbw__top' }, h('div', { className: 'emcd-sbw__metric' }, h('span', { className: 'emcd-sbw__title' }, title), h('span', { className: 'emcd-sbw__value' }, value)),
      caption != null && h('span', { className: 'emcd-sbw__caption' }, caption)),
    h('div', { className: 'emcd-sbw__track', role: 'img', 'aria-label': list.map((sg) => `${sg.label} ${Math.round(((Number(sg.share) || 0) / total) * 100)} %`).join(', ') },
      list.map((sg, i) => h('span', { key: i, className: cx('emcd-sbw__segment', 'emcd-legend-swatch--s' + (sg.series ?? SBW_SERIES[i])), style: { flexGrow: Number(sg.share) || 0 } }))),
    h('ul', { className: 'emcd-legend emcd-sbw__legend' }, list.map((sg, i) => h('li', { key: i }, h(LegendItem, { label: sg.label, series: sg.series ?? SBW_SERIES[i] })))));
}

const ACC_ICONS4 = ['plus', 'refresh', 'exchange', 'send']; // §3.1: Пополнить · Обменять · Перевести · Вывести (Figma: icon/plus · icon/refresh · icon/exchange · icon/send)
/** Account widget (draft, виджет; 1:1 по составу legacy «Account» Web App) — баланс счёта. type: main — сумма + панель счетов (rows: [{ label, value, lock, badge }], pending — «На выводе» под разделителем)
 *  и три быстрых действия (actions: [{ label, icon, onClick }], первое — основное); trading — сумма + изменения (changes: [{ caption, value, decimals, tone }], showChanges) + кнопка «Перевести» (onTransfer);
 *  mining — только сумма. label + info (пояснение у «i»), amount + decimals (дробная часть Heading/MD text/tertiary).
 *  03.12 (Figma Type × Layout, только добавлено — L-081): layout compact (по умолчанию, прежний вид) | web — строка на всю ширину (Web App «Все счета»): сумма слева, справа actions кнопками L
 *  (первое — Primary; по умолчанию иконки plus · refresh · send) и отдельно «Перевести» (main, trading); подсчета полосой surface/level-2 с отводом от суммы, pending справа.
 *  06.12 (E-133, только добавлено; compact main): actions — до 4 в заданном порядке; полный набор §3.1 — Пополнить · Обменять · Перевести · Вывести (иконки по умолчанию plus · refresh · exchange · send);
 *  с тремя actions — прежний вид (иконки plus · exchange · send).
 *  showSubBalances (= Show sub-balances) и showPending (= Show pending) — по умолчанию true; showInfo / showBadge — как Show info / Show badge. Mining — всегда без действий. */
function AccountWidget({ type = 'main', layout = 'compact', label, info, amount, decimals, rows = [], pending, actions = [], changes = [], showChanges = true, showSubBalances = true, showPending = true, showInfo = true, showBadge = true, transferLabel = 'Перевести', onTransfer, className, ...rest }) {
  if (arguments[0] && arguments[0].showInfo === undefined && info != null) nextMajor('AccountWidget.showInfo', 'без showInfo сейчас ⓘ видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
  const acts = actions.slice(0, 4); // E-133 (06.12): до 4 действий в заданном порядке (§3.1: Пополнить · Обменять · Перевести · Вывести)
  const head = h('div', { className: 'emcd-account__header' },
    h('span', { className: 'emcd-account__label-row' }, h('span', { className: 'emcd-account__label' }, label), showInfo && info != null && h('span', { className: 'emcd-account__info', title: typeof info === 'string' ? info : undefined, role: 'img', 'aria-label': typeof info === 'string' ? info : 'Пояснение' }, h(Icon, { name: 'info', size: 'sm' }))),
    h('span', { className: 'emcd-account__amount' }, h('span', { className: 'emcd-account__value' }, amount), decimals != null && h('span', { className: 'emcd-account__decimals' }, decimals)));
  const row = (r, k) => h('div', { key: k, className: 'emcd-account__row' }, r.lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-account__lock' }), h('span', { className: 'emcd-account__row-label' }, r.label),
    showBadge && layout !== 'web' && r.badge != null && h(Badge, { size: 's', tone: 'accent', style: 'solid', label: r.badge }), h('span', { className: 'emcd-account__row-value' }, r.value));
  const changesEl = type === 'trading' && showChanges && changes.length > 0 && h('div', { className: 'emcd-account__changes' }, changes.map((c, i) => h('div', { key: i, className: 'emcd-account__change' },
    h('span', { className: 'emcd-account__label' }, c.caption), h('span', { className: cx('emcd-account__change-value', c.tone && 'emcd-account__change-value--' + c.tone) }, c.value, c.decimals != null && h('span', { className: 'emcd-account__change-decimals' }, c.decimals)))));
  if (layout === 'web') {
    const wrow = (r, k) => h('span', { key: k, className: 'emcd-account__row' }, h('span', { className: 'emcd-account__row-label', title: typeof r.label === 'string' ? r.label : undefined }, r.label),
      h('span', { className: 'emcd-account__row-value' }, r.value), r.lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-account__lock' }));
    const subs = type === 'main' && showSubBalances && (rows.length > 0 || (showPending && pending));
    return h('section', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-account', 'emcd-account--' + type, 'emcd-account--web', className), ...rest },
      h('div', { className: 'emcd-account__top' }, h('div', { className: 'emcd-account__lead' }, head, changesEl),
        type !== 'mining' && h('div', { className: 'emcd-account__buttons' },
          type === 'main' && actions.length > 0 && h('div', { className: 'emcd-account__button-group' }, actions.slice(0, 3).map((a, i) => h(Button, { key: i, type: i === 0 ? 'primary' : 'secondary', size: 'l', label: a.label, iconLeft: icon(a.icon ?? ['plus', 'refresh', 'send'][i]), onClick: a.onClick }))),
          h(Button, { type: 'secondary', size: 'l', label: transferLabel, iconLeft: h(Icon, { name: 'exchange' }), onClick: onTransfer }))),
      subs && h('div', { className: 'emcd-account__sub' }, h('span', { className: 'emcd-account__connector', 'aria-hidden': true }),
        h('div', { className: 'emcd-account__strip' }, h('span', { className: 'emcd-account__accounts' }, rows.map((r, i) => [i > 0 && h('span', { key: 's' + i, className: 'emcd-account__sep', 'aria-hidden': true }), wrow(r, i)])),
          showPending && pending && wrow(pending, 'p'))));
  }
  return h('section', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-account', 'emcd-account--' + type, className), ...rest },
    type === 'trading' ? h('div', { className: 'emcd-account__top' }, head,
      showChanges && changes.length > 0 && h('div', { className: 'emcd-account__changes' }, changes.map((c, i) => h('div', { key: i, className: 'emcd-account__change' },
        h('span', { className: 'emcd-account__label' }, c.caption), h('span', { className: cx('emcd-account__change-value', c.tone && 'emcd-account__change-value--' + c.tone) }, c.value, c.decimals != null && h('span', { className: 'emcd-account__change-decimals' }, c.decimals)))))) : head,
    type === 'main' && h('div', { className: 'emcd-account__panel' },
      showSubBalances && h('div', { className: 'emcd-account__list' }, rows.map((r, i) => row(r, i)), showPending && pending && h(Divider, { key: 'd' }), showPending && pending && row(pending, 'p')),
      actions.length > 0 && h('div', { className: 'emcd-account__actions' }, h('div', { className: cx('emcd-account__action-group', acts.length === 4 && 'emcd-account__action-group--four') }, acts.map((a, i) => h('button', { key: i, type: 'button', className: cx('emcd-account__action', i === 0 && 'emcd-account__action--primary'), onClick: a.onClick },
        icon(a.icon ?? (acts.length === 4 ? ACC_ICONS4 : ['plus', 'exchange', 'send'])[i]), h('span', { className: 'emcd-account__action-label' }, a.label)))))),
    type === 'trading' && h('div', { className: 'emcd-account__footer' }, h(Button, { type: 'secondary', size: 'l', label: transferLabel, iconLeft: h(Icon, { name: 'exchange' }), onClick: onTransfer, className: 'emcd-btn--xl emcd-account__transfer' })));
}

/** Currency item (draft, виджет) — строка одной монеты (03.12, основной майнинг: Web App «Дашборд» / «Начисления и выплаты», App «Все счета», лента тикеров).
 *  layout: row — строка списка (монета 32; rate — тикер Label/LG + название Body/SM, справа value Label/LG и Badge изменения; balance — «amount тикер» Label/MD слева, ≈ фиат text/tertiary справа, одна строка; min size/card/min)
 *  | inline — лента тикеров (плашка surface/level-1, монета 16, тикер Label/MD text/tertiary, value Label/SM, изменение текстом по знаку, period — Badge S «24Ч»; balance — value + caption)
 *  | account — строка App «Все счета» (amount + тикер / caption ≈ фиат слева, value — курс / изменение текстом справа, шеврон).
 *  trailing: rate — value + change (тон по знаку: + success, − danger, 0 neutral; changeTone — явно) | balance — сумма + caption (≈ фиат).
 *  Без layout — прежний вид Geometria (монета 40, название, число Heading/XL) до следующего major (NM-10). */
const CI_TONE = (c) => { const t = String(c ?? '').trim(); return /^[+]/.test(t) ? 'success' : /^[-−–]/.test(t) ? 'danger' : 'neutral'; };
function CurrencyItem({ coin = 'btc', name, value, ticker, caption, change, changeTone, trailing = 'rate', layout, showName = true, coinAmount, period = '24Ч', className, ...rest }) {
  if (layout == null) return h('div', { className: cx('emcd-currency-item', className), ...rest },
    h('span', { className: 'emcd-currency-item__title' }, h(Coin, { coin, size: 'xl' }), h('span', { className: 'emcd-currency-item__name' }, name)),
    h('span', { className: 'emcd-currency-item__value' }, value));
  // 03.12 (вторая правка): row + balance — «сумма тикер» слева и ≈ фиат справа в одну строку (Web App «Начисления»); inline — лента тикеров App (монета 16, тикер text/tertiary, курс, изменение текстом, период «24Ч»);
  // account — строка App «Все счета» (amount + тикер и caption ≈ фиат слева, курс value и изменение текстом справа, шеврон). coinAmount — баланс в монете (Figma Coin amount; без него — value).
  const rate = trailing !== 'balance';
  const inline = layout === 'inline', account = layout === 'account';
  const lay = inline ? 'inline' : account ? 'account' : 'row';
  const tickerEl = h('span', { key: 't', className: 'emcd-currency-item__ticker', title: typeof ticker === 'string' ? ticker : undefined }, ticker ?? String(coin).toUpperCase());
  const delta = change != null && h('span', { key: 'c', className: cx('emcd-currency-item__delta', 'emcd-currency-item__delta--' + (changeTone ?? CI_TONE(change))) }, change);
  const amountRow = (!inline && (account || !rate)) && h('span', { className: 'emcd-currency-item__line' }, h('span', { className: 'emcd-currency-item__amount' }, coinAmount ?? value), tickerEl);
  const lead = h('span', { className: 'emcd-currency-item__lead' }, h(Coin, { coin, size: inline ? 'xs' : 'l' }),
    h('span', { className: 'emcd-currency-item__text' },
      amountRow || tickerEl,
      !inline && !account && rate && showName && name != null && h('span', { className: 'emcd-currency-item__name', title: typeof name === 'string' ? name : undefined }, name),
      account && caption != null && h('span', { className: 'emcd-currency-item__fiat' }, caption)));
  const tail = account ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), delta]
    : inline ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), rate ? delta : caption != null && h('span', { key: 'f', className: 'emcd-currency-item__caption' }, caption), rate && period != null && h(Badge, { key: 'p', size: 's', label: period, className: 'emcd-currency-item__period' })]
      : rate ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), change != null && h(Badge, { key: 'c', size: 's', tone: changeTone ?? CI_TONE(change), label: change, className: 'emcd-currency-item__change' })]
        : [caption != null && h('span', { key: 'f', className: 'emcd-currency-item__caption' }, caption)];
  return h('div', { className: cx('emcd-currency-item', 'emcd-currency-item--' + lay, className), 'data-trailing': rate ? 'rate' : 'balance', ...rest },
    lead, h('span', { className: 'emcd-currency-item__trailing' }, tail),
    account && h(Icon, { name: 'chevron-right', size: 'md', className: 'emcd-currency-item__chevron' }));
}

/** Profile block (draft, виджет; 1:1 по составу Geometria «Profile block») — сводка профиля: Avatar XL + «Логин» (info) + логин Heading/XL; «Верификация личности» — Status M (verification: { tone, label });
 *  showSecurity + security: { tone, label, onClick } — Badge M; «Последний вход» (lastLogin, onLastLogin); showAddress + address — ссылка наблюдателя: Input L Read-only + «копировать» (onCopy).
 *  Карточка surface/level-1 + border/subtle, radius/sm, поля 16 · 16 · 20, зазор 24. */
function ProfileBlock({ login, layout, initials, avatarSrc, showInfo = true, infoLabel = 'Логин для входа', verification = { tone: 'danger', label: 'Не верифицирован' }, verificationLabel = 'Верификация личности',
  showSecurity = false, security, securityLabel = 'Безопасность', lastLogin, lastLoginLabel = 'Последний вход', onLastLogin, showAddress = true, address, addressLabel = 'Ссылка наблюдателя', onCopy, copyLabel = 'Копировать',
  loginLabel = 'Логин', uuid, showUuid = true, onCopyUuid, copyUuidLabel = 'Копировать UUID', showCurrency = true, currency, currencyLabel = 'Валюта отображения', onCurrency, onEditLogin, editLoginLabel = 'Изменить логин', className, ...rest }) {
  if (arguments[0] && arguments[0].showInfo === undefined) nextMajor('ProfileBlock.showInfo', 'без showInfo сейчас ⓘ у логина видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно.'); // NM-16, см. docs/LESSONS.md#l-081
  if (layout === 'row' || layout === 'stack') return ProfileBlockLayout({ login, initials, avatarSrc, showInfo, infoLabel, loginLabel, verification, verificationLabel, showSecurity, security, securityLabel, lastLogin, lastLoginLabel, onLastLogin,
    showAddress, address, addressLabel, onCopy, copyLabel, layout, uuid, showUuid, onCopyUuid, copyUuidLabel, showCurrency, currency, currencyLabel, onCurrency, onEditLogin, editLoginLabel, className, rest });
  const lab = (t, chevron, onClick) => h(onClick ? 'button' : 'span', { type: onClick ? 'button' : undefined, onClick, className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, t), chevron && h(Icon, { name: 'chevron-right', size: 'sm', className: 'emcd-profile__chevron' }));
  return h('section', { className: cx('emcd-profile', className), ...rest },
    h('div', { className: 'emcd-profile__user' }, h(Avatar, { size: 'xl', name: login, initials, src: avatarSrc }),
      h('div', { className: 'emcd-profile__login' }, h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, loginLabel), showInfo && h('span', { role: 'img', 'aria-label': infoLabel, title: infoLabel, className: 'emcd-profile__info' }, h(Icon, { name: 'info', size: 'sm' }))),
        h('span', { className: 'emcd-profile__name' }, login))),
    h('div', { className: 'emcd-profile__section' }, lab(verificationLabel), h(Status, { size: 'm', tone: verification.tone, label: verification.label })),
    showSecurity && security && h('div', { className: 'emcd-profile__section' }, lab(securityLabel, true, security.onClick), h(Badge, { size: 'm', tone: security.tone ?? 'danger', label: security.label })),
    lastLogin != null && h('div', { className: 'emcd-profile__section' }, lab(lastLoginLabel, true, onLastLogin), h('span', { className: 'emcd-profile__value' }, lastLogin)),
    showAddress && address != null && h(Input, { size: 'l', labelPosition: 'above', state: 'readonly', label: addressLabel, value: address, readOnly: true,
      trailing: h(IconButton, { type: 'link', size: 's', label: copyLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopy }) }));
}

/** Profile block, Layout Row | Stack (03.12, 1:1 по Web App «Профиль»: Web — в ряд, mobile web — строками). Только при заданном `layout`; без него — прежний вид.
 *  Шапка: Avatar XL + «Логин» ⓘ + логин и ✎ (onEditLogin, editLoginLabel — Icon button Link S), UUID с копированием (showUuid, uuid, onCopyUuid). Ячейки: «Верификация личности» — Badge S (verification), «Безопасность» › — Badge S (security, по умолчанию { danger, «Низкая» }),
 *  «Валюта отображения» › (showCurrency, currency: { symbol, label }, onCurrency), «Последний вход» › (lastLogin, onLastLogin). Row — ячейки в ряд, шеврон у подписи; Stack — строки через Divider, шеврон справа. */
function ProfileBlockLayout({ login, initials, avatarSrc, showInfo, infoLabel, loginLabel, verification, verificationLabel, showSecurity, security, securityLabel, lastLogin, lastLoginLabel, onLastLogin,
  showAddress, address, addressLabel, onCopy, copyLabel, layout, uuid, showUuid, onCopyUuid, copyUuidLabel, showCurrency, currency, currencyLabel, onCurrency, onEditLogin, editLoginLabel, className, rest }) {
  const sec = security ?? { tone: 'danger', label: 'Низкая' };
  const cell = (key, label, value, onClick, chevron = true) => {
    const body = h('span', { className: 'emcd-profile__body' },
      h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, label), chevron && h(Icon, { name: 'chevron-right', size: 'sm', className: 'emcd-profile__chevron emcd-profile__chevron--inline' })),
      value);
    const end = chevron && h(Icon, { name: 'chevron-right', size: 'lg', className: 'emcd-profile__chevron emcd-profile__chevron--end' });
    return h('div', { key, className: 'emcd-profile__cell' }, onClick ? h('button', { type: 'button', className: 'emcd-profile__row', onClick }, body, end) : h('div', { className: 'emcd-profile__row' }, body, end));
  };
  return h('section', { className: cx('emcd-profile', `emcd-profile--${layout}`, className), ...rest },
    h('div', { className: 'emcd-profile__head' },
      h('div', { className: 'emcd-profile__user' }, h(Avatar, { size: 'xl', name: login, initials, src: avatarSrc }),
        h('div', { className: 'emcd-profile__login' }, h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, loginLabel), showInfo && h('span', { role: 'img', 'aria-label': infoLabel, title: infoLabel, className: 'emcd-profile__info' }, h(Icon, { name: 'info', size: 'sm' }))),
          h('span', { className: 'emcd-profile__name-row' }, h('span', { className: 'emcd-profile__name' }, login),
            onEditLogin && h(IconButton, { type: 'link', size: 's', label: editLoginLabel, icon: h(Icon, { name: 'edit', size: 'sm' }), onClick: onEditLogin, className: 'emcd-profile__edit' })))),
      showUuid && uuid != null && h('div', { className: 'emcd-profile__uuid' }, h('span', { className: 'emcd-profile__uuid-text' }, `UUID ${uuid}`),
        h(IconButton, { type: 'link', size: 's', label: copyUuidLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopyUuid }))),
    h('div', { className: 'emcd-profile__facts' },
      // 03.12 (вторая правка, 1:1 Web App «Профиль»): верификация — нейтральная плашка Badge S с точкой статуса («● Не верифицирован»); цвет точки — verification.tone
      cell('verification', verificationLabel, h(Badge, { size: 's', tone: 'neutral', label: verification.label, className: 'emcd-profile__verification',
        icon: h('span', { className: cx('emcd-profile__dot', 'emcd-profile__dot--' + (verification.tone ?? 'danger')), 'aria-hidden': true }) }), null, false),
      showSecurity && cell('security', securityLabel, h(Badge, { size: 's', tone: sec.tone ?? 'danger', label: sec.label }), sec.onClick),
      showCurrency && currency && cell('currency', currencyLabel, h('span', { className: 'emcd-profile__currency' }, h(Avatar, { size: 'xs', initials: currency.symbol, name: currency.label }), h('span', { className: 'emcd-profile__value' }, currency.label)), onCurrency),
      lastLogin != null && cell('last-login', lastLoginLabel, h('span', { className: 'emcd-profile__value' }, lastLogin), onLastLogin)),
    showAddress && address != null && h(Input, { size: 'l', labelPosition: 'above', state: 'readonly', label: addressLabel, value: address, readOnly: true,
      trailing: h(IconButton, { type: 'link', size: 's', label: copyLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopy }) }));
}

/** Authorization widget (draft, виджет; Figma «Authorization widget», 03.12 — оси Container × Step × Switch × State, 1:1 по составу продуктов: Web App, App, WL B2C / B2B,
 *  Geometria Web / App, Мониторинг, Mining US). Прежний API (type / defaultType / onTypeChange, showExternalLogin, phone / email поля, карточка 436) работает как раньше —
 *  новые props только добавлены (L-081); ломающее — в docs/migration/next-major.md (NM-AW-*).
 *  container: card (карточка, по умолчанию) | panel (правая панель split 585, без фона) | screen (полный экран 375, кнопка внизу) | bare (только содержимое — тело Modal / Sheet).
 *  step: welcome | sign-in | registration | activation | reset-request | new-password | code (управляемый: step + onStepChange; type / onTypeChange — прежние имена, reset-password = reset-request).
 *  switch: tabs (Segmented вверху; по умолчанию) | link («Еще нет аккаунта? Создайте») | none — только на шагах sign-in и registration.
 *  state: default | error — error (текст) — общая ошибка над кнопкой (role=alert); ошибки полей — через phoneProps / emailProps / passwordProps … (state, error).
 *  providers: [{ id, label, icon, onClick }] — слот Providers (порядок задаёт продукт; Divider «или» — providersDivider); без него — прежняя кнопка externalLabel. Screen — кнопки Secondary (App «Привет, майнер», 03.12), Card / Panel — Tertiary.
 *  Булевы как в Figma: showProviders (= showExternalLogin), showForgot, showPromoCode, showLegalNote, showSupportLink, showOrgId, showPaste, showResend. */
const AUTH_TITLE = { welcome: 'Привет, майнер', 'sign-in': 'Войти в аккаунт', registration: 'Создание аккаунта', activation: 'Активация аккаунта', 'reset-request': 'Восстановление пароля', 'new-password': 'Введите новый пароль', code: 'Введите код из Google Authenticator' };
const AUTH_DESC = { welcome: 'Создай аккаунт или авторизуйся', activation: 'Проверьте данные и придумайте пароль для входа', 'reset-request': 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', code: 'Чтобы войти в систему' };
const AUTH_SUBMIT = { 'sign-in': 'Войти', registration: 'Создать аккаунт', activation: 'Продолжить', 'reset-request': 'Сбросить пароль', 'new-password': 'Изменить пароль', code: 'Подтвердить' };
const authStep = (s) => (s === 'reset-password' ? 'reset-request' : s);
function AuthorizationWidget({ container = 'card', step, defaultStep, onStepChange, switch: switchMode = 'tabs', state = 'default', error,
  type, defaultType = 'sign-in', onTypeChange, showProviders, showExternalLogin = true, providers, providersDivider = 'или',
  showForgot = true, showPromoCode = true, promoLabel = 'Есть промокод?', onPromoCode, showLegalNote = true, legalNote, showSupportLink = true,
  supportNote = 'Чтобы зарегистрироваться или восстановить пароль, напишите в поддержку', showOrgId = true, orgIdProps, nicknameProps, identifier,
  showPaste = true, pasteLabel = 'Вставить код', onPaste, codeLength = 6, codeProps, closeLabel = 'Закрыть', onClose,
  switchText, switchLinkLabel, onSwitch,
  onSubmit, submitLabel,
  signInLabel = 'Вход', registrationLabel = 'Регистрация', tabsLabel = 'Вход или регистрация',
  phonePlaceholder = 'Ваш номер телефона', passwordPlaceholder = 'Пароль', confirmPlaceholder = 'Подтверждение пароля', emailPlaceholder = 'Электронная почта',
  phoneProps, passwordProps, confirmProps, emailProps, requirements,
  dividerLabel = 'Или', externalLabel = 'Продолжить через Госуслуги', onExternalLogin, forgotLabel = 'Забыли пароль?', onForgot,
  title = 'Восстановление пароля', description = 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', backLabel = 'Назад', onBack,
  showResend = false, resendLabel = 'Отправить письмо снова', onResend, className, ...rest }) {
  // прежние умолчания title / description / resendLabel — тексты сброса; на других шагах — тексты шага (L-081: умолчания props не меняем)
  const OLD = { title: 'Восстановление пароля', description: 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', resend: 'Отправить письмо снова' };
  const [raw, setRaw] = useControllable(step ?? type, defaultStep ?? defaultType, (v, e) => { if (onStepChange) onStepChange(v, e); if (onTypeChange) onTypeChange(v === 'reset-request' ? 'reset-password' : v, e); });
  const cur = authStep(raw);
  const setCur = (v, e) => setRaw(v, e);
  const legacyApi = step === undefined && defaultStep === undefined && !onStepChange; // прежний API: onSubmit / onTypeChange получают reset-password
  const card = container === 'card';
  const reset = cur === 'reset-request';
  const reg = cur === 'registration';
  const entry = cur === 'sign-in' || reg;
  const sw = entry ? switchMode : 'none';
  const b2b = card && cur === 'sign-in' && sw === 'none';
  const legacy = card && entry && sw === 'tabs'; // прежний вид Sign in / Registration — порядок и состав как до 03.12
  const provOn = (showProviders ?? showExternalLogin) && (entry || cur === 'welcome') && !b2b;
  const idKind = identifier ?? (legacy ? 'phone' : 'email');
  const submit = submitLabel ?? AUTH_SUBMIT[cur];
  // 03.12 (вторая правка): Panel — подписи всех полей формы над полем (Web App, одна подпись в форме): Email / Телефон, Пароль, Повторите пароль
  const panelLabel = (t) => (container === 'panel' ? { label: t, labelPosition: 'above' } : {});
  const field = (placeholder, inputType, autoComplete, extra) => h(Input, { size: 'l', placeholder, 'aria-label': container === 'panel' ? undefined : placeholder, type: inputType, autoComplete, ...panelLabel(inputType === 'tel' ? 'Телефон' : 'Email'), ...extra });
  const pass = (placeholder, req, extra) => h(PasswordField, { size: 'l', label: container === 'panel' ? (extra && extra.autoComplete === 'new-password' && !req ? 'Повторите пароль' : 'Пароль') : null, placeholder, 'aria-label': container === 'panel' ? undefined : placeholder, showRequirements: req, requirements, ...extra });
  const providerList = provOn && (providers
    ? providers.map((p, i) => (p === 'divider' ? h(Divider, { key: 'd' + i, label: true, labelText: providersDivider })
      : h(Button, { key: p.id ?? i, type: container === 'screen' ? 'secondary' : 'tertiary', size: 'l', label: p.label, iconLeft: p.icon, onClick: p.onClick, className: 'emcd-btn--xl emcd-auth__wide' })))
    : [h(Divider, { key: 'd', label: true, labelText: dividerLabel }), h(Button, { key: 'x', type: 'tertiary', size: 'l', label: externalLabel, onClick: onExternalLogin, className: 'emcd-btn--xl emcd-auth__wide' })]);
  const forgot = cur === 'sign-in' && !b2b && showForgot && h(Button, { key: 'f', type: 'link', size: 'l', className: 'emcd-btn--xl', label: forgotLabel, onClick: (e) => { if (onForgot) onForgot(e); setCur(legacyApi ? 'reset-password' : 'reset-request', e); } });
  const back = (reset || cur === 'new-password' || (cur === 'code' && container === 'screen'))
    && h(IconButton, { key: 'b', type: 'tertiary', size: 'm', label: backLabel, icon: h(Icon, { name: 'chevron-left' }), onClick: (e) => { if (onBack) onBack(e); if (reset) setCur('sign-in', e); }, className: 'emcd-auth__back' });
  const close = cur === 'code' && card && h(IconButton, { key: 'c', type: 'tertiary', size: 'm', label: closeLabel, icon: h(Icon, { name: 'close' }), onClick: onClose, className: 'emcd-auth__close' });
  const titleText = title !== OLD.title ? title : AUTH_TITLE[cur];
  const descText = description !== OLD.description ? description : AUTH_DESC[cur];
  const showTitle = cur === 'welcome' || !(entry && (sw === 'tabs' || b2b));
  const header = [
    entry && sw === 'tabs' && h(Segmented, { key: 't', size: 'l', block: true, label: tabsLabel, value: reg ? 'registration' : 'sign-in', onChange: (v, e) => setCur(v, e),
      items: [{ value: 'sign-in', label: signInLabel }, { value: 'registration', label: registrationLabel }] }),
    showTitle && h('h2', { key: 'h', className: 'emcd-auth__title' }, titleText),
    showTitle && descText && !entry && h('p', { key: 'p', className: 'emcd-auth__desc' }, descText),
    sw === 'link' && h('p', { key: 'l', className: 'emcd-auth__switch' }, h('span', { className: 'emcd-auth__switch-text' }, switchText ?? (reg ? 'Уже есть аккаунт?' : 'Еще нет аккаунта?')),
      h(Button, { type: 'link', size: 'm', label: switchLinkLabel ?? (reg ? 'Войти' : (container === 'screen' ? 'Создать' : 'Создайте')), onClick: (e) => { if (onSwitch) onSwitch(e); setCur(reg ? 'sign-in' : 'registration', e); } })),
  ].filter(Boolean);
  const idField = idKind === 'phone' ? field(phonePlaceholder, 'tel', 'tel', phoneProps) : field(emailPlaceholder, idKind === 'email' ? 'email' : 'text', idKind === 'email' ? 'email' : 'username', emailProps);
  const links = [
    !card && forgot,
    reg && !card && showPromoCode && h(Button, { key: 'p', type: 'link', size: 'm', label: promoLabel, onClick: onPromoCode }),
    cur === 'code' && showPaste && h(Button, { key: 'v', type: 'link', size: 'm', label: pasteLabel, onClick: onPaste }),
  ].filter(Boolean);
  const fields = [
    (b2b || cur === 'activation') && showOrgId && h(Input, { key: 'o', size: 'l', label: 'ID организации', hint: 'Понадобится для входа, если у вас несколько организаций', ...orgIdProps }),
    (entry || cur === 'activation' || reset) && h(React.Fragment, { key: 'i' }, idField),
    cur === 'activation' && h(Input, { key: 'n', size: 'l', label: 'Никнейм сотрудника', ...nicknameProps }),
    (entry || cur === 'activation' || cur === 'new-password') && h(React.Fragment, { key: 'w' }, pass(passwordPlaceholder, reg || cur === 'new-password', { autoComplete: cur === 'sign-in' ? 'current-password' : 'new-password', ...passwordProps })),
    ((reg && card) || cur === 'activation' || cur === 'new-password') && h(React.Fragment, { key: 'c' }, pass(confirmPlaceholder, false, { autoComplete: 'new-password', ...confirmProps })),
    cur === 'code' && h('input', { key: 'k', className: 'emcd-auth__code', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: codeLength, size: codeLength, 'aria-label': titleText, 'aria-invalid': state === 'error' || undefined, ...codeProps }),
    links.length > 0 && h('div', { key: 'x', className: 'emcd-auth__links' }, links),
  ].filter(Boolean);
  const actions = cur !== 'welcome' && [
    h(Button, { key: 's', type: 'primary', size: 'l', htmlType: 'submit', label: submit, className: 'emcd-btn--xl emcd-auth__wide' }),
    card && entry && providerList && h('div', { key: 'a', className: 'emcd-auth__alt' }, providerList),
    card && forgot,
    (reset || cur === 'code') && showResend && h(Button, { key: 'r', type: 'link', size: 'l', className: 'emcd-btn--xl', label: resendLabel !== OLD.resend ? resendLabel : (cur === 'code' ? 'Запросить код повторно' : OLD.resend), onClick: onResend }),
  ].filter(Boolean);
  const legal = (cur === 'welcome' || reg) && showLegalNote && (legalNote ?? (card ? null : (cur === 'welcome' ? 'При создании аккаунта ты соглашаешься с условиями использования' : 'При создании аккаунта вы соглашаетесь с условиями использования, условиями оказания услуг и порядком начисления вознаграждения')));
  const support = b2b && showSupportLink && supportNote;
  if (legacy) {
    return h('form', { className: cx('emcd-auth', 'emcd-auth--card', className), 'data-state': state, noValidate: true, onSubmit: (e) => { e.preventDefault(); if (onSubmit) onSubmit(e, raw); }, ...rest },
      h('div', { className: 'emcd-auth__form' }, header, h('div', { className: 'emcd-auth__fields' }, fields)),
      state === 'error' && error && h('p', { className: 'emcd-auth__error', role: 'alert' }, error),
      h('div', { className: 'emcd-auth__actions' }, actions),
      legal && h('p', { className: 'emcd-auth__legal' }, legal));
  }
  const keepOld = card && reset && legacyApi; // прежний сброс (type / defaultType): без data-step — прежние зазоры и Heading/XL (NM-09)
  return h('form', { className: cx('emcd-auth', 'emcd-auth--' + container, reset && 'emcd-auth--reset', className), 'data-step': keepOld ? undefined : cur, 'data-state': state, noValidate: true, onSubmit: (e) => { e.preventDefault(); if (onSubmit) onSubmit(e, raw); }, ...rest },
    (back || close) && h('div', { className: 'emcd-auth__nav' }, back, close),
    header.length > 0 && h('div', { className: 'emcd-auth__header' }, header),
    fields.length > 0 && h('div', { className: 'emcd-auth__fields' }, fields),
    state === 'error' && error && h('p', { className: 'emcd-auth__error', role: 'alert' }, error),
    actions && h('div', { className: 'emcd-auth__actions' }, actions),
    !card && providerList && h('div', { className: 'emcd-auth__providers' }, providerList),
    (legal || support) && h('div', { className: 'emcd-auth__footer' }, legal && h('p', { className: 'emcd-auth__legal' }, legal), support && h('p', { className: 'emcd-auth__support' }, support)));
}

/** Table summary bar (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12) — итог под таблицей: слева label (Label/MD text/tertiary) + total, справа статусы — Legend item
 *  с маркером Bar статусного цвета и значением. statuses: [{ tone: 'danger'|'warning'|'success'|'neutral', label, value }] (нет значения — «—»); showStatuses. */
function TableSummaryBar({ label = 'Всего устройств', total, statuses = [], showStatuses = true, maxStatuses, showMore, more, moreLabel, className, ...rest }) {
  // 03.12: строка не переносится — статусы в одну строку, лишние (больше maxStatuses) — «+N» (Figma Show more / More); подпись ≤ 160 (size/legend-item/max) «…», число не усекается
  const shown = maxStatuses != null ? statuses.slice(0, Math.max(0, maxStatuses)) : statuses;
  const hidden = statuses.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('div', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-tsb', className), ...rest },
    h('div', { className: 'emcd-tsb__total' }, h('span', { className: 'emcd-tsb__label', title: typeof label === 'string' ? label : undefined }, label), h('span', { className: 'emcd-tsb__value' }, total)),
    showStatuses && statuses.length > 0 && h('ul', { className: 'emcd-tsb__statuses' }, shown.map((st, i) => h('li', { key: i },
      h(LegendItem, { marker: 'bar', tone: st.tone, label: st.label, value: st.value ?? '—', showValue: true }))),
    moreOn && h('li', { key: 'more', className: 'emcd-tsb__more', title: moreLabel ?? statuses.slice(shown.length).map((st) => `${st.label} ${st.value ?? '—'}`).join(' · ') }, more ?? `+${hidden}`)));
}

/** Stat strip (draft, виджет; WL B2C «Статистика», 1:1 по составу 02.12) — 2–4 показателя в ряд на равной ширине: label (Label/LG text/secondary), value (Heading/LG),
 *  caption (Label/MD text/tertiary: ≈ фиат, пояснение). stats: [{ label, value, caption }]; showCaptions; showDivider — Divider перед последним (итоговым) показателем.
 *  03.12 (только добавлено): layout — row (по умолчанию, прежний вид) | stack (Compact, мобильный веб: столбиком, итог последним за Divider Horizontal)
 *  | hero (Compact, App: stats[0] — крупное значение сверху по центру, ниже 2–3 ячейки через Divider Vertical); showHeader + title + headerTrailing —
 *  шапка с ровно одним элементом (селектор — Button Tertiary + chevron-down, Button или Segmented). */
function StatStrip({ stats = [], showCaptions = true, showDivider = true, layout = 'row', showHeader = false, title, headerTrailing, label, className, ...rest }) {
  const lay = layout === 'stack' || layout === 'hero' ? layout : 'row';
  const all = stats.slice(0, 4);
  const hero = lay === 'hero' ? all[0] : null;
  const list = lay === 'hero' ? all.slice(1) : all;
  const header = showHeader && (title != null || headerTrailing != null);
  // 03.12 (только добавлено): st.info — текст тултипа, ⓘ сразу после подписи (Figma Show info, 1:1 127811:87013 «Прогноз на сегодня»); Hero — без подписей под значениями (App, Figma: caption в Hero скрыт)
  const lab = (st) => (st.info ? h('span', { className: 'emcd-stat-strip__label-row' }, h('span', { className: 'emcd-stat-strip__label' }, st.label),
    h(Tooltip, { text: st.info }, h('button', { type: 'button', className: 'emcd-stat-strip__info', 'aria-label': 'Подробнее: ' + st.label }, I.info()))) : h('span', { className: 'emcd-stat-strip__label' }, st.label));
  const stat = (st, i) => h('div', { key: 's' + i, className: 'emcd-stat-strip__stat' }, lab(st),
    h('div', { className: 'emcd-stat-strip__body' }, h('span', { className: 'emcd-stat-strip__value' }, st.value),
      showCaptions && lay !== 'hero' && st.caption != null && h('span', { className: 'emcd-stat-strip__caption' }, st.caption)));
  const cells = list.flatMap((st, i) => (showDivider && list.length > 1 && i === list.length - 1 ? [h(Divider, { key: 'd', orientation: lay === 'stack' ? 'horizontal' : 'vertical', className: 'emcd-stat-strip__divider' }), stat(st, i)] : [stat(st, i)]));
  if (lay === 'row' && !header) return h('section', { role: 'group', 'aria-label': label, className: cx('emcd-stat-strip', className), ...rest }, cells);
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-stat-strip', 'emcd-stat-strip--' + lay, header && 'emcd-stat-strip--header', className), ...rest },
    header && h('div', { className: 'emcd-stat-strip__header' }, title != null && h('h3', { className: 'emcd-stat-strip__title' }, title), headerTrailing != null && h('div', { className: 'emcd-stat-strip__trailing' }, headerTrailing)),
    hero && h('div', { className: 'emcd-stat-strip__hero' }, h('span', { className: 'emcd-stat-strip__hero-label' }, hero.label), h('span', { className: 'emcd-stat-strip__hero-value' }, hero.value)),
    hero && h(Divider, { className: 'emcd-stat-strip__hero-divider' }),
    h('div', { className: 'emcd-stat-strip__stats' }, cells));
}

/** Fleet summary (draft, виджет; Мониторинг «Главная» — «Устройства» и «Мощность», 1:1 по составу 02.12). Три числа в ряд (metrics: [{ label, value, unit }]: Label/MD text/tertiary,
 *  Heading/LG, единица text/tertiary) и под ними: type='statuses' — Status bar (caption, segments — как у StatusBar); type='capacity' — полоса занятости (control/track + used data/5,
 *  radius/xs, высота 16): capacity = { caption: 'Мощность', used, total, usedLabel, restLabel, usedInfo, restInfo } — легенда «Используемая / Остаток» с «i» (пояснение в title).
 *  05.12 (E-029, только добавлено): layout='stack' — метрики столбиком через 16 для Compact (06.12, E-131: подпись над числом, как в Figma Layout=Stack); по умолчанию 'row' — прежний вид.
 *  03.12 (только добавлено): type='hashrate' — WL B2B «Analytics → Mining» (карточка «Hashrates»): title (Label/LG text/primary) + три числа + Status bar «Воркеры» из трёх статусов; title — у любого type, без него прежний вид. */
function FleetSummary({ type = 'statuses', layout = 'row', title, metrics = [], caption, segments = [], capacity = {}, label, className, ...rest }) {
  const c = { caption: 'Мощность', usedLabel: 'Используемая', restLabel: 'Остаток', ...capacity };
  const share = Number(c.total) > 0 ? Math.min(1, Math.max(0, Number(c.used) / Number(c.total))) : 0;
  const info = (text, k) => h('span', { key: k, className: 'emcd-fleet__info', role: 'img', 'aria-label': text || 'Пояснение', title: text || undefined }, h(Icon, { name: 'info', size: 'sm' }));
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-fleet', layout === 'stack' && 'emcd-fleet--stack', className), 'data-type': type, ...rest },
    title != null && h('p', { className: 'emcd-fleet__title' }, title),
    h('div', { className: 'emcd-fleet__metrics' }, metrics.slice(0, 3).map((m, i) => h('div', { key: i, className: 'emcd-fleet__metric' },
      h('span', { className: 'emcd-fleet__label' }, m.label),
      h('span', { className: 'emcd-fleet__value' }, m.value, m.unit != null && h('span', { className: 'emcd-fleet__unit' }, m.unit))))),
    type === 'capacity'
      ? h('div', { className: 'emcd-fleet__capacity' },
        c.caption != null && h('p', { className: 'emcd-fleet__caption' }, c.caption),
        h('div', { className: 'emcd-fleet__track', role: 'img', 'aria-label': `${c.usedLabel} ${Math.round(share * 100)} %` }, h('span', { className: 'emcd-fleet__used', style: { width: share * 100 + '%' } })),
        h('ul', { className: 'emcd-fleet__legend' },
          h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', series: 5, size: 'l' }), h('span', { className: 'emcd-fleet__item-label', title: typeof c.usedLabel === 'string' ? c.usedLabel : undefined }, c.usedLabel), info(c.usedInfo)),
          h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', tone: 'neutral', size: 'l' }), h('span', { className: 'emcd-fleet__item-label', title: typeof c.restLabel === 'string' ? c.restLabel : undefined }, c.restLabel), info(c.restInfo))))
      : h(StatusBar, { caption, segments }));
}
window.EMCD = { Button, IconButton, Badge, Chip, Checkbox, Radio, RadioGroup, Toggle, Input, Textarea, Modal, Counter, Status, Avatar, Divider, Spinner, Skeleton, Progress, StatusBar, BulkActionBar, Amount, Card, SectionHeader, Slider, Breadcrumbs, PageHeader, StatCard, Tooltip, Toast, Suggest, Tab, Tabs, Segment, Segmented, ListItem, Transaction, MenuItem, Menu, Select, PasswordField, Icon, Coin, AvatarGroup, CoinStack, NavItem, KeyValueRow, Search, SelectCompact, DateCell, Calendar, DateRangePanel, DateRangeField, PageIndicator, LegendSwatch, LegendItem, ChartMetric, TableHeaderCell, TableCell, TableRow, Table, PromoCard, SidebarNavItem, Sidebar, ChartCrosshair, ChartTooltip, Sparkline, ChartPlot, ChartCard, Sheet, TopBar, StatusSummary, PromoCarousel, ActionBar, FloatingButton, TabBarItem, TabBarDeprecated, TabBar, ChartGauge, ChartAxis, TooltipTour, EmptyState, TextBlock, StepperVertical, StepTextVertical, PeriodGrid, TimePickerWheel, StackedBarWidget, AccountWidget, CurrencyItem, ProfileBlock, AuthorizationWidget, TableSummaryBar, StatStrip, FleetSummary };
})();
