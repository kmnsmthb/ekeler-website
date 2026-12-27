/**
 * Edge worker in front of the website (Cloudflare Workers static assets).
 *
 * The site itself is a single-page React app. This worker makes every address answer properly before
 * any JavaScript runs:
 *   - one address per page: http:// and www. redirect to https://ekeler.uz, trailing slashes are dropped
 *   - visitors without a saved language are sent to their region's language (/ru, /en); crawlers never are
 *   - the HTML carries that page's title, description, canonical address, language links, share tags and
 *     structured data (JSON-LD), so Yandex, Telegram previews and others see the real page
 *   - crawlers also get the page's text in the HTML
 *   - unknown pages answer 404
 *   - /sitemap.xml lists every page in every language, products and articles included, built live
 *   - /llms.txt describes the company and links its pages for AI agents (https://llmstxt.org), built live
 *
 * Page names, titles and business details come from src/seo/site.ts, shared with the React app.
 */
import {
  BUSINESS,
  DEFAULT_OG_IMAGE,
  HREFLANG,
  LANGS,
  NOT_FOUND_TITLE,
  PAGE_H1,
  OG_LOCALE,
  PAGES,
  SITE_URL,
  localizedPath,
  localizedUrl,
  productPath,
  splitLangPath,
  type Lang,
} from '../src/seo/site';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}
interface Env {
  ASSETS: Fetcher;
  /** Service binding to the ekeler-api worker. */
  API?: Fetcher;
  API_URL?: string;
}
interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}
declare const HTMLRewriter: any;
declare const caches: { default: { match(r: Request): Promise<Response | undefined>; put(r: Request, res: Response): Promise<void> } };

const CANONICAL_HOST = 'ekeler.uz';

/** Old or mistyped addresses that should land somewhere useful. */
const REDIRECTS: Record<string, string> = {
  '/home': '/',
  '/index.html': '/',
  '/contact': '/contact-us',
  '/contacts': '/contact-us',
  '/services': '/industries',
  '/service': '/industries',
  '/product': '/products',
};

const BOT_RE =
  /bot\b|bot\/|crawl|spider|slurp|yandex|bingpreview|facebookexternalhit|facebookcatalog|telegram|whatsapp|twitter|linkedin|skype|discord|vkshare|pinterest|lighthouse|headless|inspectiontool|applebot|duckduck|baidu|petal|semrush|ahrefs|mj12|embedly|quora|slack|preview/i;

const RUSSIAN_SPEAKING = new Set(['RU', 'KZ', 'KG', 'TJ', 'TM', 'BY', 'UA', 'AZ', 'AM', 'GE', 'MD']);

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);

    // One address per page: https, no www.
    if (url.hostname === `www.${CANONICAL_HOST}` || (url.hostname === CANONICAL_HOST && url.protocol === 'http:')) {
      return redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return env.ASSETS.fetch(req);

    const pathname = url.pathname;
    if (pathname === '/sitemap.xml') return sitemap(env, ctx);
    if (pathname === '/llms.txt') return llmsTxt(env, ctx);

    // Files (scripts, images, robots.txt …) are served as they are.
    if (/\.[a-z0-9]{2,5}$/i.test(pathname) && !REDIRECTS[pathname]) return env.ASSETS.fetch(req);

    // Tidy addresses: no trailing slash, lower case, no explicit /uz.
    let tidy = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (/[A-Z]/.test(tidy) && !/^\/blog\//.test(tidy)) tidy = tidy.toLowerCase();
    if (/^\/uz(\/|$)/.test(tidy)) tidy = tidy.slice(3) || '/';
    const { lang, path } = splitLangPath(tidy);
    const target = REDIRECTS[path] ? localizedPath(lang, REDIRECTS[path]) : tidy;
    if (target !== pathname) return redirect(`${url.origin}${target}${url.search}`, 301);

    const ua = req.headers.get('user-agent') || '';
    const bot = !ua || BOT_RE.test(ua);

    // Visitors with no saved choice see their region's language; Uzbek addresses only, never crawlers.
    if (lang === 'uz' && !bot && (req.headers.get('accept') || '').includes('text/html')) {
      const want = preferredLang(req);
      if (want !== 'uz') {
        return redirect(`${url.origin}${localizedPath(want, path)}${url.search}`, 302, {
          'Cache-Control': 'private, no-store',
          Vary: 'Cookie, Accept-Language',
        });
      }
    }

    const page = await resolvePage(path, lang, env, ctx);
    if (page.redirectTo) return redirect(`${url.origin}${localizedPath(lang, page.redirectTo)}${url.search}`, 301);

    const shell = await env.ASSETS.fetch(new Request(`${url.origin}/`, { headers: { accept: 'text/html' } }));
    if (!shell.ok) return shell;

    return render(shell, page, lang, bot, req);
  },
};

/* ───────────────────────── language ───────────────────────── */

function preferredLang(req: Request): Lang {
  const cookie = req.headers.get('cookie') || '';
  const saved = cookie.match(/(?:^|;\s*)lang=(uz|ru|en)\b/)?.[1];
  if (saved) return saved === 'en' ? 'eng' : (saved as Lang);

  const country = String((req as any).cf?.country || req.headers.get('cf-ipcountry') || '').toUpperCase();
  const browser = (req.headers.get('accept-language') || '').toLowerCase().split(/[,;]/)[0].trim();
  if (country === 'UZ') return browser.startsWith('ru') ? 'ru' : 'uz';
  if (RUSSIAN_SPEAKING.has(country)) return 'ru';
  if (browser.startsWith('uz')) return 'uz';
  if (browser.startsWith('ru')) return 'ru';
  if (!country && !browser) return 'uz';
  return 'eng';
}

/* ───────────────────────── data ───────────────────────── */

const API_ORIGIN = 'https://api.ekeler.uz';
const CACHE_SECONDS = 300;

/**
 * Reads from the backend (through the service binding), with a short edge cache.
 * Returns the data, null when the backend says it doesn't exist, or undefined when the backend can't be reached.
 */
async function api<T>(path: string, env: Env, ctx: Ctx): Promise<T | null | undefined> {
  const key = new Request(`https://${CANONICAL_HOST}/__edge-cache${path}`);
  try {
    const hit = await caches.default.match(key);
    if (hit) return hit.status === 200 ? ((await hit.json()) as T) : null;
  } catch {
    // no cache available (local dev)
  }
  const usable = (r: Response | null) => !!r && (r.status === 200 || r.status === 404);
  let res: Response | null = null;
  try {
    if (env.API) res = await env.API.fetch(new Request(`${API_ORIGIN}${path}`));
  } catch {
    res = null;
  }
  if (!usable(res)) {
    try {
      res = await fetch(`${(env.API_URL || API_ORIGIN).replace(/\/$/, '')}${path}`);
    } catch {
      return undefined;
    }
  }
  if (!res || !usable(res)) return undefined; // backend trouble: don't cache, don't claim 404
  const body = res.status === 200 ? await res.text() : 'null';
  try {
    ctx.waitUntil(
      caches.default.put(key, new Response(body, { status: res.status, headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` } })),
    );
  } catch {
    // ignore
  }
  return res.status === 200 ? (JSON.parse(body) as T) : null;
}

type Row = Record<string, any>;
const SUFFIX: Record<Lang, string> = { uz: 'uz', ru: 'ru', eng: 'en' };
const pick = (row: Row, field: string, lang: Lang): string =>
  String(row[`${field}_${SUFFIX[lang]}`] || row[`${field}_uz`] || row[`${field}_ru`] || row[`${field}_en`] || '');
const mediaUrl = (p?: string | null) => (!p ? '' : p.startsWith('http') ? p : `${API_ORIGIN}${p}`);

/* ───────────────────────── pages ───────────────────────── */

interface Page {
  status: number;
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  /** Answer with a permanent redirect to this address (without language part). */
  redirectTo?: string;
  jsonLd: Row[];
  /** Page text for crawlers, inside <main>. */
  body: string;
}

async function resolvePage(path: string, lang: Lang, env: Env, ctx: Ctx): Promise<Page> {
  const fixed = PAGES[path];
  if (fixed) {
    const base: Page = {
      status: 200,
      path,
      title: fixed.title[lang],
      description: fixed.description[lang],
      noindex: fixed.noindex,
      jsonLd: [business(lang), website(lang)],
      body: '',
    };
    if (path !== '/') base.jsonLd.push(breadcrumbs(lang, [[PAGES['/'].name[lang], '/'], [fixed.name[lang], path]]));
    base.body = await fixedPageBody(path, lang, base, env, ctx);
    return base;
  }

  let m = path.match(/^\/products\/([^/]+)$/);
  if (m) {
    const p = await api<Row>(`/api/v1/products/${encodeURIComponent(m[1])}`, env, ctx);
    if (p === undefined) return unavailable(lang, path);
    if (!p) return notFound(lang, path);
    const canonical = productPath(p);
    if (canonical !== path) return { ...notFound(lang, path), redirectTo: canonical };
    return productPage(p, lang);
  }

  m = path.match(/^\/blog\/([^/]+)$/);
  if (m) {
    const post = await api<Row>(`/api/v1/posts/${encodeURIComponent(m[1])}`, env, ctx);
    if (post === undefined) return unavailable(lang, path);
    if (!post) return notFound(lang, path);
    return articlePage(post, lang);
  }

  return notFound(lang, path);
}

/** The backend couldn't be reached: crawlers are asked to come back later; visitors get the app as usual. */
function unavailable(lang: Lang, path: string): Page {
  return { ...notFound(lang, path), status: 503, title: 'Ekeler', description: PAGES['/'].description[lang] };
}

function notFound(lang: Lang, path: string): Page {
  const text = { uz: 'Sahifa topilmadi.', ru: 'Страница не найдена.', eng: 'Page not found.' }[lang];
  return {
    status: 404,
    path,
    title: NOT_FOUND_TITLE[lang],
    description: text,
    noindex: true,
    jsonLd: [],
    body: `<h1>${esc(text)}</h1><p><a href="${localizedPath(lang, '/')}">${esc(PAGES['/'].name[lang])}</a></p>`,
  };
}

async function fixedPageBody(path: string, lang: Lang, page: Page, env: Env, ctx: Ctx): Promise<string> {
  const heading = PAGE_H1[path]?.[lang] || PAGES[path].name[lang];
  let html = `<h1>${esc(heading)}</h1><p>${esc(page.description)}</p>`;

  if (path === '/' || path === '/products') {
    const list = (await api<Row[]>('/api/v1/products?page=0&size=50', env, ctx)) || [];
    if (list.length) {
      html += `<h2>${esc(PAGES['/products'].name[lang])}</h2><ul>`;
      for (const p of list) {
        html += `<li><a href="${localizedPath(lang, productPath(p))}">${esc(pick(p, 'title', lang))}</a>`;
        const short = pick(p, 'short_description', lang);
        if (short) html += ` — ${esc(short)}`;
        html += '</li>';
      }
      html += '</ul>';
    }
  }
  if (path === '/' || path === '/blog') {
    const posts = (await api<Row[]>('/api/v1/posts?page=0&size=50', env, ctx)) || [];
    if (posts.length) {
      html += `<h2>${esc(PAGES['/blog'].name[lang])}</h2><ul>`;
      for (const p of posts) {
        html += `<li><a href="${localizedPath(lang, `/blog/${p.slug}`)}">${esc(pick(p, 'title', lang))}</a>`;
        const ex = pick(p, 'excerpt', lang);
        if (ex) html += `<p>${esc(ex)}</p>`;
        html += '</li>';
      }
      html += '</ul>';
    }
  }
  if (path === '/contact-us' || path === '/') html += contactBlock(lang);
  return html;
}

function productPage(p: Row, lang: Lang): Page {
  const path = productPath(p);
  const title = pick(p, 'title', lang);
  const short = pick(p, 'short_description', lang);
  const description = pick(p, 'description', lang) || short;
  const images = [p.main_image, ...(Array.isArray(p.images) ? p.images : [])].filter(Boolean).map(mediaUrl);
  const specs: Record<string, string> =
    (p.custom_fields && (p.custom_fields[SUFFIX[lang]] || p.custom_fields.uz || p.custom_fields.ru || p.custom_fields.en)) || {};

  let body = `<h1>${esc(title)}</h1>`;
  if (description) body += `<p>${esc(description)}</p>`;
  const specRows = Object.entries(specs).filter(([k, v]) => k && v);
  if (specRows.length) {
    body += '<table>' + specRows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(String(v))}</td></tr>`).join('') + '</table>';
  }
  for (const src of images.slice(0, 4)) body += `<img src="${esc(src)}" alt="${esc(title)}" loading="lazy">`;
  body += contactBlock(lang);

  const url = localizedUrl(lang, path);
  return {
    status: 200,
    path,
    title: title.includes('Ekeler') ? title : `${title} — Ekeler`,
    description: (short || description || title).slice(0, 300),
    ogImage: images[0] || DEFAULT_OG_IMAGE,
    jsonLd: [
      business(lang),
      website(lang),
      breadcrumbs(lang, [
        [PAGES['/'].name[lang], '/'],
        [PAGES['/products'].name[lang], '/products'],
        [title, path],
      ]),
      {
        '@type': 'Product',
        '@id': `${url}#product`,
        name: title,
        description: description || short || title,
        url,
        image: images,
        brand: { '@type': 'Brand', name: BUSINESS.name },
        manufacturer: { '@id': `${SITE_URL}/#business` },
        ...(specRows.length
          ? { additionalProperty: specRows.map(([k, v]) => ({ '@type': 'PropertyValue', name: k, value: String(v) })) }
          : {}),
      },
    ],
    body,
  };
}

function articlePage(post: Row, lang: Lang): Page {
  const path = `/blog/${post.slug}`;
  const title = pick(post, 'title', lang);
  const excerpt = pick(post, 'excerpt', lang);
  const text = pick(post, 'body', lang);
  const cover = mediaUrl(post.cover_image);
  const url = localizedUrl(lang, path);
  const published = post.published_at || post.created_at;

  const graph: Row[] = [
    business(lang),
    website(lang),
    breadcrumbs(lang, [
      [PAGES['/'].name[lang], '/'],
      [PAGES['/blog'].name[lang], '/blog'],
      [title, path],
    ]),
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: title.slice(0, 110),
      description: excerpt || title,
      url,
      mainEntityOfPage: url,
      inLanguage: HREFLANG[lang],
      ...(cover ? { image: [cover] } : {}),
      datePublished: published,
      dateModified: post.updated_at || published,
      author: { '@type': 'Organization', name: BUSINESS.name, url: SITE_URL },
      publisher: { '@id': `${SITE_URL}/#business` },
    },
  ];
  const faq = extractFaq(text);
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }

  let body = `<article><h1>${esc(title)}</h1>`;
  if (excerpt) body += `<p>${esc(excerpt)}</p>`;
  if (cover) body += `<img src="${esc(cover)}" alt="${esc(title)}">`;
  body += markdownToHtml(text) + '</article>' + contactBlock(lang);

  return {
    status: 200,
    path,
    title: title.includes('Ekeler') ? title : `${title} — Ekeler`,
    description: (excerpt || title).slice(0, 300),
    ogType: 'article',
    ogImage: cover || DEFAULT_OG_IMAGE,
    jsonLd: graph,
    body,
  };
}

function contactBlock(lang: Lang): string {
  const label = { uz: 'Aloqa', ru: 'Контакты', eng: 'Contact' }[lang];
  return (
    `<section><h2>${esc(label)}</h2><address>${esc(BUSINESS.name)}, ${esc(BUSINESS.street[lang])}, ${esc(BUSINESS.city[lang])}<br>` +
    `<a href="tel:${BUSINESS.phone}">${esc(BUSINESS.phoneLabel)}</a> · <a href="mailto:${BUSINESS.email}">${esc(BUSINESS.email)}</a></address>` +
    `<p><a href="${localizedPath(lang, '/contact-us')}">${esc(PAGES['/contact-us'].name[lang])}</a></p></section>`
  );
}

/* ───────────────────────── structured data ───────────────────────── */

function business(lang: Lang): Row {
  return {
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/#business`,
    name: BUSINESS.name,
    url: localizedUrl(lang, '/'),
    logo: BUSINESS.logo,
    image: DEFAULT_OG_IMAGE,
    description: PAGES['/'].description[lang],
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    foundingDate: BUSINESS.foundingDate,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.street[lang],
      addressLocality: BUSINESS.city[lang],
      addressCountry: BUSINESS.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: BUSINESS.lat, longitude: BUSINESS.lng },
    areaServed: { '@type': 'Country', name: 'Uzbekistan' },
  };
}

function website(lang: Lang): Row {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: localizedUrl(lang, '/'),
    name: BUSINESS.name,
    inLanguage: HREFLANG[lang],
    publisher: { '@id': `${SITE_URL}/#business` },
  };
}

function breadcrumbs(lang: Lang, items: [string, string][]): Row {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: localizedUrl(lang, path),
    })),
  };
}

/** Questions from an article's "Frequently asked questions" section: "### question" followed by its answer. */
function extractFaq(text: string): [string, string][] {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const out: [string, string][] = [];
  let inFaq = false;
  let q = '';
  let answer: string[] = [];
  const flush = () => {
    const a = answer.join(' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (q && a) out.push([q, a]);
    q = '';
    answer = [];
  };
  for (const line of lines) {
    if (/^##\s/.test(line)) {
      flush();
      inFaq = /savol|вопрос|faq|question/i.test(line);
      continue;
    }
    if (!inFaq) continue;
    if (/^###\s/.test(line)) {
      flush();
      q = line.replace(/^###\s+/, '').replace(/\*\*/g, '').trim();
    } else if (q && line.trim() && !/^!\[/.test(line)) {
      answer.push(line.replace(/^[-*>]\s+|^\d+[.)]\s+/, '').trim());
    }
  }
  flush();
  return out;
}

/** The same small Markdown subset the article page renders (headings, lists, quotes, bold, images). */
function markdownToHtml(text: string): string {
  const inline = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith('### ')) return `<h3>${inline(block.slice(4))}</h3>`;
      if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`;
      const img = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (img) {
        const src = img[2].startsWith('/media/') || img[2].startsWith('https://') ? mediaUrl(img[2]) : '';
        if (src) return `<figure><img src="${esc(src)}" alt="${esc(img[1])}" loading="lazy">${img[1] ? `<figcaption>${esc(img[1])}</figcaption>` : ''}</figure>`;
      }
      const lines = block.split('\n');
      if (lines.every((l) => /^\d+[.)] /.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+[.)] /, ''))}</li>`).join('')}</ol>`;
      if (lines.every((l) => /^[-*] /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
      if (lines.every((l) => l.startsWith('>'))) return `<blockquote>${inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</blockquote>`;
      return `<p>${lines.map(inline).join('<br>')}</p>`;
    })
    .join('');
}

/* ───────────────────────── HTML ───────────────────────── */

function headTags(page: Page, lang: Lang, req: Request): string {
  const url = localizedUrl(lang, page.path);
  const image = page.ogImage || DEFAULT_OG_IMAGE;
  const t: string[] = [
    `<title data-static>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" data-static>`,
  ];
  if (page.noindex) t.push('<meta name="robots" content="noindex,follow" data-static>');
  if (page.status === 200) {
    t.push(`<link rel="canonical" href="${esc(url)}" data-static>`);
    if (!page.noindex) {
      for (const l of LANGS) t.push(`<link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(localizedUrl(l, page.path))}" data-static>`);
      t.push(`<link rel="alternate" hreflang="x-default" href="${esc(localizedUrl('uz', page.path))}" data-static>`);
    }
    t.push(`<meta property="og:url" content="${esc(url)}" data-static>`);
  }
  t.push(
    `<meta property="og:type" content="${page.ogType || 'website'}" data-static>`,
    '<meta property="og:site_name" content="Ekeler" data-static>',
    `<meta property="og:title" content="${esc(page.title)}" data-static>`,
    `<meta property="og:description" content="${esc(page.description)}" data-static>`,
    `<meta property="og:image" content="${esc(image)}" data-static>`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" data-static>`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" data-static>`),
    '<meta name="twitter:card" content="summary_large_image" data-static>',
    `<meta name="twitter:title" content="${esc(page.title)}" data-static>`,
    `<meta name="twitter:description" content="${esc(page.description)}" data-static>`,
    `<meta name="twitter:image" content="${esc(image)}" data-static>`,
  );
  if (image === DEFAULT_OG_IMAGE) {
    t.push('<meta property="og:image:width" content="1200" data-static>', '<meta property="og:image:height" content="630" data-static>');
  }
  if (page.jsonLd.length) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': page.jsonLd }).replace(/</g, '\\u003c');
    t.push(`<script type="application/ld+json" data-ld>${json}</script>`);
  }
  const country = String((req as any).cf?.country || req.headers.get('cf-ipcountry') || '').toUpperCase();
  if (/^[A-Z]{2}$/.test(country)) t.push(`<meta name="ekeler-country" content="${country}">`);
  return t.join('\n    ');
}

function crawlerBody(page: Page, lang: Lang): string {
  const nav = ['/products', '/about', '/industries', '/blog', '/contact-us']
    .map((p) => `<a href="${localizedPath(lang, p)}">${esc(PAGES[p].name[lang])}</a>`)
    .join(' · ');
  const langs = LANGS.map(
    (l) => `<a href="${localizedPath(l, page.status === 200 ? page.path : '/')}" hreflang="${HREFLANG[l]}">${{ uz: "O'zbekcha", ru: 'Русский', eng: 'English' }[l]}</a>`,
  ).join(' · ');
  return (
    `<header><a href="${localizedPath(lang, '/')}">${esc(BUSINESS.name)}</a><nav>${nav}</nav></header>` +
    `<main>${page.body}</main>` +
    `<footer><p>© ${new Date().getUTCFullYear()} ${esc(BUSINESS.name)}</p><nav>${langs}</nav></footer>`
  );
}

function render(shell: Response, page: Page, lang: Lang, bot: boolean, req: Request): Response {
  const head = headTags(page, lang, req);
  let rewriter = new HTMLRewriter()
    .on('html', { element: (el: any) => el.setAttribute('lang', HREFLANG[lang]) })
    .on('[data-static]', { element: (el: any) => el.remove() })
    .on('link[rel="alternate"][hreflang]', { element: (el: any) => el.remove() })
    // The home photo preload only helps the home page.
    .on('link[data-home-only]', { element: (el: any) => (page.path === '/' && page.status === 200 ? el.removeAttribute('data-home-only') : el.remove()) })
    .on('head', { element: (el: any) => el.append(head, { html: true }) });
  if (bot) rewriter = rewriter.on('#root', { element: (el: any) => el.setInnerContent(crawlerBody(page, lang), { html: true }) });

  const headers = new Headers(shell.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('Content-Language', HREFLANG[lang]);
  headers.set('Vary', 'Accept-Language, Cookie, User-Agent');
  headers.delete('ETag');
  headers.delete('Content-Length');
  if (page.noindex) headers.set('X-Robots-Tag', 'noindex');

  let status = page.status;
  if (status === 503) {
    if (bot) headers.set('Retry-After', '120');
    else status = 200;
  }
  return rewriter.transform(new Response(shell.body, { status, headers }));
}

/* ───────────────────────── sitemap ───────────────────────── */

async function sitemap(env: Env, ctx: Ctx): Promise<Response> {
  const [products, posts] = await Promise.all([
    api<Row[]>('/api/v1/products?page=0&size=200', env, ctx),
    api<Row[]>('/api/v1/posts?page=0&size=200', env, ctx),
  ]);
  const entries: { path: string; lastmod?: string; priority: string; changefreq: string }[] = [];
  const PRIORITY: Record<string, [string, string]> = {
    '/': ['1.0', 'weekly'],
    '/products': ['0.9', 'weekly'],
    '/about': ['0.7', 'monthly'],
    '/industries': ['0.7', 'monthly'],
    '/contact-us': ['0.7', 'monthly'],
    '/blog': ['0.7', 'weekly'],
  };
  for (const [path, meta] of Object.entries(PAGES)) {
    if (meta.noindex) continue;
    const [priority, changefreq] = PRIORITY[path] || ['0.5', 'monthly'];
    entries.push({ path, priority, changefreq });
  }
  for (const p of products || []) entries.push({ path: productPath(p), lastmod: p.updated_at || p.created_at, priority: '0.8', changefreq: 'monthly' });
  for (const p of posts || []) {
    entries.push({ path: `/blog/${p.slug}`, lastmod: p.updated_at || p.published_at || p.created_at, priority: '0.6', changefreq: 'monthly' });
  }

  let xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
  for (const e of entries) {
    const alternates =
      LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(localizedUrl(l, e.path))}"/>`).join('\n') +
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(localizedUrl('uz', e.path))}"/>`;
    for (const l of LANGS) {
      xml += `  <url>\n    <loc>${esc(localizedUrl(l, e.path))}</loc>\n`;
      if (e.lastmod) xml += `    <lastmod>${esc(String(e.lastmod).slice(0, 10))}</lastmod>\n`;
      xml += `    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n${alternates}\n  </url>\n`;
    }
  }
  xml += '</urlset>\n';
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}

/* ───────────────────────── llms.txt ───────────────────────── */

/** A Markdown summary for AI agents, following https://llmstxt.org: title, short summary, then sections of links. */
async function llmsTxt(env: Env, ctx: Ctx): Promise<Response> {
  const [products, posts] = await Promise.all([
    api<Row[]>('/api/v1/products?page=0&size=200', env, ctx),
    api<Row[]>('/api/v1/posts?page=0&size=200', env, ctx),
  ]);
  const en = (p: string) => localizedUrl('eng', p);
  const line = (title: string, url: string, note?: string) => `- [${title.replace(/[[\]]/g, '')}](${url})${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`;
  const out: string[] = [
    '# Ekeler',
    '',
    '> Ekeler makes honeycomb board (sota karton / сотовый картон) in Tashkent, Uzbekistan: a light, strong, recyclable paper packaging material used instead of wood, plywood and foam to pack and protect goods in logistics, furniture making, construction and the automotive industry. Panels are cut to any size; standard orders are ready in 2–3 days.',
    '',
    `The site is available in Uzbek (${localizedUrl('uz', '/')}), Russian (${localizedUrl('ru', '/')}) and English (${en('/')}); the links below are the English versions. To ask for a price, use the contact page or call ${BUSINESS.phoneLabel}, email ${BUSINESS.email}. Address: ${BUSINESS.street.eng}, ${BUSINESS.city.eng}.`,
    '',
    '## Pages',
    '',
    ...['/', '/products', '/industries', '/about', '/blog', '/contact-us'].map((p) => line(PAGES[p].name.eng, en(p), PAGES[p].description.eng)),
  ];
  if (products?.length) {
    out.push('', '## Products', '');
    for (const p of products) out.push(line(pick(p, 'title', 'eng'), en(productPath(p)), pick(p, 'short_description', 'eng')));
  }
  if (posts?.length) {
    out.push('', '## Articles', '');
    for (const p of posts) out.push(line(pick(p, 'title', 'eng'), en(`/blog/${p.slug}`), pick(p, 'excerpt', 'eng')));
  }
  out.push(
    '',
    '## Optional',
    '',
    line('Sitemap', `${SITE_URL}/sitemap.xml`, 'every page in all three languages'),
    line(PAGES['/privacy-policy'].name.eng, en('/privacy-policy')),
    line(PAGES['/terms-of-use'].name.eng, en('/terms-of-use')),
    '',
  );
  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}

/* ───────────────────────── helpers ───────────────────────── */

function redirect(location: string, status: 301 | 302, extra: Record<string, string> = {}): Response {
  return new Response(null, { status, headers: { Location: location, ...extra } });
}

function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
