<!-- Modal — диалог. header: title | coin | empty | illustration (слот illustration, заголовок и описание до 3 строк по центру); footer: single | stacked | horizontal | none. На Compact — Sheet.
     Контроллер слоёв (overlay.js, 05.12): фокус заперт в окне, начальный — [data-autofocus] или первый контрол, после закрытия — на триггер; прокрутка страницы заблокирована;
     Escape и клик по фону — только у верхнего слоя. dismissible (по умолчанию true) — false для необратимого шага: Escape и фон не закрывают (крестик — отдельно, showClose).
     Контракт: docs/components/modal.md -->
<script setup>
import { ref, onMounted, onBeforeUnmount, useId } from 'vue';
import DsIconButton from './DsIconButton.vue';
import { overlayOpen, overlayScrimDismiss } from './overlay.js';
const props = defineProps({
  header: { type: String, default: 'title' },
  footer: { type: String, default: 'single' },
  title: String,
  description: String,
  divider: Boolean,
  showClose: { type: Boolean, default: true },
  dismissible: { type: Boolean, default: true }, // false — Escape и клик по фону не закрывают (E-111)
  closeLabel: { type: String, default: 'Закрыть' },
  width: { type: String, default: 'md' }, // sm | md | lg
});
const emit = defineEmits(['close']);
const id = useId();
const dialog = ref(null);
let release = null;
onMounted(() => { release = overlayOpen(dialog.value, () => ({ dismissible: props.dismissible, onDismiss: () => emit('close') })); });
onBeforeUnmount(() => { if (release) release(); });
</script>
<template>
  <div class="emcd emcd-modal-scrim" @click.self="overlayScrimDismiss(dialog, $event)">
    <div ref="dialog" tabindex="-1" :class="['emcd-modal', width !== 'md' && `emcd-modal--${width}`, footer === 'none' && 'emcd-modal--no-footer']" role="dialog" aria-modal="true" :aria-labelledby="header !== 'empty' ? id : undefined" :aria-label="header === 'empty' ? title : undefined" data-open>
      <div :class="['emcd-modal__header', header === 'illustration' && 'emcd-modal__header--illustration']">
        <div v-if="header === 'coin'" class="emcd-modal__heading">
          <slot name="coin"><span class="emcd-modal__coin" /></slot>
          <div><h2 :id="id" class="emcd-modal__title">{{ title }}</h2><p v-if="description" class="emcd-modal__desc">{{ description }}</p></div>
        </div>
        <h2 v-else-if="header === 'title'" :id="id" class="emcd-modal__title">{{ title }}</h2>
        <DsIconButton v-if="showClose" type="link" :label="closeLabel" class="emcd-modal__close" @click="emit('close')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </DsIconButton>
      </div>
      <div v-if="header === 'illustration'" class="emcd-modal__hero">
        <div class="emcd-modal__media"><slot name="illustration" /></div>
        <div class="emcd-modal__hero-text"><h2 :id="id" class="emcd-modal__title">{{ title }}</h2><p v-if="description" class="emcd-modal__desc">{{ description }}</p></div>
      </div>
      <hr v-if="divider" class="emcd-modal__divider" />
      <div class="emcd-modal__body"><slot /></div>
      <div v-if="footer !== 'none'" :class="['emcd-modal__footer', footer === 'horizontal' && 'emcd-modal__footer--horizontal']"><slot name="footer" /></div>
    </div>
  </div>
</template>
