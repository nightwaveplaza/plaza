<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="register">
      <win-row gap="md" align="stretch">
      <img
        alt="register"
        class="img-register win-hide-sm"
        src="@app/assets/img/register.png"
      />

      <win-stack gap="sm" grow>
        <win-stack gap="md" grow>
          <win-stack gap="xs">
            <p class="lead">{{ t('win.user_register.user_information') }}:</p>
            <p>
              {{ t('win.user_register.please_fill') }}
            </p>
          </win-stack>

          <win-stack gap="sm">
            <win-field
              :label="`${t('fields.username')}:`"
              for-id="register-username"
              layout="horizontal"
              label-width="42%"
              :stack-mobile="false"
              mnemonic
            >
              <win-input
                id="register-username"
                v-model="fields.username"
                type="text"
              />
            </win-field>

            <win-field
              :label="`${t('fields.password')}:`"
              for-id="register-password"
              layout="horizontal"
              label-width="42%"
              :stack-mobile="false"
              mnemonic
            >
              <win-input
                id="register-password"
                v-model="fields.password"
                type="password"
              />
            </win-field>

            <win-field
              :label="`${t('fields.repeat_password')}:`"
              for-id="register-password-repeat"
              layout="horizontal"
              label-width="42%"
              :stack-mobile="false"
              mnemonic
            >
              <win-input
                id="register-password-repeat"
                v-model="passwordR"
                type="password"
              />
            </win-field>

            <win-field
              :label="`${t('fields.email')}:`"
              for-id="register-email"
              layout="horizontal"
              label-width="42%"
              :stack-mobile="false"
              mnemonic
            >
              <win-input
                id="register-email"
                v-model="fields.email"
                type="email"
              />
            </win-field>
          </win-stack>

          <win-captcha v-model="fields.captcha_response" />
        </win-stack>
      </win-stack>
    </win-row>

    <div class="register-divider" />

    <win-actions align="end">
      <win-button
        primary
        type="submit"
        :disabled="isLoading || fields.captcha_response === ''"
      >
        {{ t('win.user_register.btn_register') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_REGISTER)">
        {{ t('buttons.cancel') }}
      </win-button>
    </win-actions>
    </form>
  </win-window-body>
</template>

<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { type UserRegisterForm, Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { userApi } from '@app/api/user.api.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { isLoading, execute: registerUser } = useApi(userApi.registerUser);

  const fields: UserRegisterForm = reactive({
    username: '',
    email: '',
    password: '',
    captcha_response: '',
  });

  const passwordR = ref('');

  /**
   * User register
   */
  async function register() {
    if (isLoading.value || fields.captcha_response === '') return;

    try {
      validate();
    } catch (e) {
      return showAlert((e as Error).message, t('errors.error'));
    }

    try {
      await registerUser(fields);
      showAlert(
        t('win.user_register.welcome', { user: `<strong>${fields.username}</strong>` }),
        t('win.user_register.success'),
        'info',
      );
      closeWindow(Win.USER_REGISTER);
    } catch (e) {
      showAlert((e as Error).message, t('errors.error'));
    }
  }

  /**
   * Fields validation
   */
  function validate(): void {
    if (/[^a-zA-Z0-9-_]+/.test(fields.username)) {
      throw new Error(t('errors.fields.username_alphadash'));
    }

    if (fields.username.length < 4) {
      throw new Error(t('errors.fields.username_min'));
    }

    if (fields.username.length > 32) {
      throw new Error(t('errors.fields.username_max'));
    }

    if (fields.password!.length < 3) {
      throw new Error(t('errors.fields.password_min'));
    }

    if (fields.password !== passwordR.value) {
      throw new Error(t('errors.fields.password_match'));
    }
  }
</script>

<style lang="scss">
  #window-user-register {
    .img-register {
      margin-top: 2px;
      width: 120px;
      height: auto;
      flex-shrink: 0;
      align-self: flex-start;
    }

    p.lead {
      font-size: 14px !important;
      font-weight: 700;
    }

    .register-divider {
      height: 0;
      border-top: 1px solid var(--forms-border-left);
      border-bottom: 1px solid var(--forms-border-right);
    }
  }
</style>
