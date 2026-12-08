<!-- Stat card — один показатель: подпись, число, единица, дельта (Badge S + подпись). tone — плитки статусной сводки; align=center — плитки статусов; link — Icon button XS со стрелкой (событие link). Контракт: docs/components/stat-card.md -->
<script setup>
import { bidiDir } from './bidi.js';
import DsBadge from './DsBadge.vue';
import DsTooltip from './DsTooltip.vue';
import DsIconButton from './DsIconButton.vue';
import { computed } from 'vue';
import DsIcon from './DsIcon.vue';
import DsButton from './DsButton.vue';
import { nextMajor, isPassed, devWarn } from './nextMajor.js';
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
  state: { type: String, default: 'default' },       // 08.12: default | skeleton | no-data («—» + «Нет данных») | stale (значение text/secondary + часы и давность) | error («Ошибка загрузки» + «Повторить»); тон в них — neutral
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
  errorText: { type: String, default: 'Ошибка загрузки' },
  retryLabel: { type: String, default: 'Повторить' },
  showRetry: { type: Boolean, default: true },
  onRetry: Function, // слушатель @retry: кнопки без действия нет — «Повторить» видна только с ним (E-554, как onRetry в React)
  skeleton: Boolean,                                 // загрузка: полосы подписи, числа и дельты (дельта — при delta), высота как у Default; тон — neutral (решает родитель)
});
defineEmits(['link']);
// 08.12 (E-500): рост и падение различаются не только цветом Badge — у значения дельты знак («+4,2 %», «−1,3 %») или стрелка
if (props.delta && props.deltaValue && (props.deltaTone === 'success' || props.deltaTone === 'danger') && !/[+\-−–↑↓▲▼]/.test(props.deltaValue)) devWarn('StatCard.deltaValue', `deltaTone="${props.deltaTone}" без знака в deltaValue («${props.deltaValue}»): рост и падение различаются только цветом — добавьте «+» / «−».`);
const sk = computed(() => props.skeleton || props.state === 'skeleton');
const st = computed(() => (sk.value ? 'skeleton' : ['no-data', 'stale', 'error'].includes(props.state) ? props.state : 'default'));
const tn = computed(() => (st.value === 'default' || st.value === 'skeleton' ? props.tone : 'neutral')); // тон — только у подтверждённого значения
if (!isPassed('info') && props.infoText) nextMajor('StatCard.info', 'без info сейчас ⓘ видна (true), в следующем major будет false (Figma Info = Off, 04.12) — задайте info явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
</script>
<template>
  <div v-if="sk" :class="['emcd-stat', tone !== 'neutral' && `emcd-stat--${tone}`, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', 'emcd-stat--skeleton', ambientLight && 'emcd-stat--ambient']" aria-busy="true">
    <!-- 07.12 E-150: полосы как в Figma (S 72 · 100 · 56, M 100 · 140 · 80) -->
    <div class="emcd-stat__label-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 72 : 100) + 'px', height: '12px' }" /></div>
    <div class="emcd-stat__value-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 100 : 140) + 'px', height: (size === 's' ? 16 : 20) + 'px' }" /></div>
    <div v-if="delta" class="emcd-stat__delta-row"><span class="emcd-stat__bone" :style="{ width: (size === 's' ? 56 : 80) + 'px', height: '12px' }" /></div>
    <div v-if="showFooter && $slots.footer" class="emcd-stat__footer"><slot name="footer" /></div>
  </div>
  <div v-else :class="['emcd-stat', tn !== 'neutral' && `emcd-stat--${tn}`, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', ambientLight && 'emcd-stat--ambient', st !== 'default' && `emcd-stat--${st}`]">
    <div class="emcd-stat__label-row">
      <span class="emcd-stat__label"><slot name="label">{{ label }}</slot></span>
      <DsTooltip v-if="info && infoText" :text="infoText">
        <button type="button" class="emcd-stat__info" aria-label="Что это"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>
      </DsTooltip>
    </div>
    <div v-if="st === 'error'" class="emcd-stat__value-row" role="status"><span class="emcd-stat__error">{{ errorText }}</span></div>
    <div v-else class="emcd-stat__value-row"><span class="emcd-stat__value"><template v-if="st === 'no-data'">—</template><slot v-else name="value"><bdi :dir="bidiDir(value)">{{ value }}</bdi></slot></span><span v-if="unit" class="emcd-stat__unit"><bdi :dir="bidiDir(unit)">{{ unit }}</bdi></span></div>
    <div v-if="st === 'no-data'" class="emcd-stat__delta-row"><span class="emcd-stat__caption">{{ noDataText }}</span></div>
    <div v-else-if="st === 'stale'" v-show="updated != null" class="emcd-stat__delta-row"><span v-if="updated != null" class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></div>
    <div v-else-if="st === 'error'" v-show="showRetry && onRetry" class="emcd-stat__delta-row"><DsButton v-if="showRetry && onRetry" type="link" size="s" :label="retryLabel" @click="onRetry($event)" /></div>
    <div v-else-if="delta && deltaValue" class="emcd-stat__delta-row">
      <DsBadge size="s" :tone="['success', 'danger'].includes(deltaTone) ? deltaTone : 'neutral'" :label="deltaValue" />
      <span v-if="deltaCaption" class="emcd-stat__caption"><bdi :dir="bidiDir(deltaCaption)">{{ deltaCaption }}</bdi></span>
    </div>
    <div v-if="showFooter && $slots.footer" class="emcd-stat__footer"><slot name="footer" /></div>
    <DsIconButton v-if="link" :type="tn === 'danger' ? 'secondary' : 'tertiary'" :tone="tn === 'danger' ? 'danger' : 'default'" size="xs" :label="linkLabel" class="emcd-stat__link" @click="$emit('link', $event)">
      <DsIcon name="chevron-right" />
    </DsIconButton>
  </div>
</template>
