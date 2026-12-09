[![Crowdin](https://badges.crowdin.net/nightwave-plaza/localized.svg)](https://crowdin.com/project/nightwave-plaza)
![Node](https://img.shields.io/badge/node-%3E%3D20.x-339933?logo=node.js&logoColor=white)
![Vue](https://img.shields.io/badge/vue-3.x-42b883?logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/vite-8.x-646cff?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-5.x-3178c6?logo=typescript&logoColor=white)
![Yarn](https://img.shields.io/badge/yarn-1.x-2c8ebb?logo=yarn&logoColor=white)
[![License](https://img.shields.io/github/license/nightwaveplaza/plaza)](LICENSE)

# 🌃 Nightwave Plaza

Nightwave Plaza is a 24/7 vaporwave and future funk radio station at https://plaza.one. This repository holds the frontend code for the web interface and mobile webview.

---

## 📦 Repo Structure

```
src/
  app/     # Shared application core and platform contract
  web/     # Web app target
  mobile/  # Mobile webview target
  ui/      # Windows 95/98 UI kit
  locales/ # Locale files from Crowdin
```

## 🏗 Build

### Web

Copy `.env.example` to `.env`:

```env
VITE_API_URL=https://api.plaza.one
VITE_REVERB_APP_ID=
VITE_BUILD_PATH=dist
```

Install dependencies and run a command:

```bash
yarn install
yarn dev:web     # Local Vite dev server (web)
yarn lint        # ESLint check
yarn typecheck   # Type-check with vue-tsc
yarn build:web   # Production web build to VITE_BUILD_PATH
```

### Mobile View

Run `yarn dev:mobile` or `yarn build:mobile` with the same `.env` configuration. Native Android and iOS apps embed this target in a webview, so it does not run standalone.

## 🌍 Translations

Translate Nightwave Plaza into your language on Crowdin: https://crowdin.com/project/nightwave-plaza
