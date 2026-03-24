import fr from './fr.json';
import wo from './wo.json';
import type { Locale } from '../types';

const translations: Record<Locale, Record<string, string>> = { fr, wo };

export function translate(locale: Locale, key: string, params?: Record<string, string | number>): string {
  let text = translations[locale]?.[key] || translations.fr[key] || key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{{${k}}}`, String(v));
    });
  }
  return text;
}
