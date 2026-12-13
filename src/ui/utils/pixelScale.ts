let initialized = false;
let currentDpr = 0;
let cleanupMedia: (() => void) | null = null;

function applyPixelScale(): void {
  const dpr = window.devicePixelRatio || 1;
  currentDpr = dpr;
  // Match browser border snapping: 1 device px for 1.0..1.75x, 2 device px for 2.0..2.75x
  const cssPx = Math.max(1, Math.floor(dpr)) / dpr;
  document.documentElement.style.setProperty('--ui-px', `${cssPx}px`);
}

function observeDprChange(): void {
  if (cleanupMedia) {
    cleanupMedia();
    cleanupMedia = null;
  }

  const dpr = window.devicePixelRatio || 1;
  const mq = window.matchMedia(`(resolution: ${dpr}dppx)`);

  const onChange = (): void => {
    applyPixelScale();
    observeDprChange();
  };

  if ('addEventListener' in mq) {
    mq.addEventListener('change', onChange);
    cleanupMedia = () => mq.removeEventListener('change', onChange);
  } else {
    const legacyMq = mq as MediaQueryList & {
      addListener: (listener: () => void) => void;
      removeListener: (listener: () => void) => void;
    };
    legacyMq.addListener(onChange);
    cleanupMedia = () => legacyMq.removeListener(onChange);
  }
}

export function initUiPixelScale(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  applyPixelScale();
  observeDprChange();

  window.addEventListener(
    'resize',
    () => {
      if ((window.devicePixelRatio || 1) !== currentDpr) {
        applyPixelScale();
        observeDprChange();
      }
    },
    { passive: true },
  );
}
