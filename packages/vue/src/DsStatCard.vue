<!-- Stat card — один показатель: подпись, число, единица, дельта (Badge S + подпись). tone — плитки статусной сводки; align=center — плитки статусов; link — Icon button XS со стрелкой (событие link). Контракт: docs/components/stat-card.md -->
<script setup>
import DsBadge from './DsBadge.vue';
import DsTooltip from './DsTooltip.vue';
import DsIconButton from './DsIconButton.vue';
import DsIcon from './DsIcon.vue';
import { nextMajor, isPassed } from './nextMajor.js';
const props = defineProps({
  tone: { type: String, default: 'neutral' },        // neutral | danger | warning | success (плитки статусной сводки)
  align: { type: String, default: 'start' },         // start | center (плитки-счётчики статусов)
  size: { type: String, default: 'm' },              // s | m (как Figma S, M; 04.12: плитки в ряд из 3 на Compact)
  label: String,
  value: [String, Number],
  unit: String,
  info: { type: Boolean, default: true },
  infoText: String,                                  // текст тултипа у «i»; без него иконки нет
  delta: { type: Boolean, default: true },
  deltaValue: String,                                // «+4,2 %»
  deltaTone: { type: String, default: 'success' },   // success — рост | danger — падение | neutral — без изменений
  deltaCaption: String,                              // «к вчера»
  showFooter: Boolean,
  link: Boolean,                                     // Icon button XS со стрелкой: Danger — Secondary Danger, иначе Tertiary
  linkLabel: { type: String, default: 'Открыть список' },
  ambientLight: Boolean,                             // одна герой-карточка на экран
  skeleton: Boolean,                                 // загрузка: полосы подписи, числа и дельты (дельта — при delta), высота как у Default; тон — neutral (решает родитель)
});
defineEmits(['link']);
if (!isPassed('info') && props.infoText) nextMajor('StatCard.info', 'без info сейчас ⓘ видна (true), в следующем major будет false (Figma Info = Off, 04.12) — задайте info явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
</script>
<template>
  <div v-if="skeleton" :class="['emcd-stat', tone !== 'neutral' && `emcd-stat--${tone}`, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', 'emcd-stat--skeleton', ambientLight && 'emcd-stat--ambient']" aria-busy="true">
    <!-- 07.12 E-150: полосы как в Figma (S 72 · 100 · 56, M 100 · 140 · 80) -->
    <div class="emcd-stat__label-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 72 : 100) + 'px', height: '12px' }" /></div>
    <div class="emcd-stat__value-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 100 : 140) + 'px', height: (size === 's' ? 16 : 20) + 'px' }" /></div>
    <div v-if="delta" class="emcd-stat__delta-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 56 : 80) + 'px', height: '12px' }" /></div>
    <div v-if="showFooter && $slots.footer" class="emcd-stat__footer"><slot name="footer" /></div>
  </div>
  <div v-else :class="['emcd-stat', tone !== 'neutral' && `emcd-stat--${tone}`, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', ambientLight && 'emcd-stat--ambient']">
    <div class="emcd-stat__label-row">
      <span class="emcd-stat__label"><slot name="label">{{ label }}</slot></span>
      <DsTooltip v-if="info && infoText" :text="infoText">
        <button type="button" class="emcd-stat__info" aria-label="Что это"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>
      </DsTooltip>
    </div>
    <div class="emcd-stat__value-row"><span class="emcd-stat__value"><slot name="value">{{ value }}</slot></span><span v-if="unit" class="emcd-stat__unit">{{ unit }}</span></div>
    <div v-if="delta && deltaValue" class="emcd-stat__delta-row">
      <DsBadge size="s" :tone="['success', 'danger'].includes(deltaTone) ? deltaTone : 'neutral'" :label="deltaValue" />
      <span v-if="deltaCaption" class="emcd-stat__caption">{{ deltaCaption }}</span>
    </div>
    <div v-if="showFooter && $slots.footer" class="emcd-stat__footer"><slot name="footer" /></div>
    <DsIconButton v-if="link" :type="tone === 'danger' ? 'secondary' : 'tertiary'" :tone="tone === 'danger' ? 'danger' : 'default'" size="xs" :label="linkLabel" class="emcd-stat__link" @click="$emit('link', $event)">
      <DsIcon name="chevron-right" />
    </DsIconButton>
  </div>
</template>
