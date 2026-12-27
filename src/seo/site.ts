// Page addresses, titles and business details, shared by the website and the edge worker (worker/index.ts).
// Keep this file free of browser-only or Vite-only code: the worker imports it too.

export type Lang = 'uz' | 'ru' | 'eng';

export const SITE_URL = 'https://ekeler.uz';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const LANGS: Lang[] = ['uz', 'ru', 'eng'];

/** Uzbek lives at the root; Russian and English under /ru and /en. */
export const PREFIX: Record<Lang, string> = { uz: '', ru: '/ru', eng: '/en' };
export const HREFLANG: Record<Lang, string> = { uz: 'uz', ru: 'ru', eng: 'en' };
export const OG_LOCALE: Record<Lang, string> = { uz: 'uz_UZ', ru: 'ru_RU', eng: 'en_US' };
/** The value stored in the "lang" cookie and used in /ru, /en. */
export const URL_CODE: Record<Lang, string> = { uz: 'uz', ru: 'ru', eng: 'en' };

/** Splits "/ru/products" into Russian + "/products". */
export function splitLangPath(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/(ru|en)(?=\/|$)/);
  if (!m) return { lang: 'uz', path: pathname || '/' };
  const rest = pathname.slice(m[0].length) || '/';
  return { lang: m[1] === 'ru' ? 'ru' : 'eng', path: rest };
}

/** "/products" in Russian → "/ru/products"; "/" in Russian → "/ru". */
export function localizedPath(lang: Lang, path: string): string {
  const p = path === '/' ? '' : path;
  return PREFIX[lang] + p || '/';
}

export const localizedUrl = (lang: Lang, path: string) => SITE_URL + localizedPath(lang, path);

type Text = Record<Lang, string>;

export interface PageMeta {
  title: Text;
  description: Text;
  /** Name in breadcrumbs and menus. */
  name: Text;
  noindex?: boolean;
}

export const PAGES: Record<string, PageMeta> = {
  '/': {
    name: { uz: 'Bosh sahifa', ru: 'Главная', eng: 'Home' },
    title: {
      uz: 'Ekeler — Sota karton va qadoqlash yechimlari',
      ru: 'Ekeler — сотовый картон и упаковочные решения',
      eng: 'Ekeler — Honeycomb board and packaging solutions',
    },
    description: {
      uz: "Ekeler — O'zbekistonda ishlab chiqarilgan sota karton: yengil, mustahkam va qayta ishlanadigan qadoqlash materiali. Istalgan o'lchamda, standart buyurtma 2–3 kunda.",
      ru: 'Ekeler — сотовый картон производства Узбекистана: лёгкий, прочный и перерабатываемый упаковочный материал. Любые размеры, стандартный заказ за 2–3 дня.',
      eng: 'Ekeler makes honeycomb board in Uzbekistan: a light, strong and recyclable packaging material. Any size, standard orders in 2–3 days.',
    },
  },
  '/about': {
    name: { uz: 'Biz haqimizda', ru: 'О нас', eng: 'About us' },
    title: { uz: 'Biz haqimizda — Ekeler', ru: 'О компании — Ekeler', eng: 'About us — Ekeler' },
    description: {
      uz: "Ekeler — 2020-yilda tashkil topgan, O'zbekistonda sota kartonni birinchi ishlab chiqargan kompaniya. Mahalliy ishlab chiqarish, tez yetkazib berish.",
      ru: 'Ekeler основана в 2020 году и первой начала выпускать сотовый картон в Узбекистане. Местное производство и быстрая доставка.',
      eng: 'Founded in 2020, Ekeler was the first company to make honeycomb board in Uzbekistan. Local production and fast delivery.',
    },
  },
  '/products': {
    name: { uz: 'Mahsulotlar', ru: 'Продукция', eng: 'Products' },
    title: { uz: 'Mahsulotlar — Ekeler', ru: 'Продукция — Ekeler', eng: 'Products — Ekeler' },
    description: {
      uz: "Ekeler sota karton mahsulotlari katalogi. Standart va individual o'lchamdagi qadoqlash yechimlari. 2–3 kun ichida yetkazib berish.",
      ru: 'Каталог сотового картона Ekeler. Упаковка стандартных и индивидуальных размеров. Доставка за 2–3 дня.',
      eng: 'The Ekeler honeycomb board catalogue. Packaging in standard and custom sizes. Delivery in 2–3 days.',
    },
  },
  '/industries': {
    name: { uz: 'Tarmoqlar', ru: 'Отрасли', eng: 'Industries' },
    title: { uz: 'Tarmoqlar — Ekeler', ru: 'Отрасли — Ekeler', eng: 'Industries — Ekeler' },
    description: {
      uz: "Ekeler sota karton yechimlari qo'llaniladigan tarmoqlar: logistika, mebel ishlab chiqarish, oziq-ovqat sanoati va boshqalar.",
      ru: 'Где применяется сотовый картон Ekeler: логистика, производство мебели, пищевая промышленность и другие отрасли.',
      eng: 'Where Ekeler honeycomb board is used: logistics, furniture making, the food industry and more.',
    },
  },
  '/blog': {
    name: { uz: 'Blog', ru: 'Блог', eng: 'Blog' },
    title: { uz: 'Blog — Ekeler', ru: 'Блог — Ekeler', eng: 'Blog — Ekeler' },
    description: {
      uz: 'Ekeler blogi: qadoqlash yechimlari, sota karton va ishlab chiqarish haqida foydali maqolalar.',
      ru: 'Блог Ekeler: полезные статьи об упаковке, сотовом картоне и производстве.',
      eng: 'The Ekeler blog: useful articles on packaging, honeycomb board and manufacturing.',
    },
  },
  '/contact-us': {
    name: { uz: 'Kontaktlar', ru: 'Контакты', eng: 'Contacts' },
    title: { uz: 'Aloqa — Ekeler', ru: 'Контакты — Ekeler', eng: 'Contact us — Ekeler' },
    description: {
      uz: "Ekeler bilan bog'laning: +998 90 808-87-89, info@ekeler.uz. Amir Temur 53, Toshkent. Buyurtma berish va konsultatsiya uchun murojaat qiling.",
      ru: 'Свяжитесь с Ekeler: +998 90 808-87-89, info@ekeler.uz. Амир Темур 53, Ташкент. Заказы и консультации.',
      eng: 'Contact Ekeler: +998 90 808-87-89, info@ekeler.uz. 53 Amir Temur, Tashkent. Orders and advice.',
    },
  },
  '/privacy-policy': {
    name: { uz: 'Maxfiylik siyosati', ru: 'Политика конфиденциальности', eng: 'Privacy policy' },
    title: { uz: 'Maxfiylik siyosati — Ekeler', ru: 'Политика конфиденциальности — Ekeler', eng: 'Privacy policy — Ekeler' },
    description: {
      uz: 'Ekeler veb-saytining maxfiylik siyosati.',
      ru: 'Политика конфиденциальности сайта Ekeler.',
      eng: 'Privacy policy of the Ekeler website.',
    },
    noindex: true,
  },
  '/terms-of-use': {
    name: { uz: 'Foydalanish shartlari', ru: 'Условия использования', eng: 'Terms of use' },
    title: { uz: 'Foydalanish shartlari — Ekeler', ru: 'Условия использования — Ekeler', eng: 'Terms of use — Ekeler' },
    description: {
      uz: 'Ekeler veb-saytining foydalanish shartlari.',
      ru: 'Условия использования сайта Ekeler.',
      eng: 'Terms of use of the Ekeler website.',
    },
    noindex: true,
  },
};

/** Main heading (H1) of pages whose visible title is decorative; the app and the crawler HTML both use it. */
export const PAGE_H1: Record<string, Text> = {
  // Same words as the visible home headline (locales/translations.ts → hero.title).
  '/': {
    uz: "O'zbekistonda ishlab chiqarilgan sota karton - yengil, mustahkam va ekologik toza qadoqlash materiali",
    ru: 'Сотовый картон, произведённый в Узбекистане — лёгкий, прочный и экологически чистый упаковочный материал',
    eng: 'Honeycomb board made in Uzbekistan — lightweight, durable and eco-friendly packaging material',
  },
  '/products': {
    uz: 'Sota karton mahsulotlari katalogi',
    ru: 'Каталог продукции из сотового картона',
    eng: 'Honeycomb board product catalogue',
  },
  '/industries': {
    uz: "Sota karton qo'llaniladigan tarmoqlar",
    ru: 'Отрасли, где применяется сотовый картон',
    eng: 'Industries that use honeycomb board',
  },
};

export const NOT_FOUND_TITLE: Text = {
  uz: 'Sahifa topilmadi — Ekeler',
  ru: 'Страница не найдена — Ekeler',
  eng: 'Page not found — Ekeler',
};

export const BUSINESS = {
  name: 'Ekeler',
  phone: '+998908088789',
  phoneLabel: '+998 90 808-87-89',
  email: 'info@ekeler.uz',
  street: { uz: 'Amir Temur ko‘chasi, 53', ru: 'улица Амира Темура, 53', eng: '53 Amir Temur Street' } as Text,
  city: { uz: 'Toshkent', ru: 'Ташкент', eng: 'Tashkent' } as Text,
  country: 'UZ',
  lat: 41.294999,
  lng: 69.288163,
  foundingDate: '2020',
  logo: `${SITE_URL}/favicon.png`,
};

/** Product address: a readable slug when the product has one, otherwise its number. */
export const productPath = (p: { id?: number | string | null; slug?: string | null }) => `/products/${p.slug || p.id}`;
