import { createI18n } from 'vue-i18n';
import {
  enUSMessages,
  isLocaleCode,
  loadLocaleMessages,
  type JSONValue,
  type LocaleCode,
} from '@locales/_locales.ts';

const loadedLocales = new Set<LocaleCode>(['en-US']);
const inFlightLoads = new Map<LocaleCode, Promise<JSONValue>>();
let activeRequestId = 0;

export const i18n = createI18n({
  legacy: false,
  locale: 'en-US',
  fallbackLocale: 'en-US',
  messages: {
    'en-US': enUSMessages,
  } as Record<LocaleCode, JSONValue>,

  postTranslation: (value, key) => {
    if (value === '') {
      const parts = key.split('.');
      let message: unknown = enUSMessages;

      for (const part of parts) {
        if (message && typeof message === 'object' && part in message) {
          message = (message as Record<string, unknown>)[part];
        } else {
          return value;
        }
      }

      return typeof message === 'string' ? message : value;
    }

    return value;
  },
});

export async function loadLocale(code: string): Promise<void> {
  const target: LocaleCode = isLocaleCode(code) ? code : 'en-US';
  const requestId = ++activeRequestId;

  if (!loadedLocales.has(target)) {
    let pending = inFlightLoads.get(target);
    if (!pending) {
      pending = loadLocaleMessages(target)
        .then(messages => {
          i18n.global.setLocaleMessage(target, messages);
          loadedLocales.add(target);
          return messages;
        })
        .finally(() => {
          inFlightLoads.delete(target);
        });
      inFlightLoads.set(target, pending);
    }
    await pending;
  }

  if (requestId === activeRequestId) {
    i18n.global.locale.value = target;
  }
}
