<!-- Legend item — маркер серии + подпись (+ значение при showValue). selected — серия выбрана; interactive — кнопка «скрыть / показать серию» (aria-pressed, событие click); skeleton — полоса. Контракт: docs/components/legend-item.md -->
<script setup>
import { computed } from 'vue';
import DsLegendSwatch from './DsLegendSwatch.vue';
import DsTextDetails from './DsTextDetails.vue';
const props = defineProps({
  label: String,
  textDetails: String,
  wrapLabel: Boolean,
  value: [String, Number],
  showValue: Boolean,
  selected: Boolean,
  marker: { type: String, default: 'bar' }, // bar (01.12) | dot | line
  tone: String,
  series: { type: [Number, String], default: 1 },
  interactive: Boolean,
  skeleton: Boolean,
});
const revealLabel = computed(() => props.textDetails && !props.interactive && !props.wrapLabel && typeof props.label === 'string');
defineEmits(['click']);
</script>
<template>
  <span v-if="skeleton" class="emcd-legend-item emcd-legend-item--skeleton" aria-hidden="true"><span class="emcd-legend-item__bone" /></span>
  <component :is="interactive ? 'button' : 'span'" v-else :type="interactive ? 'button' : undefined" :aria-pressed="interactive ? selected : undefined" :title="wrapLabel || (revealLabel && !$slots.default) ? undefined : label"
    :class="['emcd-legend-item', selected && 'emcd-legend-item--selected', interactive && 'emcd-legend-item--interactive']" @click="$emit('click', $event)">
    <DsLegendSwatch :marker="marker" :series="series" :tone="tone" :size="tone ? 'm' : 'l'" />
    <DsTextDetails v-if="revealLabel && !$slots.default" :text="label" :mode="textDetails" label-class="emcd-legend-item__label" />
    <span v-else class="emcd-legend-item__label" :class="{ 'emcd-legend-item__label--wrap': wrapLabel }"><slot>{{ label }}</slot></span>
    <span v-if="showValue && value != null" class="emcd-legend-item__value">{{ value }}</span>
  </component>
</template>
