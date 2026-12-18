<template>
  <win-panel padding="none" class="win-captcha">
    <div class="win-captcha__header">
      <div class="win-captcha__toggle">
        <span class="win-captcha__arrow">
          <template v-if="!needsInteractive">▶</template><template v-else>▼</template>&nbsp;
        </span>
        <a class="link" role="button" @click="needsInteractive = !needsInteractive">{{
          t('fields.security_check')
        }}</a>
      </div>
      <div class="win-captcha__status">
        <win-loading-bar v-if="!hasLoadError && model === ''" :height="20" />
        <win-button v-else-if="hasLoadError" compact @click="loadAltcha">
          {{ t('buttons.retry') }}
        </win-button>
        <img v-else src="@app/assets/img/check-0.png" class="win-captcha__check" alt="ok" />
      </div>
    </div>

    <p v-if="hasLoadError" class="win-captcha__error">
      {{ t('errors.captcha_load') }}
    </p>

    <div v-show="needsInteractive && !hasLoadError" class="win-captcha__widget">
      <altcha-widget v-if="isAltchaReady" @statechange="onStateChange" @expired="onExpired" />
    </div>
  </win-panel>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  const { t } = useI18n();

  let altchaReadyPromise: Promise<void> | null = null;

  function ensureAltcha(): Promise<void> {
    if (!altchaReadyPromise) {
      altchaReadyPromise = import('altcha')
        .then(() => {
          $altcha.defaults.set({
            challenge: 'https://api.plaza.one/altcha-challenge',
            debug: import.meta.env.DEV,
            hideLogo: true,
            auto: 'onload',
          });
        })
        .catch(err => {
          altchaReadyPromise = null;
          throw err;
        });
    }
    return altchaReadyPromise;
  }

  const model = defineModel<string>({ default: '' });

  const needsInteractive = ref(false);
  const isAltchaReady = ref(false);
  const hasLoadError = ref(false);
  let isUnmounted = false;

  function loadAltcha(): void {
    hasLoadError.value = false;
    ensureAltcha()
      .then(() => {
        if (!isUnmounted) {
          isAltchaReady.value = true;
        }
      })
      .catch(() => {
        if (!isUnmounted) {
          hasLoadError.value = true;
        }
      });
  }

  onMounted(() => {
    loadAltcha();
  });

  onBeforeUnmount(() => {
    isUnmounted = true;
  });

  function onExpired() {
    model.value = '';
    needsInteractive.value = true;
  }

  const onStateChange = (ev: CustomEvent | Event) => {
    if ('detail' in ev) {
      const { payload, state } = ev.detail;
      if (state === 'error') {
        needsInteractive.value = true;
      }

      if (state === 'verified' && payload) {
        model.value = payload;
      } else {
        model.value = '';
      }
    }
  };
</script>

<style lang="scss">
  .win-captcha {
    overflow: hidden;

    &.win-panel {
      padding: 4px 8px;
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }

    &__toggle {
      flex: 0 0 auto;
      line-height: 2;
    }

    &__arrow {
      font-size: 0.875em;
    }

    &__status {
      flex: 1 1 0;
      min-width: 0;
      text-align: right;
    }

    &__error {
      margin-top: var(--win-space-xs);
    }

    &__check {
      display: block;
      height: 20px;
      margin-left: auto;
    }

    &__widget {
      margin-top: var(--win-space-xs);
    }
  }
</style>
