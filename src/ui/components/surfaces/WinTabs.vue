<template>
  <div class="win-tabs">
    <div>
      <WinButton
        v-for="tab in tabs"
        :key="tab.name"
        compact
        class="win-tabs__button"
        :class="{ 'is-active': activeTab === tab.name }"
        @click="activeTab = tab.name"
      >
        {{ tab.label }}
      </WinButton>
    </div>
    <div>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { provide, ref } from 'vue';
  import WinButton from '@ui/components/forms/WinButton.vue';
  import { WIN_TABS_KEY, type WinTabItem } from '@ui/types.ts';

  const tabs = ref<WinTabItem[]>([]);
  const activeTab = ref<string | null>(null);

  function registerTab(tab: WinTabItem): void {
    if (tabs.value.some(t => t.name === tab.name)) return;

    tabs.value.push(tab);

    if (!activeTab.value) {
      activeTab.value = tab.name;
    }
  }

  function unregisterTab(name: string): void {
    tabs.value = tabs.value.filter(t => t.name !== name);

    if (activeTab.value === name) {
      activeTab.value = tabs.value[0]?.name ?? null;
    }
  }

  provide(WIN_TABS_KEY, {
    activeTab,
    registerTab,
    unregisterTab,
  });
</script>
