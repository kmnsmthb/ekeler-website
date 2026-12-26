import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Phone, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import PhoneInput, { countryOrDefault, formatDigits, isPhoneComplete, phoneIncompleteText, type Country } from '../ui/PhoneInput';
import { guessCountry, visitorCountry } from '../../utils/geo';

// Where the contact form is sent (set VITE_CONTACT_URL, e.g. https://api.ekeler.uz/api/telegram).
const CONTACT_URL = import.meta.env.VITE_CONTACT_URL ?? '/api/telegram';
const SALES_PHONE = '+998908088789';
const SALES_PHONE_LABEL = '+998 90 808-87-89';

const LABELS = {
  ru: {
    firstName: 'Имя',
    lastName: 'Фамилия',
    company: 'Компания',
    phone: 'Телефон',
    description: 'Сообщение',
    submit: 'Отправить',
    sending: 'Отправка…',
    error: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
    required: 'Обязательное поле',
    thanks: (name: string) => `Спасибо, ${name}!`,
    received: 'Заявка принята. Наш менеджер скоро перезвонит вам на номер',
    nextTitle: 'Что будет дальше',
    steps: ['Уточним размеры, количество и сроки', 'Отправим цену и срок изготовления', 'При желании — пришлём образец'],
    callNow: 'Позвонить сейчас',
    products: 'Смотреть продукцию',
    another: 'Отправить ещё одну заявку',
  },
  uz: {
    firstName: 'Ism',
    lastName: 'Familiya',
    company: 'Kompaniya',
    phone: 'Telefon',
    description: 'Xabar',
    submit: 'Yuborish',
    sending: 'Yuborilmoqda…',
    error: "Yuborib bo'lmadi. Qayta urinib ko'ring yoki bizga qo'ng'iroq qiling.",
    required: 'Majburiy maydon',
    thanks: (name: string) => `Rahmat, ${name}!`,
    received: "So'rovingiz qabul qilindi. Menejerimiz tez orada qo'ng'iroq qiladi:",
    nextTitle: 'Keyingi qadamlar',
    steps: ["O'lcham, miqdor va muddatni aniqlaymiz", 'Narx va tayyor bo‘lish muddatini yuboramiz', 'Xohlasangiz, namuna yuboramiz'],
    callNow: "Hozir qo'ng'iroq qilish",
    products: "Mahsulotlarni ko'rish",
    another: "Yana so'rov yuborish",
  },
  eng: {
    firstName: 'First name',
    lastName: 'Last name',
    company: 'Company',
    phone: 'Phone',
    description: 'Message',
    submit: 'Send',
    sending: 'Sending…',
    error: 'We could not send it. Please try again or give us a call.',
    required: 'Required field',
    thanks: (name: string) => `Thank you, ${name}!`,
    received: "We've got your request. Our manager will call you shortly at",
    nextTitle: 'What happens next',
    steps: ['We confirm sizes, quantity and timing', 'We send you the price and lead time', 'If you like, we send a sample'],
    callNow: 'Call us now',
    products: 'Browse products',
    another: 'Send another request',
  },
};

interface FormState {
  firstName: string;
  lastName: string;
  company: string;
  description: string;
}

const EMPTY: FormState = { firstName: '', lastName: '', company: '', description: '' };

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-[#1B1D20] placeholder-neutral-400 outline-none transition focus:border-[#E88029] focus:bg-white';

export const ContactForm: React.FC = () => {
  const { language } = useLanguage();
  const lbl = LABELS[language];

  const [params] = useSearchParams();
  const [form, setForm] = useState<FormState>(() => ({ ...EMPTY, description: (params.get('topic') || '').slice(0, 300) }));
  const [country, setCountry] = useState<Country>(() => countryOrDefault(guessCountry()));
  const [digits, setDigits] = useState('');
  const countryPicked = useRef(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [sent, setSent] = useState<{ name: string; phone: string } | null>(null);
  const [touched, setTouched] = useState<{ firstName?: boolean; phone?: boolean }>({});
  const successRef = useRef<HTMLDivElement>(null);

  // Start the phone field in the visitor's country (from Cloudflare), unless they already chose one.
  useEffect(() => {
    let alive = true;
    visitorCountry().then((iso) => {
      if (alive && !countryPicked.current) setCountry(countryOrDefault(iso));
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (status === 'success') successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [status]);

  const nameMissing = !form.firstName.trim();
  const phoneMissing = digits.length === 0;
  const phoneIncomplete = !phoneMissing && !isPhoneComplete(country, digits);
  const fullPhone = `+${country.dial} ${formatDigits(digits, country.mask)}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ firstName: true, phone: true });
    if (nameMissing || phoneMissing || phoneIncomplete) return;

    setStatus('sending');
    try {
      const res = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, phone: fullPhone, language }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSent({ name: form.firstName.trim(), phone: fullPhone });
        setStatus('success');
        setForm(EMPTY);
        setDigits('');
        setTouched({});
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success' && sent) {
    return (
      <div ref={successRef} className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-white px-6 py-10 text-center sm:px-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E88029] text-white shadow-[0_8px_24px_rgba(232,128,41,0.35)]">
          <Check size={30} strokeWidth={2.5} />
        </div>
        <h3 className="mt-6 text-[26px] font-medium leading-tight text-[#1B1D20]">{lbl.thanks(sent.name)}</h3>
        <p className="mt-3 max-w-[420px] text-[15px] leading-6 text-neutral-600">
          {lbl.received} <span className="whitespace-nowrap font-medium text-[#1B1D20]">{sent.phone}</span>
        </p>

        <div className="mt-8 w-full max-w-[420px] rounded-xl bg-neutral-50 p-5 text-left">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">{lbl.nextTitle}</p>
          <ol className="mt-3 flex flex-col gap-3">
            {lbl.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-[#1B1D20]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E88029]/40 text-xs font-medium text-[#E88029]">{i + 1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex w-full max-w-[420px] flex-col gap-3 sm:flex-row">
          <a href={`tel:${SALES_PHONE}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E88029] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90">
            <Phone size={16} /> {lbl.callNow}
          </a>
          <Link to="/products" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-neutral-200 px-5 py-3 text-sm font-medium text-[#1B1D20] transition hover:border-[#E88029] hover:text-[#E88029]">
            {lbl.products} <ArrowRight size={16} />
          </Link>
        </div>
        <p className="mt-3 text-xs text-neutral-400">{SALES_PHONE_LABEL}</p>
        <button type="button" onClick={() => { setStatus('idle'); setSent(null); }} className="mt-5 text-sm text-neutral-500 underline-offset-4 hover:text-[#E88029] hover:underline">
          {lbl.another}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex gap-4">
        <div className="flex flex-1 flex-col gap-1">
          <input
            name="firstName"
            type="text"
            placeholder={lbl.firstName + ' *'}
            value={form.firstName}
            onChange={handleChange}
            onBlur={() => setTouched((p) => ({ ...p, firstName: true }))}
            className={inputClass + (touched.firstName && nameMissing ? ' !border-red-400' : '')}
            autoComplete="given-name"
          />
          {touched.firstName && nameMissing && <span className="text-xs text-red-500">{lbl.required}</span>}
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <input
            name="lastName"
            type="text"
            placeholder={lbl.lastName}
            value={form.lastName}
            onChange={handleChange}
            className={inputClass}
            autoComplete="family-name"
          />
        </div>
      </div>

      <input
        name="company"
        type="text"
        placeholder={lbl.company}
        value={form.company}
        onChange={handleChange}
        className={inputClass}
        autoComplete="organization"
      />

      <div className="flex flex-col gap-1">
        <PhoneInput
          language={language}
          country={country}
          digits={digits}
          onChange={(c, d) => {
            if (c.iso !== country.iso) countryPicked.current = true;
            setCountry(c);
            setDigits(d);
          }}
          onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
          invalid={touched.phone && (phoneMissing || phoneIncomplete)}
          inputClassName={inputClass}
        />
        {touched.phone && phoneMissing && <span className="text-xs text-red-500">{lbl.required}</span>}
        {touched.phone && phoneIncomplete && <span className="text-xs text-red-500">{phoneIncompleteText(language)}</span>}
      </div>

      <textarea
        name="description"
        rows={4}
        placeholder={lbl.description}
        value={form.description}
        onChange={handleChange}
        className={inputClass + ' resize-none'}
      />

      {status === 'error' && <p className="text-sm text-red-500">{lbl.error}</p>}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="mt-2 w-full rounded-lg bg-[#E88029] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#d4731f] disabled:opacity-60"
      >
        {status === 'sending' ? lbl.sending : lbl.submit}
      </button>
    </form>
  );
};

export default ContactForm;
