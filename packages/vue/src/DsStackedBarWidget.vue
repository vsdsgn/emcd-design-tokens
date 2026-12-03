<!-- @deprecated 03.12 — доли одного итога собирать из частей (docs/patterns.md §7.10: Card + Section header + сумма + Status bar + Legend item); удаление — следующий major (NM-14).
     Stacked bar widget (draft, виджет) — итог и разбивка: title, value, caption, segments [{ label, share, series }] (до 6; series по умолчанию 4, 5, 8, 6, 7, 3), легенда Legend item (Bar). Контракт: виджет, docs/patterns.md -->
<script setup>
import { computed } from 'vue';
import DsLegendItem from './DsLegendItem.vue';
import { nextMajor } from './nextMajor.js';
nextMajor('DsStackedBarWidget', 'компонент устарел (03.12) и будет удалён в следующем major — соберите Card + Section header + сумму + Status bar + Legend item (docs/patterns.md §7.10).');
const props = defineProps({
  title: String,
  value: String,
  caption: String,
  segments: { type: Array, default: () => [] },
  label: String,
});
const SERIES = [4, 5, 8, 6, 7, 3];
const list = computed(() => props.segments.slice(0, 6).map((sg, i) => ({ ...sg, series: sg.series ?? SERIES[i] })));
const total = computed(() => list.value.reduce((a, sg) => a + (Number(sg.share) || 0), 0) || 1);
const aria = computed(() => list.value.map((sg) => `${sg.label} ${Math.round(((Number(sg.share) || 0) / total.value) * 100)} %`).join(', '));
</script>
<template>
  <section role="group" :aria-label="label ?? title" class="emcd-sbw">
    <div class="emcd-sbw__top"><div class="emcd-sbw__metric"><span class="emcd-sbw__title">{{ title }}</span><span class="emcd-sbw__value">{{ value }}</span></div><span v-if="caption != null" class="emcd-sbw__caption">{{ caption }}</span></div>
    <div class="emcd-sbw__track" role="img" :aria-label="aria"><span v-for="(sg, i) in list" :key="i" :class="['emcd-sbw__segment', `emcd-legend-swatch--s${sg.series}`]" :style="{ flexGrow: Number(sg.share) || 0 }" /></div>
    <ul class="emcd-legend emcd-sbw__legend"><li v-for="(sg, i) in list" :key="i"><DsLegendItem :label="sg.label" :series="sg.series" /></li></ul>
  </section>
</template>
