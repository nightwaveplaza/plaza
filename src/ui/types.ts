import type { InjectionKey, Ref } from 'vue';

export interface UiIcon {
  src: string;
  srcset?: string;
}

export type UiIconResolver = (name: string) => UiIcon | undefined;

export type UiSpacing = 'none' | 'xs' | 'sm' | 'md';

export type UiResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface UiSelectOption<T extends string | number = string> {
  value: T;
  label: string;
}

export interface UiListBoxOption<T extends string | number = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface PlazaUiOptions {
  resolveIcon?: UiIconResolver;
}

export interface WinTabItem {
  name: string;
  label: string;
}

export interface WinTabsContext {
  activeTab: Ref<string | null>;
  equalHeight: Ref<boolean>;
  registerTab: (tab: WinTabItem) => void;
  updateTabLabel: (name: string, label: string) => void;
  unregisterTab: (name: string) => void;
}

export const UI_ICON_RESOLVER_KEY: InjectionKey<UiIconResolver> = Symbol('plaza-ui:icon-resolver');
export const WIN_TABS_KEY: InjectionKey<WinTabsContext> = Symbol('plaza-ui:tabs');
