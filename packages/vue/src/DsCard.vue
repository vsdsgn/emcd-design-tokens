<!-- Card — подложка: level по вложенности, radius, padding, border. Кликабельная — href или interactive (кнопка) на всю площадь. ambientLight — пятно света (19.11). Контракт: docs/components/card.md -->
<script setup>
import { computed, getCurrentInstance } from 'vue';
import { nestedActionGuard } from './data.js';
const props = defineProps({
  level: { type: [Number, String], default: 1 },     // 1 | 2 | 3 | 0
  radius: { type: String, default: 'container' },    // container | surface | inner
  padding: { type: String, default: 's' },           // s 12 | m 16 | l 24
  border: { type: Boolean, default: true },
  ambientLight: Boolean,                             // пятно light/ambient справа сверху (Expressive; в Base прозрачное) — одна герой-карточка на экран
  href: String,
  interactive: Boolean,
  as: String,
});
const tag = computed(() => props.as || (props.href ? 'a' : props.interactive ? 'button' : 'div'));
// 08.12 (ит. 2, как Table row E-493): вложенное действие — своя зона: клик на интерактивном внутри карточки событие click карточки не вызывает;
// карточка-ссылка: переход по href от вложенной кнопки отменяется. Карточка-контейнер (as="div") со слушателем click — в порядке Tab, Enter открывает (только с самой карточки).
const emit = defineEmits(['click']);
const raw = getCurrentInstance()?.vnode.props || {};
const box = computed(() => tag.value !== 'a' && tag.value !== 'button' && (props.interactive || 'onClick' in raw));
const onClick = (e) => { if (!nestedActionGuard(e, 'DsCard')) emit('click', e); };
const onEnter = (e) => { if (box.value && e.target === e.currentTarget) emit('click', e); };
</script>
<template>
  <component :is="tag" :href="href" :type="tag === 'button' ? 'button' : undefined" :tabindex="box ? 0 : undefined" @click="onClick" @keydown.enter="onEnter"
    :class="['emcd-card', Number(level) !== 1 && `emcd-card--level-${level}`, radius !== 'container' && `emcd-card--radius-${radius}`, padding !== 's' && `emcd-card--padding-${padding}`, border && 'emcd-card--border', ambientLight && 'emcd-card--ambient', (href || interactive) && 'emcd-card--interactive']">
    <slot />
  </component>
</template>
