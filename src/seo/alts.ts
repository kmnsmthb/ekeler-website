import { splitLangPath, type Lang } from './site';

type Text = Record<Lang, string>;

/**
 * Descriptions of the site's own photos, for screen readers and image search, keyed by the asset's file name.
 * Purely decorative pictures (background textures, icons) are left out on purpose: they keep alt="".
 */
const ALT: Record<string, Text> = {
  home_hero_bg: {
    uz: 'Omborda karton taxlamlarini tashiyotgan yuk ortgich',
    ru: 'Погрузчик перевозит стопки картона на складе',
    eng: 'Forklift moving stacks of cardboard in a warehouse',
  },
  redyimg_left: {
    uz: 'Omborda karton taxlamlarini tashiyotgan yuk ortgich',
    ru: 'Погрузчик перевозит стопки картона на складе',
    eng: 'Forklift moving stacks of cardboard in a warehouse',
  },
  inpus_left: {
    uz: 'Qutilar terilgan ombor javonlari',
    ru: 'Складские стеллажи с коробками',
    eng: 'Warehouse shelving stacked with boxes',
  },
  industry_1: {
    uz: 'Karton qutilar saqlanayotgan katta ombor',
    ru: 'Большой склад с картонными коробками',
    eng: 'Large warehouse storing cardboard boxes',
  },
  home_stat_img: {
    uz: 'Ishlab chiqarishda taxlangan karton listlari',
    ru: 'Стопки картонных листов на производстве',
    eng: 'Stacks of cardboard sheets at the plant',
  },
  home_contact_img: {
    uz: 'Karton listlarini taxlayotgan ishchi',
    ru: 'Рабочий укладывает картонные листы',
    eng: 'Worker stacking cardboard sheets',
  },
  home_features_img: {
    uz: 'Karton ishlab chiqarish liniyasi',
    ru: 'Линия по производству картона',
    eng: 'Cardboard production line',
  },
  home_feature_secont_img: {
    uz: 'Karton katakli ajratgichlar',
    ru: 'Картонные ячеистые разделители',
    eng: 'Cardboard cell dividers',
  },
  redyimg_right: {
    uz: 'Karton listlari bilan ishlayotgan ishchilar',
    ru: 'Рабочие обрабатывают картонные листы',
    eng: 'Workers processing cardboard sheets',
  },
  inpus_left_img: {
    uz: 'Zavod sexidagi karton rulonlari',
    ru: 'Рулоны картона в заводском цехе',
    eng: 'Cardboard rolls in a factory hall',
  },
  inpus_right_img: {
    uz: 'Karton qadoq qo‘yilmalari',
    ru: 'Картонные упаковочные вкладыши',
    eng: 'Cardboard packaging inserts',
  },
  contact_main_img: {
    uz: 'Ekeler menejerlari mijoz bilan suhbatda',
    ru: 'Менеджеры обсуждают заказ с клиентом',
    eng: 'Managers discussing an order with a client',
  },
  contact_mini_img: {
    uz: 'Karton qutilar terilgan ombor javonlari',
    ru: 'Склад со стеллажами картонных коробок',
    eng: 'Warehouse racks of cardboard boxes',
  },
  about_first: {
    uz: 'Karton qutilar terilgan ombor javonlari',
    ru: 'Склад со стеллажами картонных коробок',
    eng: 'Warehouse racks of cardboard boxes',
  },
  about_second: {
    uz: 'Ofisda ishlayotgan jamoa',
    ru: 'Команда за работой в офисе',
    eng: 'A team at work in the office',
  },
  about_sird: {
    uz: 'Qadoqlangan yuklar saqlanayotgan ombor',
    ru: 'Склад с упакованными грузами',
    eng: 'Warehouse with packed goods',
  },
  about_four: {
    uz: 'Ombor javonlaridagi karton qutilar',
    ru: 'Картонные коробки на складских стеллажах',
    eng: 'Cardboard boxes on warehouse shelves',
  },
  about_five: {
    uz: 'Karton quti ichidagi ajratgichlar',
    ru: 'Картонные разделители внутри коробки',
    eng: 'Cardboard dividers inside a box',
  },
  about_six: {
    uz: 'Uchrashuvda ishlayotgan hamkasblar',
    ru: 'Коллеги на рабочей встрече',
    eng: 'Colleagues at a work meeting',
  },
  home_about_first_img: {
    uz: 'Suhbatlashayotgan ish hamkorlari',
    ru: 'Деловые партнёры беседуют',
    eng: 'Business partners in conversation',
  },
};

/** "/assets/home_hero_bg-CDi249zR.webp" (build) or "/src/assets/Home_hero_bg.webp" (dev) → "home_hero_bg". */
function assetKey(src: string): string {
  const file = src.split(/[?#]/)[0].split('/').pop() || '';
  const stem = file.replace(/\.[a-z0-9]+$/i, '');
  return (stem.match(/^(.*?)-[A-Za-z0-9_-]{8}$/)?.[1] ?? stem).toLowerCase();
}

/** The description of one of the site's photos in the page's language, or "" for decorative ones. */
export function imgAlt(src: unknown): string {
  if (typeof src !== 'string' || !src) return '';
  const text = ALT[assetKey(src)];
  if (!text) return '';
  const lang = typeof window === 'undefined' ? 'uz' : splitLangPath(window.location.pathname).lang;
  return text[lang];
}
