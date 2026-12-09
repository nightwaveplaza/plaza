import { definePlatform } from '@app/platform/index.ts';
import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
import { useSleepTimer } from '@app/composables/useSleepTimer.ts';
import { PlayerState } from '@app/types/types.ts';
import { Native } from '@mobile/bridge/native.ts';

const { state } = usePlayerPlayback();
const { sleepTime } = useSleepTimer();

export default definePlatform({
  features: {
    visualizer: false,
  },
  audio: {
    play(): void {
      state.value = PlayerState.LOADING;
      sleepTime.value = 0;
      Native.playAudio();
    },
    stop(): void {
      Native.stopAudio();
      sleepTime.value = 0;
      state.value = PlayerState.IDLE;
    },
  },
  install(): void {
    window.addEventListener('player:playing', ((e: CustomEvent) => {
      state.value = e.detail ? PlayerState.PLAYING : PlayerState.IDLE;
    }) as EventListener);

    window.addEventListener('player:buffering', (() => {
      state.value = PlayerState.LOADING;
    }) as EventListener);

    window.addEventListener('player:sleeptime', ((e: CustomEvent) => {
      sleepTime.value = e.detail;
    }) as EventListener);
  },
});
