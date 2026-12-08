<template>
  <win-window-body>
    <win-loading-overlay v-if="isLoading" :min-height="200" />

    <win-memo v-else>
      <template v-for="article in news?.data" :key="article.id">
        <div v-if="article.text !== ''" v-html="article.text" />
        <win-row v-if="article.text !== ''" justify="between">
          <span>{{ article.author }}</span>
          <span>{{ fmtDate(article.created_at) }}</span>
        </win-row>
      </template>
    </win-memo>

    <!-- Buttons -->
    <win-actions align="between">
      <win-pagination
        v-if="news && news.meta.total > 0"
        :pages="news.meta.last_page"
        :disabled="isLoading"
        @change="changePage"
      />
      <span v-else />
      <win-button @click="closeWindow(Win.NEWS)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { fmtDate } from '@app/utils/timeFormats.ts';
  import { Win } from '@app/types';
  import { useApi } from '@app/composables/useApi.ts';
  import { newsApi } from '@app/api/news.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();

  const page = ref(1);
  const { isLoading, data: news, execute: getNews } = useApi(newsApi.getNews);

  function changePage(newPage: number): void {
    page.value = newPage;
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
    .win-memo {
      position: relative;
      min-height: 100px;
      font-family: monospace, monospace;
      font-size: 11px;

      h2 {
        font-size: 14px;
        line-height: 100%;
        margin-bottom: 8px;
      }

      p {
        margin-bottom: 4px;
      }

      ul {
        margin-left: 16px;
        margin-bottom: 4px;
      }
    }
  }
</style>
