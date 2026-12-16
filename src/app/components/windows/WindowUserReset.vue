<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="reset">
      <win-row gap="md" align="center">
      <div class="reset-icon">
        <img class="img-keys" src="@app/assets/img/keys-5.png" alt="keys" />
      </div>
      <win-stack gap="sm" grow>
        <p>{{ t('win.user_reset.instruction') }}</p>
        <win-field :label="`${t('fields.email')}:`" for-id="email">
          <win-input
            id="email"
            v-model="fields.email"
            class="reset-email-input"
            type="email"
          />
        </win-field>
      </win-stack>
    </win-row>

    <win-captcha v-model="fields.captcha_response" />

    <win-actions align="end">
      <win-button
        primary
        type="submit"
        :disabled="isLoading || fields.captcha_response === ''"
      >
        {{ t('win.user_login.btn_reset') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_RESET)">
        {{ t('buttons.cancel') }}
      </win-button>
    </win-actions>
    </form>
  </win-window-body>
</template>

<script setup lang="ts">
  import { reactive } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { type UserResetForm, Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { authApi } from '@app/api/auth.api.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { isLoading, execute } = useApi(authApi.resetPassword);

  const fields: UserResetForm = reactive({
    email: '',
    captcha_response: '',
  });

  function reset(): void {
    if (isLoading.value || fields.captcha_response === '') return;

    if (fields.email.length === 0) {
      return showAlert(t('errors.fields.email_required'), t('errors.error'));
    }

    execute(fields)
      .then(() => {
        showAlert(t('messages.reset_success'), t('messages.success'), 'info');
        closeWindow(Win.USER_RESET);
      })
      .catch(e => {
        showAlert(e.message, t('errors.error'));
      });
  }
</script>

<style lang="scss">
  #window-user-reset {
    .reset-icon {
      width: 56px;
      flex-shrink: 0;
      display: flex;
      justify-content: center;
    }

    .reset-email-input {
      max-width: 210px;
    }
  }
</style>
