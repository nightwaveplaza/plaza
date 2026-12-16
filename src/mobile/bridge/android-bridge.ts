import type { BackgroundImage } from '@app/types';

export const AndroidBridge = {
  playAudio: (): void => AndroidInterface.playAudio(),
  stopAudio: (): void => AndroidInterface.stopAudio(),
  setSleepTimer: (time: number): void => AndroidInterface.setSleepTimer(time),
  onReady: (): void => AndroidInterface.onReady(),
  socketReconnect: (): void => AndroidInterface.socketReconnect(),
  setAuthToken: (token: string | null): void => AndroidInterface.setAuthToken(token),
  getAuthToken: (): Promise<string> => Promise.resolve(AndroidInterface.getAuthToken()),
  setAudioQuality: (lowQuality: boolean): void => AndroidInterface.setAudioQuality(lowQuality),
  toggleFullscreen: (): void => AndroidInterface.toggleFullscreen(),
  openDrawer: (): void => AndroidInterface.openDrawer(),
  getUserAgent: (): Promise<string> => Promise.resolve(AndroidInterface.getUserAgent()),
  getAppVersion: (): Promise<string> => Promise.resolve(AndroidInterface.getAppVersion()),
  setBackground: (background: BackgroundImage | 'solid'): void =>
    AndroidInterface.setBackground(background === 'solid' ? 'solid' : background.src),
  setLanguage: (lang: string): void => AndroidInterface.setLanguage(lang),
  setThemeColor: (color: string): void => AndroidInterface.setThemeColor(color),
};
