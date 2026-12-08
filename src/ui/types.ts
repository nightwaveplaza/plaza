import type { InjectionKey } from 'vue';

export interface UiIcon {
  src: string;
  srcset?: string;
}

export type UiIconResolver = (name: string) => UiIcon | undefined;

export type UiSpacing = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export interface UiSelectOption<T extends string | number = string> {
  value: T;
  label: string;
}

export interface PlazaUiOptions {
  resolveIcon?: UiIconResolver;
}

export const UI_ICON_RESOLVER_KEY: InjectionKey<UiIconResolver> = Symbol('plaza-ui:icon-resolver');
