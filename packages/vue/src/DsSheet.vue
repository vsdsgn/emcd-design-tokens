<!-- Sheet (beta) — шторка Compact (App и мобильный веб): грабер, шапка (title h2, слот header-actions, закрытие — событие close), слот default (Body), слот footer (кнопки L на всю ширину).
     full-height — во всю высоту (поток формы); scrim — подложка, тап по ней — close; Esc — close; свайп вниз за грабер / шапку — close. role=dialog, aria-modal.
     Прокручивается только Body (шапка и footer на месте). Контроллер слоёв как у DsModal (overlay.js): фокус, возврат на триггер, блокировка прокрутки, Escape / фон только у верхнего слоя.
     dismissible (по умолчанию true) — false: Escape, фон и свайп не закрывают. scrim=false — встроено в макет: только стек Escape. Контракт: docs/components/sheet.md -->
<script setup>
import { ref, watch, onMounted, onBeforeUnmount, useSlots } from 'vue';
import DsIcon from './DsIcon.vue';
import DsIconButton from './DsIconButton.vue';
import { overlayOpen, overlayScrimDismiss, overlaySwipe } from './overlay.js';
const props = defineProps({
  open: { type: Boolean, default: true },
  title: String,
  showGrabber: { type: Boolean, default: true },
  showClose: { type: Boolean, default: true },
  dismissible: { type: Boolean, default: true }, // false — Escape, фон и свайп не закрывают (E-111)
  closeLabel: { type: String, default: 'Закрыть' },
  fullHeight: Boolean,
  scrim: { type: Boolean, default: true },
});
const emit = defineEmits(['close']);
const slots = useSlots();
const id = 'emcd-sheet-' + Math.random().toString(36).slice(2, 8);
const panel = ref(null);
const opts = () => ({ dismissible: props.dismissible, onDismiss: (e) => emit('close', e) });
let release = null; let unswipe = null;
const stop = () => { if (unswipe) unswipe(); if (release) release(); release = null; unswipe = null; };
const sync = () => { stop(); if (props.open && panel.value) { release = overlayOpen(panel.value, opts, props.scrim); unswipe = overlaySwipe(panel.value, opts); } };
onMounted(sync);
watch(() => [props.open, props.scrim], sync, { flush: 'post' });
onBeforeUnmount(stop);
</script>
<template>
  <div v-if="open && scrim" class="emcd-sheet-scrim" @click.self="overlayScrimDismiss(panel, $event)">
    <section ref="panel" tabindex="-1" role="dialog" aria-modal="true" :aria-labelledby="title || slots.title ? id : undefined" :class="['emcd-sheet', fullHeight && 'emcd-sheet--full']">
      <span v-if="showGrabber" class="emcd-sheet__grabber" aria-hidden="true" />
      <div class="emcd-sheet__header">
        <h2 :id="id" class="emcd-sheet__title"><slot name="title">{{ title }}</slot></h2>
        <div v-if="slots['header-actions']" class="emcd-sheet__actions"><slot name="header-actions" /></div>
        <DsIconButton v-if="showClose" type="link" size="m" :label="closeLabel" class="emcd-sheet__close" @click="emit('close', $event)"><DsIcon name="close" /></DsIconButton>
      </div>
      <div class="emcd-sheet__body"><slot /></div>
      <div v-if="slots.footer" class="emcd-sheet__footer"><slot name="footer" /></div>
    </section>
  </div>
  <section v-else-if="open" ref="panel" tabindex="-1" role="dialog" aria-modal="true" :aria-labelledby="title || slots.title ? id : undefined" :class="['emcd-sheet', fullHeight && 'emcd-sheet--full']">
    <span v-if="showGrabber" class="emcd-sheet__grabber" aria-hidden="true" />
    <div class="emcd-sheet__header">
      <h2 :id="id" class="emcd-sheet__title"><slot name="title">{{ title }}</slot></h2>
      <div v-if="slots['header-actions']" class="emcd-sheet__actions"><slot name="header-actions" /></div>
      <DsIconButton v-if="showClose" type="link" size="m" :label="closeLabel" class="emcd-sheet__close" @click="emit('close', $event)"><DsIcon name="close" /></DsIconButton>
    </div>
    <div class="emcd-sheet__body"><slot /></div>
    <div v-if="slots.footer" class="emcd-sheet__footer"><slot name="footer" /></div>
  </section>
</template>
