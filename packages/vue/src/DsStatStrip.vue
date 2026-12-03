<!-- Stat strip — 2–4 показателя (draft, виджет; WL B2C «Статистика», 1:1 по составу 02.12): label Label/LG, value Heading/LG, caption Label/MD; Divider перед последним (итоговым).
     stats: [{ label, value, caption }].
     03.12 (только добавлено): layout row (по умолчанию, прежний вид) | stack (Compact, мобильный веб: столбиком, итог последним) | hero (Compact, App: stats[0] — крупное значение сверху);
     showHeader + title + слот #header-trailing (или prop headerTrailing) — шапка с ровно одним элементом (селектор — Button Tertiary + chevron-down, Button или Segmented). -->
<script setup>
import { computed, useSlots } from 'vue';
import DsDivider from './DsDivider.vue';
const props = defineProps({
  stats: { type: Array, default: () => [] },
  showCaptions: { type: Boolean, default: true },
  showDivider: { type: Boolean, default: true },
  layout: { type: String, default: 'row' },
  showHeader: { type: Boolean, default: false },
  title: String,
  headerTrailing: String,
  label: String,
});
const slots = useSlots();
const lay = computed(() => (props.layout === 'stack' || props.layout === 'hero' ? props.layout : 'row'));
const all = computed(() => props.stats.slice(0, 4));
const hero = computed(() => (lay.value === 'hero' ? all.value[0] : null));
const list = computed(() => (lay.value === 'hero' ? all.value.slice(1) : all.value));
const header = computed(() => props.showHeader && (props.title != null || props.headerTrailing != null || !!slots['header-trailing']));
const plain = computed(() => lay.value === 'row' && !header.value);
</script>
<template>
  <section role="group" :aria-label="label ?? (plain ? undefined : title)" :class="['emcd-stat-strip', !plain && `emcd-stat-strip--${lay}`, header && 'emcd-stat-strip--header']">
    <div v-if="header" class="emcd-stat-strip__header">
      <h3 v-if="title != null" class="emcd-stat-strip__title">{{ title }}</h3>
      <div v-if="slots['header-trailing'] || headerTrailing != null" class="emcd-stat-strip__trailing"><slot name="header-trailing">{{ headerTrailing }}</slot></div>
    </div>
    <div v-if="hero" class="emcd-stat-strip__hero"><span class="emcd-stat-strip__hero-label">{{ hero.label }}</span><span class="emcd-stat-strip__hero-value">{{ hero.value }}</span></div>
    <DsDivider v-if="hero" class="emcd-stat-strip__hero-divider" />
    <template v-if="plain">
      <template v-for="(st, i) in list" :key="i">
        <DsDivider v-if="showDivider && list.length > 1 && i === list.length - 1" :orientation="lay === 'stack' ? 'horizontal' : 'vertical'" class="emcd-stat-strip__divider" />
        <div class="emcd-stat-strip__stat">
          <span class="emcd-stat-strip__label">{{ st.label }}</span>
          <div class="emcd-stat-strip__body">
            <span class="emcd-stat-strip__value">{{ st.value }}</span>
            <span v-if="showCaptions && st.caption != null" class="emcd-stat-strip__caption">{{ st.caption }}</span>
          </div>
        </div>
      </template>
    </template>
    <div v-else class="emcd-stat-strip__stats">
      <template v-for="(st, i) in list" :key="i">
        <DsDivider v-if="showDivider && list.length > 1 && i === list.length - 1" :orientation="lay === 'stack' ? 'horizontal' : 'vertical'" class="emcd-stat-strip__divider" />
        <div class="emcd-stat-strip__stat">
          <span class="emcd-stat-strip__label">{{ st.label }}</span>
          <div class="emcd-stat-strip__body">
            <span class="emcd-stat-strip__value">{{ st.value }}</span>
            <span v-if="showCaptions && st.caption != null" class="emcd-stat-strip__caption">{{ st.caption }}</span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
