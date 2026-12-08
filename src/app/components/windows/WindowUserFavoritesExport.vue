<template>
  <win-window-body>
    <win-panel class="text-center">
      <win-stack v-if="data === null" gap="sm" align="center">
        <p class="mb-0">
          {{ t('win.user_favorites_export.description') }}
        </p>
        <win-button v-if="!isLoading" @click="startExport">
          {{ t('win.user_favorites_export.btn_export') }}
        </win-button>
        <img v-else src="@app/assets/img/hourglass.gif" style="width: 32px" alt="" />
      </win-stack>

      <win-stack v-if="!isLoading && data" gap="sm" align="center">
        <p class="mb-0">
          {{ t('win.user_favorites_export.success') }}
        </p>
        <a :href="data.link" target="_blank">
          {{ t('win.user_favorites_export.btn_download') }}
        </a>
      </win-stack>
    </win-panel>

    <win-actions align="center">
      <win-button @click="closeWindow(Win.USER_FAVORITES_EXPORT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { Win } from '@app/types';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useApi } from '@app/composables/useApi.ts';
  import { userFavoritesApi } from '@app/api/userFavorites.api.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { isLoading, execute, data } = useApi(userFavoritesApi.exportFavorites);

  function startExport(): void {
    execute();
  }
</script>
