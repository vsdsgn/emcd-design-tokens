<!-- Period grid (draft) — сетка месяцев / кварталов / лет: items [{ value, label, disabled }], mode single | range (v-model — значение или { from, to }), today, size desktop | mobile, columns (4). Контракт: docs/components/period-grid-desktop.md -->
<script setup>
import { computed, ref } from 'vue';
const props = defineProps({
  items: { type: Array, default: () => [] },
  mode: { type: String, default: 'single' },
  today: [String, Number],
  size: { type: String, default: 'desktop' },
  columns: { type: Number, default: 4 },
  label: { type: String, default: 'Период' },
});
const model = defineModel({ type: [String, Number, Object], default: undefined });
const inner = ref(props.mode === 'range' ? { from: null, to: null } : null);
const cur = computed(() => (model.value !== undefined ? model.value : inner.value));
const anchor = ref(null);
const idx = (v) => props.items.findIndex((it) => it.value === v);
const span = computed(() => (props.mode === 'range' && cur.value ? [idx(anchor.value ?? cur.value.from), idx(anchor.value ?? cur.value.to)].sort((a, b) => a - b) : null));
const rows = computed(() => { const r = []; for (let i = 0; i < props.items.length; i += props.columns) r.push(props.items.slice(i, i + props.columns)); return r; });
const set = (v) => { inner.value = v; model.value = v; };
const pick = (it) => {
  if (it.disabled) return;
  if (props.mode !== 'range') { set(it.value); return; }
  if (!anchor.value) { anchor.value = it.value; set({ from: it.value, to: null }); return; }
  const [a, b] = [idx(anchor.value), idx(it.value)].sort((x, y) => x - y); anchor.value = null; set({ from: props.items[a].value, to: props.items[b].value });
};
const sel = (i, it) => (props.mode === 'range' ? !!span.value && span.value[0] >= 0 && (i === span.value[0] || i === span.value[1]) : it.value === cur.value);
const part = (i, ci, len) => {
  const r = span.value; if (props.mode !== 'range' || !r || r[0] < 0 || r[1] < 0 || r[0] === r[1] || i < r[0] || i > r[1]) return null;
  return i === r[0] || ci === 0 ? 'left' : i === r[1] || ci === len - 1 ? 'right' : 'center';
};
</script>
<template>
  <div role="grid" :aria-label="label" :class="['emcd-period-grid', size === 'mobile' && 'emcd-period-grid--mobile']" :style="{ '--cols': columns }">
    <div v-for="(row, ri) in rows" :key="ri" role="row" class="emcd-period-grid__row">
      <div v-for="(it, ci) in row" :key="it.value" role="gridcell" :aria-selected="sel(ri * columns + ci, it) || undefined"
        :class="['emcd-period-grid__cell', part(ri * columns + ci, ci, row.length) && `emcd-period-grid__cell--${part(ri * columns + ci, ci, row.length)}`]">
        <button type="button" :disabled="it.disabled" :aria-current="it.value === today ? 'date' : undefined"
          :class="['emcd-period-item', sel(ri * columns + ci, it) && 'emcd-period-item--selected', it.value === today && 'emcd-period-item--today']" @click="pick(it)">{{ it.label ?? it.value }}</button>
      </div>
    </div>
  </div>
</template>
