import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import FadeImage from "../ui/FadeImage";
import { PageSEO } from "../SEO/SEO";
import leftImg from "../../assets/Inpus_left_img.webp";
import rightImg from "../../assets/Inpus_right_img.webp";
import { useLanguage } from "../../context/LanguageContext";
import { BASE_URL, formatDate, localizePost, readingMinutes, type ApiPost, type Post } from "./blogApi";
import { imgAlt } from "../../seo/alts";

const PAGE_SIZE = 10;

const L = {
  badge: { uz: "Ekeler blogi", ru: "Блог Ekeler", eng: "Ekeler blog" },
  lead: { uz: "Qadoqlash, sota karton", ru: "Упаковка, сотовый картон", eng: "Packaging, honeycomb board" },
  highlight: { uz: "va ishlab chiqarish haqida", ru: "и производство", eng: "and manufacturing" },
  seoDesc: {
    uz: "Ekeler blogi: qadoqlash yechimlari, sota karton va ishlab chiqarish haqida foydali maqolalar.",
    ru: "Блог Ekeler: полезные статьи об упаковке, сотовом картоне и производстве.",
    eng: "The Ekeler blog: useful articles on packaging, honeycomb board and manufacturing.",
  },
  empty: { uz: "Tez orada birinchi maqolalar chiqadi.", ru: "Скоро здесь появятся первые статьи.", eng: "The first articles are coming soon." },
  error: { uz: "Maqolalarni yuklab bo‘lmadi.", ru: "Не удалось загрузить статьи.", eng: "Could not load articles." },
  retry: { uz: "Qayta urinish", ru: "Повторить", eng: "Try again" },
  more: { uz: "Yana ko‘rsatish", ru: "Показать ещё", eng: "Load more" },
  min: { uz: "daq o‘qish", ru: "мин чтения", eng: "min read" },
};

/* ── Intro: badge + two-tone tagline with images either side (same pattern as Home "About us") ── */
const BlogIntro: React.FC = () => {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold: 0.1 });
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const reveal = (delay: number): React.CSSProperties => ({
    opacity: inView ? 1 : 0,
    transform: inView ? "translateY(0)" : "translateY(14px)",
    transition: `opacity .7s ease-out ${delay}ms, transform .7s ease-out ${delay}ms`,
  });

  return (
    <section
      ref={ref}
      className="relative mx-auto flex w-full max-w-[1540px] items-center justify-center overflow-hidden border-b border-[#ECECEC] bg-white py-[clamp(48px,3rem+2vw,96px)] lg:min-h-[520px]"
    >
      <div className="absolute left-6 top-0 hidden h-[clamp(160px,10rem+2vw,240px)] w-[clamp(180px,12rem+3vw,270px)] overflow-hidden md:block lg:left-16">
        <img
          src={leftImg}
          alt={imgAlt(leftImg)}
          loading="lazy"
          className={`h-full w-full rounded-[8px] object-cover transition-transform duration-1000 ease-out ${inView ? "translate-y-0" : "-translate-y-full"}`}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center px-4 text-center sm:px-6">
        <span className="mb-6 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-neutral-600" style={reveal(0)}>
          {t(L.badge)}
        </span>
        <h1 className="max-w-[760px] text-[clamp(26px,1.5rem+1vw,44px)] font-normal leading-[1.2] text-neutral-400" style={reveal(120)}>
          {t(L.lead)} <span className="text-[#1B1D20]">{t(L.highlight)}</span> —
        </h1>
      </div>

      <div className="absolute bottom-0 right-6 hidden h-[clamp(160px,10rem+2vw,240px)] w-[clamp(180px,12rem+3vw,270px)] overflow-hidden md:block lg:right-16">
        <img
          src={rightImg}
          alt={imgAlt(rightImg)}
          loading="lazy"
          className={`h-full w-full rounded-[8px] object-cover transition-transform duration-1000 ease-out ${inView ? "translate-y-0" : "translate-y-full"}`}
        />
      </div>
    </section>
  );
};

/* ── Card: photo; on desktop hover it turns into a warm panel with the text (mobile shows text below) ── */
const PostCard: React.FC<{ post: Post; minLabel: string; dateLabel: string }> = ({ post, minLabel, dateLabel }) => {
  const text = (
    <>
      <span className="w-fit rounded-full border border-neutral-300 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-neutral-600">
        {dateLabel}
      </span>
      <h2 className="text-[clamp(20px,1rem+0.8vw,32px)] font-normal leading-[1.15] tracking-[-0.01em] text-[#1B1D20]">{post.title}</h2>
      <div className="flex items-end justify-between gap-6">
        {post.excerpt ? (
          <p className="max-w-[440px] text-[14px] leading-relaxed text-neutral-600 line-clamp-3">{post.excerpt}</p>
        ) : (
          <p className="text-[14px] text-neutral-500">{readingMinutes(post.body)} {minLabel}</p>
        )}
        <ArrowUpRight className="h-5 w-5 shrink-0 text-[#1B1D20] transition-colors group-hover:text-[#E88029]" />
      </div>
    </>
  );

  return (
    <li>
      <Link to={`/blog/${post.slug}`} className="group block" aria-label={post.title}>
        <div className="relative aspect-[1.06] w-full overflow-hidden rounded-[8px] bg-[#FFF7F0]">
          {post.cover ? (
            <FadeImage
              src={post.cover}
              alt={post.title}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-end p-8 md:hidden">
              <span className="text-[clamp(28px,6vw,48px)] font-normal leading-none text-[#E88029]/30">Ekeler</span>
            </div>
          )}
          {/* Hover panel (tablet/desktop); always shown when there is no cover */}
          <div
            className={`absolute inset-0 hidden flex-col gap-4 bg-[#FFF7F0] p-6 transition-opacity duration-500 md:flex lg:p-8 ${
              post.cover ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" : "opacity-100"
            }`}
          >
            {text}
          </div>
        </div>
        {/* Mobile: text under the photo */}
        <div className="flex flex-col gap-3 px-1 pb-2 pt-4 md:hidden">{text}</div>
      </Link>
    </li>
  );
};

const BlogList: React.FC = () => {
  const { t, language } = useLanguage();
  const [raw, setRaw] = useState<ApiPost[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async (target: number) => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`${BASE_URL}/api/v1/posts?page=${target}&size=${PAGE_SIZE}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = (await res.json()) as ApiPost[];
      setRaw((prev) => (target === 0 ? items : [...prev, ...items]));
      setHasMore(items.length === PAGE_SIZE);
      setPage(target);
    } catch (err) {
      console.error("BlogList fetch error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(0); }, [load]);

  const posts = useMemo(() => raw.map((p) => localizePost(p, language)), [raw, language]);

  return (
    <>
      <PageSEO path="/blog" />
      <BlogIntro />

      <section className="mx-auto w-full max-w-[1540px] bg-white px-2 pb-16 pt-[clamp(40px,2rem+2vw,80px)] sm:px-4">
        {loading && posts.length === 0 && (
          <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2">
            {[0, 1].map((i) => <div key={i} className="aspect-[1.06] w-full animate-pulse rounded-[8px] bg-neutral-100" />)}
          </div>
        )}

        {error && posts.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-neutral-500">{t(L.error)}</p>
            <button onClick={() => load(0)} className="rounded-full border border-neutral-300 px-5 py-2 text-sm hover:border-[#E88029] hover:text-[#E88029]">
              {t(L.retry)}
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <p className="py-16 text-center text-neutral-400">{t(L.empty)}</p>
        )}

        {posts.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-1 gap-[10px] p-0 md:grid-cols-2">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} minLabel={t(L.min)} dateLabel={formatDate(post.date, language)} />
            ))}
          </ul>
        )}

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => load(page + 1)}
              disabled={loading}
              className="rounded-full border border-neutral-300 px-6 py-2.5 text-[15px] text-[#1B1D20] transition-colors hover:border-[#E88029] hover:text-[#E88029] disabled:opacity-50"
            >
              {loading ? "…" : t(L.more)}
            </button>
          </div>
        )}
      </section>
    </>
  );
};

export default BlogList;
