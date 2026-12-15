<template>
  <win-window-body fill-height gap="sm">
    <win-row justify="between" gap="sm" class="history-header">
      <span v-if="history?.data" class="history-range">
        {{
          t('win.history.showing_history', {
            from: fmtDay(history.date_range.from_date),
            to: fmtDay(history.date_range.to_date),
          })
        }}
      </span>
      <span v-else />
      <a href="https://plaza.one/lastfm" target="_blank" class="win-text-nowrap">Last.fm</a>
    </win-row>

    <win-loading-overlay v-if="isLoading" class="win-flex-grow" />
    <win-list v-else scroll class="win-flex-grow">
            <tr v-for="h in history?.data" :key="h.song.id">
              <td class="song-cell show-info is-selectable" @click="showSongInfo(h.song.id)">
                <p>
                  <strong>{{ h.song.artist }}</strong>
                </p>
                <p>
                  {{ h.song.title }}
                </p>
              </td>
              <td class="win-text-end nowrap" style="width: 78px">
                <p>
                  {{ fmtDay(h.played_at) }}<br />
                  {{ fmtTime(h.played_at) }}
                </p>
              </td>
            </tr>
    </win-list>

    <win-actions align="between">
      <win-pagination
        v-if="history && history?.meta.total > 0"
        :pages="history.meta.last_page"
        :disabled="isLoading"
        @change="changePage"
      />
      <span v-else />
      <win-button primary @click="closeWindow(Win.HISTORY)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>

  <win-status-bar>
    <win-status-bar-cell>
      {{ history ? t('pagination.pages', { n: history.meta.last_page }) : '...' }}
    </win-status-bar-cell>
    <win-status-bar-cell grow truncate>
      {{ history ? t('pagination.songs', { n: history.meta.total }) : '...' }}
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { fmtDay, fmtTime } from '@app/utils/timeFormats.ts';
  import { type HistoryCollection, Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { historyApi } from '@app/api/history.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert, showSongInfo } = useWindowDialogs();
  const { execute: getHistory, isLoading } = useApi(historyApi.getHistory);

  const page = ref(1);
  const history = ref<HistoryCollection | null>(null);

  function changePage(newPage: number): void {
    page.value = newPage;
    fetchHistory();
  }

  async function fetchHistory(): Promise<void> {
    try {
      history.value = await getHistory({ page: page.value });
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  onMounted(() => {
    fetchHistory();
  });
</script>

<style lang="scss">
  #window-history {
    .history-header {
      line-height: 16px;
    }

    .history-range {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .song-cell {
      padding: var(--win-space-xs) var(--win-space-xs) var(--win-space-xs) 0;
    }
  }
</style>
