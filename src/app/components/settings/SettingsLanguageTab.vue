<template>
  <win-stack gap="md" class="settings-lang-tab win-flex-grow">
    <win-field
      :label="`${t('win.settings_language.select')}:`"
      class="lang-list-field win-flex-grow"
    >
      <win-list-box
        id="language-listbox"
        ref="listBox"
        v-model="language"
        :items="languageOptions"
        :aria-label="t('win.settings_language.select')"
        class="lang-listbox win-flex-grow"
      >
        <template #option="{ item }">
          <span class="lang-option">
            <span class="lang-flag" aria-hidden="true" v-html="getFlag(item.value)" />
            <span class="lang-name">{{ item.label }}</span>
          </span>
        </template>
      </win-list-box>
    </win-field>

    <win-panel class="win-text-center">
      <win-stack gap="xs">
        <i18n-t v-if="selectedAuthor" keypath="win.settings_language.translation_by" tag="p">
          <template #author>
            <a
              v-if="selectedAuthor.link"
              :href="selectedAuthor.link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ selectedAuthor.name }}
            </a>
            <span v-else>{{ selectedAuthor.name }}</span>
          </template>
        </i18n-t>

        <p>{{ t('win.settings_language.want_to_help') }}</p>

        <p>
          <a href="https://translate.plaza.one" target="_blank" rel="noopener noreferrer">{{
            t('win.settings_language.crowdin_project')
          }}</a>
        </p>
      </win-stack>
    </win-panel>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiListBoxOption } from '@ui/types.ts';
  import _flags from '@locales/_flags.ts';
  import { LOCALE_CODES, localeMeta, type LocaleCode } from '@locales/_locales.ts';

  const { t } = useI18n();
  const language = defineModel<string>({ required: true });
  const listBox = ref<{ scrollToSelected: () => void } | null>(null);

  const languageOptions: UiListBoxOption<string>[] = LOCALE_CODES.map(code => ({
    value: code,
    label: localeMeta[code]?.name || code,
  }));

  function getFlag(code: string): string {
    return _flags[code as LocaleCode] ?? '';
  }

  const selectedAuthor = computed<{ name: string; link: string } | null>(() => {
    const meta = localeMeta[language.value as LocaleCode];
    if (!meta?.authorName) return null;

    return { name: meta.authorName, link: meta.authorLink };
  });

  function onActivate(): void {
    nextTick(() => {
      listBox.value?.scrollToSelected();
    });
  }

  defineExpose({
    onActivate,
  });
</script>

<style lang="scss">
  .settings-lang-tab {
    .lang-list-field > .win-field__control {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
    }

    .lang-listbox {
      min-height: 175px;

      .win-listbox__option {
        padding: 5px 8px;
        line-height: 16px;
      }
    }

    .lang-option {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .lang-flag {
      display: inline-flex;
      flex-shrink: 0;
      width: 24px;
      height: 16px;
      line-height: 0;

      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    }

    .lang-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
