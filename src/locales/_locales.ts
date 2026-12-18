import ca_ES from '@locales/ca-ES.json';
import de_DE from '@locales/de-DE.json';
import en_US from '@locales/en-US.json';
import es_ES from '@locales/es-ES.json';
import fr_FR from '@locales/fr-FR.json';
import it_IT from '@locales/it-IT.json';
import ja_JP from '@locales/ja-JP.json';
import ko_KR from '@locales/ko-KR.json';
import pt_BR from '@locales/pt-BR.json';
import ru_RU from '@locales/ru-RU.json';
import tr_TR from '@locales/tr-TR.json';
import uk_UA from '@locales/uk-UA.json';
import zh_CN from '@locales/zh-CN.json';
import zh_TW from '@locales/zh-TW.json';

interface JSONValue {
  [key: string]: string | JSONValue;
}

const locales = {
  'ca-ES': ca_ES,
  'de-DE': de_DE,
  'en-US': en_US,
  'es-ES': es_ES,
  'fr-FR': fr_FR,
  'it-IT': it_IT,
  'ja-JP': ja_JP,
  'ko-KR': ko_KR,
  'pt-BR': pt_BR,
  'ru-RU': ru_RU,
  'tr-TR': tr_TR,
  'uk-UA': uk_UA,
  'zh-CN': zh_CN,
  'zh-TW': zh_TW,
};

export type LocaleCode = keyof typeof locales;

export default locales as Record<LocaleCode, JSONValue>;
