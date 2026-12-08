<template>
  <win-window-body>
    <win-list ref="list" scroll>
      <tr v-for="(lang, n) in _locales" :key="n" class="hover">
        <td class="p-2 lang-icon" v-html="_flags[n]" />
        <td
          class="show-info"
          :class="{ selected: n === language }"
          @click="switchLanguage(<string>n)"
        >
          {{ lang.name }}
        </td>
      </tr>
    </win-list>

    <win-panel class="text-center">
      <win-stack gap="xs">
        <i18n-t
          v-if="te('win.settings_language.translation_author_name')"
          keypath="win.settings_language.translation_by"
          tag="p"
          class="mb-0"
        >
          <template #author>
            <a :href="t('win.settings_language.translation_author_link')" target="_blank">
              {{ t('win.settings_language.translation_author_name') }}
            </a>
          </template>
        </i18n-t>

        <p class="mb-0">{{ t('win.settings_language.want_to_help') }}</p>

        <p class="mb-0">
          <a href="https://translate.plaza.one" target="_blank">{{
            t('win.settings_language.crowdin_project')
          }}</a>
        </p>
      </win-stack>
    </win-panel>

    <win-actions align="center">
      <win-button @click="closeWindow(Win.SETTINGS_LANGUAGE)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import _locales from '@locales/_locales';
  import _flags from '@locales/_flags.ts';
  import { nextTick, onMounted, ref } from 'vue';
  import type WinList from '@ui/components/data/WinList.vue';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { Win } from '@app/types';
  import { useWindows } from '@app/composables/useWindows.ts';

  const { t, te } = useI18n();
  const list = ref<InstanceType<typeof WinList>>();
  const { language } = useAppSettings();
  const { closeWindow } = useWindows();

  function switchLanguage(lang: string): void {
    language.value = lang;
  }

  onMounted(() => {
    nextTick(() => {
      list.value?.scrollTop();
    });
  });
</script>

<style lang="scss">
  #window-settings-language {
    .win-list {
      height: 175px;

      svg {
        width: 100%;
      }

      .lang-icon {
        width: 36px;
        line-height: 0;
      }

      .selected {
        font-weight: bold;
      }
    }
  }
</style>
