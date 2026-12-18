/// <reference types="vite/client" />

interface Window {
  webkitAudioContext?: typeof AudioContext;
}

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_REVERB_APP_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'virtual:locale-meta' {
  const meta: Record<string, { name: string; authorName: string; authorLink: string }>;
  export default meta;
}
