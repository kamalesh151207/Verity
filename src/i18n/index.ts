import { SupportedLanguage } from '../types';
import { TranslationDictionary } from './types';
import { en } from './locales/en';
import { ta } from './locales/ta';
import { hi } from './locales/hi';

export * from './types';

export const translations: Record<SupportedLanguage, TranslationDictionary> = {
  'en-IN': en,
  'ta-IN': ta,
  'hi-IN': hi
};

/**
 * Type-safe path accessor helper with safe fallback.
 * If key does not exist in requested language, falls back to English.
 * Never outputs raw undefined or crashes.
 */
export function t(
  lang: SupportedLanguage,
  keyPath: string,
  params?: Record<string, string | number>
): string {
  const currentDict = translations[lang] || en;
  const keys = keyPath.split('.');

  let result: any = currentDict;
  for (const k of keys) {
    if (result && typeof result === 'object' && k in result) {
      result = result[k];
    } else {
      // Fallback to English
      let fallbackResult: any = en;
      for (const fk of keys) {
        if (fallbackResult && typeof fallbackResult === 'object' && fk in fallbackResult) {
          fallbackResult = fallbackResult[fk];
        } else {
          fallbackResult = null;
          break;
        }
      }
      result = fallbackResult || keyPath;
      break;
    }
  }

  if (typeof result !== 'string') {
    return keyPath;
  }

  // Replace {paramName} with params[paramName]
  if (params) {
    return result.replace(/\{(\w+)\}/g, (_, match) => {
      return params[match] !== undefined ? String(params[match]) : `{${match}}`;
    });
  }

  return result;
}

/**
 * Format currency in Indian numbering format with rupee symbol.
 */
export function formatCurrency(amount: number): string {
  try {
    return `₹${amount.toLocaleString('en-IN')}`;
  } catch (e) {
    return `₹${amount}`;
  }
}

/**
 * Format date/time with locale support.
 */
export function formatDateTime(
  isoDateStr: string,
  lang: SupportedLanguage = 'en-IN',
  includeTime = true
): string {
  try {
    const d = new Date(isoDateStr);
    const localeCode = lang === 'ta-IN' ? 'ta-IN' : lang === 'hi-IN' ? 'hi-IN' : 'en-IN';

    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {})
    };

    return d.toLocaleDateString(localeCode, options);
  } catch (e) {
    return isoDateStr;
  }
}
