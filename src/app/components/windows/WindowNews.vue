<template>
  <win-window-body>
    <div class="news-layout">
      <div class="news-card-slot">
        <win-loading-overlay v-if="isLoading" class="news-loading" />

        <win-memo v-else scroll padding="md" class="news-card">
          <div class="news-article">
            <img
              :src="tipIcon"
              width="32"
              height="32"
              class="news-icon r-pixelated"
              alt=""
              draggable="false"
            />
            <div class="news-content">
              <template v-for="(article, index) in visibleArticles" :key="article.id">
                <div class="news-body" v-html="article.text" />
                <div class="news-meta">
                  <span>{{ fmtDate(article.created_at) }}</span>
                  <span v-if="index === visibleArticles.length - 1 && totalPages > 0">
                    {{ t('win.news.counter', { current: page, total: totalPages }) }}
                  </span>
                </div>
              </template>
            </div>
          </div>
        </win-memo>
      </div>

      <div class="news-side">
        <win-actions direction="column" row-mobile class="news-nav">
          <win-button block :disabled="isLoading || !hasNext" @click="goNext">
            {{ t('win.news.btn_next') }}
          </win-button>
          <win-button block :disabled="isLoading || !hasPrev" @click="goPrev">
            {{ t('win.news.btn_prev') }}
          </win-button>
        </win-actions>

        <div class="news-divider" />
      </div>

      <div class="news-option">
        <win-checkbox v-model="showNewsPopup">
          {{ t('win.news.show_on_new') }}
        </win-checkbox>
      </div>

      <div class="news-close">
        <win-button primary block @click="closeWindow(Win.NEWS)">
          {{ t('buttons.close') }}
        </win-button>
      </div>
    </div>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
  import { fmtDate } from '@app/utils/timeFormats.ts';
  import { Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { newsApi } from '@app/api/news.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';
  import tipIcon from '@app/assets/img/tip.png';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { showNewsPopup } = useNewsPopup();

  const page = ref(1);
  const { isLoading, data: news, execute: getNews } = useApi(newsApi.getNews);

  const totalPages = computed(() => news.value?.meta.last_page ?? 0);
  const hasPrev = computed(() => page.value > 1);
  const hasNext = computed(() => totalPages.value > 0 && page.value < totalPages.value);
  const visibleArticles = computed(() =>
    (news.value?.data ?? []).filter(article => article.text !== ''),
  );

  function goPrev(): void {
    if (isLoading.value || !hasPrev.value) {
      return;
    }
    page.value -= 1;
    fetchNews();
  }

  function goNext(): void {
    if (isLoading.value || !hasNext.value) {
      return;
    }
    page.value += 1;
    fetchNews();
  }

  async function fetchNews(): Promise<void> {
    try {
      await getNews({ page: page.value });
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
      closeWindow(Win.NEWS);
    }
  }

  onMounted(() => {
    fetchNews();
  });
</script>

<style lang="scss">
  #window-news {
    .news-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(92px, auto);
      column-gap: 14px;
      row-gap: var(--win-space-md);
      align-items: stretch;
    }

    .news-card-slot {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }

    .news-card,
    .news-loading {
      height: 240px;
      image-rendering: pixelated;
    }

    .news-card {
      --win-memo-pad: 16px;
      background: var(--tip-bg);

      .simplebar-content {
        min-height: 100%;
        display: flex;
        flex-direction: column;

        &::before,
        &::after {
          display: none;
        }
      }
    }

    .news-loading {
      background:
        url('@ui/styles/icons/loading.png') center center / 36px 36px no-repeat,
        var(--tip-bg);
    }

    .news-article {
      display: grid;
      grid-template-columns: 32px minmax(0, 1fr);
      column-gap: 16px;
      padding-top: 4px;
      flex: 1 1 auto;
    }

    .news-icon {
      display: block;
      width: 32px;
      height: 32px;
    }

    .news-content {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .news-body {
      img {
        image-rendering: auto;
      }
      h2 {
        font-size: 12px;
        font-weight: 700;
        line-height: 1.3;
        margin-bottom: var(--win-space-sm);
      }

      p {
        line-height: 1.45;
        margin-bottom: var(--win-space-xs);
        padding-right: 0 !important;
        overflow-wrap: break-word;

        &:last-child {
          margin-bottom: 0;
        }
      }

      ul,
      ol {
        padding-left: 16px;
        margin-bottom: var(--win-space-xs);
      }

      li {
        line-height: 1.45;
      }

      a {
        overflow-wrap: anywhere;
      }
    }

    .news-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--win-space-sm);
      margin-top: var(--win-space-sm);
      margin-bottom: var(--win-space-md);
      color: var(--color);

      &:last-child {
        margin-top: auto;
        margin-bottom: 0;
        padding-top: var(--win-space-md);
      }
    }

    .news-side {
      display: flex;
      flex-direction: column;
    }

    .news-divider {
      margin-top: auto;
      height: 2px;
      border-top: 1px solid var(--forms-border-left);
      border-bottom: 1px solid var(--forms-border-right);
    }

    .news-option,
    .news-close {
      display: flex;
      align-items: center;
    }

    @media (max-width: 575.98px) {
      .news-layout {
        grid-template-columns: minmax(0, 1fr);
      }

      .news-card-slot {
        order: 1;
      }

      .news-option {
        order: 2;
      }

      .news-side {
        order: 3;
      }

      .news-close {
        order: 4;
      }

      .news-divider {
        display: none;
      }

      .news-nav {
        flex-direction: row-reverse;
      }
    }
  }
</style>
