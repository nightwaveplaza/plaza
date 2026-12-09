import type { App, Plugin, Ref } from 'vue';

export interface AudioOutput {
  play(): void;
  stop(): void;
}

export interface FullscreenControl {
  readonly supported: boolean;
  toggle(): void;
}

export interface Platform {
  readonly features: Readonly<{
    visualizer: boolean;
  }>;
  readonly hostVersion: Readonly<Ref<string>>;
  readonly audio: AudioOutput;
  readonly fullscreen: FullscreenControl;
  install?(app: App): void;
}

let activePlatform: Platform | null = null;

export function usePlatform(): Platform {
  if (!activePlatform) {
    throw new Error('Platform plugin is not installed');
  }
  return activePlatform;
}

export function definePlatform(platform: Platform): Plugin {
  return {
    install(app: App) {
      activePlatform = platform;
      platform.install?.(app);
    },
  };
}
