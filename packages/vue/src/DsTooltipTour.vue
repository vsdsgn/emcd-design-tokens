<!-- Tooltip tour — подсказка онбординга (состав legacy, 01.12): заголовок + крестик (showClose, событие close), текст, картинка (слот media, 120; showMedia), точки шагов (step из total; showProgress)
     и «Далее» Secondary S (событие next; на последнем шаге — doneLabel). «Шаг N из M» (showStep) и «Пропустить» (showSkip, событие skip) — по умолчанию выключены.
     placement: top | bottom; tone: neutral | accent. role=dialog; Esc — skip (или close). Контракт: docs/components/tooltip-tour.md -->
<script setup>
import { computed, useId } from 'vue';
import { devWarn } from './nextMajor.js';
import DsIconButton from './DsIconButton.vue';
import DsButton from './DsButton.vue';
import DsPageIndicator from './DsPageIndicator.vue';
const props = defineProps({
  placement: { type: String, default: 'top' },
  tone: { type: String, default: 'neutral' },
  title: String,
  description: String,
  step: { type: Number, default: 1 },
  total: { type: Number, default: 4 },
  stepLabel: String,
  showStep: Boolean,
  showSkip: Boolean,
  skipLabel: { type: String, default: 'Пропустить' },
  showClose: { type: Boolean, default: true },
  closeLabel: { type: String, default: 'Закрыть' },
  showMedia: { type: Boolean, default: true },
  showProgress: { type: Boolean, default: true },
  nextLabel: { type: String, default: 'Далее' },
  doneLabel: { type: String, default: 'Готово' },
});
const emit = defineEmits(['next', 'skip', 'close']);
const id = useId();
const last = computed(() => props.step >= props.total);
// 08.12 (E-497): с шага, кроме последнего, должен быть выход — крестик (showClose, по умолчанию) или «Пропустить» (showSkip); оба выключены — предупреждение разработки
if (!last.value && !props.showClose && !props.showSkip) devWarn('TooltipTour.exit', 'showClose=false и showSkip=false не на последнем шаге: из тура нет выхода — включите крестик или «Пропустить».');
const onEsc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); emit(props.showSkip ? 'skip' : 'close', e); } };
</script>
<template>
  <div role="dialog" :aria-labelledby="`${id}-t`" :class="['emcd-tour', `emcd-tour--${placement}`, tone === 'accent' && 'emcd-tour--accent']" @keydown="onEsc">
    <span v-if="showStep" class="emcd-tour__step">{{ stepLabel ?? `Шаг ${step} из ${total}` }}</span>
    <div class="emcd-tour__header">
      <p :id="`${id}-t`" class="emcd-tour__title">{{ title }}</p>
      <DsIconButton v-if="showClose" type="link" size="s" :label="closeLabel" class="emcd-tour__close" @click="emit('close', $event)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </DsIconButton>
    </div>
    <p v-if="description != null" class="emcd-tour__desc">{{ description }}</p>
    <div v-if="showMedia" class="emcd-tour__media"><slot name="media" /></div>
    <div class="emcd-tour__footer">
      <DsPageIndicator v-if="showProgress" :count="total" :selected="step" label="Шаг" class="emcd-tour__progress" />
      <DsButton v-if="showSkip && !last" type="link" size="s" :label="skipLabel" @click="emit('skip', $event)" />
      <span class="emcd-tour__spacer" />
      <DsButton type="secondary" size="s" :label="last ? doneLabel : nextLabel" @click="emit('next', $event)" />
    </div>
    <svg class="emcd-tooltip__arrow" viewBox="0 0 26 9" aria-hidden="true"><path class="emcd-tooltip__arrow-fill" d="M0 -1.5V.5L10.6 7.9Q13 9.6 15.4 7.9L26 .5V-1.5Z"/><path class="emcd-tooltip__arrow-edge" d="M0 .5L10.6 7.9Q13 9.6 15.4 7.9L26 .5"/></svg>
  </div>
</template>
