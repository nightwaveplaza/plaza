<template>
  <!-- Menu -->
  <win-menu class="win-hide-sm">
    <win-menu-action @click="openWindow(Win.ABOUT)">
      {{ t('start_menu.about') }}
    </win-menu-action>
    <win-menu-action @click="openWindow(Win.HISTORY)">
      {{ t('start_menu.play_history') }}
    </win-menu-action>
    <win-menu-action @click="openWindow(Win.RATINGS)">
      {{ t('start_menu.ratings') }}
    </win-menu-action>
    <win-menu-action @click="openWindow(Win.SUPPORT)">
      {{ t('start_menu.support_us') }}
    </win-menu-action>
  </win-menu>

  <!-- Player -->
  <div class="player-container">
    <win-player />
  </div>

  <win-status-bar>
    <win-status-bar-cell grow>
      {{ t('win.player.listeners', { listeners }) }}
    </win-status-bar-cell>
    <win-status-bar-cell v-if="isSigned" class="login-cell" truncate>
      {{ t('win.player.user', { user: user?.username }) }}
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { useAuth } from '@app/composables/useAuth.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { openWindow } = useWindows();
  const { listeners } = useNowPlayingStatus();
  const { user, isSigned } = useAuth();
</script>

<style lang="scss">
  #window-player {
    .player-container {
      padding: 9px;
      margin: 1px 1px 0 1px;
      box-shadow:
        inset calc(-1 * var(--ui-px, 1px)) calc(-1 * var(--ui-px, 1px)) 0 0 var(--forms-border-right),
        inset var(--ui-px, 1px) var(--ui-px, 1px) 0 0 var(--forms-border-left);
    }

    .player-artist {
      margin-top: 2px;
      margin-bottom: 8px;
      font-weight: 700;
      font-size: 14px;
      line-height: 100%;
    }

    .player-title {
      font-size: 14px;
      line-height: 100%;
    }

    .cover {
      background: #efe6eb;
      padding: 0;
      line-height: 0;
      width: 112px;
      aspect-ratio: 1 / 1;
      cursor: pointer;
      background-size: cover;

      @supports not (aspect-ratio: 1 / 1) {
        &::before {
          content: '';
          display: block;
          padding-top: 100%;
        }
      }
    }

    .player-time-container {
      padding: 0;
      margin: 0;
      position: relative;
      background-color: var(--button-bg);
    }

    .player-time {
      position: relative;
      z-index: 2;
      line-height: 24px;
      font-size: 14px;
      text-align: center;
    }

    .player-button i,
    .player-button span {
      cursor: pointer;
    }

    .login-cell {
      max-width: 150px;
    }

    .player-visual {
      padding: 0;
      margin: 0;
      width: calc(100% - 2px);
      height: calc(100% - 2px);
      top: 1px;
      left: 1px;
      right: 1px;
      bottom: 1px;
      z-index: 1;
      position: absolute;
    }
  }

  @media (max-width: 500px) {
    .cover {
      width: 100% !important;
    }

    .player-meta {
      text-align: center;
    }
  }
</style>
