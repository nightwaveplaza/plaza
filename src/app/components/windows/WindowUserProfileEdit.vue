<template>
  <win-window-body>
    <win-tabs v-model="activeTab" equal-height>
      <win-tab name="profile" :label="t('win.user_profile_edit.tab_profile')">
        <form id="profile-edit-form" class="win-stack win-gap--sm" @submit.prevent="update">
          <win-field :label="`${t('fields.username')}:`" for-id="profile-username">
            <win-input id="profile-username" v-model="fields.username" type="text" />
          </win-field>
          <win-field :label="`${t('fields.email')}:`" for-id="profile-email">
            <win-input id="profile-email" v-model="fields.email" type="email" />
          </win-field>
          <win-field
            :label="`${t('win.user_profile_edit.current_password')}:`"
            for-id="profile-password"
          >
            <win-input
              id="profile-password"
              v-model="fields.current_password"
              type="password"
              autocomplete="current-password"
              aria-describedby="profile-password-hint"
            />
          </win-field>
          <p id="profile-password-hint">{{ t('win.user_profile_edit.password_hint') }}</p>
        </form>
      </win-tab>

      <win-tab name="account" :label="t('win.user.account')">
        <win-stack class="account-actions" gap="md" grow>
          <win-row align="start" gap="md">
            <win-icon icon="keys-3" :size="32" />
            <win-stack grow>
              <p>{{ t('win.user_profile_edit.password_notice') }}</p>
              <win-button :disabled="isLoading" @click="open(Win.USER_PASSWORD)">
                {{ t('win.user_password.title') }}…
              </win-button>
            </win-stack>
          </win-row>
          <hr />
          <win-row align="start" gap="md">
            <win-icon icon="stock_trash_full" :size="32" />
            <win-stack grow>
              <p>{{ t('win.user_profile_edit.delete_notice') }}</p>
              <win-button :disabled="isLoading" @click="open(Win.USER_PROFILE_DELETE)">
                {{ t('win.user_profile_delete.title') }}…
              </win-button>
            </win-stack>
          </win-row>
        </win-stack>
      </win-tab>
    </win-tabs>

    <win-actions v-if="activeTab === 'profile'">
      <win-button primary type="submit" form="profile-edit-form" :disabled="isLoading">
        {{ t('buttons.save') }}
      </win-button>
      <win-button @click="closeWindow(Win.USER_PROFILE_EDIT)">
        {{ t('buttons.cancel') }}
      </win-button>
    </win-actions>
    <win-actions v-else>
      <win-button primary @click="closeWindow(Win.USER_PROFILE_EDIT)">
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

  const activeTab = ref('profile');
  const fields: UserProfileForm = reactive({
    current_password: '',
    email: user.value?.email ?? '',
    username: user.value?.username ?? '',
  });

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
</script>

<style lang="scss">
  #window-user-profile-edit {
    .account-actions {
      justify-content: center;

      .win-button {
        align-self: flex-start;
        min-width: 120px;
      }

      hr {
        margin: 0;
        border: 0;
        border-top: var(--ui-px) solid var(--window-shadow-dark);
        border-bottom: var(--ui-px) solid var(--window-shadow-light);
      }
    }
  }
</style>
