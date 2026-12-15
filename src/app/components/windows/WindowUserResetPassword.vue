<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="change">
      <win-panel>
      <win-stack gap="sm">
        <win-field :label="`${t('fields.new_password')}:`" for-id="password">
          <win-input id="password" v-model="password" type="password" />
        </win-field>
        <win-field :label="`${t('fields.repeat_password')}:`" for-id="password_repeat">
          <win-input id="password_repeat" v-model="passwordRepeat" type="password" />
        </win-field>
      </win-stack>
    </win-panel>

    <win-actions align="end">
      <win-button primary type="submit" :disabled="isLoading">
        {{ t('buttons.change') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_RESET_PASSWORD)">
        {{ t('buttons.cancel') }}
      </win-button>
    </win-actions>
    </form>
  </win-window-body>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { authApi } from '@app/api/auth.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { isLoading, execute } = useApi(authApi.resetPasswordConfirm);
  const { resetToken } = useAuth();

  const password = ref('');
  const passwordRepeat = ref('');

  async function change(): Promise<void> {
    if (isLoading.value) return;

    try {
      validate();
    } catch (e) {
      return showAlert((e as Error).message, t('errors.error'));
    }

    try {
      await execute({ token: resetToken.value!, password: password.value });
      showAlert(t('messages.password_changed'), t('messages.success'), 'info');
      closeWindow(Win.USER_RESET_PASSWORD);
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  function validate(): void {
    if (password.value.length < 3) {
      throw new Error(t('errors.fields.password_min'));
    }

    if (password.value !== passwordRepeat.value) {
      throw new Error(t('errors.fields.password_match'));
    }
  }
</script>
