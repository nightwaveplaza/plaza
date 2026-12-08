import type { App, Plugin } from 'vue';
import { UI_ICON_RESOLVER_KEY, type PlazaUiOptions } from '@ui/types.ts';

export type {
  PlazaUiOptions,
  UiIcon,
  UiIconResolver,
  UiSelectOption,
  UiSpacing,
} from '@ui/types.ts';
export { UI_ICON_RESOLVER_KEY } from '@ui/types.ts';

export const plazaUi: Plugin<[PlazaUiOptions?]> = {
  install(app: App, options?: PlazaUiOptions): void {
    if (options?.resolveIcon) {
      app.provide(UI_ICON_RESOLVER_KEY, options.resolveIcon);
    }
  },
};

export default plazaUi;
