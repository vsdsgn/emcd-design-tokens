<!-- Date range panel — панель выбора периода: слева пресеты (DsMenuItem, listbox; presets=false — без них, мобильный в Sheet), справа DsCalendar Mode=Range, внизу «Сбросить» и «Применить».
     v-model — период { from, to } (черновик); v-model:preset — выбранный пресет; presetItems — [{ value, label, days | months | range(today) }].
     События: apply({ from, to }) — «Применить» (applyOnSelect — сразу по второй дате; по умолчанию при presets=false), reset — «Сбросить» (showReset), close — Esc. role=dialog «Период». Контракт: docs/components/date-range-panel.md -->
<script setup>
import { computed, ref, provide, useId } from 'vue';
import DsMenuItem from './DsMenuItem.vue';
import DsCalendar from './DsCalendar.vue';
import DsButton from './DsButton.vue';
import { toISO, monthStart, addMonths, normRange, shortDate, DATE_PRESETS, presetRange } from './calendar.js';
import { dateRangeCheck, dateRangeMessage } from './data.js';
const props = defineProps({
  presets: { type: Boolean, default: true },
  presetItems: { type: Array, default: () => DATE_PRESETS },
  showReset: { type: Boolean, default: true },
  months: { type: [Number, String], default: 1 }, // 1 — Compact и узкие места; 2 — два месяца рядом (Web, 01.12)
  showToday: { type: Boolean, default: true },    // «Сегодня» — Tertiary S слева в футере (событие today)
  todayLabel: { type: String, default: 'Сегодня' },
  applyOnSelect: { type: Boolean, default: undefined },
  resetLabel: { type: String, default: 'Сбросить' },
  applyLabel: { type: String, default: 'Применить' },
  label: { type: String, default: 'Период' },
  presetsLabel: { type: String, default: 'Быстрый выбор' },
  today: [String, Date],
  min: [String, Date],
  max: [String, Date],
  maxDays: Number,                              // 08.12 (E-486): предел длины периода, дней (включая оба конца)
  state: { type: String, default: 'default' },  // default | invalid — причина строкой hint (text/danger), «Применить» выключена
  hint: String,                                 // ограничение периода; без текста при нарушении — причина по проверке
  isDateDisabled: Function,
  locale: { type: String, default: 'ru' },
  weekStart: Number,
});
const model = defineModel({ type: Object, default: undefined });
const emit = defineEmits(['apply', 'reset', 'close', 'today']);
provide('emcd-menu', { size: 'm', role: 'listbox' });
const id = useId();
const t = computed(() => toISO(props.today ?? new Date()));
const inner = ref(normRange(model.value));
const r = computed(() => (model.value !== undefined ? normRange(model.value) : inner.value));
const setRange = (x) => { inner.value = x; model.value = x; };
const match = (x) => { const p = props.presetItems.find((q) => { const pr = presetRange(q, t.value); return pr && x.from && pr.from === x.from && pr.to === x.to; }); return p ? p.value : x.from ? 'custom' : undefined; };
const preset = defineModel('preset', { type: String, default: undefined });
const innerPre = ref(match(r.value));
const pre = computed(() => preset.value ?? innerPre.value);
const setPre = (v) => { innerPre.value = v; preset.value = v; };
const viewFor = (d) => monthStart(Number(props.months) === 2 ? addMonths(d, -1) : d); // Months=2: месяц даты — справа
const view = ref(viewFor(r.value.to || r.value.from || t.value));
const toToday = (e) => { view.value = viewFor(t.value); emit('today', e); };
const instant = computed(() => props.applyOnSelect ?? !props.presets);
// 08.12 (E-486, GOAL-7 Q2): пределы min / max / maxDays действуют и на пресеты, и на «Применить». Пресет за пределом — недоступен, «Свой период» доступен всегда;
// период вне пределов — причина строкой hint, «Применить» выключена, apply с такими датами не отдаётся.
const lim = computed(() => ({ min: toISO(props.min), max: toISO(props.max), maxDays: props.maxDays }));
const presetOff = (p) => { const pr = presetRange(p, t.value); return !!pr && !dateRangeCheck(pr, lim.value).ok; };
const choose = (p) => { if (presetOff(p)) return; setPre(p.value); const pr = presetRange(p, t.value); if (pr) { setRange(pr); view.value = viewFor(pr.to); } };
const chk = computed(() => dateRangeCheck(r.value, lim.value));
const full = computed(() => !!(r.value.from && r.value.to));
const invalid = computed(() => props.state === 'invalid' || (full.value && !chk.value.ok));
const hintText = computed(() => props.hint ?? (full.value && !chk.value.ok ? dateRangeMessage(chk.value.code, { ...lim.value, format: (s) => shortDate(s, props.locale) }) : null));
const apply = () => { if (full.value && !invalid.value) emit('apply', r.value); };
const listKeys = (e) => {
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!d) return;
  e.preventDefault(); const list = props.presetItems; const n = list.length; let i = list.findIndex((p) => p.value === pre.value); i = i < 0 ? (d > 0 ? -1 : n) : i;
  for (let s = 0; s < n; s++) { i = (i + d + n) % n; if (!presetOff(list[i])) { choose(list[i]); break; } } // недоступные пресеты пропускаются
};
const onCal = (x) => { setRange(x); setPre(match(x)); if (instant.value && dateRangeCheck(x, lim.value).ok) emit('apply', x); };
const reset = () => { setRange({ from: null, to: null }); setPre(undefined); emit('reset'); };
const onEsc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); emit('close', e); } };
</script>
<template>
  <div role="dialog" :aria-label="label" :aria-describedby="hintText ? `${id}-hint` : undefined" :class="['emcd-date-panel', !presets && 'emcd-date-panel--compact', invalid && 'emcd-date-panel--invalid']" @keydown="onEsc">
    <div v-if="presets" role="listbox" :aria-label="presetsLabel" tabindex="0" class="emcd-date-panel__presets" :aria-activedescendant="pre != null ? `${id}-p-${pre}` : undefined" @keydown="listKeys">
      <DsMenuItem v-for="p in presetItems" :id="`${id}-p-${p.value}`" :key="p.value" :label="p.label" :title="typeof p.label === 'string' ? p.label : undefined" :selected="p.value === pre" :disabled="presetOff(p)" @click="choose(p)" />
    </div>
    <div class="emcd-date-panel__column">
      <DsCalendar v-model:month="view" mode="range" plain :months="months" :model-value="r" :today="t" :min="min" :max="max" :is-date-disabled="isDateDisabled" :locale="locale" :week-start="weekStart" @update:model-value="onCal" />
      <p v-if="hintText" :id="`${id}-hint`" :class="['emcd-date-panel__hint', invalid && 'emcd-date-panel__hint--invalid']" :role="invalid ? 'alert' : undefined">
        <span class="emcd-date-panel__hint-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path :d="invalid ? 'M12 8v4.5M12 16h.01' : 'M12 11v5M12 8h.01'"/></svg></span><span class="emcd-date-panel__hint-text">{{ hintText }}</span>
      </p>
      <div class="emcd-date-panel__footer">
        <DsButton v-if="showToday" type="tertiary" size="s" :label="todayLabel" class="emcd-date-panel__today" @click="toToday" />
        <DsButton v-if="showReset" type="link" size="s" :label="resetLabel" class="emcd-date-panel__reset" :disabled="!r.from && !r.to" @click="reset" />
        <DsButton type="primary" size="s" :label="applyLabel" :disabled="!full || invalid" @click="apply" />
      </div>
    </div>
  </div>
</template>
