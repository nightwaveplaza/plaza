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
        <win-loading-bar v-if="model === ''" :height="20" />
        <img v-else src="@app/assets/img/check-0.png" class="win-captcha__check" alt="ok" />
      </div>
    </div>

    <div v-show="needsInteractive" class="win-captcha__widget">
      <altcha-widget @statechange="onStateChange" @expired="onExpired" />
    </div>
  </win-panel>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { State } from 'altcha/types';
  const { t } = useI18n();

  const model = defineModel<string>({ default: '' });

  const needsInteractive = ref(false);

  function onExpired() {
    model.value = '';
    needsInteractive.value = true;
  }

  const onStateChange = (ev: CustomEvent | Event) => {
    if ('detail' in ev) {
      const { payload, state } = ev.detail;
      if (state === State.ERROR) {
        needsInteractive.value = true;
      }

      if (State.VERIFIED && payload) {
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
