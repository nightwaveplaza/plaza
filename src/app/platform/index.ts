import type { App, Plugin, Ref } from 'vue';
import type { UserLoginForm, UserLoginResource } from '@app/types';

export interface AudioOutput {
  play(): void;
  stop(): void;
}

export interface AuthScheme {
  login(form: UserLoginForm): Promise<UserLoginResource>;
  restoreSession(): Promise<void>;
  clearSession(): void;
}

export interface FullscreenControl {
  readonly supported: boolean;
  readonly isFullscreen: Readonly<Ref<boolean>>;
  toggle(): void;
}

export interface Platform {
  readonly features: Readonly<{
    visualizer: boolean;
    volume: boolean;
    hls: boolean;
    rememberMe: boolean;
    orientationOnlyResize: boolean;
    windowResize: boolean;
  }>;
  readonly hostVersion: Readonly<Ref<string>>;
  readonly audio: AudioOutput;
  readonly auth: AuthScheme;
  readonly fullscreen: FullscreenControl;
  preloadAudio?: () => void;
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
