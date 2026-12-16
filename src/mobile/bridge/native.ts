import type { BackgroundImage } from '@app/types';
import { AndroidBridge } from '@mobile/bridge/android-bridge.ts';
import { iOSBridge } from '@mobile/bridge/ios-bridge.ts';

// prettier-ignore
export const Native = {
  playAudio: (): void | Promise<void> =>
    CurrentBridge().playAudio(),
  stopAudio: (): void | Promise<void> =>
    CurrentBridge().stopAudio(),
  setSleepTimer: (sleepTime: number): void | Promise<void> =>
    CurrentBridge().setSleepTimer(sleepTime),
  onReady: (): void | Promise<void> =>
    CurrentBridge().onReady(),
  socketReconnect: (): void | Promise<void> =>
    CurrentBridge().socketReconnect(),
  getAuthToken: (): Promise<string> =>
    CurrentBridge().getAuthToken(),
  setAuthToken: (token: string | null): void | Promise<void> =>
    CurrentBridge().setAuthToken(token),
  setAudioQuality: (lowQuality: boolean): void | Promise<void> =>
    CurrentBridge().setAudioQuality(lowQuality),
  toggleFullscreen: (): void | Promise<void> =>
    CurrentBridge().toggleFullscreen(),
  openDrawer: (): void | Promise<void> =>
    CurrentBridge().openDrawer(),
  getUserAgent: (): Promise<string> =>
    CurrentBridge().getUserAgent(),
  getAppVersion: (): Promise<string> =>
    CurrentBridge().getAppVersion(),
  setBackground: (background: BackgroundImage | 'solid'): void | Promise<void> =>
    CurrentBridge().setBackground(background),
  setLanguage: (lang: string): void | Promise<void> =>
    CurrentBridge().setLanguage(lang),
  setThemeColor: (color: string): void | Promise<void> =>
    CurrentBridge().setThemeColor(color),
};

const CurrentBridge = (): typeof AndroidBridge | typeof iOSBridge => {
  const isAndroid = typeof AndroidInterface !== 'undefined';
  return isAndroid ? AndroidBridge : iOSBridge;
};
