import type { Language } from "../../context/LanguageContext";

export const BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "https://api.ekeler.uz";

export interface ApiPost {
  id: number;
  slug: string;
  title_uz: string | null; title_ru: string | null; title_en: string | null;
  excerpt_uz: string | null; excerpt_ru: string | null; excerpt_en: string | null;
  body_uz: string | null; body_ru: string | null; body_en: string | null;
  cover_image: string | null;
  published_at: string | null;
  created_at: string;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover: string;
  date: string;
}

const suffix = (lang: Language) => (lang === "eng" ? "en" : lang);

/** Picks the text for the current language, falling back to Uzbek. */
export function localizePost(p: ApiPost, lang: Language): Post {
  const r = p as unknown as Record<string, string | null>;
  const s = suffix(lang);
  const pick = (base: string) => r[`${base}_${s}`] || r[`${base}_uz`] || r[`${base}_ru`] || r[`${base}_en`] || "";
  return {
    id: p.id,
    slug: p.slug,
    title: pick("title"),
    excerpt: pick("excerpt"),
    body: pick("body"),
    cover: imageUrl(p.cover_image),
    date: p.published_at || p.created_at,
  };
}

export function imageUrl(path: string | null | undefined): string {
  if (!path) return "";
  return path.startsWith("http") ? path : `${BASE_URL}${path}`;
}

const LOCALES: Record<Language, string> = { uz: "uz-UZ", ru: "ru-RU", eng: "en-GB" };

// Many browsers have no Uzbek month names and print "2026 M12 10", so Uzbek is formatted by hand.
const UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

export function formatDate(iso: string, lang: Language): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (lang === "uz") return `${d.getDate()}-${UZ_MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
  try {
    return new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

/** Rough reading time, in minutes. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}
