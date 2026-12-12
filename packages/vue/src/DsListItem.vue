<!-- List item — строка списка. content: text-first | description-first | big-value | description-only. href / interactive — строка открывает детали (Hover / Pressed). Контракт: docs/components/list-item.md -->
<script setup>
import { useSlots } from 'vue';
import { bidiDir, bidiSlot } from './bidi.js';
import { pendingDefault } from './nextMajor.js';
import { computed } from 'vue';
import { nestedActionGuard } from './data.js';
import DsTextDetails from './DsTextDetails.vue';
const props = defineProps({
  size: { type: String, default: 'l' },               // l — Web | m — Compact
  content: { type: String, default: 'text-first' },
  label: String,
  description: String,
  showDescription: { type: Boolean, default: true },  // false — строка из одного названия (19.11)
  value: [String, Number],                            // big-value: крупное значение
  subvalue: String,                                   // big-value: единица
  divider: Boolean,
  inset: { type: Boolean, default: true },          // false — без боковых полей: список внутри Card (19.11)
  disabled: Boolean,
  href: String,
  interactive: Boolean,
  as: String,                                         // 08.12 (ит. 2): 'div' | 'li' — строка-контейнер: внутри допустимы свои кнопки и ссылки; с interactive — Tab и Enter открывают строку
  textDetails: String,
});
pendingDefault('ListItem', 'size', 'l', 'm');
const emit = defineEmits(['click']);
const tag = computed(() => props.as || (props.href ? 'a' : props.interactive ? 'button' : 'div'));
// 08.12 (ит. 2, как Table row E-493): вложенное действие (кнопка, ссылка, Toggle в trailing, data-row-action) — своя зона: клик и Enter на нём строку не открывают
const box = computed(() => tag.value !== 'a' && tag.value !== 'button' && props.interactive && !props.disabled);
const onClick = (e) => { if (props.disabled) return; if (!nestedActionGuard(e, 'DsListItem')) emit('click', e); };
const onEnter = (e) => { if (box.value && e.target === e.currentTarget) emit('click', e); };
const valueSlots = useSlots();
const plainLabel = computed(() => props.content === 'description-only' ? props.label ?? props.description : props.label);
const showTextDetails = computed(() => props.textDetails && typeof plainLabel.value === 'string' && !props.disabled &&
  !props.href && !props.interactive && tag.value !== 'a' && tag.value !== 'button' && !valueSlots.label);
const BidiSlot = () => bidiSlot(valueSlots['trailing']?.() || []);
</script>
<template>
  <component :is="tag" :href="disabled ? undefined : href" :type="tag === 'button' ? 'button' : undefined" :disabled="tag === 'button' ? disabled : undefined"
    :aria-disabled="tag !== 'button' && disabled ? true : undefined" :tabindex="box ? 0 : undefined"
    :class="['emcd-list-item', size === 'm' && 'emcd-list-item--m', content !== 'text-first' && `emcd-list-item--${content}`, (href || interactive) && 'emcd-list-item--interactive', divider && 'emcd-list-item--divider', !inset && 'emcd-list-item--flush', disabled && 'emcd-list-item--disabled']"
    @click="onClick" @keydown.enter="onEnter">
    <span v-if="$slots.leading" class="emcd-list-item__leading"><slot name="leading" /></span>
    <span class="emcd-list-item__content">
      <template v-if="content === 'description-first'">
        <span v-if="showDescription && description" class="emcd-list-item__desc">{{ description }}</span>
        <DsTextDetails v-if="showTextDetails" :text="plainLabel" :mode="textDetails" label-class="emcd-list-item__label" />
        <span v-else-if="label" class="emcd-list-item__label">{{ label }}</span>
      </template>
      <template v-else-if="content === 'big-value'">
        <span v-if="showDescription && description" class="emcd-list-item__desc">{{ description }}</span>
        <span class="emcd-list-item__value-row"><span class="emcd-list-item__value"><bdi :dir="bidiDir(value ?? label)">{{ value ?? label }}</bdi></span><span v-if="subvalue" class="emcd-list-item__subvalue"><bdi :dir="bidiDir(subvalue)">{{ subvalue }}</bdi></span></span>
      </template>
      <template v-else-if="content === 'description-only'">
        <DsTextDetails v-if="showTextDetails" :text="plainLabel" :mode="textDetails" label-class="emcd-list-item__label" />
        <span v-else class="emcd-list-item__label">{{ plainLabel }}</span>
      </template>
      <template v-else>
        <DsTextDetails v-if="showTextDetails" :text="plainLabel" :mode="textDetails" label-class="emcd-list-item__label" />
        <span v-else-if="label || $slots.label" class="emcd-list-item__label"><slot name="label">{{ label }}</slot></span>
        <span v-if="showDescription && description" class="emcd-list-item__desc">{{ description }}</span>
      </template>
      <slot />
    </span>
    <span v-if="$slots.trailing" class="emcd-list-item__trailing"><BidiSlot /></span>
  </component>
</template>
