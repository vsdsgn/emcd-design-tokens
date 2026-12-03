<!-- Table summary bar — итог под таблицей (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12): label + total слева, статусы — Legend item с маркером Bar статусного цвета и значением.
     statuses: [{ tone: danger | warning | success | neutral, label, value }] (нет значения — «—»).
     03.12: строка не переносится — лишние статусы (больше maxStatuses) прячутся в «+N» (showMore / more, Figma Show more / More); подпись ≤ 160 (size/legend-item/max) «…», число не усекается. -->
<script setup>
import { computed } from 'vue';
import DsLegendItem from './DsLegendItem.vue';
const props = defineProps({
  label: { type: String, default: 'Всего устройств' },
  total: [String, Number],
  statuses: { type: Array, default: () => [] },
  showStatuses: { type: Boolean, default: true },
  maxStatuses: Number,                              // сколько статусов показать; остальные — «+N»
  showMore: { type: Boolean, default: undefined },  // по умолчанию — когда статусы спрятаны
  more: String,                                     // своя подпись вместо «+N»
  moreLabel: String,                                // подсказка (title) у «+N»; по умолчанию — спрятанные статусы
});
const shown = computed(() => (props.maxStatuses != null ? props.statuses.slice(0, Math.max(0, props.maxStatuses)) : props.statuses));
const hidden = computed(() => props.statuses.length - shown.value.length);
const moreOn = computed(() => props.showMore ?? hidden.value > 0);
const moreTitle = computed(() => props.moreLabel ?? props.statuses.slice(shown.value.length).map((st) => `${st.label} ${st.value ?? '—'}`).join(' · '));
</script>
<template>
  <div role="group" :aria-label="label" class="emcd-tsb">
    <div class="emcd-tsb__total"><span class="emcd-tsb__label" :title="label">{{ label }}</span><span class="emcd-tsb__value">{{ total }}</span></div>
    <ul v-if="showStatuses && statuses.length" class="emcd-tsb__statuses">
      <li v-for="(st, i) in shown" :key="i"><DsLegendItem marker="bar" :tone="st.tone" :label="st.label" :value="st.value ?? '—'" show-value /></li>
      <li v-if="moreOn" class="emcd-tsb__more" :title="moreTitle">{{ more ?? `+${hidden}` }}</li>
    </ul>
  </div>
</template>
