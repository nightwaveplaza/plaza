[![Crowdin](https://badges.crowdin.net/nightwave-plaza/localized.svg)](https://crowdin.com/project/nightwave-plaza)
![Node](https://img.shields.io/badge/node-%3E%3D20.x-339933?logo=node.js&logoColor=white)
![Vue](https://img.shields.io/badge/vue-3.x-42b883?logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/vite-8.x-646cff?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-5.x-3178c6?logo=typescript&logoColor=white)
![Yarn](https://img.shields.io/badge/yarn-1.x-2c8ebb?logo=yarn&logoColor=white)
[![License](https://img.shields.io/github/license/nightwaveplaza/plaza)](LICENSE)

# 🌃 Nightwave Plaza

Nightwave Plaza is a continuously running online radio station focused on vaporwave and future funk.

This repository contains the frontend monorepo powering the Nightwave Plaza web interface and mobile app view.

🌐 https://plaza.one

---

## 📦 Repo Structure

```
src/
  app/     # Shared application core and platform contract
  web/     # Web target (VITE_APP=web)
  mobile/  # Mobile webview target (VITE_APP=mobile)
  ui/      # Windows 95/98 UI kit
  locales/ # i18n translations managed via Crowdin
```

## 🏗 Build

### Web

Install dependencies and copy `.env.example` to `.env`:

```env
VITE_API_URL=https://api.plaza.one
VITE_REVERB_APP_ID=
VITE_APP=web
VITE_BUILD_PATH=dist
```

Then run dev server, checks, or production build:

```bash
yarn install
yarn dev        # Local Vite dev server
yarn lint       # ESLint check
yarn build-tsc  # Type-check with vue-tsc and build
yarn build      # Production build to VITE_BUILD_PATH
```

The output directory will contain the production-ready bundle.

### Mobile View

The mobile build uses the same configuration, with `VITE_APP=mobile` set in `.env`.

It is intended to be embedded inside the native Android / iOS applications and does not function as a standalone mobile application.

## 🌍 Translations

Localization is managed via Crowdin. You can help translate the application into your language here:
https://crowdin.com/project/nightwave-plaza
