<!-- Tooltip — подсказка к элементу на Web. Со слотом default — оборачивает триггер (слот отдаёт describedby для aria-describedby триггера) (наведение, фокус, Escape скрывает); без него — сам пузырь. Контракт: docs/components/tooltip.md -->
<script>
// 08.12 (E-502): «между соседними — сразу»: когда курсор ушёл с последнего триггера (общее на страницу)
const TOOLTIP_WARM = 300;
let tooltipLeft = 0;
</script>
<script setup>
import { computed, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue';
import { followTooltipPointer, trackHoveredTooltipEscape, trackTooltip } from './overlay.js';
const props = defineProps({
  placement: { type: String, default: 'top' }, // top | bottom | start | end
  tone: { type: String, default: 'neutral' },  // neutral | accent
  arrow: { type: String, default: 'center' },  // center | start | end
  text: String,
  open: { type: Boolean, default: undefined },
});
const id = useId();
const hidden = ref(false);
const hovered = ref(false);
const focused = ref(false);
const travel = ref(false);
let travelCleanup;
const anchor = ref(null);
const bubble = ref(null);
// Задержка показа по наведению — одно число, в контракте Tooltip: 500 мс; с соседнего триггера в пределах 300 мс — сразу (data-warm); фокус — сразу.
// Задержка действует под классом emcd-fit (NM-26); без него показ мгновенный, как раньше.
const warm = ref(false);
const visible = computed(() => props.open !== false && !hidden.value && (props.open || hovered.value || focused.value));
const stopTravel = () => { travelCleanup?.(); travelCleanup = null; travel.value = false; };
const endHover = () => { stopTravel(); tooltipLeft = Date.now(); hovered.value = false; };
const dismiss = () => { stopTravel(); hidden.value = true; };
const onEnter = () => {
  if (!hovered.value) hidden.value = false;
  warm.value = !!travelCleanup || Date.now() - tooltipLeft < TOOLTIP_WARM;
  stopTravel();
  hovered.value = true;
};
const onLeave = (event) => {
  if (visible.value && bubble.value) {
    travelCleanup = followTooltipPointer(event.currentTarget, bubble.value, event, endHover);
    if (travelCleanup) { travel.value = true; return; }
  }
  endHover();
};
const onFocus = () => { if (!focused.value) hidden.value = false; focused.value = true; };
const onBlur = (event) => { if (!event.currentTarget.contains(event.relatedTarget)) focused.value = false; };
const onEscape = (event) => {
  if (!event.defaultPrevented && visible.value && bubble.value && getComputedStyle(bubble.value).visibility === 'visible') {
    event.preventDefault();
    dismiss();
  }
};
watch([visible, anchor, bubble, () => props.placement, () => props.arrow, () => props.tone], ([shown, trigger, tip, placement, arrow], _, onCleanup) => {
  if (shown && trigger && tip) onCleanup(trackTooltip(trigger, tip, placement, arrow));
}, { flush: 'post' });
watch([visible, hovered, anchor, bubble], ([shown, hasPointer, trigger, tip], _, onCleanup) => {
  if (shown && hasPointer && trigger && tip) onCleanup(trackHoveredTooltipEscape(trigger, tip, dismiss));
}, { flush: 'post' });
watch(() => props.open, (value) => { if (value === false) { stopTravel(); hovered.value = false; } });
onBeforeUnmount(() => travelCleanup?.());
const slots = useSlots();
</script>
<template>
  <span v-if="slots.default" ref="anchor" class="emcd-tooltip-anchor" :data-open="open ? '' : undefined" :data-hidden="hidden ? '' : undefined" :data-warm="warm ? '' : undefined"
    :data-hovering="hovered ? '' : undefined" :data-hover-path="travel ? '' : undefined"
    @mouseenter="onEnter" @keydown.esc="onEscape" @mouseleave="onLeave" @focusin="onFocus" @focusout="onBlur">
    <!-- 08.12 (E-492): open=false — подсказки в DOM нет, id для aria-describedby не отдаётся (прежние id триггера — за продуктом: слот их не затирает) -->
    <slot :describedby="open === false ? undefined : id" />
    <span v-if="open !== false" ref="bubble" role="tooltip" :id="id" :class="['emcd-tooltip', `emcd-tooltip--${placement}`, tone === 'accent' && 'emcd-tooltip--accent', arrow !== 'center' && `emcd-tooltip--arrow-${arrow}`]">
      <span class="emcd-tooltip__text"><slot name="text">{{ text }}</slot></span>
      <svg class="emcd-tooltip__arrow" viewBox="0 0 26 9" aria-hidden="true"><path class="emcd-tooltip__arrow-fill" d="M0 -1.5V.5L10.6 7.9Q13 9.6 15.4 7.9L26 .5V-1.5Z"/><path class="emcd-tooltip__arrow-edge" d="M0 .5L10.6 7.9Q13 9.6 15.4 7.9L26 .5"/></svg>
    </span>
  </span>
  <span v-else role="tooltip" :id="id" :class="['emcd-tooltip', `emcd-tooltip--${placement}`, tone === 'accent' && 'emcd-tooltip--accent', arrow !== 'center' && `emcd-tooltip--arrow-${arrow}`]">
    <span class="emcd-tooltip__text"><slot name="text">{{ text }}</slot></span>
    <svg class="emcd-tooltip__arrow" viewBox="0 0 26 9" aria-hidden="true"><path class="emcd-tooltip__arrow-fill" d="M0 -1.5V.5L10.6 7.9Q13 9.6 15.4 7.9L26 .5V-1.5Z"/><path class="emcd-tooltip__arrow-edge" d="M0 .5L10.6 7.9Q13 9.6 15.4 7.9L26 .5"/></svg>
  </span>
</template>
