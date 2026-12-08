<template>
  <div v-show="isActive">
    <div class="win-tabs__panel">
      <div class="p-2">
        <div class="p-1">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject, onMounted, onUnmounted } from 'vue';
  import { WIN_TABS_KEY } from '@ui/types.ts';

  const props = defineProps<{
    name: string;
    label: string;
  }>();

  const tabs = inject(WIN_TABS_KEY);
  const isActive = computed(() => tabs?.activeTab.value === props.name);

  onMounted(() => {
    tabs?.registerTab({ name: props.name, label: props.label });
  });

  onUnmounted(() => {
    tabs?.unregisterTab(props.name);
  });
</script>
