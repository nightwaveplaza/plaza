<template>
  <div class="win-grid pagination">
    <div v-if="activePage > 1" class="win-col-4 pagination__prev">
      <WinButton
        block
        compact
        :disabled="props.disabled"
        icon="left_arrow"
        @click="nextPage(-1)"
      />
    </div>
    <div class="win-col-4">
      <input
        ref="pageInput"
        v-model.number="page"
        type="number"
        :readonly="props.disabled"
        @keydown="allowNumbersOnly"
        @change="applyInput"
      />
    </div>
    <div v-if="pages > 1 && activePage < pages" class="win-col-4 pagination__next">
      <WinButton
        block
        compact
        :disabled="props.disabled"
        icon="right_arrow"
        @click="nextPage(1)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import WinButton from '@ui/components/forms/WinButton.vue';
  import { allowNumbersOnly } from '@ui/utils/keyboard.ts';

  const props = withDefaults(
    defineProps<{
      pages?: number;
      disabled?: boolean;
    }>(),
    {
      pages: 1,
      disabled: false,
    },
  );

  const emit = defineEmits<{
    change: [page: number];
  }>();

  const page = ref(1);
  const activePage = ref(1);

  function setPage(newPage: number): void {
    newPage = Math.min(Math.max(newPage, 1), props.pages);
    page.value = newPage;
    if (newPage !== activePage.value) {
      activePage.value = newPage;
      emit('change', newPage);
    }
  }

  function nextPage(dir: number): void {
    setPage(activePage.value + dir);
  }

  function applyInput(): void {
    const value = Math.round(Number(page.value));
    if (!value) {
      page.value = activePage.value;
      return;
    }
    setPage(value);
  }

  function reset(): void {
    page.value = 1;
    activePage.value = 1;
    emit('change', 1);
  }

  defineExpose({
    reset,
  });
</script>
