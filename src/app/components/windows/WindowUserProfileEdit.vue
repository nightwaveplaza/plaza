<template>
  <win-menu class="text-end">
    <win-menu-action @click="open(Win.USER_PROFILE_DELETE)">
      {{ t('win.user_profile_delete.title') }}
    </win-menu-action>
  </win-menu>

  <win-window-body>
    <win-group-box :title="t('fields.user_details')">
      <win-stack gap="sm">
        <win-field :label="`${t('fields.username')}:`" for-id="username">
          <win-input id="username" v-model="fields.username" type="text" />
        </win-field>
        <win-field :label="`${t('fields.email')}:`" for-id="email">
          <win-input id="email" v-model="fields.email" type="email" />
        </win-field>
      </win-stack>
    </win-group-box>

    <win-panel>
      <win-field :label="`${t('fields.current_password')}:`" for-id="password">
        <win-input id="password" v-model="fields.current_password" type="password" />
      </win-field>
    </win-panel>

    <win-actions align="between">
      <win-button primary :disabled="isLoading" @click="update">
        {{ t('buttons.save') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_PROFILE_EDIT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { onMounted, reactive } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { type UserProfileForm, Win } from '@app/types';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { useApi } from '@app/composables/useApi.ts';
  import { userApi } from '@app/api/user.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow, openWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { user } = useAuth();
  const { execute: updateProfile, isLoading } = useApi(userApi.updateProfile);

  const fields: UserProfileForm = reactive({
    current_password: '',
    email: '',
    username: '',
  });

  function fetchUser(): void {
    fields.email = user.value?.email ?? '';
    fields.username = user.value?.username ?? '';
  }

  async function update() {
    if (fields.current_password.length === 0) {
      return showAlert(t('errors.fields.current_password_required'), t('errors.error'));
    }

    try {
      const res = await updateProfile(fields);
      user.value = res.data;
    } catch (e) {
      return showAlert((e as ApiError).message, t('errors.error'));
    }

    closeWindow(Win.USER_PROFILE_EDIT);
  }

  function open(window: Win): void {
    openWindow(window);
    closeWindow(Win.USER_PROFILE_EDIT);
  }

  onMounted(() => {
    fetchUser();
  });
</script>
