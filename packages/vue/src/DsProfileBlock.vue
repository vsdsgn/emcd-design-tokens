<!-- 03.12: layout row | stack (Figma Layout, 1:1 Web App «Профиль»): шапка с UUID (uuid, showUuid, событие copy-uuid), ячейки — Верификация (Badge S), Безопасность (Badge S, по умолчанию «Низкая»),
     Валюта (showCurrency, currency { symbol, label }, событие currency), Последний вход. Без layout — прежний вид. -->
<!-- Profile block (draft, виджет) — сводка профиля: Avatar XL + логин; верификация (verification { tone, label } — Status M); showSecurity + security { tone, label } (Badge M, событие security);
     lastLogin (событие last-login); showAddress + address — Input L Read-only со слотом «копировать» (событие copy). -->
<script setup>
import { computed, getCurrentInstance } from 'vue';
import DsAvatar from './DsAvatar.vue';
import DsIcon from './DsIcon.vue';
import DsStatus from './DsStatus.vue';
import DsBadge from './DsBadge.vue';
import DsInput from './DsInput.vue';
import DsIconButton from './DsIconButton.vue';
import { nextMajor, isPassed } from './nextMajor.js';
const props = defineProps({
  login: String,
  initials: String,
  avatarSrc: String,
  showInfo: { type: Boolean, default: true },
  infoLabel: { type: String, default: 'Логин для входа' },
  loginLabel: { type: String, default: 'Логин' },
  verification: { type: Object, default: () => ({ tone: 'danger', label: 'Не верифицирован' }) },
  verificationLabel: { type: String, default: 'Верификация личности' },
  showSecurity: Boolean,
  security: Object,
  securityLabel: { type: String, default: 'Безопасность' },
  lastLogin: String,
  lastLoginLabel: { type: String, default: 'Последний вход' },
  showAddress: { type: Boolean, default: true },
  address: String,
  addressLabel: { type: String, default: 'Ссылка наблюдателя' },
  copyLabel: { type: String, default: 'Копировать' },
  layout: String,
  uuid: String,
  showUuid: { type: Boolean, default: true },
  copyUuidLabel: { type: String, default: 'Копировать UUID' },
  showCurrency: { type: Boolean, default: true },
  currency: Object,
  currencyLabel: { type: String, default: 'Валюта отображения' },
  editLoginLabel: { type: String, default: 'Изменить логин' }, // 03.12: ✎ после логина (Row / Stack) — при слушателе @edit-login
});
if (!isPassed('showInfo')) nextMajor('ProfileBlock.showInfo', 'без showInfo сейчас ⓘ у логина видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно.'); // NM-16, см. docs/LESSONS.md#l-081
const emit = defineEmits(['security', 'last-login', 'copy', 'copy-uuid', 'currency', 'edit-login']);
const rawProps = getCurrentInstance()?.vnode.props || {};
const canEdit = 'onEditLogin' in rawProps || 'onEdit-login' in rawProps;
const sec = computed(() => props.security || { tone: 'danger', label: 'Низкая' });
</script>
<template>
  <section v-if="layout === 'row' || layout === 'stack'" :class="['emcd-profile', `emcd-profile--${layout}`]">
    <div class="emcd-profile__head">
      <div class="emcd-profile__user"><DsAvatar size="xl" :name="login" :initials="initials" :src="avatarSrc" />
        <div class="emcd-profile__login"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ loginLabel }}</span><span v-if="showInfo" role="img" :aria-label="infoLabel" :title="infoLabel" class="emcd-profile__info"><DsIcon name="info" size="sm" /></span></span>
          <span class="emcd-profile__name-row"><span class="emcd-profile__name">{{ login }}</span><DsIconButton v-if="canEdit" type="link" size="s" :label="editLoginLabel" class="emcd-profile__edit" @click="emit('edit-login', $event)"><DsIcon name="edit" size="sm" /></DsIconButton></span></div></div>
      <div v-if="showUuid && uuid != null" class="emcd-profile__uuid"><span class="emcd-profile__uuid-text">UUID {{ uuid }}</span>
        <DsIconButton type="link" size="s" :label="copyUuidLabel" @click="emit('copy-uuid', $event)"><DsIcon name="copy" /></DsIconButton></div>
    </div>
    <div class="emcd-profile__facts">
      <div class="emcd-profile__cell"><div class="emcd-profile__row"><span class="emcd-profile__body"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ verificationLabel }}</span></span>
        <DsBadge size="s" tone="neutral" :label="verification.label" class="emcd-profile__verification"><template #icon><span :class="['emcd-profile__dot', `emcd-profile__dot--${verification.tone || 'danger'}`]" aria-hidden="true" /></template></DsBadge></span></div></div>
      <div v-if="showSecurity" class="emcd-profile__cell"><button type="button" class="emcd-profile__row" @click="emit('security', $event)"><span class="emcd-profile__body"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ securityLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron emcd-profile__chevron--inline" /></span>
        <DsBadge size="s" :tone="sec.tone || 'danger'" :label="sec.label" /></span><DsIcon name="chevron-right" size="lg" class="emcd-profile__chevron emcd-profile__chevron--end" /></button></div>
      <div v-if="showCurrency && currency" class="emcd-profile__cell"><button type="button" class="emcd-profile__row" @click="emit('currency', $event)"><span class="emcd-profile__body"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ currencyLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron emcd-profile__chevron--inline" /></span>
        <span class="emcd-profile__currency"><DsAvatar size="xs" :initials="currency.symbol" :name="currency.label" /><span class="emcd-profile__value">{{ currency.label }}</span></span></span><DsIcon name="chevron-right" size="lg" class="emcd-profile__chevron emcd-profile__chevron--end" /></button></div>
      <div v-if="lastLogin != null" class="emcd-profile__cell"><button type="button" class="emcd-profile__row" @click="emit('last-login', $event)"><span class="emcd-profile__body"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ lastLoginLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron emcd-profile__chevron--inline" /></span>
        <span class="emcd-profile__value">{{ lastLogin }}</span></span><DsIcon name="chevron-right" size="lg" class="emcd-profile__chevron emcd-profile__chevron--end" /></button></div>
    </div>
    <DsInput v-if="showAddress && address != null" size="l" label-position="above" state="readonly" :label="addressLabel" :model-value="address">
      <template #trailing><DsIconButton type="link" size="s" :label="copyLabel" @click="emit('copy', $event)"><DsIcon name="copy" /></DsIconButton></template>
    </DsInput>
  </section>
  <section v-else class="emcd-profile">
    <div class="emcd-profile__user"><DsAvatar size="xl" :name="login" :initials="initials" :src="avatarSrc" />
      <div class="emcd-profile__login"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ loginLabel }}</span><span v-if="showInfo" role="img" :aria-label="infoLabel" :title="infoLabel" class="emcd-profile__info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-profile__name">{{ login }}</span></div></div>
    <div class="emcd-profile__section"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ verificationLabel }}</span></span><DsStatus size="m" :tone="verification.tone" :label="verification.label" /></div>
    <div v-if="showSecurity && security" class="emcd-profile__section"><button type="button" class="emcd-profile__label-row" @click="emit('security', $event)"><span class="emcd-profile__label">{{ securityLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron" /></button><DsBadge size="m" :tone="security.tone || 'danger'" :label="security.label" /></div>
    <div v-if="lastLogin != null" class="emcd-profile__section"><button type="button" class="emcd-profile__label-row" @click="emit('last-login', $event)"><span class="emcd-profile__label">{{ lastLoginLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron" /></button><span class="emcd-profile__value">{{ lastLogin }}</span></div>
    <DsInput v-if="showAddress && address != null" size="l" label-position="above" state="readonly" :label="addressLabel" :model-value="address">
      <template #trailing><DsIconButton type="link" size="s" :label="copyLabel" @click="emit('copy', $event)"><DsIcon name="copy" /></DsIconButton></template>
    </DsInput>
  </section>
</template>
