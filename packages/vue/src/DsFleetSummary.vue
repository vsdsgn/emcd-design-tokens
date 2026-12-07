<!-- Fleet summary — сводка парка (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12): три числа (metrics: [{ label, value, unit }]) и под ними
     type=statuses — Status bar (caption, segments); type=capacity — полоса занятости (capacity: { caption, used, total, usedLabel, restLabel, usedInfo, restInfo }).
     03.12 (только добавлено): type=hashrate — WL B2B «Analytics → Mining»: title + три числа + Status bar «Воркеры» (3 статуса); title — у любого type, без него прежний вид. -->
<script setup>
import { computed } from 'vue';
import DsStatusBar from './DsStatusBar.vue';
import DsLegendSwatch from './DsLegendSwatch.vue';
import DsIcon from './DsIcon.vue';
const props = defineProps({
  type: { type: String, default: 'statuses' }, // statuses | capacity | hashrate
  layout: { type: String, default: 'row' },    // 05.12 (E-029, только добавлено): row — прежний вид | stack — метрики столбиком (Compact), подпись над числом (E-131)
  title: String,
  metrics: { type: Array, default: () => [] },
  caption: String,
  segments: { type: Array, default: () => [] },
  capacity: { type: Object, default: () => ({}) },
  label: String,
});
const c = computed(() => ({ caption: 'Мощность', usedLabel: 'Используемая', restLabel: 'Остаток', ...props.capacity }));
const share = computed(() => (Number(c.value.total) > 0 ? Math.min(1, Math.max(0, Number(c.value.used) / Number(c.value.total))) : 0));
</script>
<template>
  <section role="group" :aria-label="label ?? title" class="emcd-fleet" :class="layout === 'stack' && 'emcd-fleet--stack'" :data-type="type">
    <p v-if="title != null" class="emcd-fleet__title">{{ title }}</p>
    <div class="emcd-fleet__metrics">
      <div v-for="(m, i) in metrics.slice(0, 3)" :key="i" class="emcd-fleet__metric">
        <span class="emcd-fleet__label">{{ m.label }}</span>
        <span class="emcd-fleet__value">{{ m.value }}<span v-if="m.unit != null" class="emcd-fleet__unit">{{ m.unit }}</span></span>
      </div>
    </div>
    <div v-if="type === 'capacity'" class="emcd-fleet__capacity">
      <p v-if="c.caption != null" class="emcd-fleet__caption">{{ c.caption }}</p>
      <div class="emcd-fleet__track" role="img" :aria-label="`${c.usedLabel} ${Math.round(share * 100)} %`"><span class="emcd-fleet__used" :style="{ width: share * 100 + '%' }" /></div>
      <ul class="emcd-fleet__legend">
        <li class="emcd-fleet__item"><DsLegendSwatch marker="bar" :series="5" size="l" /><span class="emcd-fleet__item-label" :title="typeof c.usedLabel === 'string' ? c.usedLabel : undefined">{{ c.usedLabel }}</span>
          <span class="emcd-fleet__info" role="img" :aria-label="c.usedInfo || 'Пояснение'" :title="c.usedInfo"><DsIcon name="info" size="sm" /></span></li>
        <li class="emcd-fleet__item"><DsLegendSwatch marker="bar" tone="neutral" size="l" /><span class="emcd-fleet__item-label" :title="typeof c.restLabel === 'string' ? c.restLabel : undefined">{{ c.restLabel }}</span>
          <span class="emcd-fleet__info" role="img" :aria-label="c.restInfo || 'Пояснение'" :title="c.restInfo"><DsIcon name="info" size="sm" /></span></li>
      </ul>
    </div>
    <DsStatusBar v-else :caption="caption" :segments="segments" />
  </section>
</template>
