<!-- Legend swatch (Figma Marker) — умолчание = Figma (03.12): Dot · Success · M (точка 8, status/success/solid). marker: dot · bar (полоска, легенда и тултип) · line (серии 5–8 пунктиром). series 1 — border/accent, 2–8 — data/2…8; tone — status/<tone>/solid; без series и tone — success. size: s 6 · m 8 · l 12. Декоративен. Контракт: docs/components/marker.md (22.11) -->
<script setup>
import { computed } from 'vue';
const props = defineProps({
  marker: { type: String, default: 'dot' },     // dot | bar | line
  tone: String,                                 // success | warning | danger | info | neutral — статусный цвет; без series и tone — success
  series: [Number, String],                     // 1–8
  size: { type: String, default: 'm' },         // s 6 | m 8 | l 12
});
const DASH = { 5: '4 2', 6: '2 2', 7: '6 2 2 2', 8: '1 2' };
const s = computed(() => Math.min(8, Math.max(1, Number(props.series) || 1)));
const t = computed(() => props.tone ?? (props.series == null ? 'success' : undefined));
</script>
<template>
  <span :class="['emcd-legend-swatch', `emcd-legend-swatch--size-${size}`, marker === 'line' && 'emcd-legend-swatch--line', marker === 'bar' && 'emcd-legend-swatch--bar', t ? `emcd-legend-swatch--${t}` : `emcd-legend-swatch--s${s}`]" aria-hidden="true">
    <svg v-if="marker === 'line'" viewBox="0 0 12 12" focusable="false"><line x1="0" y1="6" x2="12" y2="6" :stroke-dasharray="DASH[s]" /></svg>
    <span v-else class="emcd-legend-swatch__dot" />
  </span>
</template>
