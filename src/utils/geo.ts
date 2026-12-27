import type { Language } from '../context/LanguageContext';

const BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'https://api.ekeler.uz';

/** Time zone → country, for a first guess before the server answers (and if it can't be reached). */
const TZ_COUNTRY: Record<string, string> = {
  'Asia/Tashkent': 'UZ', 'Asia/Samarkand': 'UZ',
  'Asia/Almaty': 'KZ', 'Asia/Qostanay': 'KZ', 'Asia/Aqtobe': 'KZ', 'Asia/Aqtau': 'KZ', 'Asia/Atyrau': 'KZ', 'Asia/Oral': 'KZ', 'Asia/Qyzylorda': 'KZ',
  'Asia/Bishkek': 'KG', 'Asia/Dushanbe': 'TJ', 'Asia/Ashgabat': 'TM', 'Asia/Kabul': 'AF',
  'Asia/Baku': 'AZ', 'Asia/Yerevan': 'AM', 'Asia/Tbilisi': 'GE', 'Europe/Minsk': 'BY', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU', 'Europe/Samara': 'RU', 'Europe/Volgograd': 'RU', 'Europe/Kaliningrad': 'RU', 'Asia/Yekaterinburg': 'RU',
  'Asia/Omsk': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Krasnoyarsk': 'RU', 'Asia/Irkutsk': 'RU', 'Asia/Vladivostok': 'RU',
  'Europe/Istanbul': 'TR', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Tehran': 'IR', 'Asia/Karachi': 'PK',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Shanghai': 'CN', 'Asia/Urumqi': 'CN', 'Asia/Seoul': 'KR', 'Asia/Tokyo': 'JP',
  'Europe/Berlin': 'DE', 'Europe/London': 'GB', 'Europe/Paris': 'FR', 'Europe/Rome': 'IT', 'Europe/Warsaw': 'PL',
  'Europe/Vilnius': 'LT', 'Europe/Riga': 'LV', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
};

/** Search engines must keep seeing the Uzbek site, whatever country they crawl from. */
export const isBot = () => typeof navigator !== 'undefined' && /bot|crawl|spider|slurp|yandex|lighthouse|headless/i.test(navigator.userAgent);

export function guessCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
    if (tz.startsWith('America/')) return 'US';
  } catch { /* ignore */ }
  const region = (typeof navigator !== 'undefined' ? navigator.language : '').split('-')[1];
  return region && /^[A-Z]{2}$/i.test(region) ? region.toUpperCase() : 'UZ';
}

let pending: Promise<string> | null = null;

/** The visitor's country from Cloudflare (by IP), falling back to the time-zone guess. Asked once per visit. */
export function visitorCountry(): Promise<string> {
  if (pending) return pending;
  pending = (async () => {
    // The edge worker writes the visitor's country into the page; no request needed then.
    const fromPage = document.querySelector<HTMLMetaElement>('meta[name="ekeler-country"]')?.content;
    if (fromPage && /^[A-Z]{2}$/.test(fromPage) && fromPage !== 'XX' && fromPage !== 'T1') return fromPage;
    try {
      const cached = sessionStorage.getItem('ekeler_country');
      if (cached) return cached;
    } catch { /* ignore */ }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(`${BACKEND}/api/v1/geo`, { signal: ctrl.signal });
      clearTimeout(timer);
      const { country } = (await res.json()) as { country?: string };
      if (country && /^[A-Z]{2}$/.test(country) && country !== 'XX' && country !== 'T1') {
        try { sessionStorage.setItem('ekeler_country', country); } catch { /* ignore */ }
        return country;
      }
    } catch { /* fall through */ }
    return guessCountry();
  })();
  return pending;
}

const RUSSIAN_SPEAKING = new Set(['RU', 'KZ', 'KG', 'TJ', 'TM', 'BY', 'UA', 'AZ', 'AM', 'GE', 'MD']);

/** Site language for a visitor: Uzbek in Uzbekistan (Russian if their browser is Russian), Russian across the CIS, English elsewhere. */
export function languageForCountry(country: string): Language {
  const browser = (typeof navigator !== 'undefined' ? navigator.languages?.[0] || navigator.language : '').toLowerCase();
  if (country === 'UZ') return browser.startsWith('ru') ? 'ru' : 'uz';
  if (RUSSIAN_SPEAKING.has(country)) return 'ru';
  if (browser.startsWith('uz')) return 'uz';
  if (browser.startsWith('ru')) return 'ru';
  return 'eng';
}
