<!-- Profile block (draft, виджет) — сводка профиля: Avatar XL + логин; верификация (verification { tone, label } — Status M); showSecurity + security { tone, label } (Badge M, событие security);
     lastLogin (событие last-login); showAddress + address — Input L Read-only со слотом «копировать» (событие copy). -->
<script setup>
import DsAvatar from './DsAvatar.vue';
import DsIcon from './DsIcon.vue';
import DsStatus from './DsStatus.vue';
import DsBadge from './DsBadge.vue';
import DsInput from './DsInput.vue';
import DsIconButton from './DsIconButton.vue';
defineProps({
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
});
const emit = defineEmits(['security', 'last-login', 'copy']);
</script>
<template>
  <section class="emcd-profile">
    <div class="emcd-profile__user"><DsAvatar size="xl" :name="login" :initials="initials" :src="avatarSrc" />
      <div class="emcd-profile__login"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ loginLabel }}</span><span v-if="showInfo" role="img" :aria-label="infoLabel" :title="infoLabel" class="emcd-profile__info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-profile__name">{{ login }}</span></div></div>
    <div class="emcd-profile__section"><span class="emcd-profile__label-row"><span class="emcd-profile__label">{{ verificationLabel }}</span></span><DsStatus size="m" :tone="verification.tone" :label="verification.label" /></div>
    <div v-if="showSecurity && security" class="emcd-profile__section"><button type="button" class="emcd-profile__label-row" @click="emit('security', $event)"><span class="emcd-profile__label">{{ securityLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron" /></button><DsBadge size="m" :tone="security.tone || 'danger'" :label="security.label" /></div>
    <div v-if="lastLogin != null" class="emcd-profile__section"><button type="button" class="emcd-profile__label-row" @click="emit('last-login', $event)"><span class="emcd-profile__label">{{ lastLoginLabel }}</span><DsIcon name="chevron-right" size="sm" class="emcd-profile__chevron" /></button><span class="emcd-profile__value">{{ lastLogin }}</span></div>
    <DsInput v-if="showAddress && address != null" size="l" label-position="above" state="readonly" :label="addressLabel" :model-value="address">
      <template #trailing><DsIconButton type="ghost" size="s" :label="copyLabel" @click="emit('copy', $event)"><DsIcon name="copy" /></DsIconButton></template>
    </DsInput>
  </section>
</template>
