import es from '../i18n/es.json';
import en from '../i18n/en.json';

export type Lang = 'es' | 'en';

const dictionaries: Record<Lang, any> = { es, en };

export function t(key: string, lang: Lang = 'es'): string {
  const parts = key.split('.');
  let cur: any = dictionaries[lang] ?? dictionaries.es;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in cur) cur = cur[p];
    else { cur = undefined; break; }
  }
  if (typeof cur !== 'string') {
    // fallback to es
    let fb: any = dictionaries.es;
    for (const p of parts) {
      if (fb && typeof fb === 'object' && p in fb) fb = fb[p];
      else { fb = undefined; break; }
    }
    if (typeof fb === 'string') {
      console.warn('[i18n] Missing translation:', key, 'for', lang);
      return fb;
    }
    console.warn('[i18n] Missing key:', key);
    return key;
  }
  return cur;
}

export function getLang(): Lang {
  if (typeof window === 'undefined') return 'es';
  const stored = localStorage.getItem('lang');
  return stored === 'en' ? 'en' : 'es';
}

export function applyLang(lang: Lang) {
  document.documentElement.setAttribute('lang', lang);
  try { localStorage.setItem('lang', lang); } catch (e) {}
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, lang);
  });
}
