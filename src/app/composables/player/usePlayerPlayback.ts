import { PlayerState } from '@app/types/types.ts';
import { ref } from 'vue';

const state = ref(PlayerState.IDLE);

export function usePlayerPlayback() {
  return { state };
}
