<!-- Notification — запись в ленте с независимыми целями открытия, действия и скрытия. -->
<script setup>
import { computed, useId } from 'vue';
import DsButton from './DsButton.vue';
import DsIcon from './DsIcon.vue';
import DsIconButton from './DsIconButton.vue';

const props = defineProps({
  as: { type: String, default: 'article' },
  label: { type: String, required: true },
  description: String,
  time: String,
  dateTime: String,
  status: { type: String, default: 'unread' },
  actions: { type: String, default: 'none' },
  href: String,
  onOpen: Function,
  onRead: Function,
  actionLabel: { type: String, default: 'Открыть' },
  dismissLabel: { type: String, default: 'Скрыть уведомление' },
  unreadLabel: { type: String, default: 'Непрочитано' },
});
const emit = defineEmits(['action', 'dismiss']);
const id = useId();
const unread = computed(() => props.status === 'unread');
const action = computed(() => props.actions === 'action' || props.actions === 'both');
const dismiss = computed(() => props.actions === 'close' || props.actions === 'both');
const target = computed(() => props.href ? 'a' : props.onOpen || props.onRead ? 'button' : 'div');
const namedBy = computed(() => unread.value ? `${id}-label ${id}-unread` : `${id}-label`);
const describedBy = computed(() => [props.description && `${id}-description`, props.time && `${id}-time`].filter(Boolean).join(' ') || undefined);

function open(event) {
  props.onOpen?.(event);
  if (!event.defaultPrevented && unread.value) props.onRead?.(event);
}
</script>

<template>
  <component :is="as" :class="['emcd-notification', unread && 'emcd-notification--unread']">
    <component :is="target" class="emcd-notification__main" :href="href" :type="target === 'button' ? 'button' : undefined"
      :aria-labelledby="target !== 'div' ? namedBy : undefined" :aria-describedby="target !== 'div' ? describedBy : undefined"
      @click="open">
      <span v-if="$slots.leading" class="emcd-notification__leading" aria-hidden="true"><slot name="leading" /></span>
      <span class="emcd-notification__content">
        <span :id="`${id}-label`" class="emcd-notification__label">{{ label }}</span>
        <span v-if="unread" :id="`${id}-unread`" class="emcd-sr">{{ unreadLabel }}</span>
        <span v-if="description" :id="`${id}-description`" class="emcd-notification__description">{{ description }}</span>
      </span>
    </component>
    <div v-if="time || unread || action || dismiss" :class="['emcd-notification__end', actions === 'both' && 'emcd-notification__end--stacked']">
      <span v-if="time || unread" class="emcd-notification__meta">
        <time v-if="time" :id="`${id}-time`" :datetime="dateTime">{{ time }}</time>
        <span v-if="unread" class="emcd-notification__dot" aria-hidden="true" />
      </span>
      <div v-if="action || dismiss" class="emcd-notification__actions">
        <DsButton v-if="action" type="secondary" size="s" :label="actionLabel" @click="emit('action', $event)" />
        <DsIconButton v-if="dismiss" type="link" size="s" :label="dismissLabel" @click="emit('dismiss', $event)"><DsIcon name="close" /></DsIconButton>
      </div>
    </div>
  </component>
</template>
