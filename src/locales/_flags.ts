import { BR, DE, US, RU, ES, IT, JP, KR, TW, TR, UA, FR, CN } from 'country-flag-icons/string/3x2';
import CA from '@locales/flags/catalonia.ts';
import type { LocaleCode } from '@locales/_locales.ts';

const flags: Record<LocaleCode, string> = {
  'ca-ES': CA,
  'de-DE': DE,
  'en-US': US,
  'es-ES': ES,
  'fr-FR': FR,
  'pt-BR': BR,
  'it-IT': IT,
  'ja-JP': JP,
  'ko-KR': KR,
  'ru-RU': RU,
  'tr-TR': TR,
  'uk-UA': UA,
  'zh-CN': CN,
  'zh-TW': TW,
};

export default flags;
