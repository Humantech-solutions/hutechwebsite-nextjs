// Newsletter content from the WordPress REST API (post type: hutech_newsletter)

const WP_BASE_URL = process.env.NEXT_PUBLIC_WORDPRESS_API_URL?.replace(/\/graphql\/?$/i, "");

export interface NewsletterPageData {
  title: string;
  heroTagline?: string;
  heroTitle?: string;
  heroDescription?: string;
  heroBgImage?: string;
  listHeading?: string;
  emptyMessage?: string;
  subscribeText?: string;
  subscribePoints?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaBtnText?: string;
  ctaBtnUrl?: string;
}

export interface NewsletterIssue {
  slug: string;
  title: string;
  date: string;
  isoDate: string;
  issueNumber?: string;
  bannerLabel?: string;
  summary?: string;
  author?: string;
  image?: string;
  contentHtml: string;
  highlights: string[];
  pdfUrl?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaBtnText?: string;
  ctaBtnUrl?: string;
}

// Throws on a failed request, so "CMS is down" is never mistaken for "does not exist"
async function fetchRest(path: string): Promise<{ items: any[]; totalPages: number }> {
  if (!WP_BASE_URL) throw new Error("NEXT_PUBLIC_WORDPRESS_API_URL is not set");

  const res = await fetch(`${WP_BASE_URL}/wp-json/wp/v2/${path}`, {
    ...(process.env.NODE_ENV === "development"
      ? { cache: "no-store" as const }
      : { next: { revalidate: 60 } }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`WordPress REST ${res.status} for ${path}`);

  return {
    items: await res.json(),
    totalPages: Number(res.headers.get("x-wp-totalpages") || 1),
  };
}

const text = (value: unknown) =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

// WordPress returns titles with HTML entities (&#8217; &amp; ...)
function decodeEntities(value = "") {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
  return value.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, code: string) => {
    if (code[0] !== "#") return named[code] ?? match;
    const hex = code[1].toLowerCase() === "x";
    return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

function toIssue(node: any): NewsletterIssue {
  const f = node.acf || {};
  const isoDate = text(f.issue_date) || node.date.slice(0, 10);

  return {
    slug: node.slug,
    title: decodeEntities(node.title?.rendered),
    isoDate,
    date: new Date(isoDate).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }),
    issueNumber: text(f.issue_number),
    bannerLabel: text(f.banner_label),
    summary: text(f.summary),
    author: text(f.author_name),
    image: node._embedded?.["wp:featuredmedia"]?.[0]?.source_url,
    contentHtml: node.content?.rendered || "",
    highlights: String(f.highlights || "")
      .split(/\r?\n|<br\s*\/?>/i)
      .map((line) => line.trim())
      .filter(Boolean),
    pdfUrl: text(f.pdf_file?.url),
    ctaTitle: text(f.cta_title),
    ctaDescription: text(f.cta_description),
    ctaBtnText: text(f.cta_button_text),
    ctaBtnUrl: text(f.cta_button_url),
  };
}

const ISSUE_QUERY = "hutech_newsletter?acf_format=standard&_embed=wp:featuredmedia";

export async function getNewsletterIssues(): Promise<NewsletterIssue[]> {
  try {
    const first = await fetchRest(`${ISSUE_QUERY}&per_page=100&page=1`);
    const rest = await Promise.all(
      Array.from({ length: first.totalPages - 1 }, (_, i) =>
        fetchRest(`${ISSUE_QUERY}&per_page=100&page=${i + 2}`)
      )
    );
    return [first, ...rest]
      .flatMap((page) => page.items)
      .map(toIssue)
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  } catch (err) {
    console.warn("[WP] getNewsletterIssues failed:", err);
    return [];
  }
}

export async function getNewsletterBySlug(slug: string): Promise<NewsletterIssue | null> {
  const { items } = await fetchRest(`${ISSUE_QUERY}&slug=${encodeURIComponent(slug)}`);
  return items[0] ? toIssue(items[0]) : null;
}

export async function getNewsletterPageData(): Promise<NewsletterPageData | null> {
  try {
    const { items } = await fetchRest("pages?slug=newsletter&acf_format=standard");
    const node = items[0];
    if (!node) return null;
    const f = node.acf || {};

    return {
      title: decodeEntities(node.title?.rendered),
      heroTagline: text(f.hero_tagline),
      heroTitle: text(f.hero_title),
      heroDescription: text(f.hero_description),
      heroBgImage: text(f.hero_bg_image?.url),
      listHeading: text(f.list_heading),
      emptyMessage: text(f.empty_message),
      subscribeText: text(f.subscribe_text),
      subscribePoints: text(f.subscribe_points),
      ctaTitle: text(f.cta_title),
      ctaDescription: text(f.cta_description),
      ctaBtnText: text(f.cta_button_text),
      ctaBtnUrl: text(f.cta_button_url),
    };
  } catch (err) {
    console.warn("[WP] getNewsletterPageData failed:", err);
    return null;
  }
}
