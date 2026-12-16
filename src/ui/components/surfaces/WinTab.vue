<template>
  <div
    v-if="equalHeight"
    class="win-tabs__pane"
    :class="{ 'win-tabs__pane--hidden': !isActive }"
    :aria-hidden="!isActive || undefined"
    :inert="!isActive || undefined"
  >
    <div class="win-tabs__panel">
      <div class="win-tabs__body">
        <slot />
      </div>
    </div>
  </div>
  <div v-else v-show="isActive">
    <div class="win-tabs__panel">
      <div class="win-tabs__body">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject, onMounted, onUnmounted, watch } from 'vue';
  import { WIN_TABS_KEY } from '@ui/types.ts';

  const props = defineProps<{
    name: string;
    label: string;
  }>();

  const emit = defineEmits<{
    activate: [];
  }>();

  const tabs = inject(WIN_TABS_KEY);
  const isActive = computed(() => tabs?.activeTab.value === props.name);
  const equalHeight = computed(() => tabs?.equalHeight.value ?? false);

  watch(
    () => props.label,
    label => {
      tabs?.updateTabLabel(props.name, label);
    },
  );

  watch(isActive, active => {
    if (active) {
      emit('activate');
    }
  });

  onMounted(() => {
    tabs?.registerTab({ name: props.name, label: props.label });
  });

  onUnmounted(() => {
    tabs?.unregisterTab(props.name);
  });
</script>
