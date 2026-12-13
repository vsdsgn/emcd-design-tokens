<!-- Table cell — ячейка (td). align: start | end. Содержимое — слот (атом DS) или primary + secondary (две строки текста); skeleton — полоса; disabled — text-disabled. Контракт: docs/components/table-cell.md -->
<script setup>
import { useSlots } from 'vue';
import { bidiDir, bidiSlot } from './bidi.js';
import DsTextDetails from './DsTextDetails.vue';
defineProps({
  align: { type: String, default: 'start' },
  primary: [String, Number],
  secondary: [String, Number],
  skeleton: Boolean,
  disabled: Boolean,
  state: { type: String, default: 'default' }, // 08.12: default | skeleton | disabled | no-data («—»; пустая ячейка без «—» запрещена) | stale (значение text/secondary, вторая строка — часы и давность)
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
  textDetails: String,
});
const valueSlots = useSlots();
const BidiSlot = () => bidiSlot(valueSlots['default']?.() || []);
</script>
<template>
  <td :class="['emcd-td', align === 'end' && 'emcd-td--end', (skeleton || state === 'skeleton') && 'emcd-td--skeleton', (disabled || state === 'disabled') && 'emcd-td--disabled', !skeleton && state === 'no-data' && 'emcd-td--no-data', !skeleton && state === 'stale' && 'emcd-td--stale']" :aria-busy="skeleton || state === 'skeleton' || undefined">
    <div class="emcd-td__content">
      <span v-if="skeleton || state === 'skeleton'" class="emcd-td__bone" aria-hidden="true" />
      <template v-else-if="state === 'no-data'"><span class="emcd-td__primary" aria-hidden="true">—</span><span class="emcd-sr-only">{{ noDataText }}</span></template>
      <template v-else>
        <BidiSlot v-if="valueSlots.default" /><template v-else>
          <DsTextDetails v-if="textDetails && align === 'start' && !disabled && state !== 'disabled' && typeof primary === 'string'"
            :text="primary" :mode="textDetails" label-class="emcd-td__primary" />
          <span v-else class="emcd-td__primary" :title="primary != null ? String(primary) : undefined"><bdi :dir="bidiDir(primary)">{{ primary }}</bdi></span>
          <template v-if="secondary != null && state !== 'stale'">
            <DsTextDetails v-if="textDetails && align === 'start' && !disabled && state !== 'disabled' && typeof secondary === 'string'"
              :text="secondary" :mode="textDetails" label-class="emcd-td__secondary" />
            <span v-else class="emcd-td__secondary" :title="String(secondary)"><bdi :dir="bidiDir(secondary)">{{ secondary }}</bdi></span>
          </template>
        </template>
        <span v-if="state === 'stale' && updated" class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span>
      </template>
    </div>
  </td>
</template>
