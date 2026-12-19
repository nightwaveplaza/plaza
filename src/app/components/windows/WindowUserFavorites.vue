<template>
  <win-window-body fill-height gap="sm">
    <win-loading-overlay v-if="isLoading" class="win-flex-grow" />
    <win-list v-else scroll class="win-flex-grow">
      <template v-if="favs?.data?.length">
        <tr
          v-for="(f, i) in favs.data"
          :key="i"
          :class="{ strike: deleted.includes(f.id) }"
          class="hover"
        >
          <td class="artwork-cell" style="width: 62px">
            <img :src="resolveArtwork(f.song.artwork_sm_src)" alt="artwork" />
          </td>
          <td class="song-cell show-info is-selectable" @click="showSongInfo(f.song.id)">
            <p>
              <strong>{{ f.song.artist }}</strong>
            </p>
            <div class="title">
              <p>{{ f.song.title }}</p>
            </div>
            <div class="date">
              <p>
                <i>{{ fmtDate(f.created_at) }}</i>
              </p>
            </div>
          </td>
          <td class="win-text-center nowrap" style="width: 80px">
            <win-button
              v-if="!deleted.includes(f.id)"
              compact
              @click="deleteLike(f.id)"
            >
              {{ t('win.user_favorites.remove') }}
            </win-button>
          </td>
        </tr>
      </template>

      <template v-if="!favs?.data?.length" #empty>
        <i18n-t keypath="win.user_favorites.list_empty" tag="i">
          <template #icon>
            <i class="i icon-like" />
          </template>
        </i18n-t>
      </template>
    </win-list>

    <win-actions align="between">
      <win-pagination
        :pages="favs?.meta.last_page"
        :disabled="isLoading"
        @change="changePage"
      />
      <win-row gap="sm">
        <win-button @click="openWindow(Win.USER_FAVORITES_EXPORT)">
          {{ t('win.user_favorites_export.btn_export') }}
        </win-button>
        <win-button primary @click="closeWindow(Win.USER_FAVORITES)">
          {{ t('buttons.close') }}
        </win-button>
      </win-row>
    </win-actions>
  </win-window-body>

  <win-status-bar>
    <win-status-bar-cell>
      {{ favs ? t('pagination.pages', { n: favs.meta.last_page }) : '...' }}
    </win-status-bar-cell>
    <win-status-bar-cell grow truncate>
      {{ favs ? t('pagination.songs', { n: favs.meta.total }) : '...' }}
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { onBeforeMount, onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { resolveArtwork } from '@app/utils/artwork.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { fmtDate } from '@app/utils/timeFormats.ts';
  import { Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { userFavoritesApi } from '@app/api/userFavorites.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';
  import { useAuth } from '@app/composables/useAuth.ts';

  const { t } = useI18n();
  const { isSigned } = useAuth();
  const { openWindow, closeWindow } = useWindows();
  const { showAlert, showSongInfo } = useWindowDialogs();
  const { execute: getFavorites, isLoading, data: favs } = useApi(userFavoritesApi.getFavorites);
  const { execute: deleteFavorite } = useApi(userFavoritesApi.deleteFavorite);

  const deleted = ref([] as Array<number>);
  const page = ref(1);

  async function fetchFavorites() {
    try {
      await getFavorites({ page: page.value });
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  function changePage(newPage: number) {
    page.value = newPage;
    fetchFavorites();
  }

  async function deleteLike(favoriteId: number) {
    try {
      await deleteFavorite({ id: favoriteId });
      deleted.value.push(favoriteId);
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  onBeforeMount(() => {
    if (!isSigned.value) {
      closeWindow(Win.USER_FAVORITES);
      openWindow(Win.USER_LOGIN);
    }
  });

  onMounted(() => {
    fetchFavorites();
  });
</script>

<style lang="scss">
  #window-user-favorites {
    .date {
      color: var(--color-disabled);
    }

    .artwork-cell {
      padding: var(--win-space-xs) var(--win-space-xs) var(--win-space-xs) 0;
    }

    .song-cell {
      padding-left: var(--win-space-xs);
    }
  }
</style>
