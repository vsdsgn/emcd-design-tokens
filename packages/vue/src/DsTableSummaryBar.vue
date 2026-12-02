<!-- Table summary bar — итог под таблицей (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12): label + total слева, статусы — Legend item с маркером Bar статусного цвета и значением.
     statuses: [{ tone: danger | warning | success | neutral, label, value }] (нет значения — «—»). -->
<script setup>
import DsLegendItem from './DsLegendItem.vue';
defineProps({
  label: { type: String, default: 'Всего устройств' },
  total: [String, Number],
  statuses: { type: Array, default: () => [] },
  showStatuses: { type: Boolean, default: true },
});
</script>
<template>
  <div role="group" :aria-label="label" class="emcd-tsb">
    <div class="emcd-tsb__total"><span class="emcd-tsb__label">{{ label }}</span><span class="emcd-tsb__value">{{ total }}</span></div>
    <ul v-if="showStatuses && statuses.length" class="emcd-tsb__statuses">
      <li v-for="(st, i) in statuses" :key="i"><DsLegendItem marker="bar" :tone="st.tone" :label="st.label" :value="st.value ?? '—'" show-value /></li>
    </ul>
  </div>
</template>
