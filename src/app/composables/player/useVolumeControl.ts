import { computed } from 'vue';
import { useLocalStorage } from '@vueuse/core';

// Keep refs outside of export function to share singleton state across callers
const volume = useLocalStorage<number>('volume', 100);
const muted = useLocalStorage<boolean>('volume_muted', false);
const previousVolume = useLocalStorage<number>('volume_previous', 100);

const isMuted = computed(() => muted.value || volume.value <= 0);
const effectiveVolume = computed(() => (isMuted.value ? 0 : volume.value));

function setVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(100, Math.round(vol)));
  volume.value = clamped;
  muted.value = clamped === 0;
}

function commitVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(100, Math.round(vol)));
  if (clamped > 0) {
    previousVolume.value = clamped;
  }
}

function toggleMute(): void {
  if (isMuted.value) {
    muted.value = false;
    if (volume.value <= 0) {
      volume.value = previousVolume.value > 0 ? previousVolume.value : 100;
    }
  } else {
    if (volume.value > 0) {
      previousVolume.value = volume.value;
    }
    muted.value = true;
  }
}

export function useVolumeControl() {
  return {
    volume,
    isMuted,
    effectiveVolume,
    setVolume,
    commitVolume,
    toggleMute,
  };
}
