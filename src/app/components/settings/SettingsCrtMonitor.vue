<template>
  <div class="crt-monitor" aria-hidden="true">
    <div class="crt-monitor__screen" :style="screenStyle" />
    <svg
      class="crt-monitor__frame"
      viewBox="0 0 184 169"
      width="184"
      height="169"
      shape-rendering="crispEdges"
    >
      <defs>
        <pattern id="crt-dither-light" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect x="1" y="0" width="1" height="1" fill="var(--window-shadow-light)" />
          <rect x="0" y="1" width="1" height="1" fill="var(--window-shadow-light)" />
        </pattern>
        <pattern id="crt-dither-dark-even" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1" height="1" fill="var(--window-shadow-dark)" />
          <rect x="1" y="1" width="1" height="1" fill="var(--window-shadow-dark)" />
        </pattern>
        <pattern id="crt-dither-dark-odd" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect x="1" y="0" width="1" height="1" fill="var(--window-shadow-dark)" />
          <rect x="0" y="1" width="1" height="1" fill="var(--window-shadow-dark)" />
        </pattern>
      </defs>

      <path
        fill="var(--button-bg)"
        d="M1 0h182v17h-182zM0 1h1v144h-1zM183 1h1v145h-1zM1 17h15v130h-15zM168 17h15v130h-15zM16 129h152v18h-152zM48 147h88v2h-88zM49 149h87v2h-87zM50 151h85v1h-85zM51 152h83v1h-83zM52 153h81v1h-81zM53 154h79v1h-79zM55 155h76v1h-76zM56 156h72v13h-72zM37 163h19v6h-19zM128 163h18v6h-18zM36 164h1v4h-1zM146 164h1v4h-1z"
      />

      <rect x="4" y="2" width="178" height="2" fill="url(#crt-dither-light)" />
      <rect x="2" y="4" width="2" height="140" fill="url(#crt-dither-light)" />
      <rect x="5" y="142" width="175" height="2" fill="url(#crt-dither-dark-even)" />
      <rect x="180" y="4" width="2" height="139" fill="url(#crt-dither-dark-odd)" />

      <path
        fill="var(--window-shadow-light)"
        d="M1 0h182v2h-182zM0 1h1v144h-1zM1 2h3v1h-3zM1 3h2v1h-2zM1 4h1v141h-1zM169 15h1v116h-1zM14 130h155v1h-155zM49 149h2v2h-2zM107 149h1v3h-1zM111 149h1v3h-1zM50 151h2v1h-2zM105 151h2v1h-2zM51 152h2v1h-2zM52 153h1v1h-1zM57 158h2v5h-2zM37 164h109v1h-109zM37 165h1v3h-1z"
      />
      <path
        fill="var(--window-shadow-dark)"
        d="M183 1h1v144h-1zM182 2h1v144h-1zM14 15h155v1h-155zM14 16h1v114h-1zM168 16h1v114h-1zM15 129h153v1h-153zM181 143h1v3h-1zM2 144h179v2h-179zM1 145h1v2h-1zM48 147h1v2h-1zM51 147h84v1h-84zM51 148h53v1h-53zM108 148h3v1h-3zM122 148h13v1h-13zM121 149h1v3h-1zM133 149h2v2h-2zM132 150h1v3h-1zM112 151h9v1h-9zM131 151h1v3h-1zM133 151h1v1h-1zM130 152h1v3h-1zM53 153h77v2h-77zM56 156h1v8h-1zM59 156h68v2h-68zM125 158h2v6h-2zM37 163h19v1h-19zM57 163h68v1h-68zM127 163h19v1h-19zM36 164h1v4h-1zM146 164h1v4h-1zM37 168h109v1h-109z"
      />
      <path
        fill="var(--window-border-right)"
        d="M15 16h153v1h-153zM15 17h1v112h-1zM183 145h1v1h-1zM2 146h181v1h-181zM135 147h1v4h-1zM104 148h4v1h-4zM104 149h1v3h-1zM134 151h1v1h-1zM133 152h1v1h-1zM132 153h1v1h-1zM131 154h1v1h-1zM55 155h76v1h-76zM127 156h1v7h-1z"
      />
      <rect x="105" y="149" width="2" height="2" fill="#00ff00" />
    </svg>
  </div>
</template>

<script setup lang="ts">
  import { computed, type CSSProperties } from 'vue';

  const props = defineProps<{
    imageUrl?: string;
    color?: string;
    isColorMode: boolean;
  }>();

  const screenStyle = computed<CSSProperties>(() => {
    const bgColor = props.color || '#008080';
    if (!props.isColorMode && props.imageUrl) {
      return {
        backgroundColor: bgColor,
        backgroundImage: `url('${props.imageUrl}')`,
      };
    }
    return {
      backgroundColor: bgColor,
    };
  });
</script>

<style lang="scss">
  .crt-monitor {
    position: relative;
    width: 184px;
    height: 169px;
    margin: 0 auto;
    flex-shrink: 0;
    user-select: none;

    &__screen {
      position: absolute;
      left: 16px;
      top: 17px;
      width: 152px;
      height: 112px;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }

    &__frame {
      position: relative;
      display: block;
      pointer-events: none;
    }
  }
</style>
