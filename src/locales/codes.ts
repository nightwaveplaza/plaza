export const LOCALE_CODES = [
  'ca-ES',
  'de-DE',
  'en-US',
  'es-ES',
  'fr-FR',
  'it-IT',
  'ja-JP',
  'ko-KR',
  'pt-BR',
  'ru-RU',
  'tr-TR',
  'uk-UA',
  'zh-CN',
  'zh-TW',
] as const;

export type LocaleCode = (typeof LOCALE_CODES)[number];
