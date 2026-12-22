<template>
  <win-window-body fill-height gap="sm">
    <win-toolbar class="favorites-toolbar">
      <win-toolbar-button
        icon="stock_mark"
        :active="allSelected"
        :disabled="isLoading || isRemoving || !availableIds.length"
        @click="toggleSelectAll"
      >
        {{ t('win.user_favorites.select_all') }}
      </win-toolbar-button>
      <win-toolbar-button
        icon="edit-delete"
        :disabled="!selected.size || isRemoving"
        @click="removeSelected"
      >
        {{ t('win.user_favorites.remove') }}
      </win-toolbar-button>
      <win-toolbar-button
        class="export-button"
        icon="text-spreadsheet"
        :disabled="isRemoving || isExporting"
        @click="exportFavorites"
      >
        {{ t('win.user_favorites_export.btn_export') }}
      </win-toolbar-button>
    </win-toolbar>

    <win-loading-overlay v-if="isLoading" class="win-flex-grow" />
    <win-list v-else scroll class="win-flex-grow">
      <template v-if="favs?.data?.length">
        <tr v-for="f in favs.data" :key="f.id" :class="{ strike: deleted.has(f.id) }" class="hover">
          <td class="selection-cell">
            <win-checkbox
              :aria-label="`${f.song.artist} — ${f.song.title}`"
              :model-value="selected.has(f.id)"
              :disabled="isRemoving || deleted.has(f.id)"
              @update:model-value="selectTrack(f.id, $event)"
            />
          </td>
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
        :disabled="isLoading || isRemoving"
        @change="changePage"
      />
      <win-button primary @click="closeWindow(Win.USER_FAVORITES)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>

  <win-status-bar>
    <win-status-bar-cell>
      {{ favs ? t('pagination.pages', { n: favs.meta.last_page }) : '...' }}
    </win-status-bar-cell>
    <win-status-bar-cell>
      {{ favs ? t('pagination.songs', { n: favs.meta.total - deleted.size }) : '...' }}
    </win-status-bar-cell>
    <win-status-bar-cell grow truncate>
      {{ selected.size > 0 ? t('win.user_favorites.selected', { n: selected.size }) : '' }}
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue';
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
  const { execute: deleteFavorites } = useApi(userFavoritesApi.deleteFavorites);
  const { execute: runExport, isLoading: isExporting } = useApi(userFavoritesApi.exportFavorites);

  const deleteBatchSize = 100;
  const deleted = ref(new Set<number>());
  const selected = ref(new Set<number>());
  const isRemoving = ref(false);
  const availableIds = computed(() =>
    (favs.value?.data ?? []).map(f => f.id).filter(id => !deleted.value.has(id)),
  );
  const allSelected = computed(
    () => availableIds.value.length > 0 && selected.value.size === availableIds.value.length,
  );
  const page = ref(1);

  async function fetchFavorites() {
    try {
      await getFavorites({ page: page.value });
      deleted.value.clear();
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  function changePage(newPage: number) {
    selected.value.clear();
    page.value = newPage;
    fetchFavorites();
  }

  function selectTrack(id: number, checked: boolean) {
    if (checked) selected.value.add(id);
    else selected.value.delete(id);
  }

  function toggleSelectAll() {
    selected.value = new Set(allSelected.value ? [] : availableIds.value);
  }

  async function removeSelected() {
    if (isRemoving.value || !selected.value.size) return;

    const ids = [...selected.value];
    isRemoving.value = true;
    try {
      for (let offset = 0; offset < ids.length; offset += deleteBatchSize) {
        if (!isSigned.value) break;
        const batch = ids.slice(offset, offset + deleteBatchSize);
        await deleteFavorites({ ids: batch });
        for (const id of batch) {
          deleted.value.add(id);
          selected.value.delete(id);
        }
      }
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    } finally {
      isRemoving.value = false;
    }
  }

  async function exportFavorites(): Promise<void> {
    if (isExporting.value || isRemoving.value) return;

    try {
      const { link } = await runExport();
      showAlert(
        t('win.user_favorites_export.success'),
        t('win.user_favorites_export.title'),
        'info',
        {
          href: link,
          label: t('win.user_favorites_export.btn_download'),
        },
      );
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  onMounted(() => {
    if (!isSigned.value) {
      closeWindow(Win.USER_FAVORITES);
      openWindow(Win.USER_LOGIN);
      return;
    }
    fetchFavorites();
  });

  watch(isSigned, signed => {
    if (!signed) closeWindow(Win.USER_FAVORITES);
  });
</script>

<style lang="scss">
  #window-user-favorites {
    .favorites-toolbar {
      gap: var(--win-space-sm);
      padding: 0;
      box-shadow: none;
    }

    .export-button {
      margin-left: auto;
    }

    .selection-cell {
      width: 21px;
    }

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
