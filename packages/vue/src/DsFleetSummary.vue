<!-- Fleet summary — сводка парка (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12): три числа (metrics: [{ label, value, unit }]) и под ними
     type=statuses — Status bar (caption, segments); type=capacity — полоса занятости (capacity: { caption, used, total, usedLabel, restLabel, usedInfo, restInfo }).
     03.12 (только добавлено): type=hashrate — WL B2B «Analytics → Mining»: title + три числа + Status bar «Воркеры» (3 статуса); title — у любого type, без него прежний вид. -->
<script setup>
import { bidiDir } from './bidi.js';
import { computed } from 'vue';
import DsStatusBar from './DsStatusBar.vue';
import DsLegendSwatch from './DsLegendSwatch.vue';
import DsIcon from './DsIcon.vue';
import DsBadge from './DsBadge.vue';
import { capacityState, amountFormat } from './data.js';
import { devWarn } from './nextMajor.js';
const props = defineProps({
  type: { type: String, default: 'statuses' }, // statuses | capacity | hashrate
  layout: { type: String, default: 'row' },    // 05.12 (E-029, только добавлено): row — прежний вид | stack — метрики столбиком (Compact), подпись над числом (E-131)
  title: String,
  metrics: { type: Array, default: () => [] },
  caption: String,
  segments: { type: Array, default: () => [] },
  capacity: { type: Object, default: () => ({}) },
  label: String,
  state: { type: String, default: 'default' }, // 08.12: default | no-data | stale; перегрузка — только по данным (capacity.used > total), state="overload" не действует (E-552)
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
});
if (props.state === 'overload') devWarn('FleetSummary.state', 'state="overload" не действует: перегрузка считается по данным (capacity.used > capacity.total).');
const c = computed(() => ({ caption: 'Мощность', usedLabel: 'Используемая', restLabel: 'Остаток', overLabel: 'Перегрузка', excessLabel: 'Превышение', ...props.capacity }));
// 08.12 (E-485, GOAL-7 Q2): доля не обрезается в тексте — 120 из 100 → «120 %» и «Перегрузка»; предел 0 или неизвестен — «нет данных», не «0 %».
// Перегрузка: шкала = факт, предел — граница, сверх предела — status/danger; Badge «Перегрузка N %» и пункт «Превышение» вместо «Остатка».
const noData = computed(() => props.state === 'no-data');
const stale = computed(() => props.state === 'stale');
const cap = computed(() => capacityState(c.value.used, c.value.total));
const known = computed(() => cap.value.known && !noData.value);
const over = computed(() => known.value && cap.value.over);
const pctText = computed(() => `${cap.value.pct}\u00a0%`);
const excess = computed(() => c.value.excessValue ?? (over.value ? `+${amountFormat(String(+cap.value.excess.toFixed(6)))}${c.value.unit ? '\u00a0' + c.value.unit : ''}` : null));
const legendStyle = computed(() => props.layout === 'stack' ? { columnGap: 'var(--space-4, 4px)' } : undefined);
const trackName = computed(() => (!known.value ? `${c.value.caption ?? c.value.usedLabel}: ${props.noDataText.toLowerCase()}`
  : over.value ? `${c.value.usedLabel} ${pctText.value}, ${String(c.value.overLabel).toLowerCase()}: ${String(c.value.excessLabel).toLowerCase()} ${excess.value}` : `${c.value.usedLabel} ${pctText.value}`));
</script>
<template>
  <section role="group" :aria-label="label ?? title" class="emcd-fleet" :class="[layout === 'stack' && 'emcd-fleet--stack', noData && 'emcd-fleet--no-data', stale && 'emcd-fleet--stale', over && 'emcd-fleet--overload']" :data-type="type">
    <p v-if="title != null" class="emcd-fleet__title">{{ title }}</p>
    <div class="emcd-fleet__metrics">
      <div v-for="(m, i) in metrics.slice(0, 3)" :key="i" class="emcd-fleet__metric">
        <span class="emcd-fleet__label">{{ m.label }}</span>
        <span class="emcd-fleet__value"><bdi :dir="bidiDir(noData ? '—' : m.value)">{{ noData ? '—' : m.value }}</bdi><span v-if="!noData && m.unit != null" class="emcd-fleet__unit">{{ m.unit }}</span></span>
      </div>
    </div>
    <div v-if="type === 'capacity'" class="emcd-fleet__capacity">
      <p v-if="over || stale" class="emcd-fleet__caption emcd-fleet__caption--row"><span class="emcd-fleet__caption-text">{{ c.caption }}</span><DsBadge v-if="over" size="s" tone="danger" :label="`${c.overLabel} ${pctText}`" /><span v-if="stale && updated" class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></p>
      <p v-else-if="c.caption != null" class="emcd-fleet__caption">{{ c.caption }}</p>
      <div class="emcd-fleet__track" role="img" :aria-label="trackName"><span v-if="known" class="emcd-fleet__used" :style="{ width: (over ? cap.limit : cap.share) * 100 + '%' }" /><span v-if="over" class="emcd-fleet__over" /></div>
      <!-- No data (ит. 2, E-543): «Нет данных» — на месте легенды, легенда — невидимая подложка: высота = Default -->
      <div v-if="!known" class="emcd-fleet__foot">
        <p class="emcd-fleet__no-data">{{ noDataText }}</p>
        <ul class="emcd-fleet__legend emcd-fleet__legend--ghost" aria-hidden="true" :style="legendStyle">
          <li class="emcd-fleet__item"><DsLegendSwatch marker="bar" :series="5" size="l" /><span class="emcd-fleet__item-label">{{ c.usedLabel }}</span><span class="emcd-fleet__info"><DsIcon name="info" size="sm" /></span></li>
          <li class="emcd-fleet__item"><DsLegendSwatch marker="bar" tone="neutral" size="l" /><span class="emcd-fleet__item-label">{{ c.restLabel }}</span><span class="emcd-fleet__info"><DsIcon name="info" size="sm" /></span></li>
        </ul>
      </div>
      <ul v-else class="emcd-fleet__legend" :style="legendStyle">
        <li class="emcd-fleet__item"><DsLegendSwatch marker="bar" :series="5" size="l" /><span class="emcd-fleet__item-label" :title="typeof c.usedLabel === 'string' ? c.usedLabel : undefined">{{ c.usedLabel }}</span>
          <span class="emcd-fleet__info" role="img" :aria-label="c.usedInfo || 'Пояснение'" :title="c.usedInfo"><DsIcon name="info" size="sm" /></span></li>
        <li v-if="over" class="emcd-fleet__item"><DsLegendSwatch marker="bar" tone="danger" size="l" /><span class="emcd-fleet__item-label" :title="`${c.excessLabel} ${excess}`">{{ c.excessLabel }}</span>
          <span class="emcd-fleet__info" role="img" :aria-label="c.excessInfo || 'Пояснение'" :title="c.excessInfo"><DsIcon name="info" size="sm" /></span></li>
        <li v-else class="emcd-fleet__item"><DsLegendSwatch marker="bar" tone="neutral" size="l" /><span class="emcd-fleet__item-label" :title="typeof c.restLabel === 'string' ? c.restLabel : undefined">{{ c.restLabel }}</span>
          <span class="emcd-fleet__info" role="img" :aria-label="c.restInfo || 'Пояснение'" :title="c.restInfo"><DsIcon name="info" size="sm" /></span></li>
      </ul>
    </div>
    <DsStatusBar v-else :caption="caption" :segments="segments" :state="noData ? 'no-data' : stale ? 'stale' : 'default'" :updated="updated" :no-data-text="noDataText" />
  </section>
</template>
