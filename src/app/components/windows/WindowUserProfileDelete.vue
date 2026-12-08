<template>
  <win-window-body>
    <win-memo>
      <p>
        <b>{{ t('win.user_profile_delete.warn1') }}</b>
      </p>
      <p>{{ t('win.user_profile_delete.warn2') }}</p>
      <p>{{ t('win.user_profile_delete.warn3') }}</p>
      <p>{{ t('win.user_profile_delete.warn4') }}</p>
      <p class="mb-0">{{ t('win.user_profile_delete.warn5') }}</p>
    </win-memo>

    <win-checkbox v-model="deleteConfirm">
      {{ t('win.user_profile_delete.understand') }}
    </win-checkbox>

    <win-panel>
      <win-field :label="`${t('fields.current_password')}:`" for-id="password">
        <win-input id="password" v-model="fields.current_password" type="password" />
      </win-field>
    </win-panel>

    <win-actions align="between">
      <win-button primary :disabled="isLoading" @click="deleteAccount">
        {{ t('win.user_profile_delete.title') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_PROFILE_DELETE)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { Win } from '@app/types';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { useApi } from '@app/composables/useApi.ts';
  import { userApi } from '@app/api/user.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { execute: deleteProfile, isLoading } = useApi(userApi.deleteProfile);
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { unsetUser } = useAuth();

  const fields = reactive({
    current_password: '',
  });

  const deleteConfirm = ref(false);

  async function deleteAccount(): Promise<void> {
    if (deleteConfirm.value === false) {
      return showAlert(t('errors.fields.delete_confirm_required'), t('errors.error'));
    }

    if (fields.current_password.length === 0) {
      return showAlert(t('errors.fields.current_password_required'), t('errors.error'));
    }

    try {
      await deleteProfile(fields);
      showAlert(t('messages.profile_deleted'), t('messages.success'), 'info');
      unsetUser();
      closeWindow(Win.USER_PROFILE_DELETE);
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }
</script>
