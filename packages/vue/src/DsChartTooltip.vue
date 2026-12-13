<!-- Chart tooltip — значения серий в точке графика (раскладка legacy, 01.12): строки «Marker Bar — серия — значение», под ними единица и фиат (showFiat; unit, fiat), «+N» (showMore),
     внизу разделитель и дата / время (showDate). rows: [{ label, value, unit, fiat, series, marker, tone }] — 1–4, больше — 4 + «+N» (moreLabel); tone: danger | warning. Шрифт — текста (моно только у осей). role=status, aria-live=polite; live=false — без них. Контракт: docs/components/chart-tooltip.md -->
<script setup>
import { bidiDir } from './bidi.js';
import { computed } from 'vue';
import DsLegendSwatch from './DsLegendSwatch.vue';
const props = defineProps({
  rows: { type: Array, default: () => [] },
  date: String,
  time: String,
  showDate: { type: Boolean, default: true },
  showFiat: { type: Boolean, default: true },
  showMore: { type: Boolean, default: undefined },
  moreLabel: String,
  live: { type: Boolean, default: true },
  noDataText: { type: String, default: 'Нет данных' }, // 08.12: строка под «—» у rows[].noData (пропуск графика)
});
const list = computed(() => props.rows.slice(0, 4));
const more = computed(() => props.rows.length - list.value.length);
const moreOn = computed(() => props.showMore ?? more.value > 0);
const foot = computed(() => props.showDate && (props.date != null || props.time != null));
</script>
<template>
  <div :role="live ? 'status' : undefined" :aria-live="live ? 'polite' : undefined" class="emcd-chart-tooltip">
    <div v-for="(r, i) in list" :key="i" class="emcd-chart-tooltip__group">
      <div class="emcd-chart-tooltip__row">
        <span class="emcd-chart-tooltip__label"><DsLegendSwatch :marker="r.marker || 'bar'" :series="r.series ?? i + 1" size="l" /><span class="emcd-chart-tooltip__series">{{ r.label }}</span></span>
        <span :class="['emcd-chart-tooltip__value', r.noData ? 'emcd-chart-tooltip__value--no-data' : r.tone && r.tone !== 'default' && `emcd-chart-tooltip__value--${r.tone}`]"><bdi :dir="bidiDir(r.noData ? '—' : r.value)">{{ r.noData ? '—' : r.value }}</bdi></span>
      </div>
      <div v-if="r.noData" class="emcd-chart-tooltip__nodata">{{ r.noDataText ?? noDataText }}</div>
      <div v-else-if="showFiat && (r.fiat != null || r.unit != null)" class="emcd-chart-tooltip__fiat"><span class="emcd-chart-tooltip__unit"><bdi :dir="bidiDir(r.unit)">{{ r.unit }}</bdi></span><span class="emcd-chart-tooltip__fiat-value"><bdi :dir="bidiDir(r.fiat)">{{ r.fiat }}</bdi></span></div>
    </div>
    <div v-if="moreOn" class="emcd-chart-tooltip__more">{{ moreLabel ?? `+${Math.max(more, 0)}` }}</div>
    <div v-if="foot" class="emcd-chart-tooltip__divider" aria-hidden="true" />
    <div v-if="foot" class="emcd-chart-tooltip__header">
      <span class="emcd-chart-tooltip__date">{{ date }}</span><span v-if="time != null" class="emcd-chart-tooltip__time">{{ time }}</span>
    </div>
  </div>
</template>
