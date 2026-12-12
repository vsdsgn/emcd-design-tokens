<!-- Chart metric — показатель над графиком: подпись + крупное значение + единица. tone: default | danger | warning | success. icon — true (lightning) или имя иконки DS; слот icon — свой узел. Контракт: docs/components/chart-metric.md -->
<script setup>
import { bidiDir } from './bidi.js';
import { computed } from 'vue';
import DsIcon from './DsIcon.vue';
import DsTextDetails from './DsTextDetails.vue';
const props = defineProps({
  tone: { type: String, default: 'default' },      // default (= neutral) | danger | warning | success
  label: String,
  textDetails: String,
  value: [String, Number],
  unit: String,
  showUnit: { type: Boolean, default: true },
  icon: { type: [Boolean, String], default: false },
  skeleton: Boolean, // загрузка: подпись остаётся, строка значения — плашка той же высоты
  state: { type: String, default: 'default' }, // 08.12: default | skeleton | no-data («—», единица остаётся, тон не применяется) | stale (значение text/secondary, часы и давность updated)
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
});
// 08.12 (E-503): tone="neutral" — то же, что "default" (одно имя «без оценки» с Stat card); "default" — синоним до следующего major (NM-27)
const tn = computed(() => (props.tone === 'neutral' ? 'default' : props.tone));
const noData = computed(() => props.state === 'no-data');
const stale = computed(() => props.state === 'stale');
const aria = computed(() => (!props.label ? undefined : noData.value ? `${props.label}: ${props.noDataText.toLowerCase()}`
  : props.value != null ? `${props.label}: ${props.value}${props.showUnit && props.unit ? ' ' + props.unit : ''}${stale.value ? ', данные устарели' + (props.updated ? ', обновлено ' + props.updated : '') : ''}` : undefined));
</script>
<template>
  <div v-if="skeleton || state === 'skeleton'" role="group" :aria-label="label" aria-busy="true" class="emcd-chart-metric emcd-chart-metric--skeleton">
    <span class="emcd-chart-metric__label" :title="label"><slot name="label">{{ label }}</slot></span>
    <span class="emcd-chart-metric__value-row" aria-hidden="true"><span class="emcd-chart-metric__bone" /></span>
  </div>
  <div v-else role="group" :aria-label="aria" :class="['emcd-chart-metric', !noData && !stale && tn !== 'default' && `emcd-chart-metric--${tn}`, noData && 'emcd-chart-metric--no-data', stale && 'emcd-chart-metric--stale']">
    <DsTextDetails v-if="textDetails && typeof label === 'string' && !$slots.label" :text="label" :mode="textDetails" label-class="emcd-chart-metric__label" />
    <span v-else class="emcd-chart-metric__label" :title="label"><slot name="label">{{ label }}</slot></span>
    <span class="emcd-chart-metric__value-row" :aria-hidden="aria ? 'true' : undefined">
      <span v-if="!noData && (icon || $slots.icon)" class="emcd-chart-metric__icon"><slot name="icon"><DsIcon :name="icon === true ? 'lightning' : icon" /></slot></span>
      <span class="emcd-chart-metric__value"><template v-if="noData">—</template><slot v-else><bdi :dir="bidiDir(value)">{{ value }}</bdi></slot></span>
      <span v-if="showUnit && unit != null" class="emcd-chart-metric__unit"><bdi :dir="bidiDir(unit)">{{ unit }}</bdi></span>
      <span v-if="stale && updated" class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span>
    </span>
  </div>
</template>
