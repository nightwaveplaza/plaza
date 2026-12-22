import { computed, ref, watch } from 'vue';
import { type BackgroundImage, BackgroundType, WallpaperDisplay } from '@app/types';
import { useLocalStorage } from '@vueuse/core';
import { backgroundApi } from '@app/api/background.api.ts';
import { buildBackgroundStyle } from '@app/utils/helpers.ts';
import { DEFAULT_BACKGROUND_COLOR, expandHex6, isValidHexColor } from '@app/utils/color.ts';

export interface Background {
  image: BackgroundImage | null;
  color: string;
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

const background = useLocalStorage<Background>('background', {
  image: null,
  color: DEFAULT_BACKGROUND_COLOR,
});
const backgroundType = useLocalStorage<BackgroundType>(
  'background_type',
  BackgroundType.ANIMATION,
);
const animationRandom = useLocalStorage<boolean>('background_animation_random', true);
const staticImageFilename = useLocalStorage<string>(
  'background_static_file',
  builtInPictures[0]?.filename ?? '',
);
const staticImage = ref<BackgroundImage | null>(null);
const staticImageRandom = useLocalStorage<boolean>('background_static_random', true);
const wallpaperDisplay = useLocalStorage<WallpaperDisplay>(
  'background_wallpaper_display',
  WallpaperDisplay.TILE,
);

// Avoid flashing the previous session's animation when random mode picks a new one on startup
const activeAnimation = ref<BackgroundImage | null>(
  animationRandom.value ? null : background.value.image,
);
const animations = ref<BackgroundImage[]>([]);
const isLoadingBackgrounds = ref(false);
let initPromise: Promise<void> | null = null;

function pickRandomItem(list: BackgroundImage[], currentId?: number): BackgroundImage | null {
  if (list.length === 0) return null;
  if (list.length === 1) return list[0]!;

  const candidates = list.filter(item => item.id !== currentId);
  const pool = candidates.length > 0 ? candidates : list;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] ?? null;
}

function resolveItemFromList(
  list: BackgroundImage[],
  isRandom: boolean,
  matcher: (item: BackgroundImage) => boolean,
): BackgroundImage | null {
  if (list.length === 0) return null;
  if (isRandom) {
    return pickRandomItem(list);
  }
  return list.find(matcher) ?? list[0] ?? null;
}

function reconcileStaticImages(): void {
  staticImage.value = resolveItemFromList(
    builtInPictures,
    staticImageRandom.value,
    item => item.filename === staticImageFilename.value,
  );
}

function reconcileAnimations(): void {
  const list = animations.value;
  if (list.length === 0) return;

  const currentId = background.value.image?.id;
  const resolved = resolveItemFromList(
    list,
    animationRandom.value,
    item => currentId !== undefined && item.id === currentId,
  );
  activeAnimation.value = resolved;
  background.value.image = resolved;
}

// Refresh persisted picture URLs against current bundle assets on startup
reconcileStaticImages();

async function initBackground(force = false): Promise<void> {
  if (!force && backgroundType.value !== BackgroundType.ANIMATION) return;
  if (animations.value.length > 0) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    isLoadingBackgrounds.value = true;
    try {
      const res = await backgroundApi.getBackgrounds();
      animations.value = res.data;
      reconcileAnimations();
    } catch {
      console.error('Failed to get backgrounds from background api');
      if (!activeAnimation.value && background.value.image) {
        activeAnimation.value = background.value.image;
      }
      initPromise = null;
    } finally {
      isLoadingBackgrounds.value = false;
    }
  })();

  return initPromise;
}

const liveIsAnimationMode = computed(() => backgroundType.value === BackgroundType.ANIMATION);
const liveIsImageMode = computed(() => backgroundType.value === BackgroundType.IMAGE);

const liveActiveImage = computed<BackgroundImage | null>(() =>
  liveIsAnimationMode.value
    ? activeAnimation.value
    : liveIsImageMode.value
      ? staticImage.value
      : null,
);

const liveHasBackgroundImage = computed(() => Boolean(liveActiveImage.value));

const liveActiveWallpaperDisplay = computed<WallpaperDisplay | undefined>(() =>
  liveIsImageMode.value && liveActiveImage.value ? wallpaperDisplay.value : undefined,
);

const liveDesktopBackgroundStyle = computed(() =>
  buildBackgroundStyle(
    background.value.color,
    liveActiveImage.value?.src,
    liveActiveWallpaperDisplay.value,
  ),
);

export function useBackgrounds() {
  return {
    initBackground,
    backgroundType,
    activeImage: liveActiveImage,
    hasBackgroundImage: liveHasBackgroundImage,
    isAnimationMode: liveIsAnimationMode,
    desktopBackgroundStyle: liveDesktopBackgroundStyle,
  };
}

function getBackgroundSnapshot(): BackgroundSnapshot {
  return {
    backgroundType: backgroundType.value,
    animationRandom: animationRandom.value,
    animationImage: activeAnimation.value,
    staticImageRandom: staticImageRandom.value,
    staticImage: staticImage.value,
    wallpaperDisplay: wallpaperDisplay.value,
    color: background.value.color,
  };
}

export function useBackgroundDraft() {
  if (animations.value.length === 0) {
    void initBackground(true);
  }

  const committed = ref<BackgroundSnapshot>(getBackgroundSnapshot());
  const draftType = ref<BackgroundType>(committed.value.backgroundType);
  const draftAnimationRandom = ref<boolean>(committed.value.animationRandom);
  const draftAnimationImage = ref<BackgroundImage | null>(committed.value.animationImage);
  const draftStaticRandom = ref<boolean>(committed.value.staticImageRandom);
  const draftStaticImage = ref<BackgroundImage | null>(committed.value.staticImage);
  const draftDisplay = ref<WallpaperDisplay>(committed.value.wallpaperDisplay);
  const draftColor = ref<string>(committed.value.color);

  // Sync live animation updates unless user already changed animation in draft
  watch(activeAnimation, loaded => {
    if (
      loaded &&
      loaded !== committed.value.animationImage &&
      draftAnimationImage.value?.id === committed.value.animationImage?.id
    ) {
      draftAnimationImage.value = loaded;
      committed.value = { ...committed.value, animationImage: loaded };
    }
  });

  const isAnimationMode = computed(() => draftType.value === BackgroundType.ANIMATION);
  const isImageMode = computed(() => draftType.value === BackgroundType.IMAGE);
  const isColorMode = computed(() => draftType.value === BackgroundType.COLOR);
  const isRandomMode = computed(() =>
    isAnimationMode.value
      ? draftAnimationRandom.value
      : isImageMode.value
        ? draftStaticRandom.value
        : false,
  );

  const activeList = computed<BackgroundImage[]>(() =>
    isImageMode.value ? builtInPictures : animations.value,
  );

  const activeImage = computed<BackgroundImage | null>(() =>
    isAnimationMode.value
      ? draftAnimationImage.value
      : isImageMode.value
        ? draftStaticImage.value
        : null,
  );

  const previewImageUrl = computed(() => activeImage.value?.src_sm || activeImage.value?.src);
  const backgroundColor = computed(() => draftColor.value);

  const activeWallpaperDisplay = computed<WallpaperDisplay | undefined>(() =>
    isImageMode.value && activeImage.value ? draftDisplay.value : undefined,
  );

  const setRandomBackground = (type?: BackgroundType): void => {
    const target =
      type && type !== BackgroundType.COLOR
        ? type
        : isImageMode.value
          ? BackgroundType.IMAGE
          : BackgroundType.ANIMATION;

    draftType.value = target;

    if (target === BackgroundType.IMAGE) {
      draftStaticRandom.value = true;
      const picked = pickRandomItem(builtInPictures, draftStaticImage.value?.id);
      if (picked) {
        draftStaticImage.value = picked;
      }
      return;
    }

    draftAnimationRandom.value = true;
    const picked = pickRandomItem(animations.value, draftAnimationImage.value?.id);
    if (picked) {
      draftAnimationImage.value = picked;
    }
  };

  const setBackgroundType = (type: BackgroundType): void => {
    draftType.value = type;

    if (type === BackgroundType.ANIMATION && !draftAnimationImage.value) {
      draftAnimationImage.value = resolveItemFromList(
        animations.value,
        draftAnimationRandom.value,
        () => false,
      );
    }

    if (type === BackgroundType.IMAGE && !draftStaticImage.value) {
      draftStaticImage.value = resolveItemFromList(
        builtInPictures,
        draftStaticRandom.value,
        item => item.filename === staticImageFilename.value,
      );
    }

    if (type === BackgroundType.COLOR && !isValidHexColor(draftColor.value)) {
      draftColor.value = DEFAULT_BACKGROUND_COLOR;
    }
  };

  const selectBackground = (id: number): void => {
    if (draftType.value === BackgroundType.IMAGE) {
      const item = builtInPictures.find(bg => bg.id === id);
      if (!item) return;
      draftStaticRandom.value = false;
      draftStaticImage.value = item;
      return;
    }

    const item = animations.value.find(bg => bg.id === id);
    if (!item) return;

    draftAnimationRandom.value = false;
    draftAnimationImage.value = item;
    draftType.value = BackgroundType.ANIMATION;
  };

  const setColorBackground = (color: string = DEFAULT_BACKGROUND_COLOR): void => {
    draftColor.value = color;
    draftType.value = BackgroundType.COLOR;
  };

  const setWallpaperDisplay = (display: WallpaperDisplay): void => {
    draftDisplay.value = display;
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

  const isDirty = computed(() => {
    if (draftType.value !== committed.value.backgroundType) {
      return true;
    }

    if (draftType.value === BackgroundType.ANIMATION) {
      return (
        draftAnimationRandom.value !== committed.value.animationRandom ||
        (draftAnimationImage.value?.id ?? null) !== (committed.value.animationImage?.id ?? null)
      );
    }

    if (draftType.value === BackgroundType.IMAGE) {
      return (
        draftStaticRandom.value !== committed.value.staticImageRandom ||
        (draftStaticImage.value?.filename ?? null) !==
          (committed.value.staticImage?.filename ?? null) ||
        draftDisplay.value !== committed.value.wallpaperDisplay
      );
    }

    return expandHex6(draftColor.value) !== expandHex6(committed.value.color);
  });

  const commit = (): void => {
    backgroundType.value = draftType.value;
    animationRandom.value = draftAnimationRandom.value;
    staticImageRandom.value = draftStaticRandom.value;
    wallpaperDisplay.value = draftDisplay.value;
    background.value.color = isValidHexColor(draftColor.value)
      ? expandHex6(draftColor.value)
      : DEFAULT_BACKGROUND_COLOR;

    if (draftAnimationImage.value) {
      activeAnimation.value = draftAnimationImage.value;
      background.value.image = draftAnimationImage.value;
    }

    if (draftStaticImage.value) {
      staticImageFilename.value = draftStaticImage.value.filename;
      staticImage.value = draftStaticImage.value;
    }

    committed.value = getBackgroundSnapshot();
  };

  return {
    activeList,
    activeImage,
    previewImageUrl,
    isLoadingBackgrounds,
    backgroundType: draftType,
    isAnimationMode,
    isImageMode,
    isColorMode,
    isRandomMode,
    backgroundColor,
    wallpaperDisplay: draftDisplay,
    activeWallpaperDisplay,
    setBackgroundType,
    setWallpaperDisplay,
    selectBackground,
    stepBackground,
    setRandomBackground,
    setColorBackground,
    isDirty,
    commit,
  };
}

export type BackgroundDraft = ReturnType<typeof useBackgroundDraft>;
