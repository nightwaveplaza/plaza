<template>
  <win-window-body>
    <win-tabs>
      <!-- About tab -->
      <win-tab name="about" label="About">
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
                  <td><a href="mailto:mail.plaza.one" target="_blank">mail@plaza.one</a></td>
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
            <small
              ><a href="https://plaza.one/privacy" target="_blank" class="is-selectable">{{
                t('win.about.privacy_policy')
              }}</a></small
            >
          </div>
        </win-stack>
      </win-tab>

      <!-- Clients tab -->
      <win-tab name="Apps" :label="t('win.about.tab_apps')">
        <win-stack gap="sm">
          <win-panel>
            <win-row gap="sm" justify="between" align="center">
              <p class="win-text-center win-flex-grow">{{ t('win.about.mobile_apps') }}</p>
              <img src="@app/assets/img/mobilen.gif" alt="" />
            </win-row>
          </win-panel>
          <win-memo :selectable="false">
            <win-row equal gap="sm" class="app-links">
              <div class="win-text-center">
                <a href="https://plaza.one/ios" target="_blank" class="app-link">
                  <img src="@app/assets/img/app_ios.png" class="app-icon" alt="" /><br />
                  Apple iOS.app
                </a>
              </div>
              <div class="win-text-center">
                <a href="https://plaza.one/googleplay" target="_blank" class="app-link">
                  <img src="@app/assets/img/app_android.png" class="app-icon" alt="" /><br />
                  Android.app
                </a>
              </div>
            </win-row>
          </win-memo>
        </win-stack>
      </win-tab>

      <!-- Streams tab -->
      <win-tab name="streams" :label="t('win.about.tab_streams')">
        <win-stack gap="sm">
          <p>
            <strong>{{ t('win.about.playlists') }}:</strong>
          </p>
          <win-panel>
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
          </win-panel>

          <p>
            <strong>{{ t('win.about.streams') }}:</strong>
          </p>
          <win-panel>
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
          </win-panel>
        </win-stack>
      </win-tab>

      <!-- Credits tab -->
      <win-tab name="credits" :label="t('win.about.tab_credits')">
        <win-memo>
          <win-stack gap="sm">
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

            <i18n-t keypath="win.about.credits.music_backgrounds" tag="p" />
            <i18n-t keypath="win.about.credits.content_by" tag="p">
              <template #email>
                <a href="mailto:mail@plaza.one" target="_blank">mail@plaza.one</a>
              </template>
            </i18n-t>
          </win-stack>
        </win-memo>
      </win-tab>
    </win-tabs>

    <win-actions align="between">
      <win-button @click="openNews">
        {{ t('win.about.btn_news') }}
      </win-button>
      <win-button @click="closeWindow(Win.ABOUT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { openWindow, closeWindow } = useWindows();
  const { hostVersion } = usePlatform();

  const version = __APP_VERSION__ ?? 'n/a';

  function openNews(): void {
    openWindow(Win.NEWS);
  }
</script>

<style lang="scss">
  #window-about {
    p {
      line-height: 150%;

      &.lead {
        font-size: 14px;
        font-style: italic;
        font-weight: 700;
      }
    }

    table {
      td {
        padding: 2px 0;
        line-height: 150%;
      }
    }

    .app-icon {
      width: 36px;
      height: auto;
    }

    .app-links {
      padding: var(--win-space-xs) 0;
    }

    .app-link {
      text-decoration: underline;
    }
  }
</style>
