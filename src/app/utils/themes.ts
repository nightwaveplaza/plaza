export const THEMES = [
  { id: 'desert', label: 'Desert', metaColor: '#d5ccbb' },
  { id: 'lilac', label: 'Lilac', metaColor: '#aea8d9' },
  { id: 'contrast', label: 'High Contrast #1', metaColor: '#000000' },
  { id: 'contrast_2', label: 'High Contrast #2', metaColor: '#000000' },
  { id: 'contrast_w', label: 'High Contrast White', metaColor: '#ffffff' },
  { id: 'rainy', label: 'Rainy Day', metaColor: '#8098b0' },
  { id: 'rose', label: 'Rose', metaColor: '#cfafb7' },
  { id: 'slate', label: 'Slate', metaColor: '#9db9c8' },
  { id: 'spruce', label: 'Spruce', metaColor: '#a2c8a9' },
  { id: 'win98', label: 'Windows Standard', metaColor: '#c0c0c0' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: ThemeId = 'win98';

const themeById = new Map<string, (typeof THEMES)[number]>(THEMES.map(t => [t.id, t]));

export function getThemeAttr(theme: ThemeId | string): string {
  return `theme-${theme}`;
}

export function getThemeMetaColor(theme: ThemeId | string): string | undefined {
  return themeById.get(theme)?.metaColor;
}
