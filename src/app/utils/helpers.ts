import type { CSSProperties } from 'vue';
import { WallpaperDisplay } from '@app/types';
import { DEFAULT_BACKGROUND_COLOR } from '@app/utils/color.ts';

export function useNumberOnly(e: KeyboardEvent): void {
  if (e.key.length === 1 && isNaN(Number(e.key))) {
    e.preventDefault();
  }
}

export function buildBackgroundStyle(
  color?: string,
  imageUrl?: string,
  display?: WallpaperDisplay,
): CSSProperties {
  const style: CSSProperties = {
    backgroundColor: color || DEFAULT_BACKGROUND_COLOR,
  };

  if (!imageUrl) {
    return style;
  }

  style.backgroundImage = `url('${imageUrl}')`;

  if (display === WallpaperDisplay.TILE) {
    style.backgroundRepeat = 'repeat';
    style.backgroundSize = 'auto';
    style.backgroundPosition = '0 0';
    style.imageRendering = 'pixelated';
  } else if (display === WallpaperDisplay.STRETCH) {
    style.backgroundRepeat = 'no-repeat';
    style.backgroundSize = 'cover';
    style.backgroundPosition = 'center center';
    style.imageRendering = 'pixelated';
  } else {
    style.backgroundRepeat = 'no-repeat';
    style.backgroundSize = 'cover';
    style.backgroundPosition = 'center center';
  }

  return style;
}
