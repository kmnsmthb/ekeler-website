import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { productPath } from "../../seo/site";

const BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "https://api.ekeler.uz";

const L = {
  badge: { uz: "mahsulot", ru: "Продукция", eng: "product" },
  quote: { uz: "Narxni bilish", ru: "Узнать цену", eng: "Get a price" },
  more: { uz: "Batafsil", ru: "Подробнее", eng: "View details" },
};

type Raw = Record<string, unknown> & { id: number; slug?: string | null; main_image?: string };

const imageUrl = (src?: string) => (!src ? "" : src.startsWith("http") ? src : `${BASE_URL}${src}`);

/** Home-page feature of the first catalogue product, so visitors see what Ekeler sells before scrolling to the end. */
const ProductSpotlight: React.FC = () => {
  const { t, language } = useLanguage();
  const [items, setItems] = useState<Raw[]>([]);

  useEffect(() => {
    let alive = true;
    fetch(`${BASE_URL}/api/v1/products?page=0&size=3`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list: Raw[] = Array.isArray(data) ? data : data.content || data.data || [];
        if (alive) setItems(list);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  if (items.length === 0) return null;
  const suffix = language === "eng" ? "en" : language;
  const pick = (p: Raw, key: string) => String(p[`${key}_${suffix}`] || p[`${key}_uz`] || "");

  return (
    <section className="mx-auto my-12 w-full max-w-[1500px] px-4 sm:px-6 md:my-20 md:px-16">
      <span className="mb-6 inline-block rounded-full border border-white/30 px-4 py-1.5 font-['Inter'] text-[14px] text-white">
        {t(L.badge)}
      </span>
      <div className="grid gap-4">
        {items.map((p) => {
          const title = pick(p, "title");
          return (
            <div key={p.id} className="grid grid-cols-1 items-center gap-6 rounded-2xl bg-[#f5f5f4] p-5 sm:p-8 md:grid-cols-2 md:gap-12 md:p-12">
              <Link to={productPath(p)} className="flex justify-center overflow-hidden rounded-xl bg-[#ebebea]">
                <img src={imageUrl(p.main_image)} alt={title} loading="lazy" className="h-auto max-h-[380px] w-full object-contain transition-transform duration-500 hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-col gap-5">
                <h2 className="text-[clamp(26px,1.6rem+1vw,48px)] font-medium leading-tight text-[#1B1D20]">{title}</h2>
                <p className="text-[16px] leading-[26px] text-neutral-600">{pick(p, "short_description")}</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to={`/contact-us?topic=${encodeURIComponent(`${t(L.quote)}: ${title}`)}`}
                    className="inline-flex items-center rounded-full bg-[#E88029] px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
                  >
                    {t(L.quote)}
                  </Link>
                  <Link to={productPath(p)} className="group inline-flex items-center gap-2 text-[15px] font-medium text-[#1B1D20] hover:text-[#E88029]">
                    {t(L.more)}
                    <ArrowUpRight size={16} className="text-[#E88029] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProductSpotlight;
