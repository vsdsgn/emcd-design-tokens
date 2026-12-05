<!-- Tabs — бар вкладок (2–6). v-model — value выбранной; items: [{ value, label, counter, disabled }] или дети DsTab с value. Без v-model — выбрана первая доступная (не disabled и не skeleton, E-115). Контракт: docs/components/tabs.md -->
<script setup>
import { computed, provide, ref, shallowRef, onMounted, toRef } from 'vue';
import DsTab from './DsTab.vue';
const props = defineProps({
  size: { type: String, default: 'm' }, // s — в виджете | m — App и мобильный веб | l — Web | page — табы-заголовок страницы (было xl)
  fill: Boolean,                        // Compact: вкладки делят ширину поровну, если все помещаются; Web — false
  items: Array,
  label: String,                        // aria-label бара
});
const model = defineModel({ type: [String, Number], default: undefined });
const emit = defineEmits(['change']);
// E-115 (05.12): умолчание — первая доступная вкладка (Disabled / Skeleton с клавиатуры не выбрать)
const firstOn = (list) => { const t = list.find((x) => !x.disabled && !x.skeleton); return t ? t.value : list[0]?.value; };
const inner = ref(props.items ? firstOn(props.items.map((it, i) => ({ ...it, value: it.value ?? i }))) : undefined);
const current = computed(() => (model.value !== undefined ? model.value : inner.value));
const select = (v) => { inner.value = v; model.value = v; emit('change', v); };
// Roving tabindex: вкладки регистрируются (value, доступность); фокусируема ровно одна — выбранная, а если она недоступна — первая доступная
const regs = shallowRef([]);
const register = (get) => { regs.value = [...regs.value, get]; return () => { regs.value = regs.value.filter((g) => g !== get); }; };
const focusValue = computed(() => {
  const list = regs.value.map((g) => g());
  if (!list.length) return undefined;
  if (list.some((t) => t.on && t.value === current.value)) return current.value;
  const f = list.find((t) => t.on); return f ? f.value : undefined;
});
provide('emcd-tabs', { size: toRef(props, 'size'), value: current, focusValue, register, select });
const bar = ref(null);
// Без v-model и items — первая вкладка из детей
onMounted(() => {
  const el = bar.value; if (!el) return;
  if (current.value === undefined) { const first = el.querySelector('[role="tab"]:not(:disabled)'); if (first) first.click(); }
  const s = el.querySelector('[aria-selected="true"]');
  if (s && (s.offsetLeft < el.scrollLeft || s.offsetLeft + s.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollLeft = s.offsetLeft - 16;
});
const keys = (e) => {
  const list = [...e.currentTarget.querySelectorAll('[role="tab"]')].filter((t) => !t.disabled);
  const i = list.indexOf(document.activeElement); if (i < 0) return;
  let step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step && getComputedStyle(e.currentTarget).direction === 'rtl') step = -step;
  const next = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : step ? list[(i + step + list.length) % list.length] : null;
  if (next) { e.preventDefault(); next.focus(); next.click(); }
};
</script>
<template>
  <div ref="bar" role="tablist" :aria-label="label" :class="['emcd-tabs', size !== 'm' && `emcd-tabs--${size}`, fill && 'emcd-tabs--fill']" @keydown="keys">
    <template v-if="items"><DsTab v-for="(it, i) in items" :key="it.value ?? i" v-bind="it" :value="it.value ?? i" /></template>
    <slot v-else />
  </div>
</template>
