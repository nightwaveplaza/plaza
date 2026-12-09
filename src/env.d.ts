/// <reference types="vite/client" />

interface Window {
  webkitAudioContext?: typeof AudioContext;
}

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP: string;
  readonly VITE_BUILD_PATH: string;
  readonly VITE_REVERB_APP_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
