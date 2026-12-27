import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SEO from "../../SEO/SEO";
import FadeImage from "../../ui/FadeImage";
import ProductSpecifications, { type ProductDetailData } from "./ProductSpecifications";
import ProductDetailGrid from "./ProductDetailGrid";
import { useLanguage } from "../../../context/LanguageContext";
import { productPath } from "../../../seo/site";

const BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "https://api.ekeler.uz";

function getSuffix(lang: string) {
  return lang === 'eng' ? 'en' : lang;
}

interface ApiProductDetail {
  id: number;
  slug?: string | null;
  title_uz: string;
  title_ru: string;
  title_en: string;
  short_description_uz: string;
  short_description_ru: string;
  short_description_en: string;
  description_uz: string;
  description_ru: string;
  description_en: string;
  main_image: string;
  images: string[];
  custom_fields: unknown;
  created_at: string;
  updated_at: string;
}

function pickDetail(product: ApiProductDetail | null, lang: string) {
  if (!product) return null;
  const suffix = getSuffix(lang);
  const r = product as unknown as Record<string, string>;
  return {
    ...product,
    title: r[`title_${suffix}`] || r.title_uz || '',
    short_description: r[`short_description_${suffix}`] || r.short_description_uz || '',
    description: r[`description_${suffix}`] || r.description_uz || '',
  };
}

function normalizeCustomFields(raw: unknown): Record<string, unknown> | unknown[] | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const cleaned = raw
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/([{,]\s*)([A-Za-z0-9_ ]+?)\s*:/g, '$1"$2":');
      return JSON.parse(cleaned);
    } catch {
      return null;
    }
  }
  return raw as Record<string, unknown> | unknown[];
}

function parseCustomFields(raw: unknown, lang: string): Record<string, string>[] {
  const parsed = normalizeCustomFields(raw);
  if (!parsed) return [];

  if (Array.isArray(parsed)) {
    return parsed
      .filter((item): item is Record<string, string> => typeof item === 'object' && item !== null)
      .map(item => ({ label: String(item.label || item.key || ''), value: String(item.value || '') }));
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const suffix = getSuffix(lang);
    const localized = (parsed as Record<string, unknown>)[suffix];

    if (localized && typeof localized === 'object' && !Array.isArray(localized)) {
      return Object.entries(localized).map(([key, value]) => ({
        label: key.trim(),
        value: typeof value === 'object' ? JSON.stringify(value) : String(value),
      }));
    }

    if (localized !== undefined && (localized === null || typeof localized !== 'object')) {
      return [{ label: '', value: String(localized) }];
    }
  }

  return [];
}

function buildImageUrl(path: string): string {
  if (!path) return "";
  return path.startsWith("http") ? path : `${BASE_URL}${path}`;
}


const CTA = {
  quote: { uz: "Narxni bilish", ru: "Узнать цену", eng: "Get a price" },
  sample: { uz: "Namuna so'rash", ru: "Запросить образец", eng: "Request a sample" },
  quoteTopic: { uz: "Narx so'rovi", ru: "Запрос цены", eng: "Price request" },
  sampleTopic: { uz: "Namuna so'rovi", ru: "Запрос образца", eng: "Sample request" },
  note: { uz: "Istalgan o'lchamda kesamiz · standart buyurtma 2–3 kunda, individual — 7 kunda", ru: "Режем под любой размер · стандартный заказ за 2–3 дня, индивидуальный — за 7 дней", eng: "Cut to any size · standard orders in 2–3 days, custom sizes in 7" },
};

const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const [product, setProduct] = useState<ApiProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const errorLabel = { ru: 'Ошибка:', uz: 'Xatolik:', eng: 'Error:' };
  const notFoundLabel = { ru: 'Продукт не найден.', uz: 'Mahsulot topilmadi.', eng: 'Product not found.' };
  const fieldLabel = { ru: 'Поле', uz: 'Maydon', eng: 'Field' };

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    fetch(`${BASE_URL}/api/v1/products/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: ApiProductDetail) => setProduct(data))
      .catch(err => {
        console.error("ProductDetail fetch error:", err);
        setError(String(err));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const p = useMemo(() => pickDetail(product, language), [product, language]);
  const customFields = useMemo(() => parseCustomFields(p?.custom_fields || "", language), [p, language]);
  // The hero shows the four key specs; the full table is in ProductSpecifications below.
  const heroFields = customFields.slice(0, 4);

  const data: ProductDetailData = useMemo(() => {
    if (!p) return {} as ProductDetailData;
    const allImages = [p.main_image, ...(p.images || [])].map(buildImageUrl);
    return {
      title: p.title,
      shortDescription: p.short_description,
      description: p.description,
      image: buildImageUrl(p.main_image),
      images: allImages,
      customFields: customFields.map(f => ({ label: f.label || f.key || "", value: f.value || "" })),
    };
  }, [p, customFields]);

  const galleryImages = useMemo(() => (p?.images || []).map(buildImageUrl), [p]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-[#E88029]" />
      </div>
    );
  }

  if (error || !p) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-center text-red-500">{error ? `${t(errorLabel)} ${error}` : t(notFoundLabel)}</p>
      </div>
    );
  }

  const quoteLink = `/contact-us?topic=${encodeURIComponent(`${t(CTA.quoteTopic)}: ${p.title}`)}`;
  const sampleLink = `/contact-us?topic=${encodeURIComponent(`${t(CTA.sampleTopic)}: ${p.title}`)}`;

  return (
    <>
      <SEO
        title={p.title}
        description={p.short_description || p.title}
        canonical={productPath(p)}
        ogImage={p.main_image ? buildImageUrl(p.main_image) : undefined}
      />
      {/* HERO: main image + 4 custom_fields */}
      <section className="w-full bg-[#f5f5f4] rounded-2xl">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-10 md:px-16 md:py-20">
          {/* LEFT: title + custom_fields */}
          <div className="flex flex-col gap-6">
            <h1 className="break-words text-[clamp(28px,2rem+1vw,72px)] font-medium leading-tight text-neutral-900">
              {p.title}
            </h1>

            {p.short_description && (
              <p className="text-[clamp(14px,0.85rem+0.1vw,16px)] text-neutral-600">
                {p.short_description}
              </p>
            )}

            {heroFields.length > 0 && (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:gap-x-12">
                {heroFields.map((field, i) => (
                  <div key={i} className="flex min-w-0 flex-col">
                    <span className="font-['Inter'] text-[14px] font-normal leading-[22px] tracking-[-0.02em] align-middle text-neutral-400">
                      {field.label || field.key || `${t(fieldLabel)} ${i + 1}`}
                    </span>
                    <span className="break-words font-['Inter'] text-[16px] font-normal leading-[24px] tracking-[-0.02em] align-middle text-[#1B1D20]">
                      {field.value || "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={quoteLink}
                className="inline-flex items-center justify-center rounded-full bg-[#E88029] px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
              >
                {t(CTA.quote)}
              </Link>
              <Link
                to={sampleLink}
                className="inline-flex items-center justify-center rounded-full border border-[#1B1D20]/15 bg-white px-6 py-3 text-[15px] font-medium text-[#1B1D20] transition-colors hover:border-[#E88029] hover:text-[#E88029]"
              >
                {t(CTA.sample)}
              </Link>
            </div>
            <p className="text-[14px] text-neutral-500">{t(CTA.note)}</p>
          </div>

          {/* RIGHT: main image */}
          <div className="flex justify-center items-center">
            {p.main_image && (
              <FadeImage
                src={buildImageUrl(p.main_image)}
                alt={p.title}
                loading="eager"
                className="w-full max-w-full"
                imgClassName="h-auto max-h-[320px] w-full max-w-full rounded-xl object-contain sm:max-h-[440px] lg:max-h-[600px]"
              />
            )}
          </div>
        </div>
      </section>

      <ProductDetailGrid images={galleryImages} />
      <ProductSpecifications data={data} />
    </>
  );
};

export default React.memo(ProductDetail);