<!-- Sheet (beta) — шторка Compact (App и мобильный веб): грабер, шапка (title h2, слот header-actions, закрытие — событие close), слот default (Body), слот footer (кнопки L на всю ширину).
     full-height — во всю высоту (поток формы); scrim — подложка, тап по ней — close; Esc — close; свайп вниз за грабер / шапку — close. role=dialog, aria-modal.
     Прокручивается только Body (шапка и footer на месте). Контроллер слоёв как у DsModal (overlay.js): фокус, возврат на триггер, блокировка прокрутки, Escape / фон только у верхнего слоя.
     dismissible (по умолчанию true) — false: Escape, фон и свайп не закрывают. scrim=false — встроено в макет: только стек Escape. open=false — уход за motion/duration/exit (05.12); свайп, после которого close шторку не закрыл, — шторка возвращается. Контракт: docs/components/sheet.md -->
<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount, useSlots } from 'vue';
import DsIcon from './DsIcon.vue';
import DsIconButton from './DsIconButton.vue';
import { overlayOpen, overlayScrimDismiss, overlaySwipe, overlayExit } from './overlay.js';
const props = defineProps({
  open: { type: Boolean, default: true },
  title: String,
  wrapText: Boolean,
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
const hasPointerDismiss = computed(() => props.showClose || (props.scrim && !props.fullHeight));
const opts = () => ({ dismissible: props.dismissible, onDismiss: (e) => emit('close', e) });
let release = null; let unswipe = null;
const stopOverlay = () => { release?.(); release = null; };
const stopSwipe = () => { unswipe?.(); unswipe = null; };
const syncOverlay = () => { stopOverlay(); if (props.open && panel.value) release = overlayOpen(panel.value, opts, props.scrim); };
const syncSwipe = () => { stopSwipe(); if (props.open && panel.value && hasPointerDismiss.value) unswipe = overlaySwipe(panel.value, opts); };
// 05.12 (E-126): уход — open=false: слой снят сразу (фокус, стек, прокрутка), шторка уезжает за motion/duration/exit и только потом снимается из DOM
const exiting = ref(false);
let cancelExit = null;
watch(() => props.open, (v, old) => { if (cancelExit) { cancelExit(); cancelExit = null; } exiting.value = !v && !!old && !!panel.value; });
watch(exiting, (v) => { if (v && panel.value) cancelExit = overlayExit(panel.value, () => { cancelExit = null; exiting.value = false; }); }, { flush: 'post' });
onMounted(() => { syncOverlay(); syncSwipe(); });
watch(() => [props.open, props.scrim], syncOverlay, { flush: 'post' });
watch([() => props.open, () => props.scrim, hasPointerDismiss], syncSwipe, { flush: 'post' });
onBeforeUnmount(() => { stopSwipe(); stopOverlay(); if (cancelExit) cancelExit(); });
</script>
<template>
  <div v-if="(open || exiting) && scrim" :class="['emcd-sheet-scrim', exiting && 'emcd-sheet-scrim--exit']" @click.self="overlayScrimDismiss(panel, $event)">
    <section ref="panel" tabindex="-1" role="dialog" aria-modal="true" :aria-labelledby="title || slots.title ? id : undefined" :aria-hidden="exiting || undefined" :class="['emcd-sheet', fullHeight && 'emcd-sheet--full', exiting && 'emcd-sheet--exit', wrapText && 'emcd-sheet--wrap-text']">
      <span v-if="showGrabber && hasPointerDismiss" class="emcd-sheet__grabber" aria-hidden="true" />
      <div class="emcd-sheet__header">
        <h2 :id="id" class="emcd-sheet__title"><slot name="title">{{ title }}</slot></h2>
        <div v-if="slots['header-actions']" class="emcd-sheet__actions"><slot name="header-actions" /></div>
        <DsIconButton v-if="showClose" type="link" size="m" :label="closeLabel" class="emcd-sheet__close" @click="emit('close', $event)"><DsIcon name="close" /></DsIconButton>
      </div>
      <div class="emcd-sheet__body"><slot /></div>
      <div v-if="slots.footer" class="emcd-sheet__footer"><slot name="footer" /></div>
    </section>
  </div>
  <section v-else-if="open || exiting" ref="panel" tabindex="-1" role="dialog" aria-modal="true" :aria-labelledby="title || slots.title ? id : undefined" :aria-hidden="exiting || undefined" :class="['emcd-sheet', fullHeight && 'emcd-sheet--full', exiting && 'emcd-sheet--exit', wrapText && 'emcd-sheet--wrap-text']">
    <span v-if="showGrabber && hasPointerDismiss" class="emcd-sheet__grabber" aria-hidden="true" />
    <div class="emcd-sheet__header">
      <h2 :id="id" class="emcd-sheet__title"><slot name="title">{{ title }}</slot></h2>
      <div v-if="slots['header-actions']" class="emcd-sheet__actions"><slot name="header-actions" /></div>
      <DsIconButton v-if="showClose" type="link" size="m" :label="closeLabel" class="emcd-sheet__close" @click="emit('close', $event)"><DsIcon name="close" /></DsIconButton>
    </div>
    <div class="emcd-sheet__body"><slot /></div>
    <div v-if="slots.footer" class="emcd-sheet__footer"><slot name="footer" /></div>
  </section>
</template>
