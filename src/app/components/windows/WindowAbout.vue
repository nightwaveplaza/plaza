<template>
  <win-window-body>
    <win-tabs equal-height>
      <!-- About tab -->
      <win-tab name="about" :label="t('win.about.title')">
        <win-stack gap="md">
          <win-row gap="sm" align="center">
            <img src="@app/assets/img/pc.png" style="width: 64px" alt="" />
            <win-stack gap="xs">
              <p class="lead">Nightwave Plaza</p>
              <p>
                {{ t('win.about.version') }}: {{ hostVersion ? `${hostVersion} / ` : ''
                }}{{ version }}
              </p>
              <p>&copy; 2015-2026 Nightwave Plaza</p>
            </win-stack>
          </win-row>

          <p>{{ t('win.about.welcome') }}</p>

          <win-group-box :title="t('win.about.contact_info')">
            <table class="is-selectable">
              <tbody>
                <tr>
                  <td style="width: 54px">Email:</td>
                  <td><a href="mailto:mail@plaza.one" target="_blank">mail@plaza.one</a></td>
                </tr>
                <tr>
                  <td>Discord:</td>
                  <td>
                    <a href="https://discord.gg/nightwaveplaza" target="_blank"
                      >discord.gg/nightwaveplaza</a
                    >
                  </td>
                </tr>
                <tr>
                  <td>GitHub:</td>
                  <td>
                    <a href="https://github.com/nightwaveplaza" target="_blank"
                      >github.com/nightwaveplaza</a
                    >
                  </td>
                </tr>
                <tr>
                  <td>Crowdin:</td>
                  <td>
                    <a href="https://translate.plaza.one" target="_blank">translate.plaza.one</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </win-group-box>

          <win-group-box :title="t('win.about.submissions')">
            <p>
              {{ t('win.about.submission_form') }}
              <a
                href="https://plaza.one/submissions"
                target="_blank"
                class="win-text-nowrap is-selectable"
              >
                https://plaza.one/submissions
              </a>
            </p>
          </win-group-box>

          <div class="win-text-end">
            <a href="https://plaza.one/privacy" target="_blank" class="is-selectable">{{
              t('win.about.privacy_policy')
            }}</a>
          </div>
        </win-stack>
      </win-tab>

      <!-- Clients tab -->
      <win-tab name="apps" :label="t('win.about.tab_apps')">
        <win-stack gap="md">
          <win-panel>
            <win-row gap="sm" align="center">
              <p>{{ t('win.about.mobile_apps') }}</p>
              <img src="@app/assets/img/mobilen.gif" class="apps-hero" alt="" />
            </win-row>
          </win-panel>

          <win-list class="apps-list">
            <tr v-for="app in apps" :key="app.id" class="hover">
              <td class="app-icon-cell">
                <a :href="app.url" target="_blank" rel="noopener noreferrer" tabindex="-1">
                  <img :src="app.icon" alt="" />
                </a>
              </td>
              <td class="app-cell show-info">
                <a :href="app.url" target="_blank" rel="noopener noreferrer" class="app-link">
                  <p>
                    <strong>{{ app.name }}</strong>
                  </p>
                  <p class="app-url">{{ app.linkLabel }}</p>
                </a>
              </td>
              <td class="app-store win-text-end nowrap">
                {{ app.store }}
              </td>
            </tr>
          </win-list>
        </win-stack>
      </win-tab>

      <!-- Streams tab -->
      <win-tab name="streams" :label="t('win.about.tab_streams')">
        <win-stack gap="md">
          <win-group-box :title="t('win.about.playlists')">
            <table class="is-selectable">
              <tbody>
                <tr>
                  <td style="width: 96px">Winamp</td>
                  <td><a href="https://plaza.one/plaza.m3u" target="_blank">plaza.m3u</a></td>
                </tr>
                <tr>
                  <td>foobar2000</td>
                  <td><a href="https://plaza.one/plaza.pls" target="_blank">plaza.pls</a></td>
                </tr>
              </tbody>
            </table>
          </win-group-box>

          <win-group-box :title="t('win.about.streams')">
            <table class="is-selectable">
              <tbody>
                <tr>
                  <td style="width: 96px">mp3 / 128kbps</td>
                  <td>
                    <a href="http://radio.plaza.one/mp3" target="_blank">radio.plaza.one/mp3</a>
                  </td>
                </tr>
                <tr>
                  <td>opus / 96kbps</td>
                  <td>
                    <a href="http://radio.plaza.one/ogg" target="_blank">radio.plaza.one/ogg</a>
                  </td>
                </tr>
                <tr>
                  <td>hls @ aac</td>
                  <td>
                    <a href="http://radio.plaza.one/hls" target="_blank">radio.plaza.one/hls</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </win-group-box>
        </win-stack>
      </win-tab>

      <!-- Credits tab -->
      <win-tab name="credits" :label="t('win.about.tab_credits')">
        <win-stack gap="md">
          <win-panel>
            <win-row gap="md" align="center">
              <win-icon icon="stock_person" :size="48" />
              <div class="is-selectable win-flex-grow">
                <i18n-t keypath="win.about.credits.created_by" tag="p">
                  <template #nightwave_plaza>
                    <strong>Nightwave Plaza</strong>
                  </template>
                  <template #author>
                    <a href="https://discordapp.com/users/104038869388775424" target="_blank">
                      <strong>Alexander Morozov</strong>
                    </a>
                  </template>
                </i18n-t>
              </div>
            </win-row>
          </win-panel>

          <win-panel>
            <win-row gap="md" align="center">
              <win-icon icon="cd_library" :size="48" />
              <div class="is-selectable win-flex-grow">
                <i18n-t keypath="win.about.credits.music_backgrounds" tag="p" />
              </div>
            </win-row>
          </win-panel>

          <win-panel>
            <win-row gap="md" align="center">
              <win-icon icon="mail" :size="48" />
              <div class="is-selectable win-flex-grow">
                <i18n-t keypath="win.about.credits.content_by" tag="p">
                  <template #email>
                    <a href="mailto:mail@plaza.one" target="_blank">mail@plaza.one</a>
                  </template>
                </i18n-t>
              </div>
            </win-row>
          </win-panel>
        </win-stack>
      </win-tab>
    </win-tabs>

    <win-actions align="between">
      <win-button @click="openNews">
        {{ t('win.about.btn_news') }}
      </win-button>
      <win-button primary @click="closeWindow(Win.ABOUT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import appIosIcon from '@app/assets/img/app_ios.png';
  import appAndroidIcon from '@app/assets/img/app_android.png';
  import appGithubIcon from '@app/assets/img/app_github.svg';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';

  interface MobileAppItem {
    id: string;
    name: string;
    store: string;
    icon: string;
    url: string;
    linkLabel: string;
  }

  const { t } = useI18n();
  const { openWindow, closeWindow } = useWindows();
  const { hostVersion } = usePlatform();

  const version = __APP_VERSION__ ?? 'n/a';

  const apps: MobileAppItem[] = [
    {
      id: 'ios',
      name: 'Nightwave Plaza (iOS)',
      store: 'App Store',
      icon: appIosIcon,
      url: 'https://plaza.one/ios',
      linkLabel: 'plaza.one/ios',
    },
    {
      id: 'android',
      name: 'Nightwave Plaza (Android)',
      store: 'Google Play',
      icon: appAndroidIcon,
      url: 'https://plaza.one/googleplay',
      linkLabel: 'plaza.one/googleplay',
    },
    {
      id: 'android-lite',
      name: 'Nightwave Plaza Lite (Android)',
      store: 'Google Play',
      icon: appAndroidIcon,
      url: 'https://play.google.com/store/apps/details?id=one.plaza.nightwaveplaza.lite',
      linkLabel: 'play.google.com',
    },
    {
      id: 'apk',
      name: 'Nightwave Plaza (Android)',
      store: 'APK',
      icon: appGithubIcon,
      url: 'https://github.com/nightwaveplaza/app-android/releases',
      linkLabel: 'github.com/nightwaveplaza',
    },
  ];

  function openNews(): void {
    openWindow(Win.NEWS);
  }
</script>

<style lang="scss">
  #window-about {
    p {
      line-height: 16px;

      &.lead {
        font-size: 14px;
        font-style: italic;
        font-weight: 700;
      }
    }

    table {
      td {
        padding: 2px 0;
        line-height: 16px;
      }
    }

    .apps-hero {
      width: 54px;
      height: auto;
      flex-shrink: 0;
    }

    .apps-list {
      table {
        td {
          padding: var(--win-space-xs) var(--win-space-sm);
        }
      }

      .app-icon-cell {
        width: 34px;
        padding-right: 0;

        img {
          width: 24px;
          height: auto;
          display: block;
          background: transparent;
          padding: 0;
          box-shadow: none;
        }
      }

      .app-link {
        display: block;
        color: inherit;
        text-decoration: none;
      }

      .show-info:hover .app-link {
        text-decoration: underline;
      }

      .app-url {
        color: var(--color-disabled);
      }

      .app-store {
        width: 68px;
        padding-left: 0;
      }
    }
  }
</style>
