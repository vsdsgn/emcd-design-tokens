<!-- Authorization widget (draft, виджет; 1:1 по составу Geometria «AuthorizationWidget») — вход, регистрация, сброс пароля в Web. v-model:type — sign-in | registration | reset-password
     (без него — defaultType). Segmented L, Input L, Password field L (Registration — требования + подтверждение), Button Primary L; showExternalLogin — Divider «Или» + Button Tertiary L;
     «Забыли пароль?» (событие forgot) → reset-password; «назад» (событие back) → sign-in; showResend — «Отправить письмо снова» (событие resend). События: submit(type), external-login.
     Значения полей — v-model:phone, v-model:password, v-model:confirm, v-model:email. Контракт: см. React AuthorizationWidget. -->
<script setup>
import { computed, ref } from 'vue';
import DsSegmented from './DsSegmented.vue';
import DsInput from './DsInput.vue';
import DsPasswordField from './DsPasswordField.vue';
import DsButton from './DsButton.vue';
import DsDivider from './DsDivider.vue';
import DsIconButton from './DsIconButton.vue';
import DsIcon from './DsIcon.vue';
const props = defineProps({
  defaultType: { type: String, default: 'sign-in' },
  showExternalLogin: { type: Boolean, default: true },
  showResend: Boolean,
  submitLabel: String,
  signInLabel: { type: String, default: 'Вход' },
  registrationLabel: { type: String, default: 'Регистрация' },
  tabsLabel: { type: String, default: 'Вход или регистрация' },
  phonePlaceholder: { type: String, default: 'Ваш номер телефона' },
  passwordPlaceholder: { type: String, default: 'Пароль' },
  confirmPlaceholder: { type: String, default: 'Подтверждение пароля' },
  emailPlaceholder: { type: String, default: 'Электронная почта' },
  requirements: Array,
  dividerLabel: { type: String, default: 'Или' },
  externalLabel: { type: String, default: 'Продолжить через Госуслуги' },
  forgotLabel: { type: String, default: 'Забыли пароль?' },
  title: { type: String, default: 'Восстановление пароля' },
  description: { type: String, default: 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля' },
  backLabel: { type: String, default: 'Назад' },
  resendLabel: { type: String, default: 'Отправить письмо снова' },
});
const model = defineModel('type', { type: String, default: undefined });
const phone = defineModel('phone', { type: String, default: '' });
const password = defineModel('password', { type: String, default: '' });
const confirm = defineModel('confirm', { type: String, default: '' });
const email = defineModel('email', { type: String, default: '' });
const emit = defineEmits(['submit', 'external-login', 'forgot', 'back', 'resend']);
const inner = ref(props.defaultType);
const cur = computed(() => (model.value !== undefined ? model.value : inner.value));
const go = (v) => { inner.value = v; model.value = v; };
const reset = computed(() => cur.value === 'reset-password');
const reg = computed(() => cur.value === 'registration');
const submit = computed(() => props.submitLabel ?? (reset.value ? 'Сбросить пароль' : reg.value ? 'Создать аккаунт' : 'Войти'));
const items = computed(() => [{ value: 'sign-in', label: props.signInLabel }, { value: 'registration', label: props.registrationLabel }]);
const tab = computed({ get: () => (reg.value ? 'registration' : 'sign-in'), set: (v) => go(v) });
const reqProps = computed(() => (props.requirements ? { requirements: props.requirements } : {}));
</script>
<template>
  <form :class="['emcd-auth', reset && 'emcd-auth--reset']" novalidate @submit.prevent="emit('submit', cur)">
    <template v-if="reset">
      <DsIconButton type="tertiary" size="m" :label="backLabel" class="emcd-auth__back" @click="emit('back', $event); go('sign-in')"><DsIcon name="chevron-left" /></DsIconButton>
      <div class="emcd-auth__header"><h2 class="emcd-auth__title">{{ title }}</h2><p v-if="description" class="emcd-auth__desc">{{ description }}</p></div>
      <div class="emcd-auth__fields"><DsInput v-model="email" size="l" type="email" autocomplete="email" :placeholder="emailPlaceholder" :aria-label="emailPlaceholder" /></div>
    </template>
    <div v-else class="emcd-auth__form">
      <DsSegmented v-model="tab" size="l" block :label="tabsLabel" :items="items" />
      <div class="emcd-auth__fields">
        <DsInput v-model="phone" size="l" type="tel" autocomplete="tel" :placeholder="phonePlaceholder" :aria-label="phonePlaceholder" />
        <DsPasswordField v-model="password" size="l" label="" :aria-label="passwordPlaceholder" :placeholder="passwordPlaceholder" :show-requirements="reg" v-bind="reqProps" />
        <DsPasswordField v-if="reg" v-model="confirm" size="l" label="" :aria-label="confirmPlaceholder" :placeholder="confirmPlaceholder" :show-requirements="false" autocomplete="new-password" />
      </div>
    </div>
    <div class="emcd-auth__actions">
      <DsButton type="primary" size="l" html-type="submit" :label="submit" class="emcd-btn--xl emcd-auth__wide" />
      <div v-if="!reset && showExternalLogin" class="emcd-auth__alt">
        <DsDivider label :label-text="dividerLabel" />
        <DsButton type="tertiary" size="l" :label="externalLabel" class="emcd-btn--xl emcd-auth__wide" @click="emit('external-login', $event)" />
      </div>
      <DsButton v-if="cur === 'sign-in'" type="link" size="l" class="emcd-btn--xl" :label="forgotLabel" @click="emit('forgot', $event); go('reset-password')" />
      <DsButton v-if="reset && showResend" type="link" size="l" class="emcd-btn--xl" :label="resendLabel" @click="emit('resend', $event)" />
    </div>
  </form>
</template>
