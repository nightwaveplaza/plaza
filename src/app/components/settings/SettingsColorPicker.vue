<template>
  <win-stack gap="sm" class="palette">
    <div class="palette-grid">
      <button
        v-for="color in palette"
        :key="color"
        type="button"
        class="color"
        :class="{ 'is-selected': isSelectedColor(color) }"
        :style="{ backgroundColor: color }"
        :aria-label="color"
        @click="model = color"
      />
    </div>

    <win-row gap="sm" align="center" class="palette-controls">
      <button
        type="button"
        class="palette-preview"
        :style="{ backgroundColor: canonicalHex }"
        aria-label="Pick custom color"
        @click="openNativeColorPicker"
      />
      <win-input
        v-model="colorDraft"
        :block="false"
        class="palette-input"
        maxlength="7"
        aria-label="Hex color"
        @focus="isEditingInput = true"
        @blur="onInputBlur"
      />
      <input
        ref="nativeColorInput"
        type="color"
        class="palette-native-input"
        :value="canonicalHex"
        tabindex="-1"
        aria-hidden="true"
        @input="onNativeColorInput"
      />
    </win-row>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { expandHex6, normalizeHex } from '@app/utils/color.ts';

  // 16 VGA colors + 4 Windows 95/98 standard system colors + 7 pastel shades
  const palette = [
    '#ffffff',
    '#000000',
    '#c0c0c0',
    '#808080',
    '#ff0000',
    '#800000',
    '#ffff00',
    '#808000',
    '#00ff00',
    '#008000',
    '#00ffff',
    '#008080',
    '#0000ff',
    '#000080',
    '#ff00ff',
    '#800080',
    '#fffbf0',
    '#a6caf0',
    '#c0dcc0',
    '#a0a0a4',
    '#f2b8c6',
    '#f6cbb0',
    '#f3e6a8',
    '#a8e0d8',
    '#b8c4f2',
    '#d4bcf0',
    '#ecc0e2',
  ];

  const model = defineModel<string>({ required: true });
  const nativeColorInput = ref<HTMLInputElement | null>(null);
  let isEditingInput = false;

  const canonicalHex = computed(() => expandHex6(model.value));
  const colorDraft = ref(canonicalHex.value);

  watch(colorDraft, value => {
    const valid = normalizeHex(value);
    if (valid) {
      const hex6 = expandHex6(valid);
      if (hex6 !== canonicalHex.value) {
        model.value = hex6;
      }
    }
  });

  watch(canonicalHex, value => {
    if (!isEditingInput) {
      colorDraft.value = value;
    }
  });

  function onInputBlur(): void {
    isEditingInput = false;
    colorDraft.value = canonicalHex.value;
  }

  function isSelectedColor(color: string): boolean {
    return canonicalHex.value === color.toLowerCase();
  }

  function openNativeColorPicker(): void {
    nativeColorInput.value?.click();
  }

  function onNativeColorInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.value) {
      model.value = target.value.toLowerCase();
    }
  }
</script>

<style lang="scss">
  @import '@ui/styles/mixins';

  .palette {
    .palette-grid {
      display: grid;
      grid-template-columns: repeat(9, minmax(0, 20px));
      gap: var(--win-space-xs);
    }

    .color,
    .palette-preview {
      @include d3-content;

      width: 20px;
      height: 20px;
      padding: 0;
      line-height: 0;
      cursor: pointer;
    }

    .color {
      width: 100%;
      max-width: 20px;
      height: auto;
      aspect-ratio: 1;

      &.is-selected {
        outline: 1px dotted var(--color);
        outline-offset: 1px;
      }
    }

    .palette-controls {
      position: relative;
    }

    .palette-preview {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .palette-input {
      width: 72px;
      height: 18px;
      line-height: 14px;
      padding: 2px 4px;
    }

    .palette-native-input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;
      padding: 0;
      border: 0;
      box-shadow: none;
      pointer-events: none;
    }
  }
</style>
