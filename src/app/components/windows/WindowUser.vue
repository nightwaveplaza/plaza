<template>
  <win-toolbar class="profile-toolbar">
    <win-toolbar-button
      :icon="registry[Win.USER_PROFILE_EDIT].icon"
      @click="open(Win.USER_PROFILE_EDIT)"
    >
      {{ t('start_menu.settings') }}…
    </win-toolbar-button>
    <win-toolbar-button icon="shutdown" @click="logout">
      {{ t('win.user.btn_logout') }}
    </win-toolbar-button>
  </win-toolbar>

  <win-window-body>
    <win-panel class="profile-header" padding="md">
      <win-row gap="md">
        <img src="@app/assets/img/user_card.png" alt="" />
        <win-stack gap="xs" grow class="is-selectable">
          <div class="username">{{ user?.username }}</div>
          <div v-if="user">
            {{ t('win.user.listener_since', { date: fmtDate(user.created_at) }) }}
          </div>
        </win-stack>
      </win-row>
    </win-panel>

    <win-group-box padding="md" :title="t('win.user.statistics')">
      <dl class="profile-details">
        <dt>{{ t('win.user.likes') }}:</dt>
        <dd>{{ reactions ?? '...' }}</dd>
        <dt>{{ t('win.user.favorites') }}:</dt>
        <dd>{{ favorites ?? '...' }}</dd>
      </dl>
    </win-group-box>

    <win-actions align="between">
      <win-button icon="user-bookmarks" @click="openWindow(Win.USER_FAVORITES)">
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
  import { registry } from '@app/utils/windowsConfig.ts';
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
    .profile-toolbar {
      justify-content: space-between;
      padding-right: var(--win-space-xs);
      padding-left: var(--win-space-xs);
    }

    .profile-header,
    .profile-details {
      overflow-wrap: anywhere;
    }

    .username {
      font-size: 14px;
      font-weight: 700;
    }

    .profile-details {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--win-space-xs);
      line-height: 16px;

      dt {
        font-weight: 700;
      }
    }

    .profile-details,
    dd {
      margin: 0;
    }
  }
</style>
