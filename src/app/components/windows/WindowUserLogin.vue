<template>
  <win-window-body>
    <win-row gap="md" align="start" stack-mobile class="login-layout">
      <win-row gap="md" align="start" stack-mobile class="win-flex-grow">
        <win-row gap="md" align="center" class="login-intro">
          <img alt="" class="img-key" height="48" width="45" src="@app/assets/img/key.png" />
          <p class="mb-0 d-sm-none">
            {{ t('win.user_login.type_username') }}
          </p>
        </win-row>

        <win-stack gap="sm" grow class="login-fields">
          <p class="mb-0 d-none d-sm-block">
            {{ t('win.user_login.type_username') }}
          </p>

          <win-field
            :label="`${t('fields.username')}:`"
            for-id="username"
            layout="horizontal"
            label-width="100px"
            mnemonic
          >
            <win-input id="username" v-model="fields.username" type="text" />
          </win-field>

          <win-field
            :label="`${t('fields.password')}:`"
            for-id="password"
            layout="horizontal"
            label-width="100px"
            mnemonic
          >
            <win-input id="password" v-model="fields.password" type="password" />
          </win-field>

          <div class="login-meta">
            <a role="button" class="link" @click="openReset">
              {{ t('win.user_login.btn_forgot_password') }}
            </a>

            <win-checkbox v-if="!isMobile()" v-model="fields.remember">
              {{ t('win.user_login.remember_me') }}
            </win-checkbox>
          </div>
        </win-stack>
      </win-row>

      <win-actions direction="column" row-mobile class="login-actions">
        <win-button primary block :disabled="isLoading" @click="login">
          {{ t('win.user_login.btn_sign_in') }}
        </win-button>
        <win-button block @click="openRegister">
          {{ t('win.user_login.btn_register') }}
        </win-button>
        <win-button block @click="closeWindow(Win.USER_LOGIN)">
          {{ t('buttons.cancel') }}
        </win-button>
      </win-actions>
    </win-row>
  </win-window-body>
</template>

<script setup lang="ts">
  import { reactive } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { isMobile } from '@app/utils/helpers.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { type UserLoginForm, Win } from '@app/types';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { setApiToken } from '@app/api';
  import { useApi } from '@app/composables/useApi.ts';
  import { authApi } from '@app/api/auth.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { openWindow, closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { execute: loginUser, isLoading } = useApi(isMobile() ? authApi.token : authApi.login);
  const { user } = useAuth();

  const fields: UserLoginForm = reactive({
    username: '',
    password: '',
    remember: false,
  });

  async function login(): Promise<void> {
    if (fields.username.length === 0 || fields.password.length === 0) {
      return showAlert(t('errors.enter_user_pass'), t('errors.error'));
    }

    try {
      const res = await loginUser(fields);
      user.value = res.data;
      if (res.token) {
        setApiToken(res.token);
      }
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
      return;
    }

    showAlert(t('messages.auth_success'), t('messages.success'), 'info');
    closeWindow(Win.USER_LOGIN);
  }

  function openRegister(): void {
    openWindow(Win.USER_REGISTER);
    closeWindow(Win.USER_LOGIN);
  }

  function openReset(): void {
    openWindow(Win.USER_RESET);
    closeWindow(Win.USER_LOGIN);
  }
</script>

<style lang="scss">
  #window-user-login {
    .login-layout {
      column-gap: 16px;
    }

    .img-key {
      width: 45px;
      height: 48px;
      flex-shrink: 0;
    }

    .login-fields {
      padding-right: 6px;

      @media (max-width: 575.98px) {
        padding-right: 0;
      }
    }

    .login-actions {
      flex-shrink: 0;
      min-width: 92px;
    }

    .login-meta {
      display: grid;
      grid-template-columns: 100px minmax(0, 1fr);
      column-gap: var(--win-space-sm);
      align-items: center;

      @media (max-width: 575.98px) {
        display: flex;
        justify-content: space-between;
      }
    }

    .link {
      display: block;
      white-space: nowrap;
    }
  }
</style>
