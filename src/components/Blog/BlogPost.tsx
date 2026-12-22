import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SEO from "../SEO/SEO";
import { useLanguage } from "../../context/LanguageContext";
import { BASE_URL, formatDate, imageUrl, localizePost, readingMinutes, type ApiPost } from "./blogApi";

const L = {
  back: { uz: "Barcha maqolalar", ru: "Все статьи", eng: "All articles" },
  notFound: { uz: "Maqola topilmadi.", ru: "Статья не найдена.", eng: "Article not found." },
  error: { uz: "Maqolani yuklab bo‘lmadi.", ru: "Не удалось загрузить статью.", eng: "Could not load the article." },
  min: { uz: "daq o‘qish", ru: "мин чтения", eng: "min read" },
  cta: { uz: "Loyihangiz uchun qadoqlash kerakmi?", ru: "Нужна упаковка для вашего проекта?", eng: "Need packaging for your project?" },
  ctaBtn: { uz: "Biz bilan bog‘laning", ru: "Связаться с нами", eng: "Contact us" },
};

/**
 * Renders the article text written in the admin panel. Supports a small, safe subset of Markdown:
 * blank line = new paragraph, "## " / "### " headings, "- " bullet lists, "1. " numbered lists,
 * "> " quotes, **bold** and images on their own line: ![caption](/media/...).
 * No HTML is ever injected, and images may only come from the backend or an https address.
 */
function renderBody(text: string): React.ReactNode[] {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, i) => {
    if (block.startsWith("### ")) return <h3 key={i} className="mt-8 text-[20px] font-medium leading-snug text-[#1B1D20]">{inline(block.slice(4))}</h3>;
    if (block.startsWith("## ")) return <h2 key={i} className="mt-10 text-[clamp(22px,1.1rem+0.5vw,28px)] font-medium leading-tight tracking-[-0.01em] text-[#1B1D20]">{inline(block.slice(3))}</h2>;
    const lines = block.split("\n");
    const img = block.match(IMAGE_RE);
    if (img) {
      const src = safeImageSrc(img[2]);
      if (src) {
        const caption = img[1].trim();
        return (
          <figure key={i} className="my-4 flex flex-col gap-3 md:-mx-16">
            <img src={src} alt={caption} loading="lazy" className="max-h-[560px] w-full rounded-[8px] bg-[#FFF7F0] object-cover" />
            {caption && <figcaption className="text-center text-[14px] leading-snug text-neutral-500">{caption}</figcaption>}
          </figure>
        );
      }
    }
    if (lines.every((l) => /^\d+[.)] /.test(l))) {
      return (
        <ol key={i} className="flex list-decimal flex-col gap-3 pl-6 marker:font-medium marker:text-[#E88029]">
          {lines.map((l, j) => <li key={j} className="pl-1">{inline(l.replace(/^\d+[.)] /, ""))}</li>)}
        </ol>
      );
    }
    if (lines.every((l) => /^[-*] /.test(l))) {
      return (
        <ul key={i} className="flex list-disc flex-col gap-2 pl-6 marker:text-[#E88029]">
          {lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}
        </ul>
      );
    }
    if (lines.every((l) => l.startsWith(">"))) {
      return (
        <blockquote key={i} className="border-l-2 border-[#E88029] pl-5 italic text-neutral-700">
          {inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}
        </blockquote>
      );
    }
    return (
      <p key={i}>
        {lines.map((l, j) => <React.Fragment key={j}>{j > 0 && <br />}{inline(l)}</React.Fragment>)}
      </p>
    );
  });
}

const IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

function safeImageSrc(path: string): string {
  if (path.startsWith("/media/") || path.startsWith("https://")) return imageUrl(path);
  return "";
}

function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4
      ? <strong key={i} className="font-semibold text-[#1B1D20]">{part.slice(2, -2)}</strong>
      : part,
  );
}

const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const [raw, setRaw] = useState<ApiPost | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "missing" | "error">("loading");

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setStatus("loading");
    fetch(`${BASE_URL}/api/v1/posts/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 404) return setStatus("missing");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setRaw((await res.json()) as ApiPost);
        setStatus("ok");
      })
      .catch((err) => {
        console.error("BlogPost fetch error:", err);
        if (!cancelled) setStatus("error");
      });
    return () => { cancelled = true; };
  }, [slug]);

  const post = useMemo(() => (raw ? localizePost(raw, language) : null), [raw, language]);
  const body = useMemo(() => (post ? renderBody(post.body) : []), [post]);

  const backLink = (
    <Link to="/blog" className="inline-flex items-center gap-2 text-[14px] text-neutral-500 transition-colors hover:text-[#E88029]">
      <ArrowLeft className="h-4 w-4" /> {t(L.back)}
    </Link>
  );

  if (status === "loading") {
    return (
      <article className="mx-auto w-full max-w-[760px] bg-white px-4 pb-16 pt-10 sm:px-6 lg:pt-16">
        <div className="mb-6 h-4 w-32 animate-pulse rounded bg-neutral-100" />
        <div className="mb-4 h-12 w-full animate-pulse rounded bg-neutral-100" />
        <div className="mb-10 h-12 w-2/3 animate-pulse rounded bg-neutral-100" />
        <div className="aspect-[16/9] w-full animate-pulse rounded-[8px] bg-neutral-100" />
      </article>
    );
  }

  if (status !== "ok" || !post) {
    return (
      <section className="mx-auto flex w-full max-w-[760px] flex-col items-start gap-6 px-4 py-24 sm:px-6">
        <SEO title="Blog — Ekeler" description={t(L.notFound)} noindex />
        <p className="text-[20px] text-[#1B1D20]">{t(status === "missing" ? L.notFound : L.error)}</p>
        {backLink}
      </section>
    );
  }

  return (
    <>
      <SEO
        title={post.title}
        description={post.excerpt || post.title}
        canonical={`/blog/${post.slug}`}
        ogType="article"
        ogImage={post.cover || undefined}
      />
      <article className="mx-auto w-full max-w-[760px] bg-white px-4 pb-16 pt-10 sm:px-6 lg:pt-16">
        <div className="mb-8">{backLink}</div>
        <div className="mb-4 flex items-center gap-2 text-[14px] text-neutral-500">
          <time dateTime={post.date}>{formatDate(post.date, language)}</time>
          <span aria-hidden="true">·</span>
          <span>{readingMinutes(post.body)} {t(L.min)}</span>
        </div>
        <h1 className="text-[clamp(30px,1.4rem+1.8vw,52px)] font-medium leading-[1.08] tracking-[-0.02em] text-[#1B1D20]">
          {post.title}
        </h1>
        {post.excerpt && <p className="mt-5 text-[clamp(17px,1rem+0.3vw,20px)] leading-relaxed text-neutral-600">{post.excerpt}</p>}
      </article>

      {post.cover && (
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
          <img src={post.cover} alt={post.title} className="aspect-[16/9] w-full rounded-[8px] object-cover" />
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-4 pb-20 pt-10 text-[17px] leading-[1.75] text-neutral-700 sm:px-6">
        {body}
      </div>

      <div className="mx-auto mb-16 w-full max-w-[760px] px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[8px] bg-[#FFF7F0] p-6 sm:flex-row sm:items-center sm:p-8">
          <p className="text-[20px] font-medium leading-snug text-[#1B1D20]">{t(L.cta)}</p>
          <Link
            to="/contact-us"
            className="shrink-0 rounded-full bg-[#E88029] px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
          >
            {t(L.ctaBtn)}
          </Link>
        </div>
      </div>
    </>
  );
};

export default BlogPost;
