import type { App } from 'vue';
import { definePlatform } from '@app/platform/index.ts';
import { useAudioPlayer } from '@app/composables/player/useAudioPlayer.ts';
import WinPlayerVisual from '@app/components/player/WinPlayerVisual.vue';

const { playAudio, stopAudio } = useAudioPlayer();

export default definePlatform({
  features: {
    visualizer: true,
  },
  audio: {
    play: playAudio,
    stop: stopAudio,
  },
  install(app: App): void {
    app.component('WinPlayerVisual', WinPlayerVisual);
  },
});
