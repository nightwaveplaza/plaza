<template>
  <div v-if="compactPlayer" class="player-compact">
    <div class="player-compact-top">
      <div
        v-if="showCover"
        class="cover simple-border player-compact-cover"
        :style="{ 'background-image': `url('${artwork}')` }"
        @click="openSongInfo"
      />
      <div class="player-track is-selectable">
        <div class="player-artist track-artist" :title="song.artist">
          {{ song.artist }}
        </div>
        <div class="player-title track-title" :title="song.title">
          {{ song.title }}
        </div>
      </div>
    </div>

    <div class="player-compact-controls">
      <win-button
        compact
        :glyph="playGlyph"
        :title="playText"
        :aria-label="playText"
        class="player-play player-compact-icon-btn"
        @click="play()"
      />
      <win-button
        v-if="isPlaying"
        compact
        class="player-compact-icon-btn player-timer"
        :class="{ 'is-active': sleepTime > 0 }"
        icon="sleep_monitor"
        :aria-label="t('win.player_timer.title')"
        @click="openTimerWindow"
      />
      <win-player-reactions class="player-compact-reactions" />
      <div id="player-time-slot-compact" class="player-compact-time" />
      <win-start-button class="win-show-sm player-compact-start" />
    </div>
  </div>

  <div v-else class="player-layout">
    <div v-if="showCover" class="player-cover-col">
      <div
        class="cover simple-border"
        :style="{ 'background-image': `url('${artwork}')` }"
        @click="openSongInfo"
      />
    </div>

    <div class="player-meta-col">
      <div class="player-meta">
        <div class="player-track is-selectable">
          <div class="player-artist track-artist">
            {{ song.artist }}
          </div>
          <div class="player-title track-title">
            {{ song.title }}
          </div>
        </div>

        <div class="win-grid player-status-row">
          <div id="player-time-slot-standard" class="win-col-12 player-time-col" />

          <div v-if="features.volume" class="win-col-5 player-volume-col">
            <win-player-volume
              :volume="volume"
              :muted="isMuted"
              @update-volume="onUpdateVolume"
              @commit-volume="commitVolume"
              @toggle-mute="onToggleMute"
            />
          </div>
        </div>

        <div class="win-grid player-controls-row">
          <div class="win-col-8 player-controls-main">
            <div class="win-grid win-gap--xs">
              <div :class="isPlaying ? 'win-col-5' : 'win-col-7'">
                <win-button block compact class="player-play" @click="play()">
                  {{ playText }}
                </win-button>
              </div>
              <div v-if="isPlaying" class="win-col-3">
                <win-button
                  block
                  compact
                  class="player-timer"
                  :class="{ 'is-active': sleepTime > 0 }"
                  icon="sleep_monitor"
                  :aria-label="t('win.player_timer.title')"
                  @click="openTimerWindow"
                />
              </div>
              <div :class="isPlaying ? 'win-col-4' : 'win-col-5'">
                <win-player-reactions />
              </div>
            </div>
          </div>

          <div class="win-col-4 player-controls-extra">
            <div class="win-grid win-gap--xs win-hide-sm">
              <div class="win-col-6">
                <win-button
                  block
                  compact
                  class="player-profile"
                  icon="person"
                  @click="openWindow(Win.USER)"
                />
              </div>
              <div class="win-col-6">
                <win-button block compact icon="gears" @click="openWindow(Win.SETTINGS)" />
              </div>
            </div>
            <win-start-button block class="win-show-sm" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <Teleport defer :to="compactPlayer ? '#player-time-slot-compact' : '#player-time-slot-standard'">
    <div class="simple-border player-time-container">
      <win-player-visual v-if="features.visualizer" />
      <win-player-time ref="time" @stop-by-timer="audio.stop" />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { resolveArtwork } from '@app/utils/artwork.ts';
  import type WinPlayerTime from '@app/components/player/WinPlayerTime.vue';
  import { useVolumeControl } from '@app/composables/player/useVolumeControl.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { PlayerState, Win } from '@app/types';
  import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
  import { useSleepTimer } from '@app/composables/useSleepTimer.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { usePlatform } from '@app/platform/index.ts';

  const { volume, isMuted, setVolume, commitVolume, toggleMute } = useVolumeControl();
  const { audio, features } = usePlatform();
  const { song } = useNowPlayingStatus();
  const { showCover, compactPlayer } = useAppSettings();

  const { t } = useI18n();
  const { openWindow } = useWindows();
  const { showSongInfo } = useWindowDialogs();
  const { state } = usePlayerPlayback();
  const { sleepTime } = useSleepTimer();

  const time = ref<InstanceType<typeof WinPlayerTime>>();

  const artwork = computed(() => {
    return resolveArtwork(song.artwork_sm_src);
  });

  const playText = computed((): string => {
    switch (state.value) {
      case PlayerState.LOADING:
        return t('loading');
      case PlayerState.PLAYING:
        return t('win.player.btn_stop');
      default:
        return t('win.player.btn_play');
    }
  });

  const isPlaying = computed(() => state.value === PlayerState.PLAYING);
  const playGlyph = computed(() => (state.value === PlayerState.IDLE ? 'play' : 'stop'));

  function onUpdateVolume(vol: number): void {
    setVolume(vol);
    time.value?.showText(t('win.player.volume', { volume: vol }));
  }

  function onToggleMute(): void {
    toggleMute();
    const statusText = isMuted.value
      ? t('win.player.volume_muted')
      : t('win.player.volume', { volume: volume.value });
    time.value?.showText(statusText);
  }

  function play(): void {
    if (state.value === PlayerState.IDLE) {
      audio.play();
    } else {
      audio.stop();
    }
  }

  function openSongInfo(): void {
    if (song.id) {
      showSongInfo(song.id);
    }
  }

  function openTimerWindow(): void {
    openWindow(Win.PLAYER_TIMER);
  }
</script>

<style lang="scss">
  @media (min-resolution: 2dppx) {
    .player-profile .win-button__icon {
      position: relative;
      top: -0.5px;
    }
  }

  .player-timer:not(.is-active) .win-button__icon {
    filter: grayscale(100%);
  }

  .player-layout {
    display: flex;
    align-items: stretch;
    gap: 8px;

    @media (max-width: 575.98px) {
      flex-direction: column;
    }
  }

  .player-cover-col {
    flex: 0 0 auto;
    align-self: center;

    @media (max-width: 575.98px) {
      align-self: stretch;
    }
  }

  .player-meta-col {
    flex: 1 1 0;
    min-width: 0;
  }

  .player-status-row {
    margin: 8px 0;
    padding: 2px 0;

    @media (max-width: 575.98px) {
      margin: 4px 0;
    }

    .player-time-col {
      @media (min-width: 768px) {
        grid-column: span 7;
        padding-right: 8px;
      }
    }

    .player-volume-col {
      position: relative;

      @media (max-width: 767.98px) {
        display: none;
      }
    }
  }

  .player-controls-row {
    column-gap: var(--win-space-xs);

    @media (min-width: 768px) {
      column-gap: 0;
    }

    .player-controls-main {
      @media (min-width: 768px) {
        grid-column: span 7;
        padding-right: 8px;
      }
    }

    .player-controls-extra {
      @media (min-width: 768px) {
        grid-column: span 5;
      }
    }
  }

  .player-compact {
    display: flex;
    flex-direction: column;
    gap: var(--win-space-sm);

    .player-compact-top,
    .player-compact-controls {
      display: flex;
      align-items: center;
    }

    .player-compact-top {
      gap: var(--win-space-sm);
    }

    .player-compact-controls {
      gap: var(--win-space-xs);
    }

    .player-compact-cover {
      flex: 0 0 40px;
    }

    .player-track {
      flex: 1 1 0;
      min-width: 0;
    }

    .player-compact-icon-btn,
    .player-compact-start {
      padding-left: 0;
      padding-right: 0;
    }

    .player-compact-icon-btn {
      flex: 0 0 28px;
      width: 28px;
    }

    .player-compact-reactions {
      flex: 0 0 auto;
      width: auto;
      min-width: 48px;
    }

    .player-compact-time {
      flex: 1 1 0;
      min-width: 68px;
    }

    .player-compact-start {
      flex: 0 0 32px;
      width: 32px;
    }
  }
</style>
