<!-- Legend swatch (Figma Marker) — умолчание текущей версии: Bar · серия 1 · поле 12 (как legacy); следующий major — Dot · Success · M (docs/migration/next-major.md). marker: dot · bar (полоска, легенда и тултип) · line (серии 4–8 пунктиром). series 1 — border/accent, 2–8 — data/2…8; tone — status/<tone>/solid; без series и tone — success. size: s 6 · m 8 · l 12. Декоративен. Контракт: docs/components/marker.md (22.11) -->
<script setup>
import { computed, useId } from 'vue';
import { pendingDefault, nextMajor, isPassed } from './nextMajor.js';
import { CHART_FILL_TEXTURES, CHART_SERIES_4_DASH } from './chart.js';
import DsChartFillPattern from './DsChartFillPattern.vue';
import { dangerMarkerStyle } from './status-visual.js';
const props = defineProps({
  marker: { type: String, default: 'bar' },     // bar | dot | line
  tone: String,                                 // success | warning | danger | info | neutral — статусный цвет; без series и tone — success
  series: { type: [Number, String], default: 1 }, // 1–8
  size: String,                                 // s 6 | m 8 | l 12; без size — как раньше (поле 12, с tone — 8)
});
const DASH = { 4: CHART_SERIES_4_DASH, 5: '4 2', 6: '2 2', 7: '6 2 2 2', 8: '1 2' };
const s = computed(() => Math.min(8, Math.max(1, Number(props.series) || 1)));
const patternId = useId();
const textured = computed(() => props.marker === 'bar' && !props.tone && CHART_FILL_TEXTURES[s.value]);
pendingDefault('LegendSwatch', 'marker', 'bar', 'dot');
if (!isPassed('series') && !isPassed('tone')) nextMajor('LegendSwatch.series', 'без series и tone сейчас серия 1 (border/accent), в следующем major будет tone «success» — задайте series явно.');
if (!isPassed('size') && !props.tone) nextMajor('LegendSwatch.size', 'без size сейчас поле 12 (как l), в следующем major будет «m» (8) — задайте size явно.');
const t = computed(() => props.tone);
</script>
<template>
  <span :class="['emcd-legend-swatch', size && `emcd-legend-swatch--size-${size}`, marker === 'line' && 'emcd-legend-swatch--line', marker === 'bar' && 'emcd-legend-swatch--bar', t ? `emcd-legend-swatch--${t}` : `emcd-legend-swatch--s${s}`]" aria-hidden="true">
    <svg v-if="marker === 'line'" viewBox="0 0 12 12" focusable="false"><line x1="0" y1="6" x2="12" y2="6" :stroke-dasharray="DASH[s]" /></svg>
    <svg v-else-if="textured" viewBox="0 0 12 12" focusable="false">
      <defs><DsChartFillPattern :id="patternId" :series="s" /></defs>
      <rect x="2" width="8" height="12" rx="1" :fill="`url(#${patternId}) var(--c)`" />
    </svg>
    <span v-else class="emcd-legend-swatch__dot" :style="dangerMarkerStyle(tone, marker)" />
  </span>
</template>
