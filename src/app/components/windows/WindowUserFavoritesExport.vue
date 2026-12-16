<template>
  <win-window-body>
    <win-panel class="win-text-center">
      <win-stack v-if="data === null" gap="sm" align="center">
        <p>
          {{ t('win.user_favorites_export.description') }}
        </p>
        <win-button v-if="!isLoading" @click="startExport">
          {{ t('win.user_favorites_export.btn_export') }}
        </win-button>
        <win-sprite
          v-else
          :src="loadingSpriteUrl"
          :src2x="loadingSprite2xUrl"
          :frames="15"
          :frame-duration="100"
          aria-hidden="true"
        />
      </win-stack>

      <win-stack v-if="!isLoading && data" gap="sm" align="center">
        <p>
          {{ t('win.user_favorites_export.success') }}
        </p>
        <a :href="data.link" target="_blank" class="is-selectable">
          {{ t('win.user_favorites_export.btn_download') }}
        </a>
      </win-stack>
    </win-panel>

    <win-actions align="end">
      <win-button primary @click="closeWindow(Win.USER_FAVORITES_EXPORT)">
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
  import loadingSpriteUrl from '@ui/styles/icons/loading.png';
  import loadingSprite2xUrl from '@ui/styles/icons/loading@2x.png';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { isLoading, execute, data } = useApi(userFavoritesApi.exportFavorites);

  function startExport(): void {
    execute();
  }
</script>
