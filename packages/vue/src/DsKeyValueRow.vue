<!-- Key-value row — «название — значение» (dt + dd; ряд строк — в <dl class="emcd-kv-list">). label — название (Key в Figma: key занят во Vue и React). emphasis: default | total | muted; leader — точечная линия. Контракт: docs/components/key-value-row.md -->
<script setup>
import { useSlots, ref, onMounted } from 'vue';
import { bidiDir, bidiSlot } from './bidi.js';
import { devWarn } from './nextMajor.js';
import DsTextDetails from './DsTextDetails.vue';
defineProps({
  emphasis: { type: String, default: 'default' }, // default | total (итог, последней) | muted
  leader: Boolean,
  label: String,
  textDetails: String,
  value: [String, Number],
  skeleton: Boolean, // загрузка: ключ остаётся, значение — плашка
  state: { type: String, default: 'default' }, // 08.12: default | skeleton | no-data («—»; ноль — «0», это значение) | stale (значение text/secondary, часы перед ним)
  noDataText: { type: String, default: 'Нет данных' },
  staleLabel: { type: String, default: 'Данные устарели' },
});
const root = ref(null);
onMounted(() => { if (root.value && root.value.parentElement?.tagName !== 'DL') devWarn('KeyValueRow.parent', 'поместите строки непосредственно в <dl class="emcd-kv-list">.'); });
const valueSlots = useSlots();
const BidiSlot = () => bidiSlot(valueSlots['default']?.() || []);
</script>
<template>
  <div ref="root" :class="['emcd-kv', emphasis !== 'default' && `emcd-kv--${emphasis}`, leader && 'emcd-kv--leader', (skeleton || state === 'skeleton') && 'emcd-kv--skeleton', !skeleton && (state === 'no-data' || state === 'stale') && `emcd-kv--${state}`]" :aria-busy="skeleton || state === 'skeleton' || undefined">
    <dt class="emcd-kv__key">
      <DsTextDetails v-if="textDetails && !skeleton && state !== 'skeleton' && typeof label === 'string' && !$slots.label"
        :text="label" :mode="textDetails" label-class="emcd-kv__key-text" />
      <span v-else class="emcd-kv__key-text"><slot name="label">{{ label }}</slot></span>
    </dt>
    <dd class="emcd-kv__value"><span v-if="skeleton || state === 'skeleton'" class="emcd-kv__bone" aria-hidden="true" /><template v-else-if="state === 'no-data'"><span aria-hidden="true">—</span><span class="emcd-sr-only">{{ noDataText }}</span></template><template v-else><span v-if="state === 'stale'" class="emcd-kv__stale" role="img" :aria-label="staleLabel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg></span><span v-if="state === 'stale'"><BidiSlot v-if="valueSlots.default" /><bdi v-else :dir="bidiDir(value)">{{ value }}</bdi></span><template v-else><BidiSlot v-if="valueSlots.default" /><bdi v-else :dir="bidiDir(value)">{{ value }}</bdi></template></template></dd>
  </div>
</template>
