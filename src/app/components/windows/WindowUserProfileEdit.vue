<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="update">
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

    <win-actions align="between" class="profile-edit-actions">
      <win-button @click="open(Win.USER_PROFILE_DELETE)">
        {{ t('win.user_profile_delete.title') }}
      </win-button>
      <win-row gap="sm">
        <win-button primary type="submit" :disabled="isLoading">
          {{ t('buttons.save') }}
        </win-button>
        <win-button @click="closeWindow(Win.USER_PROFILE_EDIT)">
          {{ t('buttons.cancel') }}
        </win-button>
      </win-row>
    </win-actions>
    </form>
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
    if (isLoading.value) return;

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

<style lang="scss">
  #window-user-profile-edit {
    .profile-edit-actions {
      flex-wrap: wrap;
      row-gap: var(--win-space-sm);
    }
  }
</style>
