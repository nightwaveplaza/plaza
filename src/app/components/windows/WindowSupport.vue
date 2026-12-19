<template>
  <win-window-body>
    <win-row gap="md" align="center">
      <img src="@app/assets/img/plaza.png" style="width: 64px" class="simple-border" alt="" />
      <i18n-t keypath="win.support.description" tag="p" class="description">
        <template #nightwave_plaza>
          <strong>Nightwave Plaza</strong>
        </template>
      </i18n-t>
    </win-row>

    <win-group-box :title="t('win.support.select_platform')">
      <win-memo :selectable="false">
        <win-row equal gap="sm" class="platform-links">
          <div class="win-text-center">
            <a href="https://www.patreon.com/nightwaveplaza" target="_blank" class="app-link">
              <img src="@app/assets/img/patreon.png" class="app-icon" alt="" /><br />
              Patreon
            </a>
          </div>
          <div class="win-text-center">
            <a href="https://boosty.to/nightwaveplaza" target="_blank" class="app-link">
              <img src="@app/assets/img/boosty.png" class="app-icon" alt="" /><br />
              Boosty
            </a>
          </div>
          <div class="win-text-center">
            <a href="https://www.paypal.com/paypalme/potatoru" target="_blank" class="app-link">
              <img src="@app/assets/img/paypal.png" class="app-icon" alt="" /><br />
              PayPal
            </a>
          </div>
        </win-row>
      </win-memo>
    </win-group-box>

    <p>
      <b>{{ t('win.support.thanks') }}</b>
    </p>

    <win-actions align="end">
      <win-button primary @click="closeWindow(Win.SUPPORT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
</script>

<style lang="scss">
  #window-support {
    // Offset Tahoma line-height leading to optically center text against the logo
    .description {
      position: relative;
      top: -1px;
    }

    .app-icon {
      width: 40px;
      height: auto;
    }

    .platform-links {
      padding: var(--win-space-xs) 0;
    }

    .app-link {
      text-decoration: none;
    }
  }
</style>
