<template>
  <win-window-body class="song-info" gap="sm">
    <win-panel>
      <win-row gap="md" align="center">
        <win-stack gap="xs" grow class="is-selectable song-meta">
          <p>
            <strong>{{ t('win.song.artist') }}:</strong><br />
            <span class="song-info__value">{{ song?.data.artist ?? '...' }}</span>
          </p>
          <p>
            <strong>{{ t('win.song.album') }}:</strong><br />
            <span class="song-info__value">{{ song?.data.album ?? '...' }}</span>
          </p>
          <p>
            <strong>{{ t('win.song.song_title') }}:</strong><br />
            <span class="song-info__value">{{ song?.data.title ?? '...' }}</span>
          </p>
          <p>
            <i class="i icon-clock" /> {{ song ? songLength : '...' }} &nbsp;
            <i class="i icon-like" style="color: #c12727" />
            {{ song?.stats.likes ?? '...' }}
          </p>
        </win-stack>
        <div class="artwork-wrap">
          <button
            type="button"
            class="artwork simple-border"
            :disabled="!song?.data.artwork_src"
            aria-label="View full-size cover art"
            :style="artwork ? { backgroundImage: `url('${artwork}')` } : undefined"
            @click="showArtwork"
          >
            <win-sprite
              v-if="!artwork"
              class="song-info__hourglass"
              :src="loadingSpriteUrl"
              :src2x="loadingSprite2xUrl"
              :frames="15"
              :frame-duration="100"
              aria-hidden="true"
            />
          </button>
        </div>
      </win-row>
    </win-panel>

    <win-actions align="between">
      <win-row gap="xs">
        <audio
          v-if="song"
          ref="audio"
          :src="song.data.preview_src"
          @pause="onPause"
          @play="onPlay"
          @timeupdate="timeUpdated"
        />
        <win-button :disabled="!song || song.data.preview_src === null" @click="play">
          {{ playText }}
        </win-button>
        <win-button compact class="favorite-btn" :disabled="!song || sending" @click="favoriteSong">
          <i class="icon-favorite i" :style="{ color: favoriteColor }" />
        </win-button>
      </win-row>
      <win-button primary @click="closeWindow(winId!)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>

  <win-status-bar>
    <win-status-bar-cell grow>
      <template v-if="song?.stats.first_played_at">
        {{ t('win.song.first_played') }}: {{ fmtDate(song.stats.first_played_at) }}
      </template>
      <template v-else>&nbsp;</template>
    </win-status-bar-cell>
  </win-status-bar>
</template>

<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, onMounted, type Ref, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { resolveArtwork } from '@app/utils/artwork.ts';
  import { type SongWindowParams, Win } from '@app/types';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { fmtDate, fmtDuration } from '@app/utils/timeFormats.ts';
  import { useVolumeControl } from '@app/composables/player/useVolumeControl.ts';
  import { useApi } from '@app/composables/useApi.ts';
  import { songApi } from '@app/api/songs.api.ts';
  import { userFavoritesApi } from '@app/api/userFavorites.api.ts';
  import type { ApiError } from '@app/utils/apiErrorHandler.ts';
  import loadingSpriteUrl from '@ui/styles/icons/loading.png';
  import loadingSprite2xUrl from '@ui/styles/icons/loading@2x.png';

  const { t } = useI18n();
  const { showAlert } = useWindowDialogs();
  const { execute: addFavorite } = useApi(userFavoritesApi.addFavorite);
  const { execute: deleteFavorite } = useApi(userFavoritesApi.deleteFavorite);
  const { openedWindows, openWindow, closeWindow } = useWindows();

  const winId: Ref<string> | undefined = inject('windowId');

  const params = computed(() => openedWindows.value[winId!.value]?.params as SongWindowParams);

  const audio = ref<HTMLAudioElement>();

  const isPlaying = ref(false);
  const sending = ref(false);
  const playTimeLeft = ref(0);
  const songLength = computed(() => fmtDuration(song.value?.data.length ?? 0));
  const artwork = computed(() =>
    song.value ? resolveArtwork(song.value.data.artwork_sm_src) : undefined,
  );
  const favoriteColor = computed(() => (song.value?.current_user?.favorite_id ? '#FFD300' : ''));
  const playText = computed(() => {
    if (!song.value) {
      return t('win.song.btn_play_preview');
    }

    return isPlaying.value
      ? t('win.song.btn_stop', { time: fmtDuration(playTimeLeft.value) })
      : t('win.song.btn_play_preview');
  });

  const { execute: getSong, data: song } = useApi(songApi.getSong);
  const { effectiveVolume } = useVolumeControl();

  function showArtwork(): void {
    const data = song.value?.data;
    if (!data?.artwork_src) return;

    openWindow(Win.ARTWORK, `artwork-${data.id}`, {
      src: resolveArtwork(data.artwork_src),
      alt: `${data.artist} - ${data.title}`,
    });
  }

  async function fetchSong(): Promise<void> {
    try {
      await getSong(params.value.songId);
    } catch (e) {
      showAlert((e as ApiError).message, t('errors.error'));
      closeWindow(winId!.value);
    }
  }

  async function favoriteSong(): Promise<void> {
    sending.value = true;

    try {
      if (song.value?.current_user?.favorite_id) {
        await deleteFavorite({ id: song.value.current_user.favorite_id });
      } else {
        await addFavorite({ song_id: song.value!.data.id });
      }
      await fetchSong();
    } catch (e) {
      if ((e as ApiError).code === 401) {
        showAlert(t('errors.please_sign'), t('errors.error'));
      }
    } finally {
      sending.value = false;
    }
  }

  function getVolume(): number {
    return effectiveVolume.value / 100;
  }

  watch(effectiveVolume, () => {
    if (audio.value) {
      audio.value.volume = getVolume();
    }
  });

  function play(): void {
    if (!song.value || !audio.value) {
      return;
    }

    if (isPlaying.value) {
      stop();
    } else {
      audio.value.volume = getVolume();
      audio.value.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        isPlaying.value = false;
      });
    }
  }

  function stop(): void {
    isPlaying.value = false;
    if (!audio.value) {
      return;
    }
    audio.value.pause();
    audio.value.currentTime = 0;
  }

  function onPlay(): void {
    isPlaying.value = true;
  }

  function onPause(): void {
    isPlaying.value = false;
  }

  function timeUpdated(): void {
    if (isPlaying.value) {
      playTimeLeft.value = 30 - audio.value!.currentTime;
    }
  }

  onMounted(() => {
    fetchSong();
  });

  onBeforeUnmount(() => {
    isPlaying.value = false;
    if (audio.value) {
      audio.value.pause();
      audio.value.removeAttribute('src');
      audio.value.load();
      audio.value = undefined;
    }
  });
</script>

<style lang="scss">
  .song-info {
    .song-meta {
      min-width: 0;
    }

    .artwork-wrap {
      flex: 0 0 40%;
    }

    .artwork {
      position: relative;
      width: 100%;
      display: block;
      padding: 0;
      background-color: transparent;
      aspect-ratio: 1 / 1;
      background-size: cover;
      background-position: center center;

      &:enabled {
        cursor: zoom-in;
      }

      @supports not (aspect-ratio: 1 / 1) {
        &::before {
          content: '';
          display: block;
          padding-top: 100%;
        }
      }
    }

    .favorite-btn {
      min-width: 40px;
    }

    .song-info__value {
      display: block;
      overflow-wrap: break-word;
    }

    .song-info__hourglass {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      margin: auto;
      width: 32px;
      height: 32px;
    }

    .group-box {
      line-height: 14px;
    }
  }
</style>
