export interface ifcAndroidInterface {
  playAudio(): void;
  stopAudio(): void;
  setSleepTimer(time: number): void;
  onReady(): void;
  socketReconnect(): void;
  getAuthToken(): string;
  setAuthToken(token: string | null): void;
  setAudioQuality(quality: boolean): void;
  toggleFullscreen(): void;
  openDrawer(): void;
  getUserAgent(): string;
  getAppVersion(): string;
  setBackground(background: string): void;
  setLanguage(lang: string): void;
  setThemeColor(color: string): void;
}

declare global {
  interface Window {
    webkit?: {
      messageHandlers?: {
        ios_app?: {
          postMessage: (message: { method: string; args: unknown[] }) => Promise<unknown>;
        };
      };
    };
  }

  let AndroidInterface: ifcAndroidInterface;
}
