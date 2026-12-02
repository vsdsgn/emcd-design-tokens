<!-- Stat strip — 2–4 показателя в ряд (draft, виджет; WL B2C «Статистика», 1:1 по составу 02.12): label Label/LG, value Heading/LG, caption Label/MD; Divider Vertical перед последним (итоговым).
     stats: [{ label, value, caption }]. -->
<script setup>
import { computed } from 'vue';
import DsDivider from './DsDivider.vue';
const props = defineProps({
  stats: { type: Array, default: () => [] },
  showCaptions: { type: Boolean, default: true },
  showDivider: { type: Boolean, default: true },
  label: String,
});
const list = computed(() => props.stats.slice(0, 4));
</script>
<template>
  <section role="group" :aria-label="label" class="emcd-stat-strip">
    <template v-for="(st, i) in list" :key="i">
      <DsDivider v-if="showDivider && list.length > 1 && i === list.length - 1" orientation="vertical" class="emcd-stat-strip__divider" />
      <div class="emcd-stat-strip__stat">
        <span class="emcd-stat-strip__label">{{ st.label }}</span>
        <div class="emcd-stat-strip__body">
          <span class="emcd-stat-strip__value">{{ st.value }}</span>
          <span v-if="showCaptions && st.caption != null" class="emcd-stat-strip__caption">{{ st.caption }}</span>
        </div>
      </div>
    </template>
  </section>
</template>
