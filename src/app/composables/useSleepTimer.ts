import { ref } from 'vue';

const sleepTime = ref(0);

export function useSleepTimer() {
  return { sleepTime };
}
