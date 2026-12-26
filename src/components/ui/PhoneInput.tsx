import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import type { Language } from '../../context/LanguageContext';

/** [ISO code, dialling code, number layout (# = digit), names in uz / ru / eng]. Central Asia and neighbours first. */
const RAW: [string, string, string, string, string, string][] = [
  ['UZ', '998', '## ###-##-##', "O'zbekiston", 'Узбекистан', 'Uzbekistan'],
  ['KZ', '7', '### ###-##-##', "Qozog'iston", 'Казахстан', 'Kazakhstan'],
  ['KG', '996', '### ###-###', "Qirg'iziston", 'Кыргызстан', 'Kyrgyzstan'],
  ['TJ', '992', '## ###-####', 'Tojikiston', 'Таджикистан', 'Tajikistan'],
  ['TM', '993', '## ##-##-##', 'Turkmaniston', 'Туркменистан', 'Turkmenistan'],
  ['RU', '7', '### ###-##-##', 'Rossiya', 'Россия', 'Russia'],
  ['AF', '93', '## ###-####', "Afg'oniston", 'Афганистан', 'Afghanistan'],
  ['AZ', '994', '## ###-##-##', 'Ozarbayjon', 'Азербайджан', 'Azerbaijan'],
  ['AM', '374', '## ###-###', 'Armaniston', 'Армения', 'Armenia'],
  ['GE', '995', '### ##-##-##', 'Gruziya', 'Грузия', 'Georgia'],
  ['BY', '375', '## ###-##-##', 'Belarus', 'Беларусь', 'Belarus'],
  ['UA', '380', '## ###-##-##', 'Ukraina', 'Украина', 'Ukraine'],
  ['TR', '90', '### ###-##-##', 'Turkiya', 'Турция', 'Türkiye'],
  ['AE', '971', '## ###-####', 'BAA', 'ОАЭ', 'UAE'],
  ['SA', '966', '## ###-####', 'Saudiya Arabistoni', 'Саудовская Аравия', 'Saudi Arabia'],
  ['QA', '974', '#### ####', 'Qatar', 'Катар', 'Qatar'],
  ['IR', '98', '### ###-####', 'Eron', 'Иран', 'Iran'],
  ['PK', '92', '### #######', 'Pokiston', 'Пакистан', 'Pakistan'],
  ['IN', '91', '#####-#####', 'Hindiston', 'Индия', 'India'],
  ['CN', '86', '### ####-####', 'Xitoy', 'Китай', 'China'],
  ['KR', '82', '##-####-####', 'Janubiy Koreya', 'Южная Корея', 'South Korea'],
  ['JP', '81', '##-####-####', 'Yaponiya', 'Япония', 'Japan'],
  ['DE', '49', '#### ########', 'Germaniya', 'Германия', 'Germany'],
  ['GB', '44', '#### ######', 'Buyuk Britaniya', 'Великобритания', 'United Kingdom'],
  ['FR', '33', '# ## ## ## ##', 'Fransiya', 'Франция', 'France'],
  ['IT', '39', '### ### ####', 'Italiya', 'Италия', 'Italy'],
  ['PL', '48', '### ###-###', 'Polsha', 'Польша', 'Poland'],
  ['LT', '370', '### #####', 'Litva', 'Литва', 'Lithuania'],
  ['LV', '371', '## ### ###', 'Latviya', 'Латвия', 'Latvia'],
  ['US', '1', '(###) ###-####', 'AQSH', 'США', 'United States'],
  ['CA', '1', '(###) ###-####', 'Kanada', 'Канада', 'Canada'],
];

export interface Country { iso: string; dial: string; mask: string; names: Record<Language, string>; digits: number }

export const COUNTRIES: Country[] = RAW.map(([iso, dial, mask, uz, ru, eng]) => ({
  iso, dial, mask, names: { uz, ru, eng }, digits: (mask.match(/#/g) || []).length,
}));

const byIso = (iso: string) => COUNTRIES.find((c) => c.iso === iso);
export const countryOrDefault = (iso: string | null | undefined) => byIso(String(iso || '').toUpperCase()) ?? byIso('UZ')!;

const flag = (iso: string) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));

/** Puts digits into the layout, stopping at the last digit typed (no dangling dashes). */
export function formatDigits(digits: string, mask: string): string {
  let out = '';
  let i = 0;
  for (const ch of mask) {
    if (i >= digits.length) break;
    if (ch === '#') out += digits[i++];
    else out += ch;
  }
  return out;
}

/** "+7…": pick Kazakhstan for numbers starting 6/7, Russia otherwise. Longest code wins (998 before 9…). */
function countryFromInternational(allDigits: string, current: Country): { country: Country; rest: string } | null {
  const matches = COUNTRIES.filter((c) => allDigits.startsWith(c.dial)).sort((a, b) => b.dial.length - a.dial.length);
  if (!matches.length) return null;
  const dial = matches[0].dial;
  const rest = allDigits.slice(dial.length);
  let country = matches.find((c) => c.iso === current.iso) ?? matches[0];
  if (dial === '7') country = /^[67]/.test(rest) ? byIso('KZ')! : byIso('RU')!;
  return { country, rest };
}

const TEXT: Record<Language, { search: string; none: string; complete: string }> = {
  uz: { search: 'Mamlakatni qidirish', none: 'Topilmadi', complete: "Raqamni to'liq kiriting" },
  ru: { search: 'Поиск страны', none: 'Ничего не найдено', complete: 'Введите номер полностью' },
  eng: { search: 'Search country', none: 'No match', complete: 'Enter the full number' },
};

export const phoneIncompleteText = (lang: Language) => TEXT[lang].complete;

// Countries where local numbers vary in length; anything from 7 digits counts as complete.
const VARIABLE_LENGTH = new Set(["DE", "GB", "IT", "PK", "AT"]);
export const isPhoneComplete = (c: Country, digits: string) =>
  VARIABLE_LENGTH.has(c.iso) ? digits.length >= 7 : digits.length === c.digits;

interface Props {
  language: Language;
  country: Country;
  digits: string;
  onChange: (country: Country, digits: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  invalid?: boolean;
  inputClassName: string;
}

/** Phone field with a country picker. The number formats itself as it is typed or pasted (also "+998 …" pasted whole). */
export const PhoneInput: React.FC<Props> = ({ language, country, digits, onChange, onBlur, placeholder, invalid, inputClassName }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const refocus = useRef(false);
  // While someone types "+…" by hand, show what they typed until the country code is recognised.
  const [draft, setDraft] = useState<string | null>(null);
  const display = draft ?? formatDigits(digits, country.mask);

  useEffect(() => {
    if (!open && refocus.current) {
      refocus.current = false;
      inputRef.current?.focus();
    }
  }, [open]);
  const t = TEXT[language];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); inputRef.current?.focus(); } };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    setTimeout(() => searchRef.current?.focus(), 0);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.dial.startsWith(q) || c.iso.toLowerCase() === q || Object.values(c.names).some((n) => n.toLowerCase().includes(q)));
  }, [query]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    let all = raw.replace(/\D/g, '');
    // Deleting a dash or space should delete the digit before it, not get stuck.
    if (raw.length < display.length && all === digits) all = all.slice(0, -1);
    if (raw.trim().startsWith('+')) {
      const found = countryFromInternational(all, country);
      if (found && found.rest.length > 0) {
        setDraft(null);
        return onChange(found.country, found.rest.slice(0, found.country.digits));
      }
      setDraft('+' + all.slice(0, 4));
      return;
    }
    setDraft(null);
    if (all.length > country.digits && all.startsWith(country.dial)) {
      const found = countryFromInternational(all, country);
      if (found) return onChange(found.country, found.rest.slice(0, found.country.digits));
    }
    onChange(country, all.slice(0, country.digits));
  };

  const pick = (c: Country) => {
    setDraft(null);
    onChange(c, digits.slice(0, c.digits));
    refocus.current = true;
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className={`flex items-stretch ${inputClassName} !p-0 ${invalid ? '!border-red-400' : ''} focus-within:border-[#E88029] focus-within:bg-white`}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={country.names[language]}
          className="flex shrink-0 items-center gap-1.5 rounded-l-lg border-r border-neutral-200 pl-3 pr-2 text-sm text-[#1B1D20] hover:bg-neutral-100"
        >
          <span className="text-base leading-none">{flag(country.iso)}</span>
          <span className="tabular-nums">+{country.dial}</span>
          <ChevronDown size={14} className={`text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <input
          ref={inputRef}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={display}
          onChange={handleInput}
          onBlur={onBlur}
          placeholder={placeholder ?? country.mask.replace(/#/g, '0')}
          aria-invalid={invalid || undefined}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm tabular-nums tracking-wide text-[#1B1D20] placeholder-neutral-400 outline-none"
        />
      </div>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-full max-w-[340px] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
          <div className="flex items-center gap-2 border-b border-neutral-100 px-3">
            <Search size={15} className="text-neutral-400" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (list[0]) pick(list[0]); } }}
              placeholder={t.search}
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto py-1">
            {list.length === 0 && <li className="px-4 py-3 text-sm text-neutral-400">{t.none}</li>}
            {list.map((c) => (
              <li key={c.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.iso === country.iso}
                  onClick={() => pick(c)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-neutral-50 ${c.iso === country.iso ? 'bg-[#FFF4EA]' : ''}`}
                >
                  <span className="text-base leading-none">{flag(c.iso)}</span>
                  <span className="flex-1 text-[#1B1D20]">{c.names[language]}</span>
                  <span className="tabular-nums text-neutral-400">+{c.dial}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
