import { Native } from '@mobile/bridge/native.ts';
import { useSleepTimer } from '@app/composables/useSleepTimer.ts';
import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
import { PlayerState } from '@app/types/types.ts';

export function useNativeAudioPlayer() {
  const { sleepTime } = useSleepTimer();
  const { state } = usePlayerPlayback();

  const playAudio = () => {
    state.value = PlayerState.LOADING;
    Native.playAudio();
    sleepTime.value = 0;
  };

  const stopAudio = () => {
    Native.stopAudio();
    sleepTime.value = 0;
  };

  const setVisualCanvas = () => {
    return null;
  };

  return { playAudio, stopAudio, setVisualCanvas };
}
