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
    <div class="win-tabs__panels" :class="{ 'win-tabs__panels--equal': equalHeight }">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, provide, ref } from 'vue';
  import WinButton from '@ui/components/forms/WinButton.vue';
  import { WIN_TABS_KEY, type WinTabItem } from '@ui/types.ts';

  const props = withDefaults(
    defineProps<{
      equalHeight?: boolean;
    }>(),
    {
      equalHeight: false,
    },
  );

  const tabs = ref<WinTabItem[]>([]);
  const activeTab = defineModel<string | null>({ default: null });
  const equalHeight = computed(() => props.equalHeight);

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

  function updateTabLabel(name: string, label: string): void {
    const tab = tabs.value.find(t => t.name === name);
    if (tab) {
      tab.label = label;
    }
  }

  provide(WIN_TABS_KEY, {
    activeTab,
    equalHeight,
    registerTab,
    updateTabLabel,
    unregisterTab,
  });
</script>
