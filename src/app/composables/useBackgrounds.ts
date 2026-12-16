import { computed, ref, watch, type Ref } from 'vue';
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

export interface BackgroundSnapshot {
  backgroundType: BackgroundType;
  animationRandom: boolean;
  animationImage: BackgroundImage | null;
  staticImageRandom: boolean;
  staticImage: BackgroundImage | null;
  wallpaperDisplay: WallpaperDisplay;
  color: string;
}

interface BackgroundStateBindings {
  backgroundType: Ref<BackgroundType>;
  animationRandom: Ref<boolean>;
  animationImage: Ref<BackgroundImage | null>;
  staticImageRandom: Ref<boolean>;
  staticImage: Ref<BackgroundImage | null>;
  wallpaperDisplay: Ref<WallpaperDisplay>;
  color: Ref<string>;
  onAnimationSelect?: (index: number) => void;
  onStaticSelect?: (item: BackgroundImage) => void;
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
      src_sm: src,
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
const staticImageId = useLocalStorage<number>(
  'background_static_id',
  builtInPictures[0]?.id ?? 1,
);
const staticImage = ref<BackgroundImage | null>(null);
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

  const matched = list.find(item => item.id === staticImageId.value);
  staticImage.value = matched ?? list[0]!;
}

// Refresh persisted picture URLs against current bundle assets on startup
reconcileStaticImages();

function createBackgroundController(state: BackgroundStateBindings) {
  const isAnimationMode = computed(() => state.backgroundType.value === BackgroundType.ANIMATION);
  const isImageMode = computed(() => state.backgroundType.value === BackgroundType.IMAGE);
  const isColorMode = computed(() => state.backgroundType.value === BackgroundType.COLOR);
  const isRandomMode = computed(() =>
    isAnimationMode.value
      ? state.animationRandom.value
      : isImageMode.value
        ? state.staticImageRandom.value
        : false,
  );

  const activeList = computed<BackgroundImage[]>(() =>
    isImageMode.value ? staticImages.value : animations.value,
  );

  const activeImage = computed<BackgroundImage | null>(() =>
    isAnimationMode.value
      ? state.animationImage.value
      : isImageMode.value
        ? state.staticImage.value
        : null,
  );

  const hasBackgroundImage = computed(() => Boolean(activeImage.value));
  const backgroundImage = computed(() =>
    activeImage.value ? `url('${activeImage.value.src}')` : '',
  );
  const backgroundColor = computed(() => state.color.value);

  const activeWallpaperDisplay = computed<WallpaperDisplay | undefined>(() =>
    isImageMode.value && activeImage.value ? state.wallpaperDisplay.value : undefined,
  );

  const desktopBackgroundStyle = computed(() =>
    buildBackgroundStyle(state.color.value, activeImage.value?.src, activeWallpaperDisplay.value),
  );

  const setRandomBackground = (type?: BackgroundType): void => {
    const target =
      type && type !== BackgroundType.COLOR
        ? type
        : isImageMode.value
          ? BackgroundType.IMAGE
          : BackgroundType.ANIMATION;

    state.backgroundType.value = target;

    if (target === BackgroundType.IMAGE) {
      state.staticImageRandom.value = true;
      const picked = pickRandomItem(staticImages.value, state.staticImage.value?.id);
      if (picked) {
        state.staticImage.value = picked.item;
        state.onStaticSelect?.(picked.item);
      }
      return;
    }

    state.animationRandom.value = true;
    const picked = pickRandomItem(animations.value, state.animationImage.value?.id);
    if (picked) {
      state.animationImage.value = picked.item;
      state.onAnimationSelect?.(picked.index);
    }
  };

  const setBackgroundType = (type: BackgroundType): void => {
    state.backgroundType.value = type;

    if (
      type === BackgroundType.ANIMATION &&
      !state.animationImage.value &&
      animations.value.length > 0
    ) {
      if (state.animationRandom.value) {
        const picked = pickRandomItem(animations.value);
        if (picked) {
          state.animationImage.value = picked.item;
          state.onAnimationSelect?.(picked.index);
        }
      } else {
        state.animationImage.value = animations.value[0]!;
        state.onAnimationSelect?.(0);
      }
    }

    if (
      type === BackgroundType.IMAGE &&
      !state.staticImage.value &&
      staticImages.value.length > 0
    ) {
      if (state.staticImageRandom.value) {
        const picked = pickRandomItem(staticImages.value);
        if (picked) {
          state.staticImage.value = picked.item;
          state.onStaticSelect?.(picked.item);
        }
      } else {
        const matched = staticImages.value.find(item => item.id === staticImageId.value);
        const item = matched ?? staticImages.value[0]!;
        state.staticImage.value = item;
        state.onStaticSelect?.(item);
      }
    }

    if (type === BackgroundType.COLOR && !isValidHexColor(state.color.value)) {
      state.color.value = DEFAULT_COLOR;
    }
  };

  const selectBackground = (id: number): void => {
    if (state.backgroundType.value === BackgroundType.IMAGE) {
      const item = staticImages.value.find(bg => bg.id === id);
      if (!item) return;
      state.staticImageRandom.value = false;
      state.staticImage.value = item;
      state.onStaticSelect?.(item);
      return;
    }

    const index = animations.value.findIndex(bg => bg.id === id);
    if (index < 0) return;

    state.animationRandom.value = false;
    state.animationImage.value = animations.value[index]!;
    state.onAnimationSelect?.(index);
    state.backgroundType.value = BackgroundType.ANIMATION;
  };

  const setColorBackground = (color: string = DEFAULT_COLOR): void => {
    state.color.value = color;
    state.backgroundType.value = BackgroundType.COLOR;
  };

  const setWallpaperDisplay = (display: WallpaperDisplay): void => {
    state.wallpaperDisplay.value = display;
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
    animations,
    staticImages,
    activeList,
    activeImage,
    hasBackgroundImage,
    isLoadingBackgrounds,
    backgroundType: state.backgroundType,
    isAnimationMode,
    isImageMode,
    isColorMode,
    isRandomMode,
    backgroundImage,
    backgroundColor,
    wallpaperDisplay: state.wallpaperDisplay,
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

export type BackgroundController = ReturnType<typeof createBackgroundController>;

function getBackgroundSnapshot(): BackgroundSnapshot {
  return {
    backgroundType: backgroundType.value,
    animationRandom: animationRandom.value,
    animationImage: background.value.image,
    staticImageRandom: staticImageRandom.value,
    staticImage: staticImage.value,
    wallpaperDisplay: wallpaperDisplay.value,
    color: background.value.color,
  };
}

export function useBackgroundDraft() {
  const committed = ref<BackgroundSnapshot>(getBackgroundSnapshot());
  const draftType = ref<BackgroundType>(committed.value.backgroundType);
  const draftAnimationRandom = ref<boolean>(committed.value.animationRandom);
  const draftAnimationImage = ref<BackgroundImage | null>(committed.value.animationImage);
  const draftStaticRandom = ref<boolean>(committed.value.staticImageRandom);
  const draftStaticImage = ref<BackgroundImage | null>(committed.value.staticImage);
  const draftDisplay = ref<WallpaperDisplay>(committed.value.wallpaperDisplay);
  const draftColor = ref<string>(committed.value.color);

  // Sync live animation updates unless user already changed animation in draft
  watch(
    () => background.value.image,
    loaded => {
      if (
        loaded &&
        loaded !== committed.value.animationImage &&
        draftAnimationImage.value?.id === committed.value.animationImage?.id
      ) {
        draftAnimationImage.value = loaded;
        committed.value = { ...committed.value, animationImage: loaded };
      }
    },
  );

  const controller = createBackgroundController({
    backgroundType: draftType,
    animationRandom: draftAnimationRandom,
    animationImage: draftAnimationImage,
    staticImageRandom: draftStaticRandom,
    staticImage: draftStaticImage,
    wallpaperDisplay: draftDisplay,
    color: draftColor,
  });

  const isDirty = computed(
    () =>
      draftType.value !== committed.value.backgroundType ||
      draftAnimationRandom.value !== committed.value.animationRandom ||
      (draftAnimationImage.value?.id ?? null) !== (committed.value.animationImage?.id ?? null) ||
      draftStaticRandom.value !== committed.value.staticImageRandom ||
      (draftStaticImage.value?.id ?? null) !== (committed.value.staticImage?.id ?? null) ||
      draftDisplay.value !== committed.value.wallpaperDisplay ||
      draftColor.value.toLowerCase() !== committed.value.color.toLowerCase(),
  );

  const commit = (): void => {
    backgroundType.value = draftType.value;
    animationRandom.value = draftAnimationRandom.value;
    staticImageRandom.value = draftStaticRandom.value;
    wallpaperDisplay.value = draftDisplay.value;
    background.value.color = isValidHexColor(draftColor.value) ? draftColor.value : DEFAULT_COLOR;

    if (draftAnimationImage.value) {
      const idx = animations.value.findIndex(bg => bg.id === draftAnimationImage.value?.id);
      background.value.image = draftAnimationImage.value;
      background.value.index = idx >= 0 ? idx : 0;
    }

    if (draftStaticImage.value) {
      staticImageId.value = draftStaticImage.value.id;
      staticImage.value = draftStaticImage.value;
    }

    committed.value = getBackgroundSnapshot();
  };

  return {
    ...controller,
    isDirty,
    commit,
  };
}

export function useBackgrounds() {
  const { execute: getBackgrounds } = useApi(backgroundApi.getBackgrounds);

  const liveAnimationImage = computed<BackgroundImage | null>({
    get: () => background.value.image,
    set: value => {
      background.value.image = value;
    },
  });

  const liveColor = computed<string>({
    get: () => background.value.color,
    set: value => {
      background.value.color = value;
    },
  });

  const controller = createBackgroundController({
    backgroundType,
    animationRandom,
    animationImage: liveAnimationImage,
    staticImageRandom,
    staticImage,
    wallpaperDisplay,
    color: liveColor,
    onAnimationSelect: index => {
      background.value.index = index;
    },
    onStaticSelect: item => {
      staticImageId.value = item.id;
    },
  });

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

  return {
    initBackground,
    background,
    ...controller,
  };
}
