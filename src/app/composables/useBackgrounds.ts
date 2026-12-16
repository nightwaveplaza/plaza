import { computed, ref } from 'vue';
import { type BackgroundImage, BackgroundType, WallpaperDisplay } from '@app/types';
import { useLocalStorage } from '@vueuse/core';
import { useApi } from '@app/composables/useApi.ts';
import { backgroundApi } from '@app/api/background.api.ts';
import { buildBackgroundStyle } from '@app/utils/helpers.ts';

export interface Background {
  image: BackgroundImage | null;
  color: string;
  index: number;
}

const DEFAULT_COLOR = '#008080';

const wallpaperGlob = import.meta.glob('@app/assets/wallpapers/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const builtInPictures: BackgroundImage[] = Object.entries(wallpaperGlob)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
  .map(([path, src], index) => {
    const filename = path.split('/').pop() || '';
    const title = filename.replace(/\.png$/i, '');
    return {
      id: index + 1,
      filename,
      title,
      author: '',
      author_link: '',
      source: '',
      source_link: '',
      src,
    };
  });

// Reactive state loaded from persisted preferences
const background = useLocalStorage<Background>('background', {
  image: null,
  color: DEFAULT_COLOR,
  index: 0,
});
const backgroundType = useLocalStorage<BackgroundType>(
  'background_type',
  BackgroundType.ANIMATION,
);
const animationRandom = useLocalStorage<boolean>('background_animation_random', true);
const staticImage = useLocalStorage<BackgroundImage | null>('background_static_image', null);
const staticImageRandom = useLocalStorage<boolean>('background_static_random', true);
const wallpaperDisplay = useLocalStorage<WallpaperDisplay>(
  'background_wallpaper_display',
  WallpaperDisplay.TILE,
);

const animations = ref<BackgroundImage[]>([]);
const staticImages = ref<BackgroundImage[]>(builtInPictures);
const isLoadingBackgrounds = ref(false);
let initPromise: Promise<void> | null = null;

function isValidHexColor(value: string): boolean {
  return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value);
}

function pickRandomItem(
  list: BackgroundImage[],
  currentId?: number,
): { item: BackgroundImage; index: number } | null {
  if (list.length === 0) return null;
  if (list.length === 1) return { item: list[0]!, index: 0 };

  const candidates = list
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.id !== currentId);
  const pool = candidates.length > 0 ? candidates : list.map((item, index) => ({ item, index }));
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] ?? null;
}

function reconcileStaticImages(): void {
  const list = staticImages.value;
  if (list.length === 0) return;

  if (staticImageRandom.value) {
    const picked = pickRandomItem(list);
    if (picked) {
      staticImage.value = picked.item;
    }
    return;
  }

  const currentId = staticImage.value?.id;
  const matched = currentId !== undefined ? list.find(item => item.id === currentId) : undefined;
  staticImage.value = matched ?? list[0]!;
}

// Refresh persisted picture URLs against current bundle assets on startup
reconcileStaticImages();

export function useBackgrounds() {
  const { execute: getBackgrounds } = useApi(backgroundApi.getBackgrounds);

  const isAnimationMode = computed(() => backgroundType.value === BackgroundType.ANIMATION);
  const isImageMode = computed(() => backgroundType.value === BackgroundType.IMAGE);
  const isColorMode = computed(() => backgroundType.value === BackgroundType.COLOR);
  const isRandomMode = computed(() =>
    isAnimationMode.value
      ? animationRandom.value
      : isImageMode.value
        ? staticImageRandom.value
        : false,
  );

  const activeList = computed<BackgroundImage[]>(() =>
    isImageMode.value ? staticImages.value : animations.value,
  );

  const activeImage = computed<BackgroundImage | null>(() =>
    isAnimationMode.value ? background.value.image : isImageMode.value ? staticImage.value : null,
  );

  const hasBackgroundImage = computed(() => Boolean(activeImage.value));
  const backgroundImage = computed(() =>
    activeImage.value ? `url('${activeImage.value.src}')` : '',
  );
  const backgroundColor = computed(() => background.value.color);

  const activeWallpaperDisplay = computed<WallpaperDisplay | undefined>(() =>
    isImageMode.value && activeImage.value ? wallpaperDisplay.value : undefined,
  );

  const desktopBackgroundStyle = computed(() =>
    buildBackgroundStyle(
      background.value.color,
      activeImage.value?.src,
      activeWallpaperDisplay.value,
    ),
  );

  const reconcileAnimations = (): void => {
    const list = animations.value;
    if (list.length === 0) return;

    if (animationRandom.value) {
      const picked = pickRandomItem(list);
      if (picked) {
        background.value.index = picked.index;
        background.value.image = picked.item;
      }
      return;
    }

    const currentId = background.value.image?.id;
    const matchedIndex = currentId !== undefined ? list.findIndex(item => item.id === currentId) : -1;
    if (matchedIndex >= 0) {
      background.value.index = matchedIndex;
      background.value.image = list[matchedIndex]!;
    } else {
      background.value.index = 0;
      background.value.image = list[0]!;
    }
  };

  const initBackground = async (): Promise<void> => {
    if (animations.value.length > 0) return;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      isLoadingBackgrounds.value = true;
      try {
        const res = await getBackgrounds();
        animations.value = res.data;
        reconcileAnimations();
      } catch {
        console.error('Failed to get backgrounds from background api');
        initPromise = null;
      } finally {
        isLoadingBackgrounds.value = false;
      }
    })();

    return initPromise;
  };

  const setRandomBackground = (type?: BackgroundType): void => {
    const target =
      type && type !== BackgroundType.COLOR
        ? type
        : isImageMode.value
          ? BackgroundType.IMAGE
          : BackgroundType.ANIMATION;

    backgroundType.value = target;

    if (target === BackgroundType.IMAGE) {
      staticImageRandom.value = true;
      const picked = pickRandomItem(staticImages.value, staticImage.value?.id);
      if (picked) {
        staticImage.value = picked.item;
      }
      return;
    }

    animationRandom.value = true;
    const picked = pickRandomItem(animations.value, background.value.image?.id);
    if (picked) {
      background.value.index = picked.index;
      background.value.image = picked.item;
    }
  };

  const setBackgroundType = (type: BackgroundType): void => {
    backgroundType.value = type;

    if (type === BackgroundType.ANIMATION && !background.value.image && animations.value.length > 0) {
      if (animationRandom.value) {
        const picked = pickRandomItem(animations.value);
        if (picked) {
          background.value.index = picked.index;
          background.value.image = picked.item;
        }
      } else {
        background.value.index = 0;
        background.value.image = animations.value[0]!;
      }
    }

    if (type === BackgroundType.IMAGE && !staticImage.value && staticImages.value.length > 0) {
      if (staticImageRandom.value) {
        const picked = pickRandomItem(staticImages.value);
        if (picked) {
          staticImage.value = picked.item;
        }
      } else {
        staticImage.value = staticImages.value[0]!;
      }
    }

    if (type === BackgroundType.COLOR && !isValidHexColor(background.value.color)) {
      background.value.color = DEFAULT_COLOR;
    }
  };

  const selectBackground = (id: number): void => {
    if (backgroundType.value === BackgroundType.IMAGE) {
      const item = staticImages.value.find(bg => bg.id === id);
      if (!item) return;
      staticImageRandom.value = false;
      staticImage.value = item;
      return;
    }

    const index = animations.value.findIndex(bg => bg.id === id);
    if (index < 0) return;

    animationRandom.value = false;
    background.value.index = index;
    background.value.image = animations.value[index]!;
    backgroundType.value = BackgroundType.ANIMATION;
  };

  const setColorBackground = (color: string = DEFAULT_COLOR): void => {
    background.value.color = color;
    backgroundType.value = BackgroundType.COLOR;
  };

  const setWallpaperDisplay = (display: WallpaperDisplay): void => {
    wallpaperDisplay.value = display;
  };

  const stepBackground = (direction: -1 | 1): void => {
    const list = activeList.value;
    if (list.length === 0) return;

    const currentId = activeImage.value?.id;
    const currentIndex =
      currentId !== undefined ? list.findIndex(bg => bg.id === currentId) : -1;
    const nextIndex =
      currentIndex < 0
        ? direction > 0
          ? 0
          : list.length - 1
        : (currentIndex + direction + list.length) % list.length;

    const nextItem = list[nextIndex];
    if (nextItem) {
      selectBackground(nextItem.id);
    }
  };

  return {
    initBackground,
    background,
    backgroundType,
    animations,
    staticImages,
    activeList,
    activeImage,
    hasBackgroundImage,
    isLoadingBackgrounds,
    isAnimationMode,
    isImageMode,
    isColorMode,
    isRandomMode,
    backgroundImage,
    backgroundColor,
    wallpaperDisplay,
    activeWallpaperDisplay,
    desktopBackgroundStyle,
    setBackgroundType,
    setWallpaperDisplay,
    selectBackground,
    stepBackground,
    setRandomBackground,
    setColorBackground,
  };
}
