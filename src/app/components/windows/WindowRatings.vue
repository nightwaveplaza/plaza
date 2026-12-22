<template>
  <win-window-body fill-height gap="sm">
    <!-- Range buttons -->
    <win-row gap="xs">
      <win-button
        :active="range === RatingsRange.OVERTIME"
        @click="changeRange(RatingsRange.OVERTIME)"
      >
        {{ t('win.ratings.btn_overtime') }}
      </win-button>
      <win-button
        :active="range === RatingsRange.MONTHLY"
        @click="changeRange(RatingsRange.MONTHLY)"
      >
        {{ t('win.ratings.btn_monthly') }}
      </win-button>
      <win-button
        :active="range === RatingsRange.WEEKLY"
        @click="changeRange(RatingsRange.WEEKLY)"
      >
        {{ t('win.ratings.btn_weekly') }}
      </win-button>
    </win-row>

    <!-- Song list -->
    <win-loading-overlay v-if="isLoading" class="win-flex-grow" />
    <win-list v-else-if="songs" scroll class="win-flex-grow">
            <tr v-for="(s, i) in songs.data" :key="i" class="hover">
              <td class="win-text-center nowrap" style="width: 28px">
                {{ pad((page - 1) * songs.meta.per_page + i + 1) }}
              </td>
              <td class="song-cell show-info is-selectable" @click="showSongInfo(s.song.id)">
                <p>
                  <strong>{{ s.song.artist }}</strong>
                </p>
                <p>
                  {{ s.song.title }}
                </p>
              </td>
              <td class="win-text-end nowrap" style="width: 64px">
                {{ s.likes }}<i class="i icon-like" style="color: #c12727" />
              </td>
            </tr>
    </win-list>

    <!-- List footer buttons -->
    <win-actions align="between">
      <win-pagination
        v-if="songs && songs?.meta.total > 0"
        ref="pagination"
        :pages="songs.meta.last_page"
        :disabled="isLoading"
        @change="changePage"
      />
      <span v-else />
      <win-button primary @click="closeWindow(Win.RATINGS)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>

  <win-status-bar>
    <win-status-bar-cell>
      {{ songs ? t('pagination.pages', { n: songs?.meta.last_page }) : '...' }}
    </win-status-bar-cell>
    <win-status-bar-cell grow truncate>
      {{ songs ? t('pagination.songs', { n: songs.meta.total }) : '...' }}
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import type WinPagination from '@ui/components/data/WinPagination.vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { RatingsRange, Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { ratingsApi } from '@app/api/ratings.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert, showSongInfo } = useWindowDialogs();
  const { execute: getRatings, isLoading, data: songs } = useApi(ratingsApi.getRatings);

  const page = ref(1);
  const range = ref<RatingsRange>(RatingsRange.OVERTIME);
  const pagination = ref<InstanceType<typeof WinPagination>>();

  function changePage(newPage: number): void {
    page.value = newPage;
    fetchRatings();
  }

  function changeRange(newRange: RatingsRange): void {
    range.value = newRange;
    pagination.value?.reset();
  }

  async function fetchRatings(): Promise<void> {
    try {
      await getRatings({ page: page.value }, range.value);
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
    }
  }

  function pad(n: number): string {
    return n.toString().padStart(3, '0');
  }

  onMounted(() => {
    fetchRatings();
  });
</script>

<style lang="scss">
  #window-ratings {
    .win-list {
      table {
        .song-cell {
          padding: var(--win-space-xs) 0 var(--win-space-xs) var(--win-space-sm);
        }

        .icon-like {
          margin-left: var(--win-space-xs);
        }

        .icon-heart {
          text-shadow: none;
          opacity: 0.8;
          color: #b22222;

          &:before {
            font-size: 11px;
          }
        }
      }
    }
  }
</style>
