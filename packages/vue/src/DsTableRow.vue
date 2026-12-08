<!-- Table row — строка (tr) из DsTableCell. density: compact 48 | regular 64; selected — accent-subtle; interactive — строка открывает детали (Hover / Pressed, Tab + Enter, событие click). Контракт: docs/components/table-row.md -->
<script setup>
import { nestedAction } from './data.js';
defineProps({
  density: { type: String, default: 'compact' },
  selected: Boolean,
  interactive: Boolean,
});
const emit = defineEmits(['click']);
// 08.12 (E-493): вложенное действие — своя зона: клик на интерактивном внутри строки событие click строки не вызывает
const onClick = (e, on) => { if (on && !nestedAction(e.target, e.currentTarget)) emit('click', e); };
</script>
<template>
  <tr :class="['emcd-tr', density === 'regular' && 'emcd-tr--regular', selected && 'emcd-tr--selected', interactive && 'emcd-tr--interactive']" :data-selected="selected ? '' : undefined"
    :tabindex="interactive ? 0 : undefined" @click="onClick($event, interactive)" @keydown.enter="interactive && $event.target === $event.currentTarget && emit('click', $event)"><slot /></tr>
</template>
