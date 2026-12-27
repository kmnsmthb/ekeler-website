// React 19 hoists <title>, <meta> and <link> rendered anywhere into <head>.
// (react-helmet-async 2.x does not render meta tags under React 19.)
// The edge worker (worker/index.ts) sends the same tags in the first HTML, for crawlers that don't run JavaScript.
import { useLanguage } from '../../context/LanguageContext';
import { DEFAULT_OG_IMAGE, HREFLANG, LANGS, OG_LOCALE, PAGES, localizedUrl } from '../../seo/site';

interface SEOProps {
  title: string;
  description: string;
  /** The page's address without the language part, e.g. "/products". */
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
}

export default function SEO({
  title,
  description,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  noindex = false,
}: SEOProps) {
  const { language } = useLanguage();
  const fullTitle = title.includes('Ekeler') ? title : `${title} — Ekeler`;
  const canonicalUrl = canonical ? localizedUrl(language, canonical) : undefined;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex,follow" />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {canonical && !noindex && LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={HREFLANG[l]} href={localizedUrl(l, canonical)} />
      ))}
      {canonical && !noindex && <link rel="alternate" hrefLang="x-default" href={localizedUrl('uz', canonical)} />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:site_name" content="Ekeler" />
      <meta property="og:locale" content={OG_LOCALE[language]} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </>
  );
}

/** Tags for a fixed page (home, about, …), in the current language. */
export function PageSEO({ path }: { path: keyof typeof PAGES }) {
  const { language } = useLanguage();
  const page = PAGES[path];
  return (
    <SEO
      title={page.title[language]}
      description={page.description[language]}
      canonical={path}
      noindex={page.noindex}
    />
  );
}
