// Контроллер слоёв Modal · Sheet · Side panel (05.12, E-110 / E-111 / E-112 / E-113, внешний аудит EXT-01…04).
// Один на все окна и оба фреймворка: блок между маркерами @overlay-core дословно повторён в packages/react/src/index.js
// (tests/code/dom.mjs сверяет текст). Стек слоёв общий (globalThis) — React- и Vue-окна на одной странице видят друг друга.
// Что делает: фокус заперт в верхнем слое (Tab / Shift+Tab по кругу), начальный фокус ([data-autofocus] / [autofocus] → первый
// фокусируемый, кроме крестика → крестик → само окно), возврат фокуса на триггер при закрытии, блокировка прокрутки страницы,
// Escape и клик по затемнению — только у верхнего слоя и только при dismissible ≠ false; свайп вниз Sheet за грабер / шапку.
// См. docs/LESSONS.md#l-081 (поведение исправлено, API прежний: dismissible по умолчанию true).
// @overlay-core:begin
const OVERLAY_FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [contenteditable=""], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
function overlayState() {
  const g = typeof globalThis !== 'undefined' ? globalThis : {};
  if (!g.__emcdOverlay) g.__emcdOverlay = { stack: [], scroll: null, listening: false };
  return g.__emcdOverlay;
}
function overlayFocusables(el) {
  // E-641: hidden ancestors, disabled fieldsets and radio groups must follow native Tab semantics.
  const candidates = [...el.querySelectorAll(OVERLAY_FOCUSABLE)].filter((n) => {
    if (n.closest('[hidden], [inert], [aria-hidden="true"]') || n.matches(':disabled')) return false;
    if (n.hasAttribute('tabindex') && Number(n.getAttribute('tabindex')) < 0) return false;
    const style = getComputedStyle(n);
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    for (let p = n; p; p = p.parentElement) {
      if (getComputedStyle(p).display === 'none') return false;
      if (p.tagName === 'DETAILS' && !p.open && !p.querySelector('summary')?.contains(n)) return false;
      if (p === el) break;
    }
    return true;
  });
  return candidates.filter((n) => {
    if (n.tagName !== 'INPUT' || n.type !== 'radio' || !n.name) return true;
    const group = candidates.filter((r) => r.tagName === 'INPUT' && r.type === 'radio' && r.name === n.name && r.form === n.form);
    return n === (group.find((r) => r.checked) || group[0]);
  }).sort((a, b) => (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity));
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
  if (e.key !== 'Tab' || !top.trap || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
  const list = overlayFocusables(top.el);
  // E-641: control every Tab, not only boundaries. macOS WebKit may skip native buttons
  // and leave the document before the last DOM candidate ever receives focus.
  e.preventDefault();
  if (!list.length) { top.el.focus(); return; }
  const current = list.indexOf(document.activeElement);
  const next = current < 0 ? (e.shiftKey ? list.length - 1 : 0) : (current + (e.shiftKey ? -1 : 1) + list.length) % list.length;
  list[next].focus();
}
function overlayOnFocusIn(e) {
  const top = overlayTop();
  if (!top || !top.trap || !top.el.isConnected || top.el.contains(e.target)) return;
  overlayInitialFocus(top.el); // фокус ушёл под верхний слой (клик, программно) — вернуть в верхний
}
function overlayInitialFocus(el) {
  const auto = el.querySelector('[data-autofocus], [autofocus]');
  const list = overlayFocusables(el);
  let target = auto || list.find((n) => !n.matches('.emcd-modal__close, .emcd-sheet__close, .emcd-side-panel__close')) || list[0] || el;
  if (target !== el && el.matches('.emcd-modal--wrap-text, .emcd-sheet--wrap-text')) {
    const panel = el.getBoundingClientRect();
    const control = target.getBoundingClientRect();
    if (control.top < panel.top || control.bottom > panel.bottom) target = el;
  }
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
  const handle = (t) => {
    const selector = el.classList.contains('emcd-sheet--wrap-text') ? '.emcd-sheet__grabber' : '.emcd-sheet__grabber, .emcd-sheet__header';
    return t instanceof Element && t.closest(selector) && !t.closest('button, a, input, select, textarea, [role="button"]');
  };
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

function trackDatePopover(anchor, popover) {
  const panel = popover.firstElementChild;
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!panel || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const gap = 'var(--space-8, 8px)';
  const place = () => {
    const box = anchor.getBoundingClientRect();
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = doc.documentElement.clientHeight;
    // Read the resolved inset so spacing tokens expressed in rem are measured in CSS pixels.
    const style = view.getComputedStyle(popover);
    const insetSide = popover.style.bottom.startsWith('calc(') ? style.bottom : style.top;
    const gapSize = Math.max(0, parseFloat(insetSide) - anchor.clientHeight) || 8;
    const width = Math.min(panel.offsetWidth, Math.max(0, viewportWidth - inset * 2));
    const rtl = view.getComputedStyle(anchor).direction === 'rtl';
    const start = rtl ? box.right - width : box.left;
    const end = rtl ? box.left : box.right - width;
    const fits = (x) => x >= inset && x + width <= viewportWidth - inset;
    const left = fits(start) ? start : fits(end) ? end : Math.max(inset, Math.min(start, viewportWidth - inset - width));
    const below = Math.max(0, viewportHeight - inset - box.bottom - gapSize);
    const above = Math.max(0, box.top - inset - gapSize);
    const flip = panel.offsetHeight > below && above > below;
    const height = flip ? above : below;
    Object.assign(popover.style, {
      width: `${width}px`,
      transform: `translateX(${left - start}px)`,
      top: flip ? 'auto' : `calc(100% + ${gap})`,
      bottom: flip ? `calc(100% + ${gap})` : 'auto',
      maxHeight: `${height}px`,
      overflow: panel.offsetHeight > height || panel.offsetWidth > width ? 'auto' : '',
    });
  };
  const onScroll = (event) => { if (event.target !== popover) place(); };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(anchor);
  observer?.observe(panel);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', onScroll, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', onScroll, true);
  };
}

function trackAnchoredMenu(trigger, menu, { matchTriggerWidth = true } = {}) {
  const body = trigger.closest('.emcd-modal__body');
  const modal = body?.parentElement;
  const list = menu.querySelector('.emcd-menu__items');
  const doc = trigger.ownerDocument;
  const view = doc.defaultView;
  if (!list || !view || !doc.documentElement.clientWidth) return () => {};

  const inset = 8;
  const gap = matchTriggerWidth ? Math.max(0, parseFloat(view.getComputedStyle(menu).top) - trigger.parentElement.clientHeight) || 4 : 4;
  const original = Object.fromEntries(['position', 'left', 'top', 'right', 'width', 'minWidth', 'maxHeight', 'overflowY', 'visibility']
    .map(key => [key, menu.style[key]]));
  const originalListHeight = list.style.maxHeight;
  const place = () => {
    const field = trigger.getBoundingClientRect();
    const bodyBounds = body?.getBoundingClientRect();
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = doc.documentElement.clientHeight;
    // Fixed positioning escapes the body's overflow but stays in the dialog's stacking context.
    // Measure its origin so the dialog's opening scale animation also positions the list correctly.
    Object.assign(menu.style, { position: modal || !matchTriggerWidth ? 'fixed' : 'absolute', left: '0px', top: '0px', right: 'auto',
      width: matchTriggerWidth ? `${trigger.offsetWidth}px` : 'max-content' });
    if (!matchTriggerWidth) {
      const minWidth = `max(var(--size-menu-min, 160px), ${trigger.offsetWidth}px)`;
      menu.style.minWidth = `min(${minWidth}, var(--size-menu-max, 320px), ${Math.max(0, viewportWidth - 2 * inset)}px)`;
    }
    const origin = menu.getBoundingClientRect();
    const scale = origin.width / menu.offsetWidth || 1;
    const width = Math.min(matchTriggerWidth ? field.width : origin.width, Math.max(0, viewportWidth - 2 * inset));
    menu.style.width = `${width / scale}px`;
    const below = Math.max(0, viewportHeight - inset - field.bottom - gap);
    const above = Math.max(0, field.top - gap - inset);
    const scrollTop = list.scrollTop;
    const menuScrollTop = menu.scrollTop;
    menu.style.maxHeight = '';
    menu.style.overflowY = '';
    list.style.maxHeight = '';
    const desired = menu.offsetHeight * scale;
    // Search and any other menu content outside the list keep their space.
    const chromeHeight = Math.max(0, menu.offsetHeight - list.offsetHeight);
    const flip = desired > below && above > below;
    const available = flip ? above : below;
    if (available / scale <= chromeHeight) {
      menu.style.maxHeight = `${available / scale}px`;
      menu.style.overflowY = 'auto';
      menu.scrollTop = menuScrollTop;
    } else {
      list.style.maxHeight = `min(var(--size-menu-max-height, 320px), ${available / scale - chromeHeight}px)`;
    }
    list.scrollTop = scrollTop;
    const left = field.left + (view.getComputedStyle(trigger).direction === 'rtl' ? field.width - width : 0);
    const x = Math.max(inset, Math.min(left, viewportWidth - inset - width));
    const top = flip ? field.top - gap - menu.getBoundingClientRect().height : field.bottom + gap;
    menu.style.left = `${(x - origin.left) / scale}px`;
    menu.style.top = `${(top - origin.top) / scale}px`;
    const clipped = field.bottom <= Math.max(0, bodyBounds?.top ?? 0) || field.top >= Math.min(viewportHeight, bodyBounds?.bottom ?? viewportHeight) ||
      field.right <= 0 || field.left >= viewportWidth;
    menu.style.visibility = clipped ? 'hidden' : '';
  };

  const onScroll = (event) => { if (event.target !== list && event.target !== menu) place(); };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(trigger);
  if (body) observer?.observe(body);
  observer?.observe(list);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', onScroll, true);
  modal?.addEventListener('animationend', place);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', onScroll, true);
    modal?.removeEventListener('animationend', place);
    Object.assign(menu.style, original);
    list.style.maxHeight = originalListHeight;
  };
}

function revealSelectOption(trigger) {
  if (!trigger) return;
  const doc = trigger.ownerDocument;
  const list = doc.getElementById(trigger.getAttribute('aria-controls'));
  const option = doc.getElementById(trigger.getAttribute('aria-activedescendant'));
  if (!list || !option || !list.contains(option)) return;
  const bounds = list.getBoundingClientRect();
  const rect = option.getBoundingClientRect();
  if (rect.top < bounds.top) list.scrollTop -= bounds.top - rect.top;
  else if (rect.bottom > bounds.bottom) list.scrollTop += rect.bottom - bounds.bottom;
}

function followTooltipPointer(anchor, bubble, event, leave) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!anchor.getClientRects().length || !bubble.getClientRects().length || view.getComputedStyle(bubble).visibility !== 'visible') return null;
  const cross = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const edge = (points) => {
    const chain = [];
    for (const point of points) {
      while (chain.length >= 2 && cross(chain.at(-2), chain.at(-1), point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  const inside = ({ clientX, clientY }) => {
    // The hull joins both rectangles, including laterally shifted bubbles.
    const points = [anchor, bubble].flatMap(node => {
      const { left, top, right, bottom } = node.getBoundingClientRect();
      return [[left - 1, top - 1], [right + 1, top - 1], [right + 1, bottom + 1], [left - 1, bottom + 1]];
    }).sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
    const hull = [...edge(points), ...edge(points.reverse())];
    return hull.every((point, i) => cross(point, hull[(i + 1) % hull.length], [clientX, clientY]) >= 0);
  };
  if (!inside(event)) return null;
  const move = (e) => { if (!inside(e)) end(); };
  const stop = () => {
    doc.removeEventListener('pointermove', move, true);
    doc.documentElement.removeEventListener('mouseleave', end);
    view.removeEventListener('blur', end);
  };
  const end = () => { stop(); leave(); };
  doc.addEventListener('pointermove', move, true);
  doc.documentElement.addEventListener('mouseleave', end);
  view.addEventListener('blur', end);
  return stop;
}

function trackHoveredTooltipEscape(anchor, bubble, dismiss) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  const key = (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target?.closest?.('.emcd-tooltip-anchor')) return;
    const layer = overlayTop();
    if (layer && !layer.el.contains(anchor)) return;
    if (view.getComputedStyle(bubble).visibility !== 'visible') return;
    event.preventDefault();
    dismiss();
  };
  doc.addEventListener('keydown', key, true);
  return () => doc.removeEventListener('keydown', key, true);
}

function trackTooltip(anchor, bubble, placement, arrow) {
  const tip = bubble.querySelector('.emcd-tooltip__arrow');
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!tip || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const opposite = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' };
  const vertical = (side) => side === 'top' || side === 'bottom';
  const originalWidth = bubble.style.maxWidth;
  const originalShift = bubble.style.translate;
  const originalArrowShift = tip.style.translate;
  const originalTop = bubble.style.top;
  const originalLeft = bubble.style.left;
  const swap = (prefix, choices, value) => {
    bubble.classList.remove(...choices.map((choice) => prefix + choice));
    if (value) bubble.classList.add(prefix + value);
  };
  const setSide = (side) => swap('emcd-tooltip--', Object.keys(opposite), side);
  const setArrow = (align) => swap('emcd-tooltip--arrow-', ['start', 'end'], align === 'center' ? null : align);
  const place = () => {
    const width = doc.documentElement.clientWidth;
    const height = doc.documentElement.clientHeight;
    const field = anchor.getBoundingClientRect();
    const fixed = view.getComputedStyle(bubble).position === 'fixed';
    const rtl = view.getComputedStyle(anchor).direction === 'rtl';
    const physical = rtl && !vertical(placement) ? opposite[placement] : placement;
    const preferred = physical in opposite ? physical : 'top';
    const perpendicular = vertical(preferred) ? (rtl ? ['end', 'start'] : ['start', 'end']) : ['top', 'bottom'];
    const candidates = [preferred, opposite[preferred], ...perpendicular];
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

    bubble.style.translate = originalShift;
    tip.style.translate = originalArrowShift;
    bubble.style.maxWidth = originalWidth;
    const maxWidth = view.getComputedStyle(bubble).maxWidth;
    const viewportMax = Math.max(0, width - inset * 2);
    bubble.style.maxWidth = maxWidth === 'none' ? `${viewportMax}px` : `min(${maxWidth}, ${viewportMax}px)`;
    const placeSide = (side) => {
      setSide(side);
      setArrow(rtl && vertical(side) && arrow !== 'center' ? opposite[arrow] : arrow);
      if (!fixed) return;
      const bounds = bubble.getBoundingClientRect();
      const x = field.left + (field.width - bounds.width) / 2;
      const y = field.top + (field.height - bounds.height) / 2;
      bubble.style.left = `${side === 'start' ? field.left - bounds.width - 17 : side === 'end' ? field.right + 17 : x}px`;
      bubble.style.top = `${side === 'top' ? field.top - bounds.height - 17 : side === 'bottom' ? field.bottom + 17 : y}px`;
    };

    let bestSide = preferred;
    let bestOverflow = Infinity;
    for (const side of candidates) {
      placeSide(side);
      const rect = bubble.getBoundingClientRect();
      const overflow = vertical(side)
        ? Math.max(0, inset - rect.top, rect.bottom - height + inset)
        : Math.max(0, inset - rect.left, rect.right - width + inset);
      if (overflow < bestOverflow) {
        bestOverflow = overflow;
        bestSide = side;
      }
      if (overflow === 0) break;
    }
    placeSide(bestSide);
    const rect = bubble.getBoundingClientRect();
    const x = clamp(rect.left, inset, width - inset - rect.width) - rect.left;
    const y = clamp(rect.top, inset, height - inset - rect.height) - rect.top;
    bubble.style.translate = `${x}px ${y}px`;

    // Move the arrow along the shifted edge, keeping it clear of the rounded corner.
    const arrowBox = tip.getBoundingClientRect();
    if (vertical(bestSide) && x) {
      const center = clamp(field.left + field.width / 2, rect.left + x + 29, rect.right + x - 29);
      tip.style.translate = `${center - arrowBox.left - arrowBox.width / 2}px 0px`;
    } else if (!vertical(bestSide) && y) {
      const center = clamp(field.top + field.height / 2, rect.top + y + 29, rect.bottom + y - 29);
      tip.style.translate = `0px ${center - arrowBox.top - arrowBox.height / 2}px`;
    }
  };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(anchor);
  observer?.observe(bubble);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', place, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', place, true);
    setSide(placement);
    setArrow(arrow);
    bubble.style.translate = originalShift;
    tip.style.translate = originalArrowShift;
    bubble.style.maxWidth = originalWidth;
    bubble.style.top = originalTop;
    bubble.style.left = originalLeft;
  };
}
// @overlay-core:end

export { overlayOpen, overlayScrimDismiss, overlaySwipe, overlayExit, overlayState, trackDatePopover, trackAnchoredMenu, revealSelectOption, trackTooltip, followTooltipPointer, trackHoveredTooltipEscape };
