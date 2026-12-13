<!-- Stat strip — 2–4 показателя (draft, виджет; WL B2C «Статистика», 1:1 по составу 02.12): label Label/LG, value Heading/LG, caption Label/MD; Divider перед последним (итоговым).
     stats: [{ label, value, caption, info }] — info (03.12, только добавлено): текст тултипа, ⓘ сразу после подписи (Figma Show info); в layout hero caption не выводится (App).
     03.12 (только добавлено): layout row (по умолчанию, прежний вид) | stack (Compact, мобильный веб: столбиком, итог последним) | hero (Compact, App: stats[0] — крупное значение сверху);
     showHeader + title + слот #header-trailing (или prop headerTrailing) — шапка с ровно одним элементом (селектор — Button Tertiary + chevron-down, Button или Segmented). -->
<script setup>
import { bidiDir } from './bidi.js';
import { computed, useSlots } from 'vue';
import DsDivider from './DsDivider.vue';
import DsTooltip from './DsTooltip.vue';
import { devWarn } from './nextMajor.js';
const props = defineProps({
  stats: { type: Array, default: () => [] },
  showCaptions: { type: Boolean, default: true },
  showDivider: { type: Boolean, default: true },
  layout: { type: String, default: 'row' },
  showHeader: { type: Boolean, default: false },
  title: String,
  headerTrailing: String,
  label: String,
  state: { type: String, default: 'default' }, // 08.12: default | no-data (значения «—», подпись «Нет данных») | stale (значения text/secondary, updated — одна отметка с часами в строке подписи у дальнего края, высота = Default; ит. 2, E-544)
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
});
// 08.12 (E-494): предел — 4 показателя; пятый и далее не показываются — предупреждение разработки, не молча
if (props.stats.length > 4) devWarn('StatStrip.stats', `показателей ${props.stats.length}, показываются первые 4 — остальные вынесите в другой блок.`);
const noData = computed(() => props.state === 'no-data');
const stale = computed(() => props.state === 'stale');
const slots = useSlots();
const lay = computed(() => (props.layout === 'stack' || props.layout === 'hero' ? props.layout : 'row'));
const all = computed(() => props.stats.slice(0, 4));
const hero = computed(() => (lay.value === 'hero' ? all.value[0] : null));
const list = computed(() => (lay.value === 'hero' ? all.value.slice(1) : all.value));
const header = computed(() => props.showHeader && (props.title != null || props.headerTrailing != null || !!slots['header-trailing']));
// Обёртка ряда показателей: с отметкой давности в Row — div «stats-row» (показатели + отметка колонкой у дальнего края), иначе — без лишнего узла
const StatsWrap = (_, { slots: sl }) => sl.default();
StatsWrap.inheritAttrs = false;
const age = computed(() => stale.value && props.updated != null && props.updated !== '');
const plain = computed(() => lay.value === 'row' && !header.value && !noData.value && !stale.value);
</script>
<template>
  <section role="group" :aria-label="label ?? (plain ? undefined : title)" :class="['emcd-stat-strip', !plain && `emcd-stat-strip--${lay}`, header && 'emcd-stat-strip--header', noData && 'emcd-stat-strip--no-data', stale && 'emcd-stat-strip--stale']">
    <div v-if="header" class="emcd-stat-strip__header">
      <h3 v-if="title != null" class="emcd-stat-strip__title">{{ title }}</h3>
      <div v-if="slots['header-trailing'] || headerTrailing != null" class="emcd-stat-strip__trailing"><slot name="header-trailing">{{ headerTrailing }}</slot></div>
    </div>
    <div v-if="hero" class="emcd-stat-strip__hero"><div v-if="age" class="emcd-stat-strip__hero-line"><span class="emcd-stat-strip__hero-label">{{ hero.label }}</span><span class="emcd-stat-strip__age"><span class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></span></div><span v-else class="emcd-stat-strip__hero-label">{{ hero.label }}</span><span class="emcd-stat-strip__hero-value"><bdi :dir="bidiDir(noData ? '—' : hero.value)">{{ noData ? '—' : hero.value }}</bdi></span></div>
    <DsDivider v-if="hero" class="emcd-stat-strip__hero-divider" />
    <template v-if="plain">
      <template v-for="(st, i) in list" :key="i">
        <DsDivider v-if="showDivider && list.length > 1 && i === list.length - 1" :orientation="lay === 'stack' ? 'horizontal' : 'vertical'" class="emcd-stat-strip__divider" />
        <div class="emcd-stat-strip__stat">
          <span v-if="st.info" class="emcd-stat-strip__label-row"><span class="emcd-stat-strip__label">{{ st.label }}</span><DsTooltip :text="st.info" v-slot="{ describedby }"><button type="button" class="emcd-stat-strip__info" :aria-label="`Подробнее: ${st.label}`" :aria-describedby="describedby"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></DsTooltip></span>
          <span v-else class="emcd-stat-strip__label">{{ st.label }}</span>
          <div class="emcd-stat-strip__body">
            <span class="emcd-stat-strip__value"><bdi :dir="bidiDir(st.value)">{{ st.value }}</bdi></span>
            <span v-if="showCaptions && lay !== 'hero' && st.caption != null" class="emcd-stat-strip__caption"><bdi :dir="bidiDir(st.caption)">{{ st.caption }}</bdi></span>
          </div>
        </div>
      </template>
    </template>
    <component :is="age && lay === 'row' ? 'div' : StatsWrap" v-else :class="age && lay === 'row' ? 'emcd-stat-strip__stats-row' : undefined">
    <div class="emcd-stat-strip__stats">
      <template v-for="(st, i) in list" :key="i">
        <DsDivider v-if="showDivider && list.length > 1 && i === list.length - 1" :orientation="lay === 'stack' ? 'horizontal' : 'vertical'" class="emcd-stat-strip__divider" />
        <div class="emcd-stat-strip__stat">
          <div v-if="age && lay === 'stack' && i === 0" class="emcd-stat-strip__label-line">
            <span v-if="st.info" class="emcd-stat-strip__label-row"><span class="emcd-stat-strip__label">{{ st.label }}</span><DsTooltip :text="st.info" v-slot="{ describedby }"><button type="button" class="emcd-stat-strip__info" :aria-label="`Подробнее: ${st.label}`" :aria-describedby="describedby"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></DsTooltip></span>
            <span v-else class="emcd-stat-strip__label">{{ st.label }}</span>
            <span class="emcd-stat-strip__age"><span class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></span>
          </div>
          <template v-else>
            <span v-if="st.info" class="emcd-stat-strip__label-row"><span class="emcd-stat-strip__label">{{ st.label }}</span><DsTooltip :text="st.info" v-slot="{ describedby }"><button type="button" class="emcd-stat-strip__info" :aria-label="`Подробнее: ${st.label}`" :aria-describedby="describedby"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></DsTooltip></span>
            <span v-else class="emcd-stat-strip__label">{{ st.label }}</span>
          </template>
          <div class="emcd-stat-strip__body">
            <span class="emcd-stat-strip__value"><bdi :dir="bidiDir(noData ? '—' : st.value)">{{ noData ? '—' : st.value }}</bdi></span>
            <span v-if="noData && lay !== 'hero'" class="emcd-stat-strip__caption">{{ noDataText }}</span>
            <span v-else-if="!noData && showCaptions && lay !== 'hero' && st.caption != null" class="emcd-stat-strip__caption"><bdi :dir="bidiDir(st.caption)">{{ st.caption }}</bdi></span>
          </div>
        </div>
      </template>
    </div>
    <template v-if="age && lay === 'row'"><span class="emcd-stat-strip__age"><span class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></span></template>
    </component>
  </section>
</template>
