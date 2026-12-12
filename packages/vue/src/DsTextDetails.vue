<script setup>
import { ref, useId, watch } from 'vue';
import DsTooltip from './DsTooltip.vue';
import { bidiDir } from './bidi.js';

const props = defineProps({ text: String, mode: String, labelClass: String });
const root = ref(null);
const id = useId();
const clipped = ref(false);
const expanded = ref(false);

watch([root, () => props.text, () => props.mode], ([box], _, onCleanup) => {
  if (!box) return;
  const check = () => {
    const label = box.querySelector('.emcd-text-details__label');
    const next = label.scrollWidth > label.clientWidth || label.scrollHeight > label.clientHeight;
    clipped.value = next;
    if (!next) expanded.value = false;
  };
  check();
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(check) : null;
  resize?.observe(box);
  document.fonts?.addEventListener('loadingdone', check);
  onCleanup(() => { resize?.disconnect(); document.fonts?.removeEventListener('loadingdone', check); });
}, { flush: 'post' });
</script>

<template>
  <span ref="root" class="emcd-text-details">
    <DsTooltip v-if="mode === 'tooltip'" :open="clipped ? undefined : false">
      <template #default="{ describedby }">
        <span :class="[labelClass, 'emcd-text-details__label']" :tabindex="clipped ? 0 : undefined" :role="clipped ? 'group' : undefined"
          :aria-label="clipped ? text : undefined" :aria-describedby="describedby"><bdi :dir="bidiDir(text)">{{ text }}</bdi></span>
      </template>
      <template #text><bdi :dir="bidiDir(text)">{{ text }}</bdi></template>
    </DsTooltip>
    <template v-else>
      <button v-if="clipped" type="button" :class="[labelClass, 'emcd-text-details__label']" :aria-expanded="expanded" :aria-controls="id" @click="expanded = !expanded">
        <bdi :dir="bidiDir(text)">{{ text }}</bdi>
      </button>
      <span v-else :class="[labelClass, 'emcd-text-details__label']"><bdi :dir="bidiDir(text)">{{ text }}</bdi></span>
      <span :id="id" class="emcd-text-details__expanded" :hidden="!expanded"><bdi :dir="bidiDir(text)">{{ text }}</bdi></span>
    </template>
  </span>
</template>
