import React, { useMemo, useState } from 'react';
import blogHeroBg from '../../assets/BlogHero_bg.webp';
import { useLanguage } from '../../context/LanguageContext';

/** Same hero as the Products page: full-bleed image with an endless marquee title. */
const BlogHero: React.FC = () => {
  const { t } = useLanguage();
  const label = t({ uz: 'Bizning blog', ru: 'Наш блог', eng: 'Our blog' });
  const alt = t({ uz: 'Blog fon rasmi', ru: 'Фоновое изображение блога', eng: 'Blog background' });
  const [loaded, setLoaded] = useState(false);
  const segment = useMemo(() => Array(8).fill(label).join(' — ') + ' —\u00A0', [label]);

  return (
    <div
      className="box-border overflow-hidden relative w-full h-[calc(60svh-81px)] lg:h-[calc(100svh-73px)] transition-[clip-path,opacity] duration-[2000ms] ease-out"
      style={{ clipPath: loaded ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', opacity: loaded ? 1 : 0 }}
    >
      <img
        src={blogHeroBg}
        alt={alt}
        className="object-cover absolute inset-0 w-full h-full rounded-[8px]"
        loading="eager"
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
      <div className="absolute inset-0 z-[1] bg-[#0000001A] rounded-[8px]" />
      <div className="absolute bottom-0 left-0 w-full overflow-hidden pointer-events-none select-none z-[2]">
        <div className="flex w-max will-change-transform blog-marquee">
          <p className="shrink-0 whitespace-nowrap text-[18vw] font-normal leading-normal tracking-tight text-white/95 sm:text-[14vw]">{segment}</p>
          <p className="shrink-0 whitespace-nowrap text-[18vw] font-normal leading-normal tracking-tight text-white/95 sm:text-[14vw]" aria-hidden="true">{segment}</p>
        </div>
      </div>
      <style>{`
        @keyframes blog-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .blog-marquee { animation: blog-marquee 120s linear infinite; backface-visibility: hidden; }
        @media (prefers-reduced-motion: reduce) { .blog-marquee { animation: none; } }
      `}</style>
    </div>
  );
};

export default BlogHero;
