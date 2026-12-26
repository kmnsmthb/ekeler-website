import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

// Where the contact form is sent. Defaults to the Vercel function; set VITE_CONTACT_URL
// (e.g. https://api.ekeler.uz/api/telegram) when the site runs on Cloudflare.
const CONTACT_URL = import.meta.env.VITE_CONTACT_URL ?? '/api/telegram';

const LABELS = {
  ru: {
    firstName: 'Имя',
    lastName: 'Фамилия',
    company: 'Компания',
    phone: 'Телефон',
    description: 'Сообщение',
    submit: 'Отправить',
    sending: 'Отправка…',
    success: 'Спасибо! Мы свяжемся с вами.',
    error: 'Произошла ошибка. Попробуйте снова.',
    required: 'Обязательное поле',
  },
  uz: {
    firstName: 'Ism',
    lastName: 'Familiya',
    company: 'Kompaniya',
    phone: 'Telefon',
    description: 'Xabar',
    submit: 'Yuborish',
    sending: 'Yuborilmoqda…',
    success: 'Rahmat! Siz bilan bog\'lanamiz.',
    error: 'Xato yuz berdi. Qayta urinib ko\'ring.',
    required: 'Majburiy maydon',
  },
  eng: {
    firstName: 'First name',
    lastName: 'Last name',
    company: 'Company',
    phone: 'Phone',
    description: 'Message',
    submit: 'Send',
    sending: 'Sending…',
    success: 'Thank you! We will get back to you.',
    error: 'Something went wrong. Please try again.',
    required: 'Required field',
  },
};

interface FormState {
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  description: string;
}

const EMPTY: FormState = { firstName: '', lastName: '', company: '', phone: '', description: '' };

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-[#1B1D20] placeholder-neutral-400 outline-none transition focus:border-[#E88029] focus:bg-white';

export const ContactForm: React.FC = () => {
  const { language } = useLanguage();
  const lbl = LABELS[language];

  const [params] = useSearchParams();
  const [form, setForm] = useState<FormState>(() => ({ ...EMPTY, description: (params.get('topic') || '').slice(0, 300) }));
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});

  const isRequired = (field: keyof FormState) =>
    ['firstName', 'phone'].includes(field) && !form[field].trim();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const hasErrors = (['firstName', 'phone'] as (keyof FormState)[]).some(
    (f) => !form[f].trim(),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ firstName: true, phone: true });
    if (hasErrors) return;

    setStatus('sending');
    try {
      const res = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, language }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus('success');
        setForm(EMPTY);
        setTouched({});
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-6 py-8 text-center text-sm text-green-700">
        {lbl.success}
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
            onBlur={handleBlur}
            className={inputClass}
            autoComplete="given-name"
          />
          {touched.firstName && isRequired('firstName') && (
            <span className="text-xs text-red-500">{lbl.required}</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <input
            name="lastName"
            type="text"
            placeholder={lbl.lastName}
            value={form.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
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
        onBlur={handleBlur}
        className={inputClass}
        autoComplete="organization"
      />

      <div className="flex flex-col gap-1">
        <input
          name="phone"
          type="tel"
          placeholder={lbl.phone + ' *'}
          value={form.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClass}
          autoComplete="tel"
        />
        {touched.phone && isRequired('phone') && (
          <span className="text-xs text-red-500">{lbl.required}</span>
        )}
      </div>

      <textarea
        name="description"
        rows={4}
        placeholder={lbl.description}
        value={form.description}
        onChange={handleChange}
        onBlur={handleBlur}
        className={inputClass + ' resize-none'}
      />

      {status === 'error' && (
        <p className="text-sm text-red-500">{lbl.error}</p>
      )}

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
