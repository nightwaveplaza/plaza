<template>
  <win-menu>
    <win-menu-action @click="open(Win.USER_PROFILE_EDIT)">
      {{ t('win.user_profile_edit.title') }}
    </win-menu-action>
    <win-menu-action @click="open(Win.USER_PASSWORD)">
      {{ t('win.user_password.title') }}
    </win-menu-action>
    <win-menu-action @click="logout">
      {{ t('win.user.btn_logout') }}
    </win-menu-action>
  </win-menu>

  <win-window-body>
    <win-panel padding="sm">
      <win-row gap="sm" align="center">
        <img src="@app/assets/img/user_card.png" alt="user" />
        <win-stack gap="xs" grow>
          <div class="username is-selectable">
            {{ user?.username }}
          </div>
          <div class="user-email is-selectable">
            {{ user?.email }}
          </div>
        </win-stack>
      </win-row>
    </win-panel>

    <win-row gap="sm" align="stretch" equal>
      <win-group-box :title="t('win.user.statistics')">
        <table style="width: 100%">
          <tbody>
            <tr>
              <td class="stat-label">
                <b>{{ t('win.user.likes') }}:</b>
              </td>
              <td>
                {{ reactions ?? '...' }}
              </td>
            </tr>
            <tr>
              <td class="stat-label">
                <b>{{ t('win.user.favorites') }}:</b>
              </td>
              <td>{{ favorites ?? '...' }}</td>
            </tr>
          </tbody>
        </table>
      </win-group-box>

      <win-group-box :title="t('win.user.account')">
        <table>
          <tbody>
            <tr>
              <td>
                <b>{{ t('win.user.registered') }}:</b>
              </td>
            </tr>
            <tr>
              <td>{{ fmtDate(user?.created_at ?? 0) }}</td>
            </tr>
          </tbody>
        </table>
      </win-group-box>
    </win-row>

    <win-actions align="between">
      <win-button @click="openWindow(Win.USER_FAVORITES)">
        {{ t('win.user_favorites.title') }}
      </win-button>
      <win-button primary @click="closeWindow(Win.USER)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { fmtDate } from '@app/utils/timeFormats.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { Win } from '@app/types';
  import { onBeforeMount, onMounted, ref } from 'vue';
  import { useApi } from '@app/composables/useApi.ts';
  import { authApi } from '@app/api/auth.api.ts';
  import { userApi } from '@app/api/user.api.ts';

  const { t } = useI18n();
  const { isSigned } = useAuth();
  const { openWindow, closeWindow } = useWindows();
  const { execute: doLogout } = useApi(authApi.logout);
  const { execute: getUserStats } = useApi(userApi.getUserStats);

  const { user, unsetUser } = useAuth();

  const reactions = ref<number | null>(null);
  const favorites = ref<number | null>(null);

  function open(window: Win): void {
    openWindow(window);
    closeWindow(Win.USER);
  }

  async function logout(): Promise<void> {
    await doLogout();
    unsetUser();
    closeWindow(Win.USER);
  }

  onBeforeMount(() => {
    if (!isSigned.value) {
      closeWindow(Win.USER);
      openWindow(Win.USER_LOGIN);
    }
  });

  onMounted(async () => {
    try {
      const res = await getUserStats();
      reactions.value = res.data.reactions;
      favorites.value = res.data.favorites;
    } catch (e) {
      console.log('Failed to get user stats', e);
    }
  });
</script>

<style lang="scss">
  #window-user {
    .username {
      font-size: 14px;
      font-weight: 700;
    }

    .user-email {
      color: var(--color-disabled);
    }

    .stat-label {
      white-space: nowrap;
      padding-right: var(--win-space-sm);
    }

    a {
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }

    td {
      line-height: 16px;
    }
  }
</style>
