# AGENTS.md

Guidance for AI coding agents working in the **Nightwave Plaza** frontend repository.

## Overview

Frontend for **Nightwave Plaza** ([https://plaza.one](https://plaza.one)), a 24/7 vaporwave online radio station. It is a Vue 3 + TypeScript + Vite SPA styled as a retro Windows desktop (draggable windows, taskbar, start menu). The same codebase builds two targets that share most code but differ in entry point and audio playback implementation.

## Commands

```bash
yarn dev:web        # Vite dev server (web)
yarn dev:mobile     # Vite dev server (mobile webview)
yarn build:web      # Production web build to VITE_BUILD_PATH (default dist/)
yarn build:mobile   # Production mobile build to VITE_BUILD_PATH (default dist/)
yarn watch:web      # Rebuild web target on change (NODE_ENV=development)
yarn watch:mobile   # Rebuild mobile target on change (NODE_ENV=development)
yarn preview:web    # Preview a production web build
yarn preview:mobile # Preview a production mobile build
yarn typecheck      # Type-check with vue-tsc
yarn lint           # ESLint over .vue/.ts/.js etc.
```

- **Verification:** There is no unit test suite. After making changes, verify your work with `yarn lint` and `yarn typecheck`.
- **TypeScript:** `tsconfig.json` is strict (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`).

## Build targets

Target selection is passed via `VITE_APP` by the `package.json` scripts (`dev:web`, `build:mobile`, etc.), not via `.env`. `vite.config.ts` selects the Vite `root` as `src/<VITE_APP>/`:

- **`web` (`yarn dev:web` / `yarn build:web`)** — the web app (`src/web`). `base: '/'`, uses `vue-router` (history mode).
- **`mobile` (`yarn dev:mobile` / `yarn build:mobile`)** — a webview embedded in the native Android/iOS apps (`src/mobile`). `base: ''`, no router, adds `@vitejs/plugin-legacy` (targets Chrome ≥51 / iOS ≥12) in production builds. Not a standalone app.

Configure environment variables via `.env` (copy `.env.example`). Key vars: `VITE_API_URL` (backend, `[https://api.plaza.one](https://api.plaza.one)`), `VITE_REVERB_APP_ID`. Platform-specific behavior and feature flags live behind `usePlatform()` (`src/app/platform/index.ts`), implemented once per target in `src/web/platform.ts` and `src/mobile/platform.ts`.

**Path aliases** (both Vite and tsconfig): `@ui/*` → `src/ui/*`, `@app/*` → `src/app/*`, `@web/*` → `src/web/*`, `@mobile/*` → `src/mobile/*`, `@locales/*` → `src/locales/*`. `hls.js` is aliased to its light build.

## Architecture

### Two entry points, shared components & `@ui` UI kit
`src/web/app.ts` and `src/mobile/app.ts` both use `createPlazaApp()` (`src/app/bootstrap.ts`) to create the Vue app, install the internal Windows 95/98 UI kit plugin (`plazaUi` from `@ui/index.ts`, configured with `{ resolveIcon: getIcon }` to decouple icon resolution), register the component plugin bundles from `src/app/components/{extra,player,windows}` (each folder's `index.ts` is a Vue plugin registering its components globally), and install the target's `platform` plugin. Do not manually import globally registered components inside `.vue` files (except `import type` for component refs); window-specific subcomponents without a plugin `index.ts` (e.g. `src/app/components/settings/`) are imported locally where used. `src/ui/` must remain independent of app/target code, and `src/app/` must remain independent of target code — ESLint forbids `@app/*`, `@web/*`, `@mobile/*`, and `@locales/*` imports inside `src/ui/**`, and forbids `@web/*` and `@mobile/*` imports inside `src/app/**`. The web entry also installs `vue-router`; mobile does not. Both mount `<App>` (from `src/web/views/App.vue` or `src/mobile/App.vue`).

### State management: composables as singletons
There is **no Vuex or Pinia**. Shared state uses module-level `ref`s declared at the top of composable files in `src/app/composables/` — because ES modules are singletons, every caller of `useWindows()`, `useAuth()`, `useNowPlayingStatus()`, `useAppSettings()`, etc. shares the same reactive state. When adding cross-component state, follow this pattern (declare reactive state outside the exported composable function). For dialogs with `OK` / `Cancel` / `Apply` semantics, keep per-dialog edits isolated in a local draft (e.g. `useBackgroundDraft()` in `useBackgrounds.ts` with `isDirty` and `commit()`) instead of mutating singleton state directly.

### Windows / desktop UI
`useWindows()` (`composables/useWindows.ts`) manages an open-windows map keyed by id, z-index stacking, minimize/restore, and drag position. Window definitions (title key, size, icon, header buttons) live in `registry` in `utils/windowsConfig.ts`, keyed by the `Win` enum. Window content components live in `src/app/components/windows/Window*.vue`, registered globally as `window-<win>`.
**To add a window:** add a `Win` enum value + `registry` entry in `windowsConfig.ts` + a `Window*.vue` component registered in `components/windows/index.ts`.

### Audio playback — web vs. native
Playback is abstracted behind the `audio` port on `usePlatform()` so UI components remain target-agnostic:
- **Web** (`src/web/audio/useAudioPlayer.ts`): manages an HTML5 `<audio>` element, streams HLS via `hls.js` (falls back to `mp3`/`mp3_low` from `radio.plaza.one`), drives the MediaSession API and document title, and runs the canvas visualizer (`src/web/audio/useVisual.ts`).
- **Mobile** (`src/mobile/platform.ts`): delegates play/stop to the native layer via the bridge; no in-webview audio element.

Now-playing metadata, listener count, and reactions arrive over Laravel Reverb (Echo) — see `services/initAppSocket.ts` (connects to `wss://ws.plaza.one`, public channel `status`, events `status` / `listeners` / `reactions`, writes into `useNowPlayingStatus` / `useSocketStore`). The Reverb app key is `VITE_REVERB_APP_ID`. On mobile, `src/mobile/platform.ts` connects/disconnects the socket controller in response to `app:start` / `app:stop` window events fired by the native layer.

### Native bridge (mobile)
`src/mobile/bridge/native.ts` exposes a `Native` object that dispatches to `AndroidBridge` or `iOSBridge` depending on whether `AndroidInterface` is defined on `window`. This is the boundary for all webview↔native calls (play/stop audio, auth token, sleep timer, fullscreen, background, theme color, language, app version). Native → JS events and state watchers are wired in `src/mobile/platform.ts`.

OTA compatibility is tracked by a single `min_bridge_api` integer in `version_manifest.json`, published to `manifest.json` (dev builds use `manifest-dev.json`). Increment `min_bridge_api` by 1 only when making a breaking JS↔native contract change (new/changed bridge methods, arguments, behavior, or custom window events) — native clients load entries where `entry.min_bridge_api <= BRIDGE_API`.

- `1` — initial contract (15 methods on `Native`, `setBackground('solid')`, 7 custom window events).

### API layer
`src/app/api/index.ts` is a thin Axios wrapper (typed `get/post/put/delete`) with `withCredentials` cookie auth for web. The response interceptor unwraps `response.data`, while platform plugins attach their own interceptors in `install()`: web refreshes the CSRF cookie (`/auth/csrf-cookie`) on HTTP **419** and retries once; mobile attaches `Authorization: Bearer` using the token managed by `src/mobile/platform.ts`. Per-resource calls live in `api/*.api.ts`. Wrap calls with `useApi()` (`composables/useApi.ts`) to get `{ data, error, isLoading, execute }` state.

### i18n
Uses `vue-i18n` with locales in `src/locales/*.json` managed via **Crowdin** (`crowdin.yml`). Default & fallback locale is `en-US`. A custom `postTranslation` hook in `_i18n.ts` falls back to the English string when a translation is empty. **Never hand-edit translated locale files** — only edit `src/locales/en-US.json`.

### Nginx routes generation
`scripts/generate-nginx-routes.mjs` (run via `yarn nginx-routes` during Docker build) parses `src/web/router/routes.ts` and emits `dist/generated-routes.conf` (`map $uri$spa_match`) so nginx knows which paths are SPA routes. New web routes added to `routes.ts` are picked up automatically at container build time.

## UI Design Guidelines (Windows 95/98)

Nightwave Plaza strictly emulates **Windows 95/98** following Microsoft's *The Windows Interface Guidelines for Software Design* — it is NOT a modern web UI.

- **Warn before deviating:** Never silently apply layout, spacing, or component choices that conflict with Microsoft's Windows 95/98 design guidelines. If a proposed change or user request deviates from those guidelines, warn the user first and ask before applying it.
- **Dialog spacing (96 DPI, Tahoma 11px):**
  - Outer dialog margins, spacing between unrelated groups, and gap before footer buttons: 7 DLU (`--win-space-md: 10px`).
  - Related controls and buttons within a group: 4 DLU (`--win-space-sm: 6px`).
  - Label above its control: 3 DLU (`--win-space-xs: 4px`).
  - Separation between form fields and right-stacked command buttons: ~10 DLU (`14–16px`).
- **Controls & dialogs:**
  - Standard command button: 50×14 DLU (`min-width: 75px`, single-line ~23px height with `white-space: nowrap`, never wrapped or crushed by sibling inputs).
  - Inputs: single-line, proportioned to expected content (do not stretch edge-to-edge across wide dialogs or press them against adjacent button columns).
  - Wizards: action buttons stay pinned to the bottom edge of the dialog.
  - Message boxes: 32×32 icon cleanly separated (~12px) from message text, centered OK button below.

## Conventions

- **Vue components:** Use `<script setup lang="ts">` with typed `defineProps<...>()` and `defineEmits<...>()`. Follow the existing tag order and formatting enforced by Prettier (`.prettierrc`) and ESLint.
- **No relative import paths:** Always use `@ui`, `@app`, `@web`, `@mobile`, or `@locales` aliases (enforced by ESLint). Keep explicit `.ts` / `.vue` extensions on imports (`allowImportingTsExtensions` is enabled).
- **Unused variables:** Prefix intentionally unused function arguments with `_`.
- **Styles:** Retro Windows 95/98 widget styles, spacing tokens (`_tokens.scss`), and themes live under `src/ui/styles/`; shared styles live under `src/app/styles`, and entry stylesheets under `src/web/styles` and `src/mobile/styles`.

### Comments
- Comment only non-obvious logic — do not comment self-explanatory code.
- Write brief, plain English comments without flowery language.
- Start comments with a capital letter and omit trailing periods.
- Describe the code as it is now (e.g., `// Done this way because...`), never the editing history or diff (`// Changed A to B...`).

## CI / Release

`.github/workflows/build.yml` runs `verify-builds` (typecheck + `web` and `mobile` builds + bundle marker and nginx route checks) on pushes to `master`, internal PRs, and `workflow_dispatch`, and `build-web-image` to build and push `ghcr.io/nightwaveplaza/plaza:web` on `master` pushes and `workflow_dispatch`. `.github/workflows/mobile-ota.yml` runs `build-mobile-ota` for OTA webview bundles on pushes to `master`, `app-v*` tags, and `workflow_dispatch`.
