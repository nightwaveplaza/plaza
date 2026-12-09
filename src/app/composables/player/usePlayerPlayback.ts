import { PlayerState } from '@app/types';
import { ref } from 'vue';

const state = ref(PlayerState.IDLE);

export function usePlayerPlayback() {
  return { state };
}
