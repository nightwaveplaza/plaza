<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="change">
      <win-panel>
      <win-stack gap="sm">
        <win-field :label="`${t('fields.current_password')}:`" for-id="current_password">
          <win-input id="current_password" v-model="fields.current_password" type="password" />
        </win-field>
        <win-field :label="`${t('fields.new_password')}:`" for-id="password">
          <win-input id="password" v-model="fields.password" type="password" />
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
      <win-button @click="closeWindow(Win.USER_PASSWORD)">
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
  import { type UserPasswordForm, Win } from '@app/types';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { useApi } from '@app/composables/useApi.ts';
  import { userApi } from '@app/api/user.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { unsetUser } = useAuth();
  const { execute: updatePassword, isLoading } = useApi(userApi.updatePassword);

  const fields: UserPasswordForm = reactive({
    current_password: '',
    password: '',
  });
  const passwordRepeat = ref('');

  async function change(): Promise<void> {
    if (isLoading.value) return;

    try {
      validate();
    } catch (e) {
      return showAlert((e as Error).message, t('errors.error'));
    }

    try {
      await updatePassword(fields);
    } catch (e) {
      return showAlert((e as ApiError).message, t('errors.error'));
    }

    unsetUser();
    showAlert(t('messages.password_changed'), t('messages.success'), 'info');
    closeWindow(Win.USER_PASSWORD);
  }

  function validate(): void {
    if (fields.current_password.length === 0) {
      throw new Error(t('errors.fields.current_password_invalid'));
    }

    if (fields.password!.length < 3) {
      throw new Error(t('errors.fields.password_min'));
    }

    if (fields.password !== passwordRepeat.value) {
      throw new Error(t('errors.fields.password_match'));
    }
  }
</script>
