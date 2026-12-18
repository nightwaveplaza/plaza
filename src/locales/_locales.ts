import en_US from '@locales/en-US.json';
import rawLocaleMeta from 'virtual:locale-meta';
import { LOCALE_CODES, type LocaleCode } from '@locales/codes.ts';

export { LOCALE_CODES, type LocaleCode };

export interface JSONValue {
  [key: string]: string | JSONValue;
}

export interface LocaleMeta {
  name: string;
  authorName: string;
  authorLink: string;
}

const LOCALE_CODE_SET = new Set<string>(LOCALE_CODES);

export function isLocaleCode(code: string): code is LocaleCode {
  return LOCALE_CODE_SET.has(code);
}

export const enUSMessages = en_US as unknown as JSONValue;
export const localeMeta = rawLocaleMeta as Record<LocaleCode, LocaleMeta>;

const localeLoaders: Record<Exclude<LocaleCode, 'en-US'>, () => Promise<{ default: unknown }>> = {
  'ca-ES': () => import('@locales/ca-ES.json'),
  'de-DE': () => import('@locales/de-DE.json'),
  'es-ES': () => import('@locales/es-ES.json'),
  'fr-FR': () => import('@locales/fr-FR.json'),
  'it-IT': () => import('@locales/it-IT.json'),
  'ja-JP': () => import('@locales/ja-JP.json'),
  'ko-KR': () => import('@locales/ko-KR.json'),
  'pt-BR': () => import('@locales/pt-BR.json'),
  'ru-RU': () => import('@locales/ru-RU.json'),
  'tr-TR': () => import('@locales/tr-TR.json'),
  'uk-UA': () => import('@locales/uk-UA.json'),
  'zh-CN': () => import('@locales/zh-CN.json'),
  'zh-TW': () => import('@locales/zh-TW.json'),
};

export async function loadLocaleMessages(code: LocaleCode): Promise<JSONValue> {
  if (code === 'en-US') {
    return enUSMessages;
  }

  const mod = await localeLoaders[code]();
  return mod.default as JSONValue;
}
