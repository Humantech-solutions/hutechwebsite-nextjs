import { MASTER_PAGE_DATA } from "@/lib/data/legacy-modernization";
import type { ModernProductData } from "@/components/products/ModernProductTemplate";
import { PRODUCT_1_DATA } from "@/lib/product-1-data";
import { DEFAULT_PRODUCTS, getDefaultProduct, toProductAdapter, type ProductItem } from "@/lib/product-catalog";
import { mapProductToModernData } from "@/lib/product-adapter";
import { CaseStudy } from "@/lib/data/case-studies";
import { getIPublishAllBlogs } from "@/lib/ipublish";
// WordPress GraphQL API integration for Hutech Solutions
// Replace NEXT_PUBLIC_WORDPRESS_API_URL in .env.local with your WordPress site's GraphQL endpoint

const WORDPRESS_API_URL = process.env.NEXT_PUBLIC_WORDPRESS_API_URL;
const WORDPRESS_BASE_URL = WORDPRESS_API_URL?.replace(/\/graphql\/?$/i, "");

/**
 * Normalize a raw WordPress URL from ACF link fields into a clean Next.js path.
 * - Strips the WordPress CMS base domain (e.g. cms.hutechsolutions.ai)
 * - Rewrites WordPress CPT permalink slugs to their Next.js equivalents:
 *     /blog/hutech_service/<slug> → /services/<slug>/
 *     /blog/hutech_event/<slug>   → /resources/events/<slug>/
 *     /blog/case_study/<slug>     → /resources/case-studies/<slug>/
 *     /blog/hutech_news/<slug>    → /company/news/<slug>/
 *     /blog/hutech_career/<slug>  → /careers/<slug>/
 *     /blog/hutech_document/<slug>→ /resources/hutech-documents/<slug>/
 *     /blog/hutech_press_release/<slug> → /company/press-release/<slug>/
 */
function normalizeWpUrl(url?: string | null): string {
  if (!url) return "";
  let path = url;
  // Strip the WP CMS base URL to get a relative path
  if (WORDPRESS_BASE_URL && path.startsWith(WORDPRESS_BASE_URL)) {
    path = path.slice(WORDPRESS_BASE_URL.length);
  } else if (/^https?:\/\//i.test(path)) {
    // Strip any other absolute domain, keeping only the path
    try { path = new URL(path).pathname; } catch { /* keep as is */ }
  }
  // Rewrite WP CPT slugs
  path = path
    .replace(/^\/blog\/hutech_service\//, "/services/")
    .replace(/^\/blog\/hutech_event\//, "/resources/events/")
    .replace(/^\/blog\/case_study\//, "/resources/case-studies/")
    .replace(/^\/blog\/hutech_news\//, "/company/news/")
    .replace(/^\/blog\/hutech_career\//, "/careers/")
    .replace(/^\/blog\/hutech_press_release\//, "/company/press-release/")
    .replace(/^\/blog\/hutech_document\//, "/resources/hutech-documents/");
  // Ensure trailing slash
  if (path && !path.endsWith("/") && !path.includes("#") && !path.includes("?")) {
    path = path + "/";
  }
  return path || "#";
}


const DEFAULT_BLOG_IMAGE =
  "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800";
const DEFAULT_EVENT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920";
const DEFAULT_EVENT_CTA_IMAGE =
  "https://images.unsplash.com/photo-1511512578047-dfb367046420?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
const DEFAULT_SPEAKER_IMAGE =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400";
const DEFAULT_CASE_STUDY_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920";
const DEFAULT_CONTACT_OFFICE_IMAGES = [
  "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1549144511-f099e773c147?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1582650625119-3a31f8fa2699?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=800&auto=format&fit=crop",
];
const DEFAULT_LEADER_IMAGES = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
];
const DEFAULT_PARTNER_MEET_IMAGES = [
  "/images/partner-card-oots.png",
  "/images/partner-card-maconsus.png",
  "/images/partner-card-nasscom.png",
];
const DEFAULT_PARTNER_LOGOS = [
  "https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/a/a8/Microsoft_Azure_Logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/d/d4/ServiceNow_logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/5/50/Oracle_logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/f/ff/Snowflake_Logo.svg",
  "https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg",
];

function isBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim() === "";
}

function nonBlank(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

function normalizeBlankStrings<T>(value: T): T {
  if (isBlankString(value)) return undefined as T;
  if (Array.isArray(value)) return value.map(normalizeBlankStrings) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        normalizeBlankStrings(item),
      ])
    ) as T;
  }
  return value;
}

// ─── Fetch Utility ──────────────────────────────────────────────────────────

export async function fetchGraphQL(query: string, variables = {}) {
  if (!WORDPRESS_API_URL) {
    console.warn("[WP] NEXT_PUBLIC_WORDPRESS_API_URL is not set. Using static fallback data.");
    return { data: null, errors: [{ message: "WORDPRESS_API_URL missing" }] };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

    const res = await fetch(WORDPRESS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
      ...(process.env.NODE_ENV === "development"
        ? { cache: "no-store" }
        : { next: { revalidate: 60 } }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const queryPreview = query.trim().split("\n")[0].trim().slice(0, 80);
      console.warn(`[WP] HTTP ${res.status}: ${res.statusText} [${queryPreview}]`);
      try {
        const text = await res.text();
        console.warn(`[WP] Error Body: ${text}`);
      } catch (e) { }
      return { data: null, errors: [{ message: `HTTP ${res.status}` }] };
    }

    const json = await res.json();
    if (json.errors) {
      console.warn("[WP] GraphQL errors:", JSON.stringify(json.errors));
    }
    return normalizeBlankStrings(json);
  } catch (err: any) {
    if (err.name === "AbortError") {
      console.warn("[WP] Request timed out after 10s");
    } else {
      console.warn("[WP] Fetch error:", err.message);
    }
    return { data: null, errors: [{ message: err.message }] };
  }
}

// ─── Helper to extract image URL from ACF image field ────────────────────────
function imgUrl(field: any): string | undefined {
  if (!field) return undefined;
  if (typeof field === "string") return nonBlank(field);
  const url =
    field?.node?.sourceUrl || field?.node?.mediaItemUrl || field?.sourceUrl || field?.mediaItemUrl;
  return nonBlank(url);
}

// ─── Homepage Query ──────────────────────────────────────────────────────────

export type ChromeMenuItem = {
  id?: number;
  parentId?: number;
  label: string;
  path: string;
  object?: string;
  type?: string;
  category?: string;
  parentSection?: string;
  description?: string;
  exploreText?: string;
  icon?: string;
  iconUrl?: string;
  children?: ChromeMenuItem[];
};

export type DropdownItem = {
  name: string;
  path: string;
  description?: string;
  exploreText?: string;
  icon?: string;
  iconUrl?: string;
};

export type DropdownSection = {
  title: string;
  path?: string;
  description?: string;
  icon?: string;
  iconUrl?: string;
  items: DropdownItem[];
};

export type HeaderNavItem = {
  label: string;
  path: string;
  dropdown?: DropdownSection[];
};

export type TopNavChromeData = {
  backgroundColor?: string;
  textColor?: string;
  textHoverColor?: string;
  hoverColor?: string;
  phones?: { text?: string; url?: string }[];
  emails?: { text?: string; url?: string }[];
  socials?: { id?: number; icon?: string; url?: string }[];
};

export type HeaderChromeData = {
  logoUrl?: string;
  logoAlt?: string;
  topNav?: TopNavChromeData;
  navItems?: HeaderNavItem[];
  megaCard?: {
    title?: string;
    text?: string;
    buttonText?: string;
    buttonUrl?: string;
  };
  megaBottomLinks?: { name: string; path: string; icon?: string; iconUrl?: string }[];
  megaBottomTagline?: string;
  mobileCta?: { label?: string; url?: string };
  mobileFooter?: { left?: string; right?: string };
};

export type FooterChromeData = {
  titles?: {
    services?: string;
    industries?: string;
    resources?: string;
    company?: string;
    caseStudies?: string;
    locations?: string;
    about?: string;
  };
  menus?: {
    services?: { name: string; path: string; icon?: string; iconUrl?: string }[];
    industries?: { name: string; path: string; icon?: string; iconUrl?: string }[];
    resources?: { name: string; path: string; icon?: string; iconUrl?: string }[];
    company?: { name: string; path: string; icon?: string; iconUrl?: string }[];
    caseStudies?: { name: string; path: string; icon?: string; iconUrl?: string }[];
    legal?: { name: string; path: string; icon?: string; iconUrl?: string }[];
  };
  offices?: {
    title?: string;
    company?: string;
    address?: string[];
    phone?: string;
    phoneUrl?: string;
    email?: string;
    mapUrl?: string;
  }[];
  about?: {
    text?: string;
    linkText?: string;
    linkUrl?: string;
  };
  badges?: { src: string; alt: string; href?: string }[];
  socials?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  socialIcons?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  copyright?: string;
};

export type SiteChromeData = {
  topNav?: TopNavChromeData;
  header: HeaderChromeData;
  footer: FooterChromeData;
};

export function normalizeMenuPath(rawPath: string | undefined): string {
  if (!rawPath || rawPath === "#" || rawPath === "") return "#";
  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("mailto:") ||
    rawPath.startsWith("tel:")
  ) {
    if (WORDPRESS_BASE_URL && rawPath.startsWith(WORDPRESS_BASE_URL)) {
      rawPath = rawPath.slice(WORDPRESS_BASE_URL.length);
    } else {
      return rawPath;
    }
  }

  let p = rawPath.trim();

  // Strip duplicate parent path chaining (e.g. /industries/services/... or /services/industries/...)
  p = p
    .replace(/^\/industries\/services\//i, "/industries/")
    .replace(/^\/services\/industries\//i, "/services/");

  // Rewrite WP CPT slugs to Next.js routes
  p = p
    .replace(/^\/(?:blog\/)?(?:hutech_service|service)\//i, "/services/")
    .replace(/^\/(?:blog\/)?(?:hutech_industry|industry|industries)\//i, "/industries/")
    .replace(/^\/(?:blog\/)?(?:case_study|case-study|case-studies)\//i, "/resources/case-studies/")
    .replace(/^\/(?:blog\/)?(?:hutech_event|event|events)\//i, "/resources/events/")
    .replace(/^\/(?:blog\/)?(?:hutech_news|news)\//i, "/company/news/")
    .replace(/^\/(?:blog\/)?(?:hutech_career|career|careers)\//i, "/careers/")
    .replace(/^\/(?:blog\/)?(?:hutech_press_release|press_release|press-release)\//i, "/company/press-release/")
    .replace(/^\/(?:blog\/)?(?:hutech_document|hutech-document|hutech-documents|documents)\//i, "/resources/hutech-documents/");

  // Normalize slashes
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);

  // Clean again after slashes normalized
  p = p
    .replace(/^\/industries\/services\//i, "/industries/")
    .replace(/^\/services\/industries\//i, "/services/");

  // Map known routes
  if (p === "/home") return "/";
  if (p === "/services" || p.startsWith("/services/")) return p;
  if (p === "/industries" || p.startsWith("/industries/")) return p;
  if (p === "/events" || p.startsWith("/events/")) return p.replace(/^\/events/, "/resources/events");
  if (p === "/case-studies" || p.startsWith("/case-studies/")) return p.replace(/^\/case-studies/, "/resources/case-studies");
  if (p === "/blogs" || p.startsWith("/blogs/")) return p.replace(/^\/blogs/, "/resources/blogs");
  if (p === "/hutech-documents" || p.startsWith("/hutech-documents/")) return p.replace(/^\/hutech-documents/, "/resources/hutech-documents");
  if (p === "/leadership") return "/company/leadership";
  if (p === "/vision-mission-values") return "/company/vision-mission-values";
  if (p === "/partnership") return "/company/partnership";
  if (p === "/life-at-hutech") return "/company/life-at-hutech";
  if (p === "/awards") return "/company/awards";
  if (p === "/press-release" || p.startsWith("/press-release/")) return p.replace(/^\/press-release/, "/company/press-release");
  if (p === "/news" || p.startsWith("/news/")) return p.replace(/^\/news/, "/company/news");

  return p;
}

function applyParentSlug(parentPath: string | undefined, childPath: string | undefined): string {
  let normChild = normalizeMenuPath(childPath);
  if (normChild === "#" || normChild.startsWith("http") || normChild === "/") return normChild;

  // Clean any cross-section prefixes if inside a specific parent section
  if (parentPath === "/industries") {
    normChild = normChild
      .replace(/^\/services\//i, "/industries/")
      .replace(/^\/industries\/services\//i, "/industries/");
  } else if (parentPath === "/services") {
    normChild = normChild
      .replace(/^\/industries\//i, "/services/")
      .replace(/^\/services\/industries\//i, "/services/");
  }

  const topSections = ["/services", "/resources", "/company", "/about", "/careers", "/contact", "/industries", "/products"];
  if (topSections.some((s) => normChild === s || normChild.startsWith(`${s}/`))) {
    return normChild;
  }

  const p = parentPath || "#";
  if (p === "#" || p === "/") return normChild;

  const cleanP = p.replace(/\/$/, "");
  if (!normChild.startsWith(cleanP + "/") && normChild !== cleanP) {
    return `${cleanP}${normChild.startsWith("/") ? normChild : `/${normChild}`}`;
  }
  return normChild;
}

function flattenMenuItems(
  items?: ChromeMenuItem[],
  parentPath?: string
): DropdownItem[] {
  return (items || []).map((item) => {
    let effectiveParent = parentPath;
    const obj = item.object || "";
    const cat = (item.category || item.parentSection || "").toLowerCase();

    // Determine parent route dynamically:
    if (cat === "industries" || cat === "industry" || cat.includes("industr")) {
      effectiveParent = "/industries";
    } else if (parentPath === "/industries" || parentPath?.startsWith("/industries")) {
      effectiveParent = "/industries";
    } else if (cat === "services" || cat === "service" || cat.includes("service")) {
      effectiveParent = "/services";
    } else if (parentPath === "/services" || parentPath?.startsWith("/services")) {
      effectiveParent = "/services";
    } else if (obj === "industry" || obj === "industries" || obj === "hutech_industry") {
      effectiveParent = "/industries";
    } else if (obj === "service" || obj === "hutech_service") {
      if (!effectiveParent) {
        effectiveParent = "/services";
      }
    }

    let finalPath = effectiveParent ? applyParentSlug(effectiveParent, item.path) : normalizeMenuPath(item.path);

    // Prevent cross-prefix pollution
    if (effectiveParent === "/industries") {
      finalPath = finalPath
        .replace(/^\/industries\/services\//i, "/industries/")
        .replace(/^\/services\//i, "/industries/");
    } else if (effectiveParent === "/services") {
      finalPath = finalPath
        .replace(/^\/services\/industries\//i, "/services/")
        .replace(/^\/industries\//i, "/services/");
    }

    return {
      name: item.label,
      path: finalPath,
      description: item.description,
      exploreText: item.exploreText,
      icon: item.icon || item.iconUrl || "",
      iconUrl: item.iconUrl || item.icon || "",
    };
  });
}

function transformPrimaryMenu(items?: ChromeMenuItem[]): HeaderNavItem[] {
  return (items || []).map((item) => {
    const isServicesOrWhatWeDo =
      item.label.toLowerCase().includes("service") ||
      item.label.toLowerCase().includes("what we do");

    const isIndustries =
      item.label.toLowerCase().includes("industry") ||
      item.label.toLowerCase().includes("industries");

    const parentPath = isServicesOrWhatWeDo
      ? "/services"
      : isIndustries
        ? "/industries"
        : item.path && item.path !== "#" && item.path !== "/"
          ? normalizeMenuPath(item.path)
          : `/${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    const dropdown = item.children?.length
      ? item.children.map((section, sectionIdx) => {
        const sectionPath = normalizeMenuPath(section.path);
        const isSectionServices =
          isServicesOrWhatWeDo &&
          (sectionIdx === 0 || section.label.toLowerCase().includes("service"));

        const isSectionIndustries =
          isIndustries || section.label.toLowerCase().includes("industr");

        const effectiveParent = isSectionIndustries
          ? "/industries"
          : isSectionServices
            ? "/services"
            : parentPath;

        const resolveItemPath = (rawPath?: string) => {
          const norm = normalizeMenuPath(rawPath);
          if (norm === "#" || norm === "/" || norm.startsWith("http")) return norm;
          let result = applyParentSlug(effectiveParent, norm);
          if (effectiveParent === "/industries") {
            result = result
              .replace(/^\/industries\/services\//i, "/industries/")
              .replace(/^\/services\//i, "/industries/");
          } else if (effectiveParent === "/services") {
            result = result
              .replace(/^\/services\/industries\//i, "/services/")
              .replace(/^\/industries\//i, "/services/");
          }
          return result;
        };

        return {
          title: section.label,
          path:
            sectionPath === "#" && isServicesOrWhatWeDo && sectionIdx === 0
              ? "/services"
              : sectionPath === "#" && isSectionIndustries
                ? "/industries"
                : resolveItemPath(section.path),
          description: (section as any).description,
          icon: (section as any).icon || (section as any).iconUrl || "",
          iconUrl: (section as any).iconUrl || (section as any).icon || "",
          items: section.children?.length
            ? flattenMenuItems(section.children, effectiveParent)
            : [
              {
                name: section.label,
                path:
                  sectionPath === "#" && isServicesOrWhatWeDo && sectionIdx === 0
                    ? "/services"
                    : sectionPath === "#" && isSectionIndustries
                      ? "/industries"
                      : resolveItemPath(section.path),
                description: (section as any).description,
                exploreText: (section as any).exploreText,
                icon: (section as any).icon || (section as any).iconUrl || "",
                iconUrl: (section as any).iconUrl || (section as any).icon || "",
              },
            ],
        };
      })
      : undefined;

    return {
      label: item.label,
      path: isServicesOrWhatWeDo
        ? "/services"
        : isIndustries
          ? "/industries"
          : item.path
            ? normalizeMenuPath(item.path)
            : "#",
      dropdown,
    };
  });
}

export async function getSiteChrome(): Promise<SiteChromeData | null> {
  if (!WORDPRESS_BASE_URL) {
    return null;
  }

  try {
    const res = await fetch(`${WORDPRESS_BASE_URL}/wp-json/hutech/v1/site-chrome`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.warn(`[WP] Could not fetch site chrome. HTTP ${res.status}`);
      return null;
    }

    const raw = normalizeBlankStrings(await res.json()) as any;
    const menus = raw?.menus || {};

    return {
      topNav: raw?.topNav,
      header: {
        ...raw.header,
        topNav: raw?.topNav,
        navItems: transformPrimaryMenu(menus.primary),
        megaBottomLinks: flattenMenuItems(menus.megaBottom),
      },
      footer: {
        ...raw.footer,
        menus: {
          services: flattenMenuItems(menus.footerServices, "/services"),
          industries: flattenMenuItems(menus.footerIndustries, "/industries"),
          resources: flattenMenuItems(menus.footerResources, "/resources"),
          company: flattenMenuItems(menus.footerCompany, "/company"),
          caseStudies: flattenMenuItems(menus.footerCaseStudies, "/resources/case-studies"),
          legal: flattenMenuItems(menus.footerLegal, "/legal"),
        },
      },
    };
  } catch (err: any) {
    console.warn("[WP] getSiteChrome() failed:", err?.message || err);
    return null;
  }
}

const SLIDE_FIELDS = `
  eyebrow
  title
  description
  btn1Text
  btn1Link
  btn2Text
  btn2Link
  image { node { sourceUrl } }
  alt
`;

const PARTNER_FIELDS = `
  name
  logo { node { sourceUrl } }
`;

const STORY_FIELDS = `
  name
  title
  text
  image { node { sourceUrl } }
`;

const NEWS_FIELDS = `
  title
  date
  image { node { sourceUrl } }
`;

const ACCORDION_FIELDS = `
  title
  content
`;

const HOMEPAGE_QUERY = `
  query GetHomePage($uri: String!) {
    pageBy(uri: $uri) {
      id
      title
      homepageFields {
        heroSlides {
          slide_1 { ${SLIDE_FIELDS} }
          slide_2 { ${SLIDE_FIELDS} }
          slide_3 { ${SLIDE_FIELDS} }
          slide_4 { ${SLIDE_FIELDS} }
          slide_5 { ${SLIDE_FIELDS} }
        }
        withHutech {
          title
          description
          knowMoreLink { url title }
          brandStoryLink { url title }
          image { node { sourceUrl } }
        }
        bigThinkers {
          title
          quote
          authorName
          authorTitle
          image { node { sourceUrl } }
        }
        expertise {
          title
          description
          category { nodes { slug name } }
          postsCount
        }
        capabilities {
          title
          description
          capability_1 { name image { node { sourceUrl } } description url }
          capability_2 { name image { node { sourceUrl } } description url }
          capability_3 { name image { node { sourceUrl } } description url }
          capability_4 { name image { node { sourceUrl } } description url }
          capability_5 { name image { node { sourceUrl } } description url }
          capability_6 { name image { node { sourceUrl } } description url }
          capability_7 { name image { node { sourceUrl } } description url }
          capability_8 { name image { node { sourceUrl } } description url }
        }
        awards {
          title
          description
          viewAllAwardsLink { url title }
          award_1 { label icon { node { sourceUrl } } }
          award_2 { label icon { node { sourceUrl } } }
          award_3 { label icon { node { sourceUrl } } }
          award_4 { label icon { node { sourceUrl } } }
          award_5 { label icon { node { sourceUrl } } }
          award_6 { label icon { node { sourceUrl } } }
        }
        partners {
          title
          description
          valued_partner_1 { ${PARTNER_FIELDS} }
          valued_partner_2 { ${PARTNER_FIELDS} }
          valued_partner_3 { ${PARTNER_FIELDS} }
          valued_partner_4 { ${PARTNER_FIELDS} }
          valued_partner_5 { ${PARTNER_FIELDS} }
          valued_partner_6 { ${PARTNER_FIELDS} }
          valued_partner_7 { ${PARTNER_FIELDS} }
          valued_partner_8 { ${PARTNER_FIELDS} }
          valued_partner_9 { ${PARTNER_FIELDS} }
          valued_partner_10 { ${PARTNER_FIELDS} }
          valued_partner_11 { ${PARTNER_FIELDS} }
          valued_partner_12 { ${PARTNER_FIELDS} }
          special_partner_1 { ${PARTNER_FIELDS} }
          special_partner_2 { ${PARTNER_FIELDS} }
          special_partner_3 { ${PARTNER_FIELDS} }
          special_partner_4 { ${PARTNER_FIELDS} }
          special_partner_5 { ${PARTNER_FIELDS} }
          special_partner_6 { ${PARTNER_FIELDS} }
        }
        successStories {
          title
          description
          postsCount
        }
        whatsNew {
          title
          description
          category { nodes { slug name } }
          postsCount
        }
        techStack {
          title
          description
          category_1 {
            categoryName
            technology_1 { name icon { node { sourceUrl } } }
            technology_2 { name icon { node { sourceUrl } } }
            technology_3 { name icon { node { sourceUrl } } }
            technology_4 { name icon { node { sourceUrl } } }
            technology_5 { name icon { node { sourceUrl } } }
            technology_6 { name icon { node { sourceUrl } } }
            technology_7 { name icon { node { sourceUrl } } }
            technology_8 { name icon { node { sourceUrl } } }
          }
          category_2 {
            categoryName
            technology_1 { name icon { node { sourceUrl } } }
            technology_2 { name icon { node { sourceUrl } } }
            technology_3 { name icon { node { sourceUrl } } }
            technology_4 { name icon { node { sourceUrl } } }
            technology_5 { name icon { node { sourceUrl } } }
            technology_6 { name icon { node { sourceUrl } } }
            technology_7 { name icon { node { sourceUrl } } }
            technology_8 { name icon { node { sourceUrl } } }
          }
          category_3 {
            categoryName
            technology_1 { name icon { node { sourceUrl } } }
            technology_2 { name icon { node { sourceUrl } } }
            technology_3 { name icon { node { sourceUrl } } }
            technology_4 { name icon { node { sourceUrl } } }
            technology_5 { name icon { node { sourceUrl } } }
            technology_6 { name icon { node { sourceUrl } } }
            technology_7 { name icon { node { sourceUrl } } }
            technology_8 { name icon { node { sourceUrl } } }
          }
          category_4 {
            categoryName
            technology_1 { name icon { node { sourceUrl } } }
            technology_2 { name icon { node { sourceUrl } } }
            technology_3 { name icon { node { sourceUrl } } }
            technology_4 { name icon { node { sourceUrl } } }
            technology_5 { name icon { node { sourceUrl } } }
            technology_6 { name icon { node { sourceUrl } } }
            technology_7 { name icon { node { sourceUrl } } }
            technology_8 { name icon { node { sourceUrl } } }
          }
          category_5 {
            categoryName
            technology_1 { name icon { node { sourceUrl } } }
            technology_2 { name icon { node { sourceUrl } } }
            technology_3 { name icon { node { sourceUrl } } }
            technology_4 { name icon { node { sourceUrl } } }
            technology_5 { name icon { node { sourceUrl } } }
            technology_6 { name icon { node { sourceUrl } } }
            technology_7 { name icon { node { sourceUrl } } }
            technology_8 { name icon { node { sourceUrl } } }
          }
        }
        whyHutech {
          title
          bgImage { node { sourceUrl } }
          paragraph1
          paragraph2
          paragraph3
          accordion_item_1 { ${ACCORDION_FIELDS} }
          accordion_item_2 { ${ACCORDION_FIELDS} }
          accordion_item_3 { ${ACCORDION_FIELDS} }
          accordion_item_4 { ${ACCORDION_FIELDS} }
          accordion_item_5 { ${ACCORDION_FIELDS} }
          accordion_item_6 { ${ACCORDION_FIELDS} }
        }
      }
    }
  }
`;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface WpSlide {
  eyebrow?: string;
  title?: string;
  description?: string;
  btn1Text?: string;
  btn1Link?: string;
  btn2Text?: string;
  btn2Link?: string;
  image?: any;
  alt?: string;
}

export interface WpPartner {
  name?: string;
  logo?: any;
}

export interface WpStory {
  name?: string;
  title?: string;
  text?: string;
  image?: any;
}

export interface WpNewsItem {
  title?: string;
  date?: string;
  image?: any;
  slug?: string;
  imageUrl?: string;
}

export interface WpAccordionItem {
  title?: string;
  content?: string;
}

export interface WpCapability {
  name?: string;
  image?: any;
  description?: string;
  color?: string;
  url?: string;
}

export interface WpIndustry {
  name?: string;
  icon?: any;
  btnText?: string;
  btnLink?: string;
}

export interface HomepageData {
  heroSlides: WpSlide[];
  withHutech: {
    title?: string;
    description?: string;
    knowMoreLink?: { url?: string; title?: string };
    brandStoryLink?: { url?: string; title?: string };
    imageUrl?: string;
  };
  bigThinkers: {
    title?: string;
    quote?: string;
    authorName?: string;
    authorTitle?: string;
    imageUrl?: string;
  };
  expertise: {
    title?: string;
    description?: string;
    industries: (WpIndustry & { iconUrl?: string })[];
  };
  capabilities: {
    title?: string;
    description?: string;
    list: WpCapability[];
  };
  awards: {
    title?: string;
    description?: string;
    viewAllLink?: { url?: string; title?: string };
    list: { label?: string; iconUrl?: string }[];
  };
  partners: {
    title?: string;
    description?: string;
    valued: WpPartner[];
    special: WpPartner[];
  };
  successStories: {
    title?: string;
    description?: string;
    stories: WpStory[];
  };
  whatsNew: {
    title?: string;
    description?: string;
    items: WpNewsItem[];
  };
  whyHutech: {
    title?: string;
    bgImageUrl?: string;
    paragraph1?: string;
    paragraph2?: string;
    paragraph3?: string;
    accordionItems: WpAccordionItem[];
  };
  techStack?: {
    title?: string;
    description?: string;
    categories?: {
      categoryName?: string;
      technologies?: {
        name?: string;
        iconUrl?: string;
      }[];
    }[];
  };
}

// ─── Data Transform ──────────────────────────────────────────────────────────

function transformHomePage(
  raw: any,
  dynamicServices: any[] = [],
  dynamicTestimonials: any[] = [],
  dynamicBlogs: any[] = []
): HomepageData | null {
  const f = raw?.data?.pageBy?.homepageFields || raw?.data?.page?.homepageFields;
  if (!f) return null;

  // Returns true only if the group object has at least one non-blank string value.
  // This prevents empty ACF group slots from overriding the static fallback data.
  const hasContent = (obj: any): boolean => {
    if (!obj || typeof obj !== "object") return false;
    return Object.values(obj).some((v) => {
      if (typeof v === "string") return v.trim() !== "";
      if (typeof v === "object" && v !== null) return hasContent(v);
      return false;
    });
  };

  // Helper to collect numbered group fields into an array,
  // filtering out null/undefined AND empty ACF group slots.
  const collectGroups = (parent: any, prefix: string, count: number) =>
    Array.from({ length: count }, (_, i) => parent?.[`${prefix}_${i + 1}`]).filter(
      (item) => Boolean(item) && hasContent(item)
    );

  // Slides — only include slides where at least a title or image is filled in
  const heroSlides: WpSlide[] = collectGroups(f.heroSlides, "slide", 5)
    .filter((s: any) => s?.title?.trim() || imgUrl(s?.image))
    .map((s: any) => ({ ...s, imageUrl: imgUrl(s?.image) }));

  // With Hutech
  const wh = f.withHutech || {};

  // Big Thinkers
  const bt = f.bigThinkers || {};

  // Expertise — prefer dynamic services fetched by category slug
  const exp = f.expertise || {};
  // ACF Free taxonomy fields return AcfTermNodeConnection, so access via nodes[0].slug
  const expCategorySlug = exp.category?.nodes?.[0]?.slug || "";
  let industries: any[];
  if (dynamicServices.length > 0) {
    industries = dynamicServices.map((svc: any) => ({
      name: svc.title,
      iconUrl: imgUrl(svc.featuredImage),
      btnText: "Learn More",
      btnLink: `/services/${svc.slug}/`,
    }));
  } else {
    industries = [];
  }

  // Capabilities — only include capabilities with a name
  const cap = f.capabilities || {};
  const capList: WpCapability[] = collectGroups(cap, "capability", 8)
    .filter((c: any) => c?.name?.trim())
    .map((c: any) => ({
      name: c?.name,
      imageUrl: imgUrl(c?.image),
      description: c?.description,
      color: c?.color,
      url: c?.url || "",
    }));

  // Awards — only include awards with a label
  const aw = f.awards || {};
  const awardList = collectGroups(aw, "award", 6)
    .filter((a: any) => a?.label?.trim())
    .map((a: any) => ({ label: a?.label, iconUrl: imgUrl(a?.icon) }));

  // Partners — only include partners with a name or logo
  const pt = f.partners || {};
  const valued: WpPartner[] = collectGroups(pt, "valued_partner", 12)
    .filter((p: any) => p?.name?.trim() || imgUrl(p?.logo))
    .map((p: any) => ({ name: p?.name, logoUrl: imgUrl(p?.logo) }));
  const special: WpPartner[] = collectGroups(pt, "special_partner", 6)
    .filter((p: any) => p?.name?.trim() || imgUrl(p?.logo))
    .map((p: any) => ({ name: p?.name, logoUrl: imgUrl(p?.logo) }));

  // Success Stories — prefer dynamic testimonials if available
  const ss = f.successStories || {};
  let stories: WpStory[];
  if (dynamicTestimonials.length > 0) {
    stories = dynamicTestimonials.map((t: any) => ({
      name: t.title,
      title:
        [t.testimonialFields?.designation, t.testimonialFields?.company]
          .filter(Boolean)
          .join(", ") || "Client",
      text: t.testimonialFields?.description || "",
      imageUrl: imgUrl(t.featuredImage),
    }));
  } else {
    stories = [];
  }

  // What's New — prefer dynamic blog posts if available
  const wn = f.whatsNew || {};
  // ACF Free taxonomy fields return AcfTermNodeConnection, so access via nodes[0].slug
  const wnCategorySlug = wn.category?.nodes?.[0]?.slug || "";
  let newsItems: WpNewsItem[];
  if (dynamicBlogs.length > 0) {
    newsItems = dynamicBlogs.map((b: any) => ({
      title: b.title,
      slug: b.slug,
      date: new Date(b.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      imageUrl: imgUrl(b.featuredImage),
    }));
  } else {
    newsItems = [];
  }

  // Why Hutech — only include accordion items with a title
  const why = f.whyHutech || {};
  const accordionItems: WpAccordionItem[] = collectGroups(why, "accordion_item", 6)
    .filter((a: any) => a?.title?.trim())
    .map((a: any) => ({ title: a?.title, content: a?.content }));

  // Tech Stack
  const ts = f.techStack || {};
  const tsCategories: any[] = [];
  for (let i = 1; i <= 5; i++) {
    const cat = ts[`category_${i}`];
    if (cat && cat.categoryName?.trim()) {
      const techs: any[] = [];
      for (let j = 1; j <= 8; j++) {
        const tech = cat[`technology_${j}`];
        if (tech && tech.name?.trim()) {
          techs.push({
            name: tech.name,
            iconUrl: imgUrl(tech.icon),
          });
        }
      }
      if (techs.length > 0) {
        tsCategories.push({
          categoryName: cat.categoryName,
          technologies: techs,
        });
      }
    }
  }

  return {
    heroSlides,
    withHutech: {
      title: wh.title,
      description: wh.description,
      knowMoreLink: wh.knowMoreLink,
      brandStoryLink: wh.brandStoryLink,
      imageUrl: imgUrl(wh.image),
    },
    bigThinkers: {
      title: bt.title,
      quote: bt.quote,
      authorName: bt.authorName,
      authorTitle: bt.authorTitle,
      imageUrl: imgUrl(bt.image),
    },
    expertise: { title: exp.title, description: exp.description, industries },
    capabilities: { title: cap.title, description: cap.description, list: capList },
    awards: {
      title: aw.title,
      description: aw.description,
      viewAllLink: aw.viewAllAwardsLink,
      list: awardList,
    },
    partners: { title: pt.title, description: pt.description, valued, special },
    successStories: { title: ss.title, description: ss.description, stories },
    whatsNew: { title: wn.title, description: wn.description, items: newsItems },
    whyHutech: {
      title: why.title,
      bgImageUrl: imgUrl(why.bgImage),
      paragraph1: why.paragraph1,
      paragraph2: why.paragraph2,
      paragraph3: why.paragraph3,
      accordionItems,
    },
    techStack: {
      title: ts.title,
      description: ts.description,
      categories: tsCategories.length > 0 ? tsCategories : undefined,
    },
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

// ─── Dynamic queries used by getHomePage ─────────────────────────────────────

const SERVICES_BY_CATEGORY_QUERY = `
  query GetServicesByCategory($categorySlug: [String]!, $limit: Int!) {
    serviceCategories(where: { slug: $categorySlug }) {
      nodes {
        hutechServices(first: $limit) {
          nodes {
            title
            slug
            featuredImage { node { sourceUrl } }
          }
        }
      }
    }
  }
`;

const ALL_SERVICES_QUERY = `
  query GetAllServicesForHome($limit: Int!) {
    hutechServices(first: $limit) {
      nodes {
        title
        slug
        featuredImage { node { sourceUrl } }
      }
    }
  }
`;

const TESTIMONIALS_FOR_HOME_QUERY = `
  query GetTestimonialsForHome($limit: Int!) {
    hutechTestimonials(first: $limit) {
      nodes {
        title
        featuredImage { node { sourceUrl } }
        testimonialFields {
          designation
          company
          description
        }
      }
    }
  }
`;

const BLOGS_FOR_HOME_QUERY = `
  query GetBlogsForHome($limit: Int!) {
    posts(first: $limit, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        title
        date
        slug
        postFields {
          authorName
          authorRole
        }
        featuredImage { node { sourceUrl } }
      }
    }
  }
`;

const BLOGS_BY_CATEGORY_FOR_HOME_QUERY = `
  query GetBlogsByCategoryForHome($categoryName: String!, $limit: Int!) {
    posts(first: $limit, where: { orderby: { field: DATE, order: DESC }, categoryName: $categoryName }) {
      nodes {
        title
        date
        slug
        postFields {
          authorName
          authorRole
        }
        featuredImage { node { sourceUrl } }
      }
    }
  }
`;

export async function getHomePage(uri: string = "/"): Promise<HomepageData | null> {
  try {
    const queryUri = uri === "/" ? "home" : uri;
    let raw = await fetchGraphQL(HOMEPAGE_QUERY, { uri: queryUri });
    if (!raw?.data?.pageBy && uri === "/") {
      raw = await fetchGraphQL(HOMEPAGE_QUERY, { uri: "/" });
    }
    if (!raw?.data?.pageBy && uri === "/") {
      raw = await fetchGraphQL(HOMEPAGE_QUERY, { uri: "/home/" });
    }
    if (raw?.errors || !raw?.data?.pageBy) {
      console.warn("[WP] Could not fetch homepage data. Using static fallback.");
      return null;
    }

    const acf = raw?.data?.pageBy?.homepageFields || {};
    const exp = acf.expertise || {};
    const ss = acf.successStories || {};
    const wn = acf.whatsNew || {};

    // ── Expertise / Industries ──────────────────────────────────────────────
    const serviceCategory = exp.category?.nodes?.[0]?.slug || "";
    const servicesLimit = exp.postsCount ? Math.max(1, parseInt(exp.postsCount, 10)) : 100;

    let dynamicServices: any[] = [];
    if (serviceCategory) {
      const svcRaw = await fetchGraphQL(SERVICES_BY_CATEGORY_QUERY, {
        categorySlug: [serviceCategory],
        limit: servicesLimit,
      });
      dynamicServices = svcRaw?.data?.serviceCategories?.nodes?.[0]?.hutechServices?.nodes || [];
    } else {
      const svcRaw = await fetchGraphQL(ALL_SERVICES_QUERY, { limit: servicesLimit });
      dynamicServices = svcRaw?.data?.hutechServices?.nodes || [];
    }

    // ── Testimonials / Success Stories ──────────────────────────────────────
    const testimonialsLimit = ss.postsCount ? Math.max(1, parseInt(ss.postsCount, 10)) : 100;

    let dynamicTestimonials: any[] = [];
    const tRaw = await fetchGraphQL(TESTIMONIALS_FOR_HOME_QUERY, { limit: testimonialsLimit });
    dynamicTestimonials = tRaw?.data?.hutechTestimonials?.nodes || [];

    // ── Blog Posts / What's New ─────────────────────────────────────────────
    const blogCategory = wn.category?.nodes?.[0]?.slug || "";
    const blogsLimit = wn.postsCount ? Math.max(1, parseInt(wn.postsCount, 10)) : 100;

    let dynamicBlogs: any[] = [];
    if (blogCategory) {
      const bRaw = await fetchGraphQL(BLOGS_BY_CATEGORY_FOR_HOME_QUERY, {
        categoryName: blogCategory,
        limit: blogsLimit,
      });
      dynamicBlogs = bRaw?.data?.posts?.nodes || [];
    } else {
      const bRaw = await fetchGraphQL(BLOGS_FOR_HOME_QUERY, { limit: blogsLimit });
      dynamicBlogs = bRaw?.data?.posts?.nodes || [];
    }

    return transformHomePage(raw, dynamicServices, dynamicTestimonials, dynamicBlogs);
  } catch (err) {
    console.warn("[WP] getHomePage() failed:", err);
    return null;
  }
}

// ─── Blog Types ───────────────────────────────────────────────────────────────

export type WpBlog = {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  author: string;
  authorName?: string;
  role?: string;
  category: string;
  imageUrl?: string;
  readTime: string;
  tags: string[];
  isIPublish?: boolean;
  ipublishMeta?: {
    gradientFrom?: string;
    gradientTo?: string;
    gradientDirection?: string;
    pattern?: string;
    rawPattern?: string;
    patternColor?: string;
    patternOpacity?: number;
    customPatternStyle?: {
      backgroundImage: string;
      backgroundSize?: string;
      backgroundPosition?: string;
      opacity?: number;
    };
    overlayColor?: string;
    overlayOpacity?: number;
    titlePosition?: string;
    titleColor?: string;
    titleColorMode?: string;
    titleGradientTo?: string;
    titleGradientDirection?: string;
    titleFont?: string;
    titleWeight?: number;
    titleItalic?: boolean;
    titleScale?: number;
    titleLineHeight?: number;
    titleShadow?: string;
    titlePadding?: number;
    titleMarginX?: number;
    titleMarginY?: number;
  };
  faqs?: {
    question: string;
    answer: string;
  }[];
  faqTitle?: string;
  faqSubtitle?: string;
};

export type BlogPageData = {
  title: string;
  description: string;
  bgImageUrl?: string;
};

// ─── Blog GraphQL Queries ─────────────────────────────────────────────────────

const BLOGS_QUERY = `
  query GetAllBlogs {
    posts(first: 100, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        id
        slug
        title
        date
        postFields {
          authorName
          authorRole
        }
        excerpt(format: RENDERED)
        featuredImage {
          node {
            sourceUrl
          }
        }
        categories {
          nodes {
            name
          }
        }
        tags {
          nodes {
            name
          }
        }
        author {
          node {
            name
          }
        }
      }
    }
  }
`;

const BLOG_BY_SLUG_QUERY = `
  query GetBlogBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      id
      slug
      title
      date
      postFields {
        authorName
        authorRole
      }
      content(format: RENDERED)
      excerpt(format: RENDERED)
      featuredImage {
        node {
          sourceUrl
        }
      }
      categories {
        nodes {
          name
        }
      }
      tags {
        nodes {
          name
        }
      }
      author {
        node {
          name
        }
      }
    }
  }
`;

const BLOG_FAQ_QUERY = `
  query GetBlogFaq($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      postFields {
        faqTitle
        faqSubtitle
        faq1Question
        faq1Answer
        faq2Question
        faq2Answer
        faq3Question
        faq3Answer
        faq4Question
        faq4Answer
        faq5Question
        faq5Answer
      }
    }
  }
`;

const BLOG_PAGE_QUERY = `
  query GetBlogPageData {
    pages(where: { name: "blogs" }) {
      nodes {
        blogFields {
          title
          description
          bgImage {
            node {
              sourceUrl
            }
          }
        }
      }
    }
  }
`;

// ─── Blog Transform Helpers ───────────────────────────────────────────────────

function estimateReadTime(content: string): string {
  const wordCount = content.replace(/<[^>]+>/g, "").split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(wordCount / 200));
  return `${mins} min read`;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").trim();
}

function transformBlogNode(node: any): WpBlog {
  const category = node.categories?.nodes?.[0]?.name ?? "General";
  const tags = node.tags?.nodes?.map((t: any) => t.name) ?? [];
  const author = node.postFields?.authorName || node.author?.node?.name || "Hutech Team";
  const role = node.postFields?.authorRole || "Technology Practice Lead";
  const imageUrl = imgUrl(node.featuredImage) || DEFAULT_BLOG_IMAGE;
  const rawContent = node.content ?? node.excerpt ?? "";
  const readTime = estimateReadTime(rawContent);
  const excerpt = stripHtml(node.excerpt ?? "").slice(0, 200);
  const dateFormatted = new Date(node.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const faqs: { question: string; answer: string }[] = [];
  const pf = node.postFields;
  if (pf) {
    for (let i = 1; i <= 5; i++) {
      const q = pf[`faq${i}Question`];
      const a = pf[`faq${i}Answer`];
      if (q && a) {
        faqs.push({ question: q, answer: a });
      }
    }
  }

  return {
    id: node.id,
    slug: node.slug,
    title: node.title ?? "",
    date: dateFormatted,
    excerpt,
    content: rawContent,
    author,
    authorName: author,
    role,
    category,
    imageUrl,
    readTime,
    tags,
    faqs,
    faqTitle: pf?.faqTitle,
    faqSubtitle: pf?.faqSubtitle,
  };
}

// ─── Public Blog API ──────────────────────────────────────────────────────────

/** Fetch all WordPress posts for the blog listing page. Returns [] on failure. */
export async function getBlogs(): Promise<WpBlog[]> {
  try {
    const raw = await fetchGraphQL(BLOGS_QUERY);
    if (raw?.errors || !raw?.data?.posts?.nodes) {
      console.warn("[WP] Could not fetch blogs. Using static fallback.");
      return [];
    }
    return (raw.data.posts.nodes as any[]).map(transformBlogNode);
  } catch (err) {
    console.warn("[WP] getBlogs() failed:", err);
    return [];
  }
}

/** Fetch a single WordPress post by slug for the detail page. Returns null on failure. */
export async function getBlogBySlug(slug: string): Promise<WpBlog | null> {
  try {
    const raw = await fetchGraphQL(BLOG_BY_SLUG_QUERY, { slug });
    if (raw?.errors || !raw?.data?.post) {
      console.error("[WP] getBlogBySlug error:", raw?.errors);
      return null;
    }

    const postNode = raw.data.post;

    // Try to fetch FAQs safely without crashing the main post
    try {
      const faqRaw = await fetchGraphQL(BLOG_FAQ_QUERY, { slug });
      if (!faqRaw?.errors && faqRaw?.data?.post?.postFields) {
        postNode.postFields = { ...postNode.postFields, ...faqRaw.data.post.postFields };
      }
    } catch (err) {
      console.warn("[WP] Could not fetch FAQs for blog:", slug);
    }

    return transformBlogNode(postNode);
  } catch (err) {
    console.error("[WP] getBlogBySlug() failed:", err);
    return null;
  }
}

/** Fetch custom ACF fields for the Blog landing page title/description. Returns null on failure. */
export async function getBlogPageData(): Promise<BlogPageData | null> {
  try {
    const raw = await fetchGraphQL(BLOG_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0]?.blogFields;
    if (!node) return null;
    return {
      title: node.title || "",
      description: node.description || "",
      bgImageUrl: imgUrl(node.bgImage) || DEFAULT_BLOG_IMAGE,
    };
  } catch (err) {
    console.warn("[WP] getBlogPageData() failed:", err);
    return null;
  }
}

// ─── Events GraphQL Queries ───────────────────────────────────────────────────

const EVENTS_LIST_QUERY = `
  query GetAllEvents {
    hutechEvents(first: 100, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        id
        slug
        title
        date
        featuredImage { node { sourceUrl } }
        eventCategories { nodes { name } }
        eventPostFields {
          eventDate
          eventTimeStart
          eventTimeEnd
          timezone
          location
          eventType
          eventCategoryLabel
        }
      }
    }
  }
`;

const EVENT_BY_SLUG_QUERY = `
  query GetEventBySlug($slug: ID!) {
    hutechEvent(id: $slug, idType: SLUG) {
      id
      slug
      title
      date
      featuredImage { node { sourceUrl } }
      eventCategories { nodes { name } }
      eventPostFields {
        tagline
        eventType
        eventCategoryLabel
        eventDate
        eventTimeStart
        eventTimeEnd
        timezone
        location
        description
        highlight1
        highlight2
        highlight3
        highlight4
        highlight5
        highlight6
        agenda1Time
        agenda1Title
        agenda2Time
        agenda2Title
        agenda3Time
        agenda3Title
        agenda4Time
        agenda4Title
        agenda5Time
        agenda5Title
        agenda6Time
        agenda6Title
        agenda7Time
        agenda7Title
        agenda8Time
        agenda8Title
        speaker1Name
        speaker1Role
        speaker1Image { node { sourceUrl } }
        speaker2Name
        speaker2Role
        speaker2Image { node { sourceUrl } }
        speaker3Name
        speaker3Role
        speaker3Image { node { sourceUrl } }
        speaker4Name
        speaker4Role
        speaker4Image { node { sourceUrl } }
        speaker5Name
        speaker5Role
        speaker5Image { node { sourceUrl } }
        titleAbout
        titleAgenda
        titleSpeakers
        helpfulLinksTitle
        linkShareLabel
        linkCalendarLabel
        linkContactLabel
        linkContactUrl
        ctaTitle
        ctaDescription
        ctaImage { node { sourceUrl } }
        ctaVideoUrl
      }
    }
  }
`;

const EVENT_PAGE_QUERY = `
  query GetEventPageData {
    pages(where: { title: "Events" }) {
      nodes {
        eventPageFields {
          title
          description
          bgImage { node { sourceUrl } }
        }
      }
    }
  }
`;

function formatEventDateString(dateStr: string): string {
  if (!dateStr) return "";
  try {
    // If it's already "April 20, 2026", it will parse or return as is.
    // Handle ACF raw format or ISO string (e.g. "2026-06-25T00:00:00+00:00" or "20260625")
    let d: Date;
    if (/^\d{8}$/.test(dateStr)) {
      const year = dateStr.substring(0, 4);
      const month = dateStr.substring(4, 6);
      const day = dateStr.substring(6, 8);
      d = new Date(`${year}-${month}-${day}T00:00:00`);
    } else {
      d = new Date(dateStr);
    }

    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    }
  } catch (e) {
    // ignore
  }
  return dateStr;
}

function formatEventDateTime(pf: any, nodeDate: string): { date: string; time: string } {
  const rawDate = pf.eventDate || nodeDate || "";
  const date = formatEventDateString(rawDate);
  const start = pf.eventTimeStart || "";
  const end = pf.eventTimeEnd || "";
  const tz = pf.timezone || "";
  let time = "";
  if (start && end) {
    time = `${start} - ${end}${tz ? " " + tz : ""}`;
  } else if (start) {
    time = `${start}${tz ? " " + tz : ""}`;
  }
  return { date, time };
}

function transformEventNode(node: any) {
  const pf = node.eventPostFields || {};
  const { date, time } = formatEventDateTime(pf, node.date);
  const imageUrl = imgUrl(node.featuredImage) || DEFAULT_EVENT_IMAGE;

  const highlights: string[] = [1, 2, 3, 4, 5, 6].map((i) => pf[`highlight${i}`]).filter(Boolean);

  const agenda: { time: string; event: string }[] = [1, 2, 3, 4, 5, 6, 7, 8]
    .map((i) => ({ time: pf[`agenda${i}Time`] || "", event: pf[`agenda${i}Title`] || "" }))
    .filter((a) => a.time || a.event);

  const speakers: { name: string; role: string; image: string }[] = [1, 2, 3, 4, 5]
    .map((i) => ({
      name: pf[`speaker${i}Name`] || "",
      role: pf[`speaker${i}Role`] || "",
      image: imgUrl(pf[`speaker${i}Image`]) || DEFAULT_SPEAKER_IMAGE,
    }))
    .filter((s) => s.name);

  return {
    id: node.slug,
    slug: node.slug,
    title: node.title ?? "",
    tagline: pf.tagline ?? "",
    date,
    time,
    location: pf.location ?? "",
    type: Array.isArray(pf.eventType)
      ? pf.eventType[0] || "In-Person"
      : pf.eventType || "In-Person",
    category: Array.isArray(pf.eventCategoryLabel)
      ? pf.eventCategoryLabel[0] || "Event"
      : pf.eventCategoryLabel || node.eventCategories?.nodes?.[0]?.name || "Event",
    image: imageUrl,
    description: pf.description ?? "",
    highlights,
    agenda,
    speakers,

    titleAbout: pf.titleAbout || "About the Event",
    titleAgenda: pf.titleAgenda || "Event Agenda",
    titleSpeakers: pf.titleSpeakers || "Featured Speakers",

    helpfulLinksTitle: pf.helpfulLinksTitle || "Helpful Links",
    linkShareLabel: pf.linkShareLabel || "Share with colleagues",
    linkCalendarLabel: pf.linkCalendarLabel || "Add to Calendar",
    linkContactLabel: pf.linkContactLabel || "Contact Organizer",
    linkContactUrl: pf.linkContactUrl || "/contact",

    ctaTitle: pf.ctaTitle ?? "Can't make it to this |Event?",
    ctaDescription:
      pf.ctaDescription ??
      "Subscribe to our tech newsletter to receive event summaries, recording links, and early-bird notifications for our upcoming summits.",
    ctaImage: imgUrl(pf.ctaImage) || DEFAULT_EVENT_CTA_IMAGE,
    ctaVideoUrl: pf.ctaVideoUrl ?? "",
  };
}

export async function getEvents(): Promise<any[]> {
  try {
    const raw = await fetchGraphQL(EVENTS_LIST_QUERY);
    if (raw?.errors || !raw?.data?.hutechEvents?.nodes) {
      console.warn("[WP] Could not fetch events. Using static fallback.");
      return [];
    }
    return (raw.data.hutechEvents.nodes as any[]).map(transformEventNode);
  } catch (err) {
    console.warn("[WP] getEvents() failed:", err);
    return [];
  }
}

export async function getEventBySlug(slug: string): Promise<any | null> {
  try {
    const raw = await fetchGraphQL(EVENT_BY_SLUG_QUERY, { slug });
    if (raw?.errors || !raw?.data?.hutechEvent) {
      console.warn("[WP] getEventBySlug() – no data for:", slug);
      return null;
    }
    return transformEventNode(raw.data.hutechEvent);
  } catch (err) {
    console.warn("[WP] getEventBySlug() failed:", err);
    return null;
  }
}

export async function getEventPageData(): Promise<{
  title: string;
  description: string;
  bgImageUrl?: string;
} | null> {
  try {
    const raw = await fetchGraphQL(EVENT_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0]?.eventPageFields;
    if (!node) return null;
    return {
      title: node.title || "",
      description: node.description || "",
      bgImageUrl: imgUrl(node.bgImage) || DEFAULT_EVENT_IMAGE,
    };
  } catch (err) {
    console.warn("[WP] getEventPageData() failed:", err);
    return null;
  }
}

// ─── Case Studies GraphQL Queries ─────────────────────────────────────────────

const CASE_STUDIES_QUERY = `
  query GetAllCaseStudies {
    caseStudies(first: 100, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        id
        slug
        title
        date
        excerpt(format: RENDERED)
        featuredImage {
          node {
            sourceUrl
          }
        }
        caseStudyCategories {
          nodes {
            name
          }
        }
        caseStudyTags {
          nodes {
            name
          }
        }
        caseStudyPostFields {
          client
          shortDesc
          listClient
          listDesc
          impact
        }
        author {
          node {
            name
          }
        }
      }
    }
  }
`;

const CASE_STUDY_BY_SLUG_QUERY = `
  query GetCaseStudyBySlug($slug: ID!) {
    caseStudy(id: $slug, idType: SLUG) {
      id
      slug
      title
      date
      content(format: RENDERED)
      excerpt(format: RENDERED)
      featuredImage {
        node {
          sourceUrl
        }
      }
      caseStudyCategories {
        nodes {
          name
        }
      }
      caseStudyTags {
        nodes {
          name
        }
      }
      author {
        node {
          name
        }
      }
      caseStudyPostFields {
        client
        impact
        shortDesc
        listClient
        listDesc
        clientDomain
        platform
        geography
        downloadBtnText
        caseStudyPdf {
          node {
            sourceUrl
          }
        }
        overviewQuote
        projectOverviewTitle
        overviewText1
        overviewText2
        screensTopTitle
        screensTitle
        screensDesc
        img1 { node { sourceUrl } }
        img1Device
        img1TopTitle
        img1Title
        img1Desc
        img2 { node { sourceUrl } }
        img2Device
        img2TopTitle
        img2Title
        img2Desc
        img3 { node { sourceUrl } }
        img3Device
        img3TopTitle
        img3Title
        img3Desc
        img4 { node { sourceUrl } }
        img4Device
        img4TopTitle
        img4Title
        img4Desc
        img5 { node { sourceUrl } }
        img5Device
        img5TopTitle
        img5Title
        img5Desc
        img6 { node { sourceUrl } }
        img6Device
        img6TopTitle
        img6Title
        img6Desc
        img7 { node { sourceUrl } }
        img7Device
        img7TopTitle
        img7Title
        img7Desc
        img8 { node { sourceUrl } }
        img8Device
        img8TopTitle
        img8Title
        img8Desc
        challengesTopTitle
        challengesSectionTitle
        challengesDesc
        challengesTitle
        solutionsTitle
        processTopTitle
        processTitle
        techTopTitle
        techTitle
        techDesc
        techCard1Title
        techCard1Desc
        techCard1Icon
        techCard1Gradient
        techCard2Title
        techCard2Desc
        techCard2Icon
        techCard2Gradient
        techCard3Title
        techCard3Desc
        techCard3Icon
        techCard3Gradient
        techCard4Title
        techCard4Desc
        techCard4Icon
        techCard4Gradient
        techStackTopTitle
        techStackTitle
        techStackDesc
        techItem1Name
        techItem1Logo { node { sourceUrl } }
        techItem2Name
        techItem2Logo { node { sourceUrl } }
        techItem3Name
        techItem3Logo { node { sourceUrl } }
        techItem4Name
        techItem4Logo { node { sourceUrl } }
        techItem5Name
        techItem5Logo { node { sourceUrl } }
        techItem6Name
        techItem6Logo { node { sourceUrl } }
        techItem7Name
        techItem7Logo { node { sourceUrl } }
        techItem8Name
        techItem8Logo { node { sourceUrl } }
        resultsTitle
        challenge1Title
        challenge1Desc
        challenge1Icon
        challenge2Title
        challenge2Desc
        challenge2Icon
        challenge3Title
        challenge3Desc
        challenge3Icon
        challenge4Title
        challenge4Desc
        challenge4Icon
        challenge5Title
        challenge5Desc
        challenge5Icon
        challenge6Title
        challenge6Desc
        challenge6Icon
        challenge7Title
        challenge7Desc
        challenge7Icon
        challenge8Title
        challenge8Desc
        challenge8Icon
        solution1Title
        solution1Desc
        solution1Icon
        solution2Title
        solution2Desc
        solution2Icon
        solution3Title
        solution3Desc
        solution3Icon
        solution4Title
        solution4Desc
        solution4Icon
        solution5Title
        solution5Desc
        solution5Icon
        solution6Title
        solution6Desc
        solution6Icon
        solution7Title
        solution7Desc
        solution7Icon
        solution8Title
        solution8Desc
        solution8Icon
        process1Number
        process1Title
        process1Desc
        process2Number
        process2Title
        process2Desc
        process3Number
        process3Title
        process3Desc
        process4Number
        process4Title
        process4Desc
        process5Number
        process5Title
        process5Desc
        process6Number
        process6Title
        process6Desc
        process7Number
        process7Title
        process7Desc
        process8Number
        process8Title
        process8Desc
        result1Title
        result1Desc
        result2Title
        result2Desc
        result3Title
        result3Desc
        result4Title
        result4Desc
        ctaTitle
        ctaDesc
        ctaBtnText
        ctaBtnLink
      }
    }
  }
`;

const CASE_STUDY_PAGE_QUERY = `
  query GetCaseStudyPageData {
    pages(where: { name: "Case Studies" }) {
      nodes {
        caseStudyPageFields {
          title
          description
          bgImage {
            node {
              sourceUrl
            }
          }
        }
      }
    }
  }
`;

// ─── Case Study Transform Helpers ─────────────────────────────────────────────

function transformCaseStudyNode(node: any): CaseStudy {
  const pf = node.caseStudyPostFields || {};

  const category = node.caseStudyCategories?.nodes?.[0]?.name ?? "Case Study";
  const tags =
    node.caseStudyTags?.nodes?.map((t: any) => t.name) ??
    node.tags?.nodes?.map((t: any) => t.name) ??
    [];
  const imageUrl = imgUrl(node.featuredImage) || DEFAULT_CASE_STUDY_IMAGE;

  const overviewText = [];
  if (pf.overviewText1) overviewText.push(pf.overviewText1);
  if (pf.overviewText2) overviewText.push(pf.overviewText2);

  const challenges = [];
  for (let i = 1; i <= 8; i++) {
    if (pf[`challenge${i}Title`]) {
      challenges.push({
        title: pf[`challenge${i}Title`],
        desc: pf[`challenge${i}Desc`] || "",
        icon: pf[`challenge${i}Icon`] || "Target",
      });
    }
  }

  const solutions = [];
  for (let i = 1; i <= 8; i++) {
    if (pf[`solution${i}Title`]) {
      solutions.push({
        title: pf[`solution${i}Title`],
        desc: pf[`solution${i}Desc`] || "",
        icon: pf[`solution${i}Icon`] || "Zap",
      });
    }
  }

  const process = [];
  for (let i = 1; i <= 8; i++) {
    if (pf[`process${i}Title`]) {
      process.push({
        number: pf[`process${i}Number`] || `0${i}`,
        title: pf[`process${i}Title`],
        desc: pf[`process${i}Desc`] || "",
      });
    }
  }

  const results = [];
  for (let i = 1; i <= 4; i++) {
    if (pf[`result${i}Title`]) {
      results.push({
        title: pf[`result${i}Title`],
        desc: pf[`result${i}Desc`] || "",
      });
    }
  }

  const screens = [];
  for (let i = 1; i <= 8; i++) {
    const screenImg = pf[`img${i}`]?.node?.sourceUrl;
    if (screenImg) {
      screens.push({
        image: screenImg,
        device: Array.isArray(pf[`img${i}Device`])
          ? pf[`img${i}Device`][0]
          : pf[`img${i}Device`] || "laptop",
        topTitle: pf[`img${i}TopTitle`] || "",
        title: pf[`img${i}Title`] || "",
        desc: pf[`img${i}Desc`] || "",
      });
    }
  }

  const techCards = [];
  for (let i = 1; i <= 4; i++) {
    if (pf[`techCard${i}Title`]) {
      techCards.push({
        title: pf[`techCard${i}Title`],
        desc: pf[`techCard${i}Desc`] || "",
        icon: pf[`techCard${i}Icon`] || "Layers",
        gradient: pf[`techCard${i}Gradient`] || "from-blue-500 to-blue-700",
      });
    }
  }

  const techStackItems = [];
  for (let i = 1; i <= 8; i++) {
    if (pf[`techItem${i}Name`]) {
      techStackItems.push({
        name: pf[`techItem${i}Name`],
        logo: pf[`techItem${i}Logo`]?.node?.sourceUrl ?? "",
      });
    }
  }

  return {
    slug: node.slug,
    title: node.title ?? "",
    client: pf.client ?? "Client Name",
    listClient: pf.listClient || pf.client || "Client Name",
    listDesc: pf.listDesc || pf.shortDesc || "",
    impact: pf.impact ?? "",
    image: imageUrl,
    heroImage: imageUrl,
    tags,
    category,
    shortDesc: pf.shortDesc ?? "",
    clientDomain: pf.clientDomain ?? "",
    platform: pf.platform ?? "",
    geography: pf.geography ?? "",
    overviewQuote: pf.overviewQuote ?? "",
    projectOverviewTitle: pf.projectOverviewTitle ?? "",
    projectOverview: pf.projectOverview ?? "",
    overviewText,
    img1: pf.img1?.node?.sourceUrl ?? "",
    img2: pf.img2?.node?.sourceUrl ?? "",
    challengesTopTitle: pf.challengesTopTitle ?? "",
    challengesSectionTitle: pf.challengesSectionTitle ?? "",
    challengesDesc: pf.challengesDesc ?? "",
    challengesTitle: pf.challengesTitle ?? "",
    solutionsTitle: pf.solutionsTitle ?? "",
    challenges,
    solutions,
    processTopTitle: pf.processTopTitle ?? "",
    processTitle: pf.processTitle ?? "",
    process,
    techTopTitle: pf.techTopTitle ?? "",
    techTitle: pf.techTitle ?? "",
    techDesc: pf.techDesc ?? "",
    techCards,
    techStackTopTitle: pf.techStackTopTitle ?? "",
    techStackTitle: pf.techStackTitle ?? "",
    techStackDesc: pf.techStackDesc ?? "",
    techStackItems,
    resultsTitle: pf.resultsTitle ?? "",
    results,
    ctaTitle: pf.ctaTitle ?? "",
    ctaDesc: pf.ctaDesc ?? "",
    ctaBtnText: pf.ctaBtnText ?? "",
    ctaBtnLink: pf.ctaBtnLink ?? "",
    screensTopTitle: pf.screensTopTitle ?? "",
    screensTitle: pf.screensTitle ?? "",
    screensDesc: pf.screensDesc ?? "",
    screens,
    downloadBtnText: pf.downloadBtnText ?? "",
    caseStudyPdf: pf.caseStudyPdf?.node?.sourceUrl ?? "",
  } as any;
}

// ─── Public Case Study API ────────────────────────────────────────────────────

export async function getCaseStudies(): Promise<CaseStudy[]> {
  try {
    const raw = await fetchGraphQL(CASE_STUDIES_QUERY);
    if (raw?.errors || !raw?.data?.caseStudies?.nodes) {
      console.warn("[WP] Could not fetch case studies. Using static fallback.");
      return [];
    }
    return (raw.data.caseStudies.nodes as any[]).map(transformCaseStudyNode);
  } catch (err) {
    console.warn("[WP] getCaseStudies() failed:", err);
    return [];
  }
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | null> {
  try {
    const raw = await fetchGraphQL(CASE_STUDY_BY_SLUG_QUERY, { slug });
    if (raw?.errors || !raw?.data?.caseStudy) {
      console.error("[WP] getCaseStudyBySlug error:", raw?.errors);
      return null;
    }

    return transformCaseStudyNode(raw.data.caseStudy);
  } catch (err) {
    console.error("[WP] getCaseStudyBySlug() failed:", err);
    return null;
  }
}

export async function getCaseStudyPageData(): Promise<BlogPageData | null> {
  try {
    const raw = await fetchGraphQL(CASE_STUDY_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0]?.caseStudyPageFields;
    if (!node) return null;
    return {
      title: node.title || "",
      description: node.description || "",
      bgImageUrl: imgUrl(node.bgImage) || DEFAULT_CASE_STUDY_IMAGE,
    };
  } catch (err) {
    console.warn("[WP] getCaseStudyPageData() failed:", err);
    return null;
  }
}

// ─── About Page GraphQL Query ─────────────────────────────────────────────────

const ABOUT_PAGE_QUERY = `
  query GetAboutPageData($uri: String!) {
    pageBy(uri: $uri) {
      aboutPageFields {
          heroTagline
          heroTitle
          heroDescription
          heroBgImage { node { sourceUrl } }
          heroStat1Value heroStat1Label
          heroStat2Value heroStat2Label
          overviewTitle
          overviewDescription
          overviewFeature1Title overviewFeature1Desc
          overviewFeature2Title overviewFeature2Desc
          overviewFeature3Title overviewFeature3Desc
          overviewFeature4Title overviewFeature4Desc
          whatWeDoTitle
          whatWeDoDesc
          whatWeDoBullet1 whatWeDoBullet2 whatWeDoBullet3 whatWeDoBullet4
          whoWeHelpTitle whoWeHelpDesc
          whoWeHelpBullet1 whoWeHelpBullet2 whoWeHelpBullet3 whoWeHelpBullet4
          whyChooseUsTitle
          whyChooseUsDesc
          globalSynergyTitle globalSynergyDesc
          synergyStat1Label synergyStat2Label
          globalFootprintTitle globalFootprintDesc
          globalStat1Value globalStat1Label globalStat2Value globalStat2Label
          location1Name location1City location1Type location1Details location1Lat location1Lng
          location2Name location2City location2Type location2Details location2Lat location2Lng
          location3Name location3City location3Type location3Details location3Lat location3Lng
          location4Name location4City location4Type location4Details location4Lat location4Lng
          location5Name location5City location5Type location5Details location5Lat location5Lng
          historySubtitle
          historyTitle
          milestone1Year milestone1Title milestone1Desc
          milestone2Year milestone2Title milestone2Desc
          milestone3Year milestone3Title milestone3Desc
          milestone4Year milestone4Title milestone4Desc
          milestone5Year milestone5Title milestone5Desc
          milestone6Year milestone6Title milestone6Desc
          ctaBgImage { node { sourceUrl } }
          ctaTitle ctaDescription
          ctaButton1Text ctaButton1Url
          ctaButton2Text ctaButton2Url
      }
    }
  }
`;

function transformAboutPageData(f: any) {
  const stats = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      value: f[`heroStat${i}Value`] || "",
      label: f[`heroStat${i}Label`] || "",
    }))
    .filter((s) => s.value);

  const whatWeDoItems = [1, 2, 3, 4].map((i) => f[`whatWeDoBullet${i}`] || "").filter(Boolean);
  const whoWeHelpItems = [1, 2, 3, 4].map((i) => f[`whoWeHelpBullet${i}`] || "").filter(Boolean);

  const milestones = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      year: f[`milestone${i}Year`] || "",
      title: f[`milestone${i}Title`] || "",
      desc: f[`milestone${i}Desc`] || "",
    }))
    .filter((m) => m.year);

  const features = [1, 2, 3, 4]
    .map((i) => ({
      title: f[`overviewFeature${i}Title`] || "",
      desc: f[`overviewFeature${i}Desc`] || "",
      icon: ["Code2", "Cpu", "Fingerprint", "ShieldCheck"][i - 1] || "Code2",
    }))
    .filter((feat) => feat.title);

  const offices = [1, 2, 3, 4, 5]
    .map((i) => ({
      id: (f[`location${i}Name`] || f[`location${i}City`] || `office-${i}`)
        .toLowerCase()
        .replace(/\s+/g, "-"),
      name: f[`location${i}Name`] || f[`location${i}City`] || "",
      city: f[`location${i}City`] || "",
      type: f[`location${i}Type`] || "",
      details: f[`location${i}Details`] || "",
      lat: f[`location${i}Lat`] || "",
      lng: f[`location${i}Lng`] || "",
    }))
    .filter((loc) => loc.city || loc.name);

  return {
    heroTagline: f.heroTagline || undefined,
    heroTitle: f.heroTitle || undefined,
    heroDescription: f.heroDescription || undefined,
    heroBgImage: imgUrl(f.heroBgImage) || undefined,
    stats: stats.length > 0 ? stats : undefined,
    overviewTitle: f.overviewTitle || undefined,
    overviewQuote: f.overviewDescription || undefined,
    features: features.length > 0 ? features : undefined,
    whatWeDoTitle: f.whatWeDoTitle || undefined,
    whatWeDoDesc: f.whatWeDoDesc || undefined,
    whatWeDoItems: whatWeDoItems.length > 0 ? whatWeDoItems : undefined,
    whoWeHelpTitle: f.whoWeHelpTitle || undefined,
    whoWeHelpDesc: f.whoWeHelpDesc || undefined,
    whoWeHelpItems: whoWeHelpItems.length > 0 ? whoWeHelpItems : undefined,
    whyChooseTitle: f.whyChooseUsTitle || undefined,
    whyChooseDesc: f.whyChooseUsDesc || undefined,
    synergyTitle: f.globalSynergyTitle || undefined,
    synergyDesc: f.globalSynergyDesc || undefined,
    synergyStat1: f.synergyStat1Label || undefined,
    synergyStat2: f.synergyStat2Label || undefined,
    // Map stats
    mapTitle: f.globalFootprintTitle || undefined,
    mapDescription: f.globalFootprintDesc || undefined,
    mapStat1Value: f.globalStat1Value || undefined,
    mapStat1Label: f.globalStat1Label || undefined,
    mapStat2Value: f.globalStat2Value || undefined,
    mapStat2Label: f.globalStat2Label || undefined,
    offices: offices.length > 0 ? offices : undefined,
    historySubtitle: f.historySubtitle || undefined,
    historyTitle: f.historyTitle || undefined,
    milestones: milestones.length > 0 ? milestones : undefined,
    ctaBgImage: imgUrl(f.ctaBgImage) || undefined,
    ctaTitle: f.ctaTitle || undefined,
    ctaDescription: f.ctaDescription || undefined,
    ctaBtn1Text: f.ctaButton1Text || undefined,
    ctaBtn1Url: f.ctaButton1Url || undefined,
    ctaBtn2Text: f.ctaButton2Text || undefined,
    ctaBtn2Url: f.ctaButton2Url || undefined,
  };
}

export async function getAboutPageData(
  uri: string = "/about/"
): Promise<ReturnType<typeof transformAboutPageData> | null> {
  try {
    let raw = await fetchGraphQL(ABOUT_PAGE_QUERY, { uri });
    let f = raw?.data?.pageBy?.aboutPageFields;

    if (!f && uri !== "/about/") {
      raw = await fetchGraphQL(ABOUT_PAGE_QUERY, { uri: "/about/" });
      f = raw?.data?.pageBy?.aboutPageFields;
    }

    if (!f && uri !== "about") {
      raw = await fetchGraphQL(ABOUT_PAGE_QUERY, { uri: "about" });
      f = raw?.data?.pageBy?.aboutPageFields;
    }

    if (!f) return null;
    return transformAboutPageData(f);
  } catch (err) {
    console.warn(`[WP] getAboutPageData(${uri}) failed:`, err);
    return null;
  }
}

// ─── Awards Page ─────────────────────────────────────────────────────────────

const AWARDS_PAGE_QUERY = `
  query GetAwardsPageData($uri: String!) {
    pageBy(uri: $uri) {
        awardsPageFields {
          awardsHeroTagline
          awardsHeroTitle
          awardsHeroDescription
          awardsHeroBgImage { node { sourceUrl } }
          
          awardsJourneyTagline
          awardsJourneyTitle
          awardsJourneyDescription
          
          awardsAward1Title awardsAward1Year awardsAward1Issuer awardsAward1Desc awardsAward1Icon awardsAward1Link
          awardsAward2Title awardsAward2Year awardsAward2Issuer awardsAward2Desc awardsAward2Icon awardsAward2Link
          awardsAward3Title awardsAward3Year awardsAward3Issuer awardsAward3Desc awardsAward3Icon awardsAward3Link
          awardsAward4Title awardsAward4Year awardsAward4Issuer awardsAward4Desc awardsAward4Icon awardsAward4Link
          awardsAward5Title awardsAward5Year awardsAward5Issuer awardsAward5Desc awardsAward5Icon awardsAward5Link
          awardsAward6Title awardsAward6Year awardsAward6Issuer awardsAward6Desc awardsAward6Icon awardsAward6Link
          awardsAward7Title awardsAward7Year awardsAward7Issuer awardsAward7Desc awardsAward7Icon awardsAward7Link
          awardsAward8Title awardsAward8Year awardsAward8Issuer awardsAward8Desc awardsAward8Icon awardsAward8Link
          awardsAward9Title awardsAward9Year awardsAward9Issuer awardsAward9Desc awardsAward9Icon awardsAward9Link
          awardsAward10Title awardsAward10Year awardsAward10Issuer awardsAward10Desc awardsAward10Icon awardsAward10Link
          awardsAward11Title awardsAward11Year awardsAward11Issuer awardsAward11Desc awardsAward11Icon awardsAward11Link
          awardsAward12Title awardsAward12Year awardsAward12Issuer awardsAward12Desc awardsAward12Icon awardsAward12Link
          
          awardsFeaturedTitle
          awardsFeaturedDescription
          awardsFeaturedImage { node { sourceUrl } }
          
          awardsStat1Label awardsStat1Value
          awardsStat2Label awardsStat2Value
          awardsStat3Label awardsStat3Value
          awardsStat4Label awardsStat4Value
          
          awardsCtaTitle
          awardsCtaBtn1Text awardsCtaBtn1Url
          awardsCtaBtn2Text awardsCtaBtn2Url
        }
    }
  }
`;

function transformAwardsPageData(f: any) {
  const awardsList = Array.from({ length: 12 }, (_, i) => {
    const idx = i + 1;
    return {
      title: f[`awardsAward${idx}Title`] || "",
      year: f[`awardsAward${idx}Year`] || "",
      issuer: f[`awardsAward${idx}Issuer`] || "",
      desc: f[`awardsAward${idx}Desc`] || "",
      iconName: f[`awardsAward${idx}Icon`] || "Trophy",
      link: f[`awardsAward${idx}Link`] || "",
    };
  }).filter((a) => a.title);

  const stats = Array.from({ length: 4 }, (_, i) => {
    const idx = i + 1;
    return {
      label: f[`awardsStat${idx}Label`] || "",
      value: f[`awardsStat${idx}Value`] || "",
    };
  }).filter((s) => s.value);

  return {
    heroTagline: f.awardsHeroTagline || "Our Milestones",
    heroTitle: f.awardsHeroTitle || "Awards & |Recognition.",
    heroDescription: f.awardsHeroDescription || "",
    heroBgImage: imgUrl(f.awardsHeroBgImage),

    journeyTagline: f.awardsJourneyTagline || "Milestones",
    journeyTitle: f.awardsJourneyTitle || "A Journey of Distinction",
    journeyDescription: f.awardsJourneyDescription || "",
    awardsList: awardsList.length > 0 ? awardsList : undefined,

    featuredTitle: f.awardsFeaturedTitle || "Recognized for |Global Excellence.",
    featuredDescription: f.awardsFeaturedDescription || "",
    featuredImage: imgUrl(f.awardsFeaturedImage),
    stats: stats.length > 0 ? stats : undefined,

    ctaTitle: f.awardsCtaTitle || "Join our award-winning |journey.",
    ctaBtn1Text: f.awardsCtaBtn1Text || "Explore Case Studies",
    ctaBtn1Url: f.awardsCtaBtn1Url || "/resources/case-studies",
    ctaBtn2Text: f.awardsCtaBtn2Text || "Partner With Us",
    ctaBtn2Url: f.awardsCtaBtn2Url || "/contact",
  };
}

export async function getAwardsPageData(
  uri: string = "/awards/"
): Promise<ReturnType<typeof transformAwardsPageData> | null> {
  try {
    const raw = await fetchGraphQL(AWARDS_PAGE_QUERY, { uri });
    const f = raw?.data?.pageBy?.awardsPageFields;
    if (!f) return null;
    return transformAwardsPageData(f);
  } catch (err) {
    console.warn("[WP] getAwardsPageData failed:", err);
    return null;
  }
}

// ─── Vision Mission & Values Page ────────────────────────────────────────────

const VMV_PAGE_QUERY = `
  query GetVMVPageData($uri: String!) {
    pageBy(uri: $uri) {
        visionMissionValuesPageFields {
          vmvHeroTagline
          vmvHeroTitle
          vmvHeroDescription
          vmvVisionTitle
          vmvVisionDescription
          vmvMissionTitle
          vmvMissionDescription
          vmvValuesTagline
          vmvValuesTitle
          vmvValuesDescription
          vmvValue1Title vmvValue1Desc
          vmvValue2Title vmvValue2Desc
          vmvValue3Title vmvValue3Desc
          vmvValue4Title vmvValue4Desc
          vmvValue5Title vmvValue5Desc
          vmvValue6Title vmvValue6Desc
          vmvCtaTitle
          vmvCtaDescription
          vmvCtaBtn1Text vmvCtaBtn1Url
          vmvCtaBtn2Text vmvCtaBtn2Url
    }
  }
  }
`;

function transformVMVPageData(f: any) {
  const values = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      title: f[`vmvValue${i}Title`] || "",
      desc: f[`vmvValue${i}Desc`] || "",
    }))
    .filter((v) => v.title);

  return {
    heroTagline: f.vmvHeroTagline || "Our Purpose",
    heroTitle: f.vmvHeroTitle || "Our Vision, |Mission & ^Values.",
    heroDescription: f.vmvHeroDescription || "",
    visionTitle: f.vmvVisionTitle || "Our Vision",
    visionDescription: f.vmvVisionDescription || "",
    missionTitle: f.vmvMissionTitle || "Our Mission",
    missionDescription: f.vmvMissionDescription || "",
    valuesTagline: f.vmvValuesTagline || "The Pillars of Hutech",
    valuesTitle: f.vmvValuesTitle || "Our Core Values",
    valuesDescription: f.vmvValuesDescription || "",
    values: values.length > 0 ? values : undefined,
    ctaTitle: f.vmvCtaTitle || "Join Us in Shaping the Future of Technology.",
    ctaDescription: f.vmvCtaDescription || "",
    ctaBtn1Text: f.vmvCtaBtn1Text || "Partner With Us",
    ctaBtn1Url: f.vmvCtaBtn1Url || "/contact",
    ctaBtn2Text: f.vmvCtaBtn2Text || "View Careers",
    ctaBtn2Url: f.vmvCtaBtn2Url || "/careers",
  };
}

export async function getVMVPageData(
  uri: string = "/vision-mission-values/"
): Promise<ReturnType<typeof transformVMVPageData> | null> {
  try {
    const raw = await fetchGraphQL(VMV_PAGE_QUERY, { uri });
    const f = raw?.data?.pageBy?.visionMissionValuesPageFields;
    if (!f) return null;
    return transformVMVPageData(f);
  } catch (err) {
    console.warn("[WP] getVMVPageData() failed:", err);
    return null;
  }
}

// ─── Leadership Page ─────────────────────────────────────────────────────────

const LEADERSHIP_PAGE_QUERY = `
  query GetLeadershipPageData($uri: String!) {
    pageBy(uri: $uri) {
        leadershipPageFields {
          leadHeroTagline
          leadHeroTitle
          leadHeroDescription
          leadHeroBgImage { node { sourceUrl } }
          leadLeader1Name leadLeader1Role leadLeader1Img { node { sourceUrl } } leadLeader1Bio leadLeader1Linkedin leadLeader1LinkedinIcon { node { sourceUrl } } leadLeader1Twitter leadLeader1TwitterIcon { node { sourceUrl } }
          leadLeader2Name leadLeader2Role leadLeader2Img { node { sourceUrl } } leadLeader2Bio leadLeader2Linkedin leadLeader2LinkedinIcon { node { sourceUrl } } leadLeader2Twitter leadLeader2TwitterIcon { node { sourceUrl } }
          leadLeader3Name leadLeader3Role leadLeader3Img { node { sourceUrl } } leadLeader3Bio leadLeader3Linkedin leadLeader3LinkedinIcon { node { sourceUrl } } leadLeader3Twitter leadLeader3TwitterIcon { node { sourceUrl } }
          leadLeader4Name leadLeader4Role leadLeader4Img { node { sourceUrl } } leadLeader4Bio leadLeader4Linkedin leadLeader4LinkedinIcon { node { sourceUrl } } leadLeader4Twitter leadLeader4TwitterIcon { node { sourceUrl } }
          leadLeader5Name leadLeader5Role leadLeader5Img { node { sourceUrl } } leadLeader5Bio leadLeader5Linkedin leadLeader5LinkedinIcon { node { sourceUrl } } leadLeader5Twitter leadLeader5TwitterIcon { node { sourceUrl } }
          leadLeader6Name leadLeader6Role leadLeader6Img { node { sourceUrl } } leadLeader6Bio leadLeader6Linkedin leadLeader6LinkedinIcon { node { sourceUrl } } leadLeader6Twitter leadLeader6TwitterIcon { node { sourceUrl } }
          leadLeader7Name leadLeader7Role leadLeader7Img { node { sourceUrl } } leadLeader7Bio leadLeader7Linkedin leadLeader7LinkedinIcon { node { sourceUrl } } leadLeader7Twitter leadLeader7TwitterIcon { node { sourceUrl } }
          leadLeader8Name leadLeader8Role leadLeader8Img { node { sourceUrl } } leadLeader8Bio leadLeader8Linkedin leadLeader8LinkedinIcon { node { sourceUrl } } leadLeader8Twitter leadLeader8TwitterIcon { node { sourceUrl } }
          leadLeader9Name leadLeader9Role leadLeader9Img { node { sourceUrl } } leadLeader9Bio leadLeader9Linkedin leadLeader9LinkedinIcon { node { sourceUrl } } leadLeader9Twitter leadLeader9TwitterIcon { node { sourceUrl } }
          leadAdvisoryTitle
          leadAdvisoryDescription
          leadAdvisoryBtnText leadAdvisoryBtnUrl
          leadAdvisor1Name leadAdvisor1Firm leadAdvisor1Region
          leadAdvisor2Name leadAdvisor2Firm leadAdvisor2Region
          leadAdvisor3Name leadAdvisor3Firm leadAdvisor3Region
          leadAdvisor4Name leadAdvisor4Firm leadAdvisor4Region
          leadAdvisor5Name leadAdvisor5Firm leadAdvisor5Region
          leadAdvisor6Name leadAdvisor6Firm leadAdvisor6Region
          leadCtaTitle
          leadCtaDescription
          leadCtaBtn1Text leadCtaBtn1Url
          leadCtaBtn2Text leadCtaBtn2Url
        }
    }
  }
`;

function transformLeadershipPageData(f: any) {
  const leaders = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((i) => ({
      name: f[`leadLeader${i}Name`] || "",
      role: f[`leadLeader${i}Role`] || "",
      img:
        imgUrl(f[`leadLeader${i}Img`]) || DEFAULT_LEADER_IMAGES[i - 1] || DEFAULT_LEADER_IMAGES[0],
      bio: f[`leadLeader${i}Bio`] || "",
      linkedin: f[`leadLeader${i}Linkedin`] || "",
      linkedinIcon: imgUrl(f[`leadLeader${i}LinkedinIcon`]) || "",
      twitter: f[`leadLeader${i}Twitter`] || "",
      twitterIcon: imgUrl(f[`leadLeader${i}TwitterIcon`]) || "",
    }))
    .filter((l) => l.name);

  const advisors = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      name: f[`leadAdvisor${i}Name`] || "",
      firm: f[`leadAdvisor${i}Firm`] || "",
      region: f[`leadAdvisor${i}Region`] || "",
    }))
    .filter((a) => a.name);

  return {
    heroTagline: f.leadHeroTagline || "The Executive Bench",
    heroTitle: f.leadHeroTitle || "The ^Visionaries.",
    heroDescription: f.leadHeroDescription || "",
    heroBgImage:
      imgUrl(f.leadHeroBgImage) ||
      "https://images.unsplash.com/photo-1497366216548-37526070297c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920",
    leaders: leaders.length > 0 ? leaders : undefined,
    advisoryTitle: f.leadAdvisoryTitle || "Board of |~Advisors.",
    advisoryDescription: f.leadAdvisoryDescription || "",
    advisoryBtnText: f.leadAdvisoryBtnText || "Engage with Us",
    advisoryBtnUrl: f.leadAdvisoryBtnUrl || "/contact",
    advisors: advisors.length > 0 ? advisors : undefined,
    ctaTitle: f.leadCtaTitle || "Lead the Next |^Digital Frontier.",
    ctaDescription: f.leadCtaDescription || "",
    ctaBtn1Text: f.leadCtaBtn1Text || "Partner With Us",
    ctaBtn1Url: f.leadCtaBtn1Url || "/contact",
    ctaBtn2Text: f.leadCtaBtn2Text || "Executive Careers",
    ctaBtn2Url: f.leadCtaBtn2Url || "/careers",
  };
}

export async function getLeadershipPageData(
  uri: string = "/leadership/"
): Promise<ReturnType<typeof transformLeadershipPageData> | null> {
  try {
    const raw = await fetchGraphQL(LEADERSHIP_PAGE_QUERY, { uri });
    const f = raw?.data?.pageBy?.leadershipPageFields;
    if (!f) return null;
    return transformLeadershipPageData(f);
  } catch (err) {
    console.warn("[WP] getLeadershipPageData() failed:", err);
    return null;
  }
}

// ─── Partnership Page ────────────────────────────────────────────────────────

const PARTNERSHIP_PAGE_QUERY = `
  query GetPartnershipPageData($uri: String!) {
    pageBy(uri: $uri) {
      partnershipPageFields {
          partHeroTagline
          partHeroTitle
          partHeroDescription
          partHeroBgImage { node { sourceUrl } }
          
          partIntroTitle
          partIntroDescription
          partIntroBullet1 partIntroBullet2 partIntroBullet3 partIntroBullet4
          partIntroImg { node { sourceUrl } }
          
          partCategoriesTitle
          partCategoriesDescription
          partCat1Title partCat1Desc partCat1Partners
          partCat2Title partCat2Desc partCat2Partners
          partCat3Title partCat3Desc partCat3Partners
          
          partMeetTitle
          partMeetDescription
          partMeetBtnText partMeetBtnUrl
          partMeetImg1 { node { sourceUrl } } partMeetAlt1
          partMeetImg2 { node { sourceUrl } } partMeetAlt2
          partMeetImg3 { node { sourceUrl } } partMeetAlt3
          partMeetImg4 { node { sourceUrl } } partMeetAlt4
          partMeetImg5 { node { sourceUrl } } partMeetAlt5
          partMeetImg6 { node { sourceUrl } } partMeetAlt6
          partMeetImg7 { node { sourceUrl } } partMeetAlt7
          partMeetImg8 { node { sourceUrl } } partMeetAlt8
          partMeetImg9 { node { sourceUrl } } partMeetAlt9
          
          partLogo1Name partLogo1Img { node { sourceUrl } }
          partLogo2Name partLogo2Img { node { sourceUrl } }
          partLogo3Name partLogo3Img { node { sourceUrl } }
          partLogo4Name partLogo4Img { node { sourceUrl } }
          partLogo5Name partLogo5Img { node { sourceUrl } }
          partLogo6Name partLogo6Img { node { sourceUrl } }
          partLogo7Name partLogo7Img { node { sourceUrl } }
          partLogo8Name partLogo8Img { node { sourceUrl } }
          partLogo9Name partLogo9Img { node { sourceUrl } }
          partLogo10Name partLogo10Img { node { sourceUrl } }
          partLogo11Name partLogo11Img { node { sourceUrl } }
          partLogo12Name partLogo12Img { node { sourceUrl } }
          partLogo13Name partLogo13Img { node { sourceUrl } }
          partLogo14Name partLogo14Img { node { sourceUrl } }
          partLogo15Name partLogo15Img { node { sourceUrl } }
          partLogo16Name partLogo16Img { node { sourceUrl } }
          
          partBenTitle
          partBenImg { node { sourceUrl } }
          partBen1Title partBen1Desc
          partBen2Title partBen2Desc
          partBen3Title partBen3Desc
          partBen4Title partBen4Desc
          
          partCtaTitle
          partCtaDescription
          partCtaEmail
        }
    }
  }
`;

function transformPartnershipPageData(f: any) {
  const introBullets = [1, 2, 3, 4].map((i) => f[`partIntroBullet${i}`] || "").filter(Boolean);

  const categories = [1, 2, 3]
    .map((i) => ({
      title: f[`partCat${i}Title`] || "",
      desc: f[`partCat${i}Desc`] || "",
      partners: f[`partCat${i}Partners`] || "",
    }))
    .filter((c) => c.title);

  const meetImages = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((i) => ({
      src: imgUrl(f[`partMeetImg${i}`]) || DEFAULT_PARTNER_MEET_IMAGES[i - 1] || "",
      alt: f[`partMeetAlt${i}`] || "",
    }))
    .filter((m) => m.src);

  const logos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
    .map((i) => {
      const name = f[`partLogo${i}Name`] || "";
      const logo = imgUrl(f[`partLogo${i}Img`]);
      return {
        name,
        logo: logo || (name ? DEFAULT_PARTNER_LOGOS[i - 1] || DEFAULT_PARTNER_LOGOS[0] : ""),
      };
    })
    .filter((l) => l.name || l.logo);

  const benefits = [1, 2, 3, 4]
    .map((i) => ({
      title: f[`partBen${i}Title`] || "",
      desc: f[`partBen${i}Desc`] || "",
    }))
    .filter((b) => b.title);

  return {
    heroTagline: f.partHeroTagline || "Ecosystem of Excellence",
    heroTitle: f.partHeroTitle || "Strategic |Technology ^Alliances.",
    heroDescription: f.partHeroDescription || "",
    heroBgImage:
      imgUrl(f.partHeroBgImage) ||
      "https://images.unsplash.com/photo-1591453214154-c95db71dbd83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1280",

    introTitle: f.partIntroTitle || "Architecting |Shared ^Success.",
    introDescription: f.partIntroDescription || "",
    introBullets: introBullets.length > 0 ? introBullets : undefined,
    introImage:
      imgUrl(f.partIntroImg) ||
      "https://images.unsplash.com/photo-1610702876884-0f8473590287?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",

    categoriesTitle: f.partCategoriesTitle || "Partner Ecosystem",
    categoriesDescription: f.partCategoriesDescription || "",
    categories: categories.length > 0 ? categories : undefined,

    meetTitle: f.partMeetTitle || "Meet Our Partners",
    meetDescription: f.partMeetDescription || "",
    meetBtnText: f.partMeetBtnText || "Find What You Need",
    meetBtnUrl: f.partMeetBtnUrl || "/services",
    meetImages: meetImages.length > 0 ? meetImages : undefined,

    logos: logos.length > 0 ? logos : undefined,

    benefitsTitle: f.partBenTitle || "Value of |^Association.",
    benefitsImage:
      imgUrl(f.partBenImg) ||
      "https://images.unsplash.com/photo-1744868562210-fffb7fa882d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    benefits: benefits.length > 0 ? benefits : undefined,

    ctaTitle: f.partCtaTitle || "Become a |^Strategic Partner.",
    ctaDescription: f.partCtaDescription || "",
    ctaEmail: f.partCtaEmail || "alliances@hutechsolutions.com",
  };
}

export async function getPartnershipPageData(
  uri: string = "/partnership/"
): Promise<ReturnType<typeof transformPartnershipPageData> | null> {
  try {
    const raw = await fetchGraphQL(PARTNERSHIP_PAGE_QUERY, { uri });
    const f = raw?.data?.pageBy?.partnershipPageFields;
    if (!f) return null;
    return transformPartnershipPageData(f);
  } catch (err) {
    console.warn(`[WP] getPartnershipPageData(${uri}) failed:`, err);
    return null;
  }
}

// ─── Contact Us Page ────────────────────────────────────────────────────────

const CONTACT_PAGE_QUERY = `
  query GetContactPageData {
    pages(where: { title: "Contact" }) {
      nodes {
        contactPageFields {
          contactHeroTagline
          contactHeroTitle
          contactHeroDescription
          contactHeroBgImage { node { sourceUrl } }
          
          contactFormTitle
          contactFormDescription
          
          contactDirectTitle
          contactEmail
          contactPhone
          
          contactSocialTitle
          contactSocialLinkedin
          contactSocialInstagram
          contactSocialFacebook
          contactSocialTwitter
          contactSocialYoutube
          
          contactSupportLabel
          contactSupportDescription
          contactSupportBtnText
          contactSupportBtnUrl
          
          contactOfficesTitle
          contactOfficesDescription
          
          contactOffice1City contactOffice1Country contactOffice1Phone contactOffice1Address contactOffice1Img { node { sourceUrl } }
          contactOffice2City contactOffice2Country contactOffice2Phone contactOffice2Address contactOffice2Img { node { sourceUrl } }
          contactOffice3City contactOffice3Country contactOffice3Phone contactOffice3Address contactOffice3Img { node { sourceUrl } }
          contactOffice4City contactOffice4Country contactOffice4Phone contactOffice4Address contactOffice4Img { node { sourceUrl } }
          contactOffice5City contactOffice5Country contactOffice5Phone contactOffice5Address contactOffice5Img { node { sourceUrl } }
          contactOffice6City contactOffice6Country contactOffice6Phone contactOffice6Address contactOffice6Img { node { sourceUrl } }
          
          contactMapTitle
          contactMapDescription
          contactMapBgImage { node { sourceUrl } }
          
          contactTrust1Title contactTrust1Sub
          contactTrust2Title contactTrust2Sub
          contactTrust3Title contactTrust3Sub
        }
      }
    }
  }
`;

function transformContactPageData(f: any) {
  const offices = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      city: f[`contactOffice${i}City`] || "",
      country: f[`contactOffice${i}Country`] || "",
      phone: f[`contactOffice${i}Phone`] || "",
      address: f[`contactOffice${i}Address`] || "",
      image:
        imgUrl(f[`contactOffice${i}Img`]) ||
        DEFAULT_CONTACT_OFFICE_IMAGES[i - 1] ||
        DEFAULT_CONTACT_OFFICE_IMAGES[0],
    }))
    .filter((o) => o.city);

  const trustBuilders = [1, 2, 3]
    .map((i) => ({
      title: f[`contactTrust${i}Title`] || "",
      sub: f[`contactTrust${i}Sub`] || "",
    }))
    .filter((t) => t.title);

  return {
    heroTagline: f.contactHeroTagline || "Get in Touch",
    heroTitle: f.contactHeroTitle || "Let's Engineer Your |Next ^Success.",
    heroDescription: f.contactHeroDescription || "",
    heroBgImage:
      imgUrl(f.contactHeroBgImage) ||
      "https://images.unsplash.com/photo-1771964427867-1b734fc7f5a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920",

    formTitle: f.contactFormTitle || "Send a Message",
    formDescription: f.contactFormDescription || "",

    directTitle: f.contactDirectTitle || "Direct Contact",
    email: f.contactEmail || "sales@hutechsolutions.com",
    phone: f.contactPhone || "+91 90351 80487",

    socialTitle: f.contactSocialTitle || "Social Connect",
    socialLinkedin: f.contactSocialLinkedin || "",
    socialInstagram: f.contactSocialInstagram || "",
    socialFacebook: f.contactSocialFacebook || "",
    socialTwitter: f.contactSocialTwitter || "",
    socialYoutube: f.contactSocialYoutube || "",

    supportLabel: f.contactSupportLabel || "Customer Support",
    supportDescription: f.contactSupportDescription || "",
    supportBtnText: f.contactSupportBtnText || "Support Portal",
    supportBtnUrl: (() => {
      const raw = f.contactSupportBtnUrl;
      if (!raw) return "";
      // If already an absolute URL, hash, or root-relative path, use as-is
      if (
        raw.startsWith("http") ||
        raw.startsWith("//") ||
        raw.startsWith("/") ||
        raw.startsWith("#")
      )
        return raw;
      // Otherwise it's a bare slug like "contact" — prepend slash
      return `/${raw}`;
    })(),

    officesTitle: f.contactOfficesTitle || "Our Offices",
    officesDescription: f.contactOfficesDescription || "",
    offices: offices.length > 0 ? offices : undefined,

    mapTitle: f.contactMapTitle || "Worldwide Delivery.",
    mapDescription: f.contactMapDescription || "",
    mapBgImage:
      imgUrl(f.contactMapBgImage) ||
      "https://images.unsplash.com/photo-1731700128691-16fcc9043d11?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920",

    trustBuilders: trustBuilders.length > 0 ? trustBuilders : undefined,
  };
}

export async function getContactPageData(): Promise<ReturnType<
  typeof transformContactPageData
> | null> {
  try {
    const raw = await fetchGraphQL(CONTACT_PAGE_QUERY);
    const f = raw?.data?.pages?.nodes?.[0]?.contactPageFields;
    if (!f) return null;
    return transformContactPageData(f);
  } catch (err) {
    console.warn("[WP] getContactPageData() failed:", err);
    return null;
  }
}

// ─── Hutech Documents ──────────────────────────────────────────────────────────

const DOCUMENTS_PAGE_QUERY = `
  query GetHutechDocumentsPage {
    pages(where: {title: "Hutech Documents"}) {
      nodes {
        documentPageFields {
          docPageHeroTagline
          docPageHeroTitle
          docPageHeroDesc
          docPageCtaTitle
          docPageCtaDesc
          docPageCtaBtnText
          docPageCtaBtnUrl
        }
      }
    }
  }
`;

const DOCUMENTS_LIST_QUERY = `
  query GetHutechDocuments {
    hutechDocuments(first: 100) {
      nodes {
        title
        date
        documentCategories {
          nodes {
            name
          }
        }
        documentPostFields {
          documentFile {
            node {
              mediaItemUrl
              mimeType
              fileSize
            }
          }
          documentUrl
        }
      }
    }
  }
`;

export interface HutechDocument {
  id: string;
  title: string;
  date: string;
  category: string;
  fileUrl?: string;
  externalUrl?: string;
  mimeType?: string;
  sizeText?: string;
}

function formatBytes(bytes: number, decimals = 1) {
  if (!+bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export async function getDocumentPageData() {
  try {
    const raw = await fetchGraphQL(DOCUMENTS_PAGE_QUERY);
    const f = raw?.data?.pages?.nodes?.[0]?.documentPageFields;
    if (!f) return null;
    return {
      heroTagline: f.docPageHeroTagline || "Resource Library",
      heroTitle: f.docPageHeroTitle || "Hutech Documents.",
      heroDesc:
        f.docPageHeroDesc ||
        "Access official publications, corporate reports, and technical whitepapers.",
      ctaTitle: f.docPageCtaTitle || "Need custom documentation?",
      ctaDesc:
        f.docPageCtaDesc ||
        "Our specialized teams can provide tailored technical whitepapers and architecture documentation for your enterprise needs.",
      ctaBtnText: f.docPageCtaBtnText || "REQUEST ACCESS",
      ctaBtnUrl: f.docPageCtaBtnUrl || "/contact",
    };
  } catch (err) {
    console.warn("[WP] getDocumentPageData failed:", err);
    return null;
  }
}

export async function getHutechDocuments(): Promise<HutechDocument[]> {
  try {
    const raw = await fetchGraphQL(DOCUMENTS_LIST_QUERY);
    const nodes = raw?.data?.hutechDocuments?.nodes || [];
    return nodes.map((node: any, idx: number) => {
      const f = node.documentPostFields || {};
      const fileNode = f.documentFile?.node;

      const computedSize = fileNode?.fileSize ? formatBytes(fileNode.fileSize) : undefined;

      return {
        id: `doc-${idx}`,
        title: node.title,
        date: new Date(node.date).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        category: node.documentCategories?.nodes?.[0]?.name || "Uncategorized",
        fileUrl: fileNode?.mediaItemUrl || undefined,
        mimeType: fileNode?.mimeType || undefined,
        externalUrl: f.documentUrl || undefined,
        sizeText: computedSize,
      };
    });
  } catch (err) {
    console.warn("[WP] getHutechDocuments failed:", err);
    return [];
  }
}

// ==========================================
// CAREERS (hutech_career)
// ==========================================

const CAREERS_PAGE_QUERY = `
  query GetCareersPageData {
    pages(where: {title: "Careers"}) {
      nodes {
        featuredImage {
          node {
            mediaItemUrl
          }
        }
        careerPageFields {
          careerPageHeroTagline
          careerPageHeroTitle
          careerPageHeroDesc
          careerOpeningsTagline
          careerOpeningsTitle
          careerOpeningsNoJobsTitle
          careerOpeningsNoJobsDesc
          careerOpeningsGenBtn
          careerCultureTagline
          careerCultureTitle
          careerCultureDesc
          careerCultureImg {
            node {
              mediaItemUrl
            }
          }
          careerCultureStat1Val
          careerCultureStat1Label
          careerCultureStat2Val
          careerCultureStat2Label
          careerCultureBadge1
          careerCultureBadge2
          careerHiringTagline
          careerHiringDesc
          careerHiringStep1Num
          careerHiringStep1Title
          careerHiringStep1Desc
          careerHiringStep2Num
          careerHiringStep2Title
          careerHiringStep2Desc
          careerHiringStep3Num
          careerHiringStep3Title
          careerHiringStep3Desc
          careerHiringStep4Num
          careerHiringStep4Title
          careerHiringStep4Desc
          careerHiringStep5Num
          careerHiringStep5Title
          careerHiringStep5Desc
          careerBenefitsTagline
          careerBenefitsTitle
          careerBenefitsDesc
          careerBenefitsMainTitle
          careerBenefitsMainDesc
          careerBenefit1Title
          careerBenefit1Desc
          careerBenefit2Title
          careerBenefit2Desc
          careerBenefit3Title
          careerBenefit3Desc
          careerBenefit4Title
          careerBenefit4Desc
          careerBenefit5Title
          careerBenefit5Desc
          careerBenefit6Title
          careerBenefit6Desc
          careerInternshipTagline
          careerInternshipTitle
          careerInternshipDesc
          careerInternshipImg {
            node {
              mediaItemUrl
            }
          }
          careerInternshipBadge1
          careerInternshipBadge2
          careerInternshipBtn1
          careerInternshipBtn1Link
          careerInternshipBtn2
          careerInternshipBtn2File {
            node {
              mediaItemUrl
            }
          }
          careerProgram1Title
          careerProgram1Duration
          careerProgram2Title
          careerProgram2Duration
          careerProgram3Title
          careerProgram3Duration
          careerProgram4Title
          careerProgram4Duration
          careerWhyTagline
          careerWhyTitle
          careerWhyPoint1Num
          careerWhyPoint1Title
          careerWhyPoint2Num
          careerWhyPoint2Title
          careerWhyPoint3Num
          careerWhyPoint3Title
          careerWhyPoint4Num
          careerWhyPoint4Title
          careerWhyPoint5Num
          careerWhyPoint5Title
          careerWhyPoint6Num
          careerWhyPoint6Title
          careerCtaTitle
          careerCtaDesc
          careerCtaCard1Title
          careerCtaCard1Desc
          careerCtaCard2Title
          careerCtaCard2Desc
        }
      }
    }
  }
`;

const CAREERS_LIST_QUERY = `
  query GetCareers {
    hutechCareers(first: 100) {
      nodes {
        slug
        title
        careerDepartments {
          nodes {
            name
          }
        }
        careerTags {
          nodes {
            name
          }
        }
        careerDetails {
          careerLocation
          careerType
        }
      }
    }
  }
`;

const CAREER_DETAIL_QUERY = `
  query GetCareerBySlug($id: ID!) {
    hutechCareer(id: $id, idType: SLUG) {
      slug
      title
      careerDepartments {
        nodes {
          name
        }
      }
      careerTags {
        nodes {
          name
        }
      }
      careerDetails {
        careerLocation
        careerType
        careerDescription
        careerWhatYoullDo
        careerRequirements
        careerSuperpowers
        careerBenefits
      }
    }
  }
`;

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  tags: string[];
  desc: string;
  roleOverviewTitle: string;
  whatYoullDo: string[];
  whatYoullDoTitle: string;
  requirements: string[];
  requirementsTitle: string;
  superpowers: string[];
  superpowersTitle: string;
  benefits: string[];
  benefitsTitle: string;
  hiringTimelineTitle: string;
  hiringTimelineText: string;
  aboutTitle: string;
  aboutText: string;
}

export async function getCareerPageData() {
  try {
    const raw = await fetchGraphQL(CAREERS_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0];
    const f = node?.careerPageFields;
    const heroBgImg =
      imgUrl(node?.featuredImage) ||
      "https://images.unsplash.com/photo-1760611656615-db3fad24a314?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920";
    if (!f) return null;
    return {
      heroBgImg,
      heroTagline: f.careerPageHeroTagline || "Join our Talent Ecosystem",
      heroTitle: f.careerPageHeroTitle || "Build your ^Legacy. with us.",
      heroDesc:
        f.careerPageHeroDesc ||
        "Recruiting pioneers to solve complex engineering puzzles and architect the future.",
      openingsTagline: f.careerOpeningsTagline || "Open Opportunities",
      openingsTitle: f.careerOpeningsTitle || "Join the \n Excellence Hub.",
      openingsNoJobsTitle: f.careerOpeningsNoJobsTitle || "No relevant opening for your skill set?",
      openingsNoJobsDesc:
        f.careerOpeningsNoJobsDesc ||
        "We're always looking for exceptional talent. Drop your resume in our talent pool.",
      openingsGenBtn: f.careerOpeningsGenBtn || "General Application",
      cultureTagline: f.careerCultureTagline || "The Hutech Spirit",
      cultureTitle: f.careerCultureTitle || "Innovation is \n our ^North Star.",
      cultureDesc:
        f.careerCultureDesc ||
        "We foster a culture of radical transparency and extreme ownership. Here, your ideas aren't just heard—they are engineered into reality. We believe in high-performance agility balanced with empathy.",
      cultureImg:
        imgUrl(f.careerCultureImg) ||
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80",
      cultureStat1Val: f.careerCultureStat1Val || "92%",
      cultureStat1Label: f.careerCultureStat1Label || "Engineering Ratio",
      cultureStat2Val: f.careerCultureStat2Val || "15+",
      cultureStat2Label: f.careerCultureStat2Label || "Global Tech Hubs",
      cultureBadge1: f.careerCultureBadge1 || "Great Place",
      cultureBadge2: f.careerCultureBadge2 || "To Work Certified",
      hiringTagline: f.careerHiringTagline || "Our Selection DNA",
      hiringDesc:
        f.careerHiringDesc ||
        "We look for clarity of thought, passion for problem-solving, and a commitment to excellence.",
      hiringSteps: [
        {
          stepNumber: f.careerHiringStep1Num || "01",
          stepTitle: f.careerHiringStep1Title || "Application",
          stepDesc: f.careerHiringStep1Desc || "Submit your profile.",
        },
        {
          stepNumber: f.careerHiringStep2Num || "02",
          stepTitle: f.careerHiringStep2Title || "Screening",
          stepDesc: f.careerHiringStep2Desc || "Initial HR screening.",
        },
        {
          stepNumber: f.careerHiringStep3Num || "03",
          stepTitle: f.careerHiringStep3Title || "Technical",
          stepDesc: f.careerHiringStep3Desc || "Technical interview.",
        },
        {
          stepNumber: f.careerHiringStep4Num || "04",
          stepTitle: f.careerHiringStep4Title || "Culture Fit",
          stepDesc: f.careerHiringStep4Desc || "Meeting the team.",
        },
        {
          stepNumber: f.careerHiringStep5Num || "05",
          stepTitle: f.careerHiringStep5Title || "Offer",
          stepDesc: f.careerHiringStep5Desc || "Welcome aboard!",
        },
      ].filter((s) => s.stepTitle),
      benefitsTagline: f.careerBenefitsTagline || "Perks & Benefits",
      benefitsTitle: f.careerBenefitsTitle || "Investing \n in your \n ^Success.",
      benefitsDesc:
        f.careerBenefitsDesc ||
        "We provide the resources, environment, and support you need to do the best work of your life.",
      benefitsMainTitle: f.careerBenefitsMainTitle || "Learning Budget",
      benefitsMainDesc:
        f.careerBenefitsMainDesc ||
        "$5,000 annual allowance for certifications, conferences, and courses.",
      benefitsGrid: [
        {
          benefitTitle: f.careerBenefit1Title || "Premium Health",
          benefitDesc: f.careerBenefit1Desc || "Comprehensive insurance.",
        },
        {
          benefitTitle: f.careerBenefit2Title || "Performance Bonus",
          benefitDesc: f.careerBenefit2Desc || "Quarterly rewards.",
        },
        {
          benefitTitle: f.careerBenefit3Title || "Flexible Work",
          benefitDesc: f.careerBenefit3Desc || "Remote & Hybrid support.",
        },
        {
          benefitTitle: f.careerBenefit4Title || "Time to Recharge",
          benefitDesc: f.careerBenefit4Desc || "Generous PTO.",
        },
        {
          benefitTitle: f.careerBenefit5Title || "Modern Stack",
          benefitDesc: f.careerBenefit5Desc || "Access the latest tools.",
        },
        {
          benefitTitle: f.careerBenefit6Title || "Global Mobility",
          benefitDesc: f.careerBenefit6Desc || "Transfer opportunities.",
        },
      ].filter((b) => b.benefitTitle),
      internshipTagline: f.careerInternshipTagline || "Internship Programme",
      internshipTitle: f.careerInternshipTitle || "Launch Your Career ^at Nabhira",
      internshipDesc:
        f.careerInternshipDesc ||
        "The Nabhira Emerging Talent Programme is a structured 12-week immersion into enterprise technology...",
      internshipImg:
        imgUrl(f.careerInternshipImg) ||
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
      internshipBadge1: f.careerInternshipBadge1 || "Applications Open",
      internshipBadge2: f.careerInternshipBadge2 || "2026 Cohort",
      internshipBtn1: f.careerInternshipBtn1 || "Apply Now",
      internshipBtn1Link: f.careerInternshipBtn1Link || "#",
      internshipBtn2: f.careerInternshipBtn2 || "Download Brochure",
      internshipBtn2File: imgUrl(f.careerInternshipBtn2File) || "#",
      internshipPrograms: [
        {
          programTitle: f.careerProgram1Title || "AI & Data Engineering",
          programDuration: f.careerProgram1Duration || "12 Weeks",
        },
        {
          programTitle: f.careerProgram2Title || "Cloud Architecture",
          programDuration: f.careerProgram2Duration || "12 Weeks",
        },
        {
          programTitle: f.careerProgram3Title || "Digital Strategy",
          programDuration: f.careerProgram3Duration || "10 Weeks",
        },
        {
          programTitle: f.careerProgram4Title || "Product & UX Design",
          programDuration: f.careerProgram4Duration || "10 Weeks",
        },
      ].filter((p) => p.programTitle),
      whyTagline: f.careerWhyTagline || "Career Advantage",
      whyTitle: f.careerWhyTitle || "Why Nabhira is ^Different",
      whyPoints: [
        {
          pointNumber: f.careerWhyPoint1Num || "01",
          pointTitle: f.careerWhyPoint1Title || "Global Exposure",
        },
        {
          pointNumber: f.careerWhyPoint2Num || "02",
          pointTitle: f.careerWhyPoint2Title || "Accelerated Growth",
        },
        {
          pointNumber: f.careerWhyPoint3Num || "03",
          pointTitle: f.careerWhyPoint3Title || "World-Class Mentorship",
        },
        {
          pointNumber: f.careerWhyPoint4Num || "04",
          pointTitle: f.careerWhyPoint4Title || "Certified Excellence",
        },
        {
          pointNumber: f.careerWhyPoint5Num || "05",
          pointTitle: f.careerWhyPoint5Title || "Inclusive Culture",
        },
        {
          pointNumber: f.careerWhyPoint6Num || "06",
          pointTitle: f.careerWhyPoint6Title || "Innovation Time",
        },
      ].filter((p) => p.pointTitle),
      ctaTitle: f.careerCtaTitle || "Your Next Chapter \n starts ^now.",
      ctaDesc:
        f.careerCtaDesc ||
        "Join a global team of visionaries, engineers, and creatives working together to build a more agile and innovative future.",
      ctaCard1Title: f.careerCtaCard1Title || "Interview Ready?",
      ctaCard1Desc: f.careerCtaCard1Desc || "Get tips for success",
      ctaCard2Title: f.careerCtaCard2Title || "Fast-Track",
      ctaCard2Desc: f.careerCtaCard2Desc || "Hiring in 14 days",
    };
  } catch (err) {
    console.warn("[WP] getCareerPageData failed:", err);
    return null;
  }
}

function parseTextareaList(text?: string): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function getCareers(): Promise<Job[]> {
  try {
    const raw = await fetchGraphQL(CAREERS_LIST_QUERY);
    const nodes = raw?.data?.hutechCareers?.nodes || [];
    return nodes.map((node: any) => {
      const details = node.careerDetails || {};
      const dept = node.careerDepartments?.nodes?.[0]?.name || "Engineering";
      const tags = node.careerTags?.nodes?.map((t: any) => t.name) || [];

      return {
        id: node.slug,
        title: node.title,
        department: dept,
        location: details.careerLocation || "Bangalore, India",
        type: details.careerType || "Full-time",
        tags: tags,
        desc: "", // Not needed for the list
        whatYoullDo: [],
        requirements: [],
        superpowers: [],
        benefits: [],
      };
    });
  } catch (err) {
    console.warn("[WP] getCareers failed:", err);
    return [];
  }
}

export async function getCareerBySlug(slug: string): Promise<Job | null> {
  try {
    const raw = await fetchGraphQL(CAREER_DETAIL_QUERY, { id: slug });
    const node = raw?.data?.hutechCareer;
    if (!node) return null;

    const details = node.careerDetails || {};
    const dept = node.careerDepartments?.nodes?.[0]?.name || "Engineering";
    const tags = node.careerTags?.nodes?.map((t: any) => t.name) || [];

    const defaultBenefits = [
      "Health Insurance",
      "Provident Fund + Performance Bonus",
      "2 Special Leave Days (Just Because!)",
      "Maternity + Paternity Leave",
      "A chance to work on cutting-edge global tech with high-impact delivery",
      "A culture that celebrates code, creativity, and coffee",
    ];

    const benefitsParsed = parseTextareaList(details.careerBenefits);

    return {
      id: node.slug,
      title: node.title,
      department: dept,
      location: details.careerLocation || "Bangalore, India",
      type: details.careerType || "Full-time",
      tags: tags,
      desc: details.careerDescription || "",
      roleOverviewTitle: details.careerRoleOverviewTitle || "Role Overview",
      whatYoullDo: parseTextareaList(details.careerWhatYoullDo),
      whatYoullDoTitle: details.careerWhatYoullDoTitle || "What You'll Be ^Doing",
      requirements: parseTextareaList(details.careerRequirements),
      requirementsTitle: details.careerRequirementsTitle || "Tech Stack Matchmaker – ^Is This You?",
      superpowers: parseTextareaList(details.careerSuperpowers),
      superpowersTitle: details.careerSuperpowersTitle || "Your ^Superpowers:",
      benefits: benefitsParsed.length > 0 ? benefitsParsed : defaultBenefits,
      benefitsTitle: details.careerBenefitsTitle || "What's In It ^For You?",
      hiringTimelineTitle: details.careerHiringTimelineTitle || "Hiring Timeline",
      hiringTimelineText:
        details.careerHiringTimelineText ||
        "This is an active opening. Our team typically responds to qualified applicants within 48-72 business hours.",
      aboutTitle: details.careerAboutTitle || "About ^Hutech Solutions",
      aboutText:
        details.careerAboutText ||
        "Hutech Solutions is a global software powerhouse at the forefront of the AI revolution. As a leading innovator in Artificial Intelligence, Agentic AI, and Deep Learning technologies, we design and deliver next-generation solutions that empower businesses to unlock transformative intelligence and automation.\n\nWe are actively partnering with large enterprises and business houses to reimagine and transform enterprise software applications. Our mission is to develop innovative software utilities that accelerate business performance by leveraging cutting-edge AI and Generative AI tools and techniques.\n\nFrom streamlining operations in logistics, enhancing customer experiences in eCommerce, to driving intelligent automation in the BFSI sector, Hutech Solutions is a trusted force in modern digital transformation.",
    };
  } catch (err) {
    console.warn("[WP] getCareerBySlug failed:", err);
    return null;
  }
}

// ==========================================
// PRESS RELEASE PAGE & POST TYPE
// ==========================================

const PRESS_RELEASE_PAGE_QUERY = `
  query GetPressReleasePageData {
    pages(where: { name: "press-release" }) {
      nodes {
        pressReleasePageFields {
          pressReleaseHeroTagline
          pressReleaseHeroTitle
          pressReleaseHeroDescription
          pressReleaseHeroBgImage {
            node {
              mediaItemUrl
            }
          }
        }
      }
    }
  }
`;

const PRESS_RELEASES_LIST_QUERY = `
  query GetPressReleases {
    hutechPressReleases(first: 100) {
      nodes {
        title
        date
        pressReleaseFields {
          pressReleaseDate
          pressReleaseExternalUrl
        }
      }
    }
  }
`;

export interface PressReleaseItem {
  title: string;
  date: string;
  externalUrl?: string;
}

export async function getPressReleasePageData() {
  try {
    const raw = await fetchGraphQL(PRESS_RELEASE_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0];
    const f = node?.pressReleasePageFields;
    if (!f) return null;
    return {
      heroTagline: f.pressReleaseHeroTagline || undefined,
      heroTitle: f.pressReleaseHeroTitle || undefined,
      heroDescription: f.pressReleaseHeroDescription || undefined,
      heroBgImage: imgUrl(f.pressReleaseHeroBgImage) || undefined,
    };
  } catch (err) {
    console.warn("[WP] getPressReleasePageData failed:", err);
    return null;
  }
}

export async function getPressReleases(): Promise<PressReleaseItem[]> {
  try {
    const raw = await fetchGraphQL(PRESS_RELEASES_LIST_QUERY);
    const nodes = raw?.data?.hutechPressReleases?.nodes || [];
    return nodes.map((node: any) => {
      const f = node.pressReleaseFields || {};

      const dateVal = f.pressReleaseDate || node.date;
      let formattedDate = "";
      try {
        if (dateVal) {
          formattedDate = new Date(dateVal).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          });
        }
      } catch (e) {
        formattedDate = dateVal || "";
      }

      return {
        title: node.title,
        date: formattedDate,
        externalUrl: f.pressReleaseExternalUrl || undefined,
      };
    });
  } catch (err) {
    console.warn("[WP] getPressReleases failed:", err);
    return [];
  }
}

// ==========================================
// NEWS PAGE & POST TYPE
// ==========================================

const NEWS_PAGE_QUERY = `
  query GetNewsPageData {
    pages(where: { name: "news" }) {
      nodes {
        newsPageFields {
          newsHeroTagline
          newsHeroTitle
          newsHeroDescription
          newsHeroBgImage {
            node {
              mediaItemUrl
            }
          }
          newsCtaTitle
          newsCtaDescription
          newsCtaBtnText
          newsCtaBtnUrl
        }
      }
    }
  }
`;

const NEWS_LIST_QUERY = `
  query GetNewsItems {
    hutechNewsItems(first: 100) {
      nodes {
        slug
        title
        date
        content(format: RENDERED)
        featuredImage {
          node {
            mediaItemUrl
          }
        }
        newsCategories {
          nodes {
            name
          }
        }
        newsTags {
          nodes {
            name
          }
        }
        newsFields {
          newsDate
          newsAuthor
          newsRole
          newsSource
        }
      }
    }
  }
`;

const NEWS_DETAIL_QUERY = `
  query GetNewsBySlug($slug: ID!) {
    hutechNews(id: $slug, idType: SLUG) {
      slug
      title
      date
      content(format: RENDERED)
      featuredImage {
        node {
          mediaItemUrl
        }
      }
      newsCategories {
        nodes {
          name
        }
      }
      newsTags {
        nodes {
          name
        }
      }
      newsFields {
        newsDate
        newsAuthor
        newsRole
        newsSource
      }
    }
  }
`;

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  category: string;
  readTime: string;
  desc?: string;
  author: string;
  role: string;
  source?: string;
  image?: string;
  contentHtml?: string;
  tags: string[];
}
function transformNewsNode(node: any): NewsItem {
  const f = node.newsFields || {};

  const dateVal = f.newsDate || node.date;
  let formattedDate = "";
  try {
    if (dateVal) {
      formattedDate = new Date(dateVal).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
    }
  } catch (e) {
    formattedDate = dateVal || "";
  }

  const category =
    node.newsCategories?.nodes?.[0]?.name || node.categories?.nodes?.[0]?.name || "Corporate";
  const tags = node.newsTags?.nodes?.map((t: any) => t.name) ||
    node.tags?.nodes?.map((t: any) => t.name) || ["News"];

  const rawContent = node.content || "";
  let desc = "";
  if (rawContent) {
    desc =
      rawContent
        .replace(/<[^>]*>/g, "")
        .trim()
        .substring(0, 160) + "...";
  }

  const readTime = estimateReadTime(rawContent);

  return {
    id: node.slug,
    title: node.title,
    date: formattedDate,
    category,
    readTime,
    desc: desc || undefined,
    author: f.newsAuthor || "",
    role: f.newsRole || "",
    source: f.newsSource || f.newsAuthor || "",
    image: imgUrl(node.featuredImage) || undefined,
    contentHtml: rawContent || undefined,
    tags: tags.length > 0 ? tags : ["News"],
  };
}

export async function getNewsItems(): Promise<NewsItem[]> {
  try {
    const raw = await fetchGraphQL(NEWS_LIST_QUERY);
    const nodes = raw?.data?.hutechNewsItems?.nodes || [];
    return nodes.map(transformNewsNode);
  } catch (err) {
    console.warn("[WP] getNewsItems failed:", err);
    return [];
  }
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  try {
    const raw = await fetchGraphQL(NEWS_DETAIL_QUERY, { slug });
    const node = raw?.data?.hutechNews;
    if (!node) return null;
    return transformNewsNode(node);
  } catch (err) {
    console.warn("[WP] getNewsBySlug failed:", err);
    return null;
  }
}

export async function getNewsPageData() {
  try {
    const raw = await fetchGraphQL(NEWS_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0];
    const f = node?.newsPageFields;
    if (!f) return null;
    return {
      heroTagline: f.newsHeroTagline || undefined,
      heroTitle: f.newsHeroTitle || undefined,
      heroDescription: f.newsHeroDescription || undefined,
      heroBgImage: imgUrl(f.newsHeroBgImage) || undefined,
      ctaTitle: f.newsCtaTitle || undefined,
      ctaDescription: f.newsCtaDescription || undefined,
      ctaBtnText: f.newsCtaBtnText || undefined,
      ctaBtnUrl: f.newsCtaBtnUrl || undefined,
    };
  } catch (err) {
    console.warn("[WP] getNewsPageData failed:", err);
    return null;
  }
}

// ─── Service Custom Post Type GraphQL ──────────────────────────────────────────

export interface HutechService {
  id: string;
  slug: string;
  title: string;
  heroTagline?: string;
  heroTitle?: string;
  heroDescription?: string;
  heroBgImage?: string;

  introHeading?: string;
  introText1?: string;
  introText2?: string;
  introImage?: string;
  introImageTitle?: string;
  introImageIcon?: string;
  introImageDesc?: string;
  stats?: { label: string; value: string }[];

  servicesSectionTitle?: string;
  servicesSectionDesc?: string;
  services?: { title: string; description: string; btnname: string; btnurl: string }[];

  solutionsSectionTitle?: string;
  solutionsSectionDesc?: string;
  solutions?: { title: string; description: string; btnname: string; btnurl: string }[];

  innovationsSectionTitle?: string;
  innovationsSectionDesc?: string;
  innovations?: { title: string; description: string; btnname: string; btnurl: string }[];

  ctaTitle?: string;
  ctaDescription?: string;
  ctaBtnName?: string;
  ctaBtnUrl?: string;
  ctaImage?: string;

  techStackTagline?: string;
  techStackTitle?: string;
  techStackDesc?: string;
  techStack?: { name: string; cat: string }[];

  whyChooseSectionTitle?: string;
  whyChooseSectionDesc?: string;
  whyChoose?: { title: string; description: string }[];

  contactFormTitle?: string;
  contactFormBtnName?: string;
  nextStepSectionTitle?: string;
  nextSteps?: { title: string }[];

  faqSectionTitle?: string;
  faqs?: { question: string; answer: string }[];

  blogSectionTitle?: string;
  blogSectionDesc?: string;
  blogLinkName?: string;
  blogLinkUrl?: string;
  blogCategory?: string;
  blogCategorySlug?: string;
}

const SERVICES_LIST_QUERY = `
  query GetAllServices {
    hutechServices(first: 100) {
      nodes {
        slug
      }
    }
  }
`;

const SERVICE_BY_SLUG_QUERY = `
  query GetServiceBySlug($slug: ID!) {
    hutechService(id: $slug, idType: SLUG) {
      id
      slug
      title
      serviceFields {
        heroTagline
        heroTitle
        heroDescription
        heroBgImage { node { sourceUrl } }
        
        introHeading
        introText1
        introText2
        introImage { node { sourceUrl } }
        introImageTitle
        introImageDesc
        
        stat1Value
        stat1Label
        stat2Value
        stat2Label
        stat3Value
        stat3Label
        
        servicesSectionTitle
        servicesSectionDesc
        service1Title
        service1Description
        service1BtnName
        service1BtnUrl { url title target }
        service2Title
        service2Description
        service2BtnName
        service2BtnUrl { url title target }
        service3Title
        service3Description
        service3BtnName
        service3BtnUrl { url title target }
        service4Title
        service4Description
        service4BtnName
        service4BtnUrl { url title target }
        service5Title
        service5Description
        service5BtnName
        service5BtnUrl { url title target }
        service6Title
        service6Description
        service6BtnName
        service6BtnUrl { url title target }
        service7Title
        service7Description
        service7BtnName
        service7BtnUrl { url title target }
        service8Title
        service8Description
        service8BtnName
        service8BtnUrl { url title target }
        service9Title
        service9Description
        service9BtnName
        service9BtnUrl { url title target }
        service10Title
        service10Description
        service10BtnName
        service10BtnUrl { url title target }
        
        solutionsSectionTitle
        solutionsSectionDesc
        solution1Title
        solution1Description
        solution1BtnName
        solution1BtnUrl { url title target }
        solution2Title
        solution2Description
        solution2BtnName
        solution2BtnUrl { url title target }
        solution3Title
        solution3Description
        solution3BtnName
        solution3BtnUrl { url title target }
        solution4Title
        solution4Description
        solution4BtnName
        solution4BtnUrl { url title target }
        solution5Title
        solution5Description
        solution5BtnName
        solution5BtnUrl { url title target }
        solution6Title
        solution6Description
        solution6BtnName
        solution6BtnUrl { url title target }
        solution7Title
        solution7Description
        solution7BtnName
        solution7BtnUrl { url title target }
        solution8Title
        solution8Description
        solution8BtnName
        solution8BtnUrl { url title target }
        solution9Title
        solution9Description
        solution9BtnName
        solution9BtnUrl { url title target }
        solution10Title
        solution10Description
        solution10BtnName
        solution10BtnUrl { url title target }
        
        innovationsSectionTitle
        innovationsSectionDesc
        innovation1Title
        innovation1Description
        innovation1BtnName
        innovation1BtnUrl { url title target }
        innovation2Title
        innovation2Description
        innovation2BtnName
        innovation2BtnUrl { url title target }
        innovation3Title
        innovation3Description
        innovation3BtnName
        innovation3BtnUrl { url title target }
        innovation4Title
        innovation4Description
        innovation4BtnName
        innovation4BtnUrl { url title target }
        innovation5Title
        innovation5Description
        innovation5BtnName
        innovation5BtnUrl { url title target }
        innovation6Title
        innovation6Description
        innovation6BtnName
        innovation6BtnUrl { url title target }
        innovation7Title
        innovation7Description
        innovation7BtnName
        innovation7BtnUrl { url title target }
        innovation8Title
        innovation8Description
        innovation8BtnName
        innovation8BtnUrl { url title target }
        innovation9Title
        innovation9Description
        innovation9BtnName
        innovation9BtnUrl { url title target }
        innovation10Title
        innovation10Description
        innovation10BtnName
        innovation10BtnUrl { url title target }
        
        ctaTitle
        ctaDescription
        ctaBtnName
        ctaBtnUrl { url title target }
        ctaImage { node { sourceUrl } }
        
        techStackTagline
        techStackTitle
        techStackDesc
        techStack1Name
        techStack1Cat
        techStack2Name
        techStack2Cat
        techStack3Name
        techStack3Cat
        techStack4Name
        techStack4Cat
        techStack5Name
        techStack5Cat
        techStack6Name
        techStack6Cat
        techStack7Name
        techStack7Cat
        techStack8Name
        techStack8Cat
        techStack9Name
        techStack9Cat
        techStack10Name
        techStack10Cat
        techStack11Name
        techStack11Cat
        techStack12Name
        techStack12Cat
        techStack13Name
        techStack13Cat
        techStack14Name
        techStack14Cat
        techStack15Name
        techStack15Cat
        
        whyChooseSectionTitle
        whyChooseSectionDesc
        whyChoose1Title
        whyChoose1Description
        whyChoose2Title
        whyChoose2Description
        whyChoose3Title
        whyChoose3Description
        whyChoose4Title
        whyChoose4Description
        whyChoose5Title
        whyChoose5Description
        whyChoose6Title
        whyChoose6Description
        whyChoose7Title
        whyChoose7Description
        whyChoose8Title
        whyChoose8Description
        
        contactFormTitle
        contactFormBtnName
        nextStepSectionTitle
        nextStep1Title
        nextStep2Title
        nextStep3Title
        nextStep4Title
        nextStep5Title
        
        faqSectionTitle
        faq1Question
        faq1Answer
        faq2Question
        faq2Answer
        faq3Question
        faq3Answer
        faq4Question
        faq4Answer
        faq5Question
        faq5Answer
        faq6Question
        faq6Answer
        faq7Question
        faq7Answer
        faq8Question
        faq8Answer
        faq9Question
        faq9Answer
        faq10Question
        faq10Answer
        
        blogSectionTitle
        blogSectionDesc
        blogLinkName
        blogLinkUrl { url title target }
        blogCategory {
          nodes {
            slug
            name
          }
        }
      }
    }
  }
`;

const BLOGS_BY_CATEGORY_QUERY = `
  query GetBlogsByCategory($categoryName: String!) {
    posts(first: 10, where: { orderby: { field: DATE, order: DESC }, categoryName: $categoryName }) {
      nodes {
        id
        slug
        title
        date
        postFields {
          authorName
          authorRole
        }
        excerpt(format: RENDERED)
        featuredImage {
          node {
            sourceUrl
          }
        }
        categories {
          nodes {
            name
          }
        }
        tags {
          nodes {
            name
          }
        }
        author {
          node {
            name
          }
        }
      }
    }
  }
`;

function transformServiceNode(node: any): HutechService {
  const f = node.serviceFields || {};

  const parseRepeater = (prefix: string, max: number, fields: string[]) => {
    const items = [];
    for (let i = 1; i <= max; i++) {
      let hasData = false;
      const item: any = {};
      for (const field of fields) {
        const val = f[`${prefix}${i}${field}`];
        if (val) hasData = true;
        let finalVal = val || "";
        if (typeof val === "object" && val !== null) {
          if (val.node && val.node.sourceUrl) {
            finalVal = val.node.sourceUrl;
          } else if (val.url) {
            // Normalize WP button URLs — strip CMS domain and rewrite CPT slugs
            finalVal = field.toLowerCase().includes("url") ? normalizeWpUrl(val.url) : val.url;
          }
        }
        item[field.toLowerCase()] = finalVal;
      }
      if (hasData) items.push(item);
    }
    return items;
  };

  const blogCatObj = f.blogCategory;
  const blogCatName =
    blogCatObj?.name ||
    blogCatObj?.nodes?.[0]?.name ||
    (typeof blogCatObj === "string" ? blogCatObj : "") ||
    "AI/ML";
  const blogCatSlug =
    blogCatObj?.slug ||
    blogCatObj?.nodes?.[0]?.slug ||
    (typeof blogCatObj === "string" ? blogCatObj.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "");

  return {
    id: node.id,
    slug: node.slug,
    title: node.title,
    heroTagline: f.heroTagline,
    heroTitle: f.heroTitle,
    heroDescription: f.heroDescription,
    heroBgImage: imgUrl(f.heroBgImage) || undefined,

    introHeading: f.introHeading,
    introText1: f.introText1,
    introText2: f.introText2,
    introImage: imgUrl(f.introImage) || undefined,
    introImageTitle: f.introImageTitle,
    introImageDesc: f.introImageDesc,
    stats: parseRepeater("stat", 3, ["Value", "Label"]),

    servicesSectionTitle: f.servicesSectionTitle,
    servicesSectionDesc: f.servicesSectionDesc,
    services: parseRepeater("service", 10, ["Title", "Description", "BtnName", "BtnUrl"]),

    solutionsSectionTitle: f.solutionsSectionTitle,
    solutionsSectionDesc: f.solutionsSectionDesc,
    solutions: parseRepeater("solution", 10, ["Title", "Description", "BtnName", "BtnUrl"]),

    innovationsSectionTitle: f.innovationsSectionTitle,
    innovationsSectionDesc: f.innovationsSectionDesc,
    innovations: parseRepeater("innovation", 10, ["Title", "Description", "BtnName", "BtnUrl"]),

    ctaTitle: f.ctaTitle,
    ctaDescription: f.ctaDescription,
    ctaBtnName: f.ctaBtnName,
    ctaBtnUrl: normalizeWpUrl(f.ctaBtnUrl?.url || (typeof f.ctaBtnUrl === "string" ? f.ctaBtnUrl : "")),
    ctaImage: imgUrl(f.ctaImage) || undefined,

    techStackTagline: f.techStackTagline,
    techStackTitle: f.techStackTitle,
    techStackDesc: f.techStackDesc,
    techStack: parseRepeater("techStack", 15, ["Name", "Cat"]),

    whyChooseSectionTitle: f.whyChooseSectionTitle,
    whyChooseSectionDesc: f.whyChooseSectionDesc,
    whyChoose: parseRepeater("whyChoose", 8, ["Title", "Description"]),

    contactFormTitle: f.contactFormTitle,
    contactFormBtnName: f.contactFormBtnName,
    nextStepSectionTitle: f.nextStepSectionTitle,
    nextSteps: parseRepeater("nextStep", 5, ["Title"]),

    faqSectionTitle: f.faqSectionTitle,
    faqs: parseRepeater("faq", 10, ["Question", "Answer"]),

    blogSectionTitle: f.blogSectionTitle,
    blogSectionDesc: f.blogSectionDesc,
    blogLinkName: f.blogLinkName,
    blogLinkUrl: normalizeWpUrl(f.blogLinkUrl?.url || (typeof f.blogLinkUrl === "string" ? f.blogLinkUrl : "")),
    blogCategory: blogCatName,
    blogCategorySlug: blogCatSlug,
  };
}

export async function getServicesList(): Promise<{ slug: string }[]> {
  try {
    const raw = await fetchGraphQL(SERVICES_LIST_QUERY);
    const nodes = raw?.data?.hutechServices?.nodes || [];
    return nodes.map((n: any) => ({ slug: n.slug }));
  } catch (err) {
    console.warn("[WP] getServicesList failed:", err);
    return [];
  }
}

export async function getServiceBySlug(slug: string): Promise<HutechService | null> {
  try {
    const raw = await fetchGraphQL(SERVICE_BY_SLUG_QUERY, { slug });
    const node = raw?.data?.hutechService;
    if (!node) return null;
    return transformServiceNode(node);
  } catch (err) {
    console.warn("[WP] getServiceBySlug failed:", err);
    return null;
  }
}

export async function getBlogsByCategory(categoryName: string): Promise<WpBlog[]> {
  try {
    const raw = await fetchGraphQL(BLOGS_BY_CATEGORY_QUERY, { categoryName });
    const nodes = raw?.data?.posts?.nodes || [];
    return nodes.map(transformBlogNode);
  } catch (err) {
    console.warn("[WP] getBlogsByCategory failed:", err);
    return [];
  }
}

// ─── Service List Page Queries ───────────────────────────────────────────────────

const SERVICE_PAGE_QUERY = `
  query GetServicePageData {
    pages(where: { name: "services" }) {
      nodes {
        servicePageSettings {
          title
          description
          expertiseLabel
          ctaTitle
          ctaBtnText
          ctaBtnLink
        }
      }
    }
  }
`;

const ALL_SERVICES_WITH_CATEGORIES_QUERY = `
  query GetAllServicesWithCategories {
    hutechServices(first: 100) {
      nodes {
        title
        slug
        featuredImage { node { sourceUrl } }
        serviceFields {
          heroTagline
          heroDescription
          heroBgImage { node { sourceUrl } }
          introImage { node { sourceUrl } }
          stat1Value
          stat1Label
          stat2Value
          stat2Label
          service1Title
          service2Title
          service3Title
        }
        serviceCategories {
          nodes {
            name
            slug
            parent {
              node {
                name
                slug
              }
            }
          }
        }
        serviceSubCategories {
          nodes {
            name
            slug
          }
        }
      }
    }
  }
`;

export interface ServiceListItem {
  title: string;
  href: string;
  iconUrl: string;
  bannerUrl: string;
  tagline?: string;
  desc: string;
  slug: string;
  highlights?: string[];
  stats?: { value: string; label: string }[];
}

export interface ServiceCategoryGroup {
  category: string;
  subcategories?: {
    name: string;
    items: ServiceListItem[];
  }[];
  items?: ServiceListItem[];
}

export interface ServicePageData {
  title: string;
  description: string;
  expertiseLabel: string;
  ctaTitle: string;
  ctaBtnText: string;
  ctaBtnLink: string;
}

export async function getServicePageData(): Promise<ServicePageData | null> {
  try {
    const raw = await fetchGraphQL(SERVICE_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0]?.servicePageSettings;
    if (!node) return null;
    return {
      title: node.title || "",
      description: node.description || "",
      expertiseLabel: node.expertiseLabel || "Our Expertise",
      ctaTitle: node.ctaTitle || "Ready to engineer your next ^breakthrough?^",
      ctaBtnText: node.ctaBtnText || "Start a Project",
      ctaBtnLink: node.ctaBtnLink || "/contact",
    };
  } catch (err) {
    console.warn("[WP] getServicePageData() failed:", err);
    return null;
  }
}

function matchesServiceTaxonomyCategory(cat: any, targets: string[]): boolean {
  const slug = (cat?.slug || "").toLowerCase().trim();
  const name = (cat?.name || "").toLowerCase().trim();
  const parentSlug = (cat?.parent?.node?.slug || "").toLowerCase().trim();
  const parentName = (cat?.parent?.node?.name || "").toLowerCase().trim();
  return (
    targets.includes(slug) ||
    targets.includes(name) ||
    targets.includes(parentSlug) ||
    targets.includes(parentName)
  );
}

export async function getServiceCategoriesWithServices(): Promise<ServiceCategoryGroup[]> {
  try {
    const raw = await fetchGraphQL(ALL_SERVICES_WITH_CATEGORIES_QUERY);
    const allNodes = raw?.data?.hutechServices?.nodes || [];

    // Filter to only include items in the "services" / "service" category
    const nodes = allNodes.filter((svc: any) => {
      const catNodes = svc.serviceCategories?.nodes || [];
      return catNodes.some((cat: any) =>
        matchesServiceTaxonomyCategory(cat, ["services", "service"])
      );
    });

    // Grouping structure: Map<CategoryName, Map<SubcategoryName, items[]>>
    const groupMap = new Map<string, Map<string, any[]>>();

    nodes.forEach((svc: any) => {
      const catNodes = svc.serviceCategories?.nodes || [];
      const subCatNodes = svc.serviceSubCategories?.nodes || [];
      const matchedServiceCats = catNodes.filter((cat: any) =>
        matchesServiceTaxonomyCategory(cat, ["services", "service"])
      );

      const catName =
        matchedServiceCats.length > 0 ? matchedServiceCats[0].name : "Services";
      const subCatName = subCatNodes.length > 0 ? subCatNodes[0].name : ""; // Empty string for no subcategory

      if (!groupMap.has(catName)) {
        groupMap.set(catName, new Map<string, any[]>());
      }

      const subMap = groupMap.get(catName)!;
      if (!subMap.has(subCatName)) {
        subMap.set(subCatName, []);
      }

      const sf = svc.serviceFields || {};
      const stats: { value: string; label: string }[] = [];
      if (sf.stat1Value || sf.stat1Label) {
        stats.push({
          value: String(sf.stat1Value || "").replace(/%+/g, "%").trim(),
          label: String(sf.stat1Label || "").trim(),
        });
      }
      if (sf.stat2Value || sf.stat2Label) {
        stats.push({
          value: String(sf.stat2Value || "").replace(/%+/g, "%").trim(),
          label: String(sf.stat2Label || "").trim(),
        });
      }

      const highlights = [sf.service1Title, sf.service2Title, sf.service3Title]
        .map((s: any) => (typeof s === "string" ? s.trim() : ""))
        .filter(Boolean);

      const bannerUrl =
        imgUrl(sf.heroBgImage) ||
        imgUrl(svc.featuredImage) ||
        imgUrl(sf.introImage) ||
        "";

      subMap.get(subCatName)!.push({
        title: svc.title,
        slug: svc.slug,
        href: `/services/${svc.slug}`,
        iconUrl: imgUrl(svc.featuredImage) || "",
        bannerUrl,
        tagline: typeof sf.heroTagline === "string" ? sf.heroTagline.trim() : "",
        desc: sf.heroDescription || "",
        highlights,
        stats,
      });
    });

    const result: ServiceCategoryGroup[] = [];

    groupMap.forEach((subMap, catName) => {
      const subcategories: { name: string; items: any[] }[] = [];
      let directItems: any[] = []; // Items without a subcategory

      subMap.forEach((items, subCatName) => {
        if (subCatName === "") {
          directItems = items;
        } else {
          subcategories.push({ name: subCatName, items });
        }
      });

      result.push({
        category: catName,
        subcategories: subcategories.length > 0 ? subcategories : undefined,
        items: directItems.length > 0 ? directItems : undefined,
      });
    });

    return result;
  } catch (err) {
    console.warn("[WP] getServiceCategoriesWithServices() failed:", err);
    return [];
  }
}

// ─── Industry List Page Queries ──────────────────────────────────────────────────

const INDUSTRY_PAGE_QUERY = `
  query GetIndustryPageData {
    pages(where: { name: "industries" }) {
      nodes {
        industryPageSettings {
          industryVerticalLabel
          pageTitle
          pageDescription
          ctaTitle
          ctaBtn1Text
          ctaBtn1Link
          ctaBtn2Text
          ctaBtn2Link
        }
      }
    }
  }
`;

const ALL_INDUSTRIES_QUERY = `
  query GetAllIndustries {
    hutechServices(first: 100) {
      nodes {
        title
        slug
        featuredImage { node { sourceUrl } }
        excerpt
        serviceFields {
          heroDescription
          heroBgImage { node { sourceUrl } }
          introImage { node { sourceUrl } }
          stat1Value
          stat1Label
          stat2Value
          stat2Label
          stat3Value
          stat3Label
          solution1Title
          solution2Title
          solution3Title
        }
        serviceCategories {
          nodes {
            name
            slug
            parent {
              node {
                name
                slug
              }
            }
          }
        }
      }
    }
  }
`;

export interface IndustryPageData {
  label: string;
  title: string;
  description: string;
  ctaTitle: string;
  ctaBtnText: string;
  ctaBtnLink: string;
  ctaSecondaryText: string;
  ctaSecondaryLink: string;
}

export interface IndustryItem {
  title: string;
  slug: string;
  href: string;
  imageUrl: string;
  desc: string;
  stats?: { value: string; label: string }[];
  topSolutions?: string[];
}

export async function getIndustryPageData(): Promise<IndustryPageData | null> {
  try {
    const raw = await fetchGraphQL(INDUSTRY_PAGE_QUERY);
    const node = raw?.data?.pages?.nodes?.[0]?.industryPageSettings;
    if (!node) return null;
    return {
      label: node.industryVerticalLabel || "Industry Verticals",
      title: node.pageTitle || "Domain Expertise. |Universal Impact.",
      description:
        node.pageDescription ||
        "We specialize in vertical-specific technology solutions that address the unique complexities and compliance requirements of global markets.",
      ctaTitle: node.ctaTitle || "Scale Your Industry Dominance Today.",
      ctaBtnText: node.ctaBtn1Text || "Request Consultation",
      ctaBtnLink: node.ctaBtn1Link || "/contact",
      ctaSecondaryText: node.ctaBtn2Text || "Global Offices",
      ctaSecondaryLink: node.ctaBtn2Link || "/contact",
    };
  } catch (err) {
    console.warn("[WP] getIndustryPageData() failed:", err);
    return null;
  }
}

export async function getIndustriesList(): Promise<IndustryItem[]> {
  try {
    const raw = await fetchGraphQL(ALL_INDUSTRIES_QUERY);
    const allNodes = raw?.data?.hutechServices?.nodes || [];

    // Filter to only include items in the "industries" / "industry" category
    const nodes = allNodes.filter((item: any) => {
      const cats = item.serviceCategories?.nodes || [];
      return cats.some((cat: any) =>
        matchesServiceTaxonomyCategory(cat, ["industries", "industry"])
      );
    });

    return nodes.map((item: any) => {
      const sf = item.serviceFields || {};
      const stats = [];
      if (sf.stat1Value || sf.stat1Label)
        stats.push({ value: sf.stat1Value || "", label: sf.stat1Label || "" });
      if (sf.stat2Value || sf.stat2Label)
        stats.push({ value: sf.stat2Value || "", label: sf.stat2Label || "" });
      if (sf.stat3Value || sf.stat3Label)
        stats.push({ value: sf.stat3Value || "", label: sf.stat3Label || "" });

      const topSolutions = [];
      if (sf.solution1Title) topSolutions.push(sf.solution1Title);
      if (sf.solution2Title) topSolutions.push(sf.solution2Title);
      if (sf.solution3Title) topSolutions.push(sf.solution3Title);

      return {
        title: item.title,
        slug: item.slug,
        href: `/industries/${item.slug}`,
        imageUrl: imgUrl(sf.heroBgImage) || imgUrl(item.featuredImage) || imgUrl(sf.introImage) || "",
        desc: sf.heroDescription || item.excerpt || "",
        stats,
        topSolutions,
      };
    });
  } catch (err) {
    console.warn("[WP] getIndustriesList() failed:", err);
    return [];
  }
}

// ─── Life at Hutech Query ────────────────────────────────────────────────────────

const LIFE_AT_HUTECH_QUERY = `
  query GetLifeAtHutechPage($uri: String!) {
    page: pageBy(uri: $uri) {
      title
      lifeAtHutechSettings {
        heroEyebrow
        heroTitle
        heroDescription
        heroImage { node { sourceUrl } }
        galleryEyebrow
        galleryTitle
        galleryDescription
        galleryCategories { nodes { name slug } }
        galleryTags { nodes { name slug } }
        benefitsEyebrow
        benefitsTitle
        benefit1 { icon title description }
        benefit2 { icon title description }
        benefit3 { icon title description }
        benefit4 { icon title description }
        workplaceEyebrow
        workplaceTitle
        workplaceCategories { nodes { name slug } }
        workplaceTags { nodes { name slug } }
        ctaTitle
        ctaBtn1Text
        ctaBtn1Link
        ctaBtn2Text
        ctaBtn2Link
      }
    }
    lifeGalleries(first: 100) {
      nodes {
        title
        featuredImage { node { sourceUrl } }
        content
        lifeGalleryCategories { nodes { name slug } }
        lifeGalleryTags { nodes { name slug } }
      }
    }
  }
`;

export interface LifeGalleryPost {
  title: string;
  imageUrl: string;
  categories: { name: string; slug: string }[];
  tags: { name: string; slug: string }[];
  imagesFromContent: string[];
}

export interface LifeAtHutechData {
  title: string;
  settings: any;
  galleries: LifeGalleryPost[];
}

export async function getLifeAtHutechPage(
  uri: string = "/life-at-hutech/"
): Promise<LifeAtHutechData | null> {
  try {
    const raw = await fetchGraphQL(LIFE_AT_HUTECH_QUERY, { uri });
    if (!raw?.data?.page) return null;

    const settings = raw.data.page.lifeAtHutechSettings || {};
    const galleriesNodes = raw.data.lifeGalleries?.nodes || [];

    const galleries = galleriesNodes.map((n: any) => {
      const content = n.content || "";
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      const images = [];
      let match;
      while ((match = imgRegex.exec(content)) !== null) {
        images.push(match[1]);
      }

      return {
        title: n.title,
        imageUrl: n.featuredImage?.node?.sourceUrl || images[0] || "",
        categories: n.lifeGalleryCategories?.nodes || [],
        tags: n.lifeGalleryTags?.nodes || [],
        imagesFromContent: images,
      };
    });

    return {
      title: raw.data.page.title,
      settings: {
        heroEyebrow: settings.heroEyebrow,
        heroTitle: settings.heroTitle,
        heroDescription: settings.heroDescription,
        heroImage: settings.heroImage?.node?.sourceUrl || "",
        galleryEyebrow: settings.galleryEyebrow,
        galleryTitle: settings.galleryTitle,
        galleryDescription: settings.galleryDescription,
        galleryCategories: settings.galleryCategories?.nodes || [],
        galleryTags: settings.galleryTags?.nodes || [],
        benefitsEyebrow: settings.benefitsEyebrow,
        benefitsTitle: settings.benefitsTitle,
        benefit1: settings.benefit1,
        benefit2: settings.benefit2,
        benefit3: settings.benefit3,
        benefit4: settings.benefit4,
        workplaceEyebrow: settings.workplaceEyebrow,
        workplaceTitle: settings.workplaceTitle,
        workplaceCategories: settings.workplaceCategories?.nodes || [],
        workplaceTags: settings.workplaceTags?.nodes || [],
        ctaTitle: settings.ctaTitle,
        ctaBtn1Text: settings.ctaBtn1Text,
        ctaBtn1Link: settings.ctaBtn1Link,
        ctaBtn2Text: settings.ctaBtn2Text,
        ctaBtn2Link: settings.ctaBtn2Link,
      },
      galleries,
    };
  } catch (err) {
    console.warn("[WP] getLifeAtHutechPage failed:", err);
    return null;
  }
}

// ─── Standard Pages ────────────────────────────────────────────────────────────

export type WpPage = {
  title: string;
  content: string | null;
  date: string;
  slug: string;
  uri: string;
  templateName?: string;
  pageRoutingSettings?: {
    nextjsTemplate?: string[] | string;
  };
  hubHeroSettings?: {
    heroEyebrow?: string;
    heroTitle?: string;
    heroDescription?: string;
  };
};

const PAGE_BY_URI_QUERY = `
  query GetPageByUri($uri: String!) {
    pageBy(uri: $uri) {
      title
      content
      date
      uri
      slug
      template {
        templateName
      }
      pageRoutingSettings {
        nextjsTemplate
      }
      hubHeroSettings {
        heroEyebrow
        heroTitle
        heroDescription
      }
    }
  }
`;

export async function getPageByUri(uri: string): Promise<WpPage | null> {
  try {
    const raw = await fetchGraphQL(PAGE_BY_URI_QUERY, { uri });
    const pageNode = raw?.data?.pageBy;
    if (!pageNode) return null;

    return {
      title: pageNode.title,
      content: pageNode.content,
      date: new Date(pageNode.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      slug: pageNode.slug,
      uri: pageNode.uri,
      templateName: pageNode.template?.templateName,
      pageRoutingSettings: pageNode.pageRoutingSettings,
      hubHeroSettings: pageNode.hubHeroSettings,
    };
  } catch (err) {
    console.warn(`[WP] getPageByUri(${uri}) failed:`, err);
    return null;
  }
}

const ALL_PAGE_URIS_QUERY = `
  query GetAllPageUris {
    pages(first: 100) {
      nodes {
        uri
        slug
      }
    }
  }
`;

export async function getAllPageUris(): Promise<{ uri: string; slug: string }[]> {
  try {
    const raw = await fetchGraphQL(ALL_PAGE_URIS_QUERY);
    const nodes = raw?.data?.pages?.nodes || [];
    return nodes.map((node: any) => ({ uri: node.uri, slug: node.slug }));
  } catch (err) {
    console.warn("[WP] getAllPageUris failed:", err);
    return [];
  }
}

// ─── Sitemap Dynamic Query & Types ─────────────────────────────────────────────

export type SitemapLink = {
  name: string;
  path: string;
};

export type SitemapSection = {
  title: string;
  links: SitemapLink[];
};

const SITEMAP_GRAPHQL_QUERY = `
  query GetSitemapData {
    menus {
      nodes {
        id
        name
        slug
        locations
        menuItems(first: 1000) {
          nodes {
            id
            label
            url
            path
            parentId
          }
        }
      }
    }
    pages(first: 1000) {
      nodes {
        id
        title
        slug
        uri
      }
    }
    hutechServices(first: 1000) {
      nodes {
        title
        slug
        serviceCategories {
          nodes {
            name
            slug
            parent {
              node {
                name
                slug
              }
            }
          }
        }
      }
    }
    posts(first: 1000) {
      nodes {
        title
        slug
      }
    }
    caseStudies(first: 1000) {
      nodes {
        title
        slug
      }
    }
    hutechEvents(first: 1000) {
      nodes {
        title
        slug
      }
    }
    hutechDocuments(first: 1000) {
      nodes {
        title
        slug
      }
    }
  }
`;

function cleanSitemapTitle(title: string): string {
  return (title || "").replace(/\^/g, "").replace(/\|/g, "").trim();
}

function normalizeSitemapPath(rawPath: string): string {
  if (!rawPath) return "#";
  if (rawPath.startsWith("http")) {
    try {
      const parsed = new URL(rawPath);
      return parsed.pathname.replace(/^\/hutech-website/, "") || "/";
    } catch {
      return rawPath;
    }
  }
  return rawPath.replace(/^\/hutech-website/, "") || "/";
}

export async function getSitemapData(
  pageUri: string = "/legal/sitemap/"
): Promise<SitemapSection[]> {
  try {
    const raw = await fetchGraphQL(SITEMAP_GRAPHQL_QUERY);
    const data = raw?.data || {};
    const pages: any[] = data.pages?.nodes || [];
    const services: any[] = data.hutechServices?.nodes || [];
    const caseStudies: any[] = data.caseStudies?.nodes || [];
    const events: any[] = data.hutechEvents?.nodes || [];
    const documents: any[] = data.hutechDocuments?.nodes || [];

    const blogs = await getBlogs().catch(() => []);
    const ipublishBlogsData = await getIPublishAllBlogs().catch(() => []);

    // Company pages (ordered logically)
    const companyOrder = [
      "/about/",
      "/vision-mission-values/",
      "/leadership/",
      "/partnership/",
      "/life-at-hutech/",
      "/news/",
      "/press-release/",
      "/awards/",
      "/careers/",
      "/graduates/",
      "/contact/",
    ];

    const companyPages = pages
      .filter((p) => {
        const u = p.uri || "";
        return (u.startsWith("/company/") || companyOrder.includes(u)) && u !== "/company/";
      })
      .sort((a, b) => {
        const indexA = companyOrder.indexOf(a.uri);
        const indexB = companyOrder.indexOf(b.uri);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return (a.title || "").localeCompare(b.title || "");
      })
      .map((p) => ({
        name: cleanSitemapTitle(p.title),
        path: p.uri,
      }));

    // Services vs Industries
    const liveServices: SitemapLink[] = [];
    const liveIndustries: SitemapLink[] = [];

    services.forEach((s) => {
      const cats = s.serviceCategories?.nodes?.map((c: any) => c.slug?.toLowerCase()) || [];
      if (cats.includes("industries") || cats.includes("industry")) {
        liveIndustries.push({
          name: cleanSitemapTitle(s.title),
          path: `/industries/${s.slug}`,
        });
      } else {
        liveServices.push({
          name: cleanSitemapTitle(s.title),
          path: `/services/${s.slug}`,
        });
      }
    });

    // Blogs
    const combinedBlogs = [
      ...blogs.map((b) => ({
        title: b.title,
        slug: b.slug,
        isIPublish: b.isIPublish,
        date: new Date(b.date).getTime(),
      })),
      ...ipublishBlogsData.map((b) => ({
        title: b.title,
        slug: b.slug || b.id,
        isIPublish: true,
        date: new Date(b.updated_at || b.published_at || b.created_at || 0).getTime(),
      })),
    ].sort((a, b) => b.date - a.date);

    const liveBlogs = combinedBlogs.map((b) => ({
      name: cleanSitemapTitle(b.title || ""),
      path: b.isIPublish ? `/resources/blogs/ipublish/${b.slug}` : `/resources/blogs/${b.slug}`,
    }));

    // Case Studies
    const liveCaseStudies = caseStudies.map((c) => ({
      name: cleanSitemapTitle(c.title),
      path: `/resources/case-studies/${c.slug}`,
    }));

    // Events
    const liveEvents = events.map((e) => ({
      name: cleanSitemapTitle(e.title),
      path: `/resources/events/${e.slug || e.id}`,
    }));

    // Documents
    const liveDocs = documents.map((d) => ({
      name: cleanSitemapTitle(d.title),
      path: `/resources/hutech-documents/${d.slug}`,
    }));

    // Legal Pages
    const legalPages = pages
      .filter((p) => {
        const u = p.uri || "";
        return (
          (u.startsWith("/legal/") ||
            ["/legal/terms/", "/legal/privacy/", "/legal/sitemap/"].includes(u)) &&
          u !== "/legal/"
        );
      })
      .map((p) => ({
        name: cleanSitemapTitle(p.title),
        path: p.uri,
      }));

    // Resources Hub Pages
    const resourcesPages = pages
      .filter((p) => {
        const u = p.uri || "";
        return (
          u.startsWith("/resources/") &&
          !u.startsWith("/resources/blogs/") &&
          !u.startsWith("/resources/case-studies/") &&
          u !== "/resources/"
        );
      })
      .map((p) => ({
        name: cleanSitemapTitle(p.title),
        path: p.uri,
      }));

    const sections: SitemapSection[] = [
      { title: "Company", links: companyPages },
      { title: "Services", links: liveServices },
      { title: "Industries", links: liveIndustries },
      { title: "Documents", links: liveDocs },
      { title: "Legal & Policies", links: legalPages },
      { title: "Resources Hub", links: resourcesPages },
      { title: "Blogs", links: liveBlogs },
      { title: "Case Studies", links: liveCaseStudies },
      { title: "Events", links: liveEvents },
    ].filter((s) => s.links && s.links.length > 0);

    return sections;
  } catch (err) {
    console.warn("[WP] getSitemapData failed:", err);
    return [];
  }
}

export function transformProductNode(node: any, defaultData?: ModernProductData): ModernProductData {
  const f = node.productFields || node.acf || {};
  const base = defaultData || PRODUCT_1_DATA;

  const parsePills = (pillsStr?: string, defaultPills: string[] = []): string[] => {
    if (!pillsStr || typeof pillsStr !== "string" || !pillsStr.trim()) return defaultPills;
    return pillsStr.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  };

  const getMediaUrl = (field: any): string | undefined => {
    if (!field) return undefined;
    if (typeof field === "string") return field;
    if (field.node?.sourceUrl) return field.node.sourceUrl;
    if (field.url) return field.url;
    return undefined;
  };

  return {
    hero: {
      badge: f.heroBadge || base.hero.badge,
      title: f.heroTitle || f.heroHeadline || base.hero.title,
      titleLine1: f.heroTitleLine1 || base.hero.titleLine1,
      titleLine2: f.heroTitleLine2 || base.hero.titleLine2,
      titleItalic: f.heroTitleItalic || base.hero.titleItalic,
      description: f.heroDescription || base.hero.description,
      primaryCtaText: f.heroBtn1Text || base.hero.primaryCtaText,
      primaryCtaUrl: f.heroBtn1Url || base.hero.primaryCtaUrl,
      secondaryCtaText: f.heroBtn2Text || base.hero.secondaryCtaText,
      demoVideoUrl: f.heroDemoVideoUrl || base.hero.demoVideoUrl,
      demoVideoEmbed: f.heroDemoVideoEmbed || base.hero.demoVideoEmbed,
      image: getMediaUrl(f.heroImage) || base.hero.image,
      ratingScore: f.heroRatingScore || base.hero.ratingScore,
      ratingText: f.heroRatingText || base.hero.ratingText,
      dashboard: {
        velocity: f.heroDashVelocity || base.hero.dashboard?.velocity || "94.8%",
        velocityDelta: f.heroDashVelocityDelta || base.hero.dashboard?.velocityDelta || "+12.4%",
        activeTasks: f.heroDashActiveTasks || base.hero.dashboard?.activeTasks || "1,284",
        activeTasksDelta: f.heroDashActiveTasksDelta || base.hero.dashboard?.activeTasksDelta || "+8.1%",
        timeSavedWeekly: f.heroDashTimeSavedWeekly || base.hero.dashboard?.timeSavedWeekly || "Time saved this week: 128 hours",
        activeTaskTitle: f.heroDashActiveTaskTitle || base.hero.dashboard?.activeTaskTitle || "Automated lead scoring",
        activeTaskSubtitle: f.heroDashActiveTaskSubtitle || base.hero.dashboard?.activeTaskSubtitle || "Qualify inbound leads",
      },
    },
    overview: {
      sectionTag: f.overviewSectionTag || base.overview.sectionTag,
      sectionTitle: f.overviewSectionTitle || base.overview.sectionTitle,
      headline: f.overviewHeadline || f.overviewTitle || base.overview.headline,
      headlineLine1: f.overviewHeadlineLine1 || base.overview.headlineLine1,
      headlineItalic: f.overviewHeadlineItalic || base.overview.headlineItalic,
      description: f.overviewDescription || base.overview.description,
      stat1Value: f.overviewStat1Value || base.overview.stat1Value,
      stat1Label: f.overviewStat1Label || base.overview.stat1Label,
      stat2Value: f.overviewStat2Value || base.overview.stat2Value,
      stat2Label: f.overviewStat2Label || base.overview.stat2Label,
      image: getMediaUrl(f.overviewImage) || base.overview.image,
    },
    features: {
      sectionTag: f.featuresSectionTag || base.features.sectionTag,
      sectionTitle: f.featuresSectionTitle || base.features.sectionTitle,
      headline: f.featuresHeadline || f.featuresTitle || base.features.headline,
      headlinePrefix: f.featuresHeadlinePrefix || base.features.headlinePrefix,
      headlineItalic: f.featuresHeadlineItalic || base.features.headlineItalic,
      description: f.featuresDescription || base.features.description,
      cards: [1, 2, 3, 4].map((num, i) => {
        const fallback = base.features.cards[i] || {
          number: `0${num}`,
          title: `Feature ${num}`,
          description: "",
          iconType: "concentric" as const,
        };
        return {
          number: f[`feature${num}Number`] || fallback.number,
          title: f[`feature${num}Title`] || fallback.title,
          description: f[`feature${num}Description`] || fallback.description,
          iconType: (f[`feature${num}IconType`] as any) || fallback.iconType || "concentric",
          iconImage: getMediaUrl(f[`feature${num}IconImage`]) || fallback.iconImage,
        };
      }),
    },
    benefits: {
      sectionTag: f.benefitsSectionTag || base.benefits.sectionTag,
      sectionTitle: f.benefitsSectionTitle || base.benefits.sectionTitle,
      headline: f.benefitsHeadline || f.benefitsTitle || base.benefits.headline,
      headlineLine1: f.benefitsHeadlineLine1 || base.benefits.headlineLine1,
      headlineItalic: f.benefitsHeadlineItalic || base.benefits.headlineItalic,
      description: f.benefitsDescription || base.benefits.description,
      donutStat: f.benefitsDonutStat || base.benefits.donutStat,
      donutLabel: f.benefitsDonutLabel || base.benefits.donutLabel,
      card1Title: f.benefitsCard1Title || base.benefits.card1Title,
      card1Description: f.benefitsCard1Description || base.benefits.card1Description,
      card2Title: f.benefitsCard2Title || base.benefits.card2Title,
      card2Description: f.benefitsCard2Description || base.benefits.card2Description,
      card2Stat: f.benefitsCard2Stat || base.benefits.card2Stat,
      card2StatLabel: f.benefitsCard2StatLabel || base.benefits.card2StatLabel,
      card3Title: f.benefitsCard3Title || base.benefits.card3Title,
      card3Description: f.benefitsCard3Description || base.benefits.card3Description,
    },
    howItWorks: {
      sectionTag: f.howSectionTag || base.howItWorks.sectionTag,
      sectionTitle: f.howSectionTitle || base.howItWorks.sectionTitle,
      headline: f.howHeadline || f.howItWorksHeadline || base.howItWorks.headline,
      headlinePrefix: f.howHeadlinePrefix || base.howItWorks.headlinePrefix,
      headlineItalic: f.howHeadlineItalic || base.howItWorks.headlineItalic,
      description: f.howDescription || base.howItWorks.description,
      steps: [1, 2, 3].map((num, i) => {
        const fallback = base.howItWorks.steps[i] || {
          number: `0${num}`,
          title: `Step ${num}`,
          description: "",
          activeStep: num as 1 | 2 | 3,
        };
        return {
          number: f[`howStep${num}Number`] || fallback.number,
          title: f[`howStep${num}Title`] || fallback.title,
          description: f[`howStep${num}Description`] || fallback.description,
          activeStep: (num as 1 | 2 | 3),
        };
      }),
    },
    useCases: {
      sectionTag: f.useCasesSectionTag || base.useCases.sectionTag,
      sectionTitle: f.useCasesSectionTitle || base.useCases.sectionTitle,
      headline: f.useCasesHeadline || f.useCasesTitle || base.useCases.headline,
      headlinePrefix: f.useCasesHeadlinePrefix || base.useCases.headlinePrefix,
      headlineItalic: f.useCasesHeadlineItalic || base.useCases.headlineItalic,
      cards: [1, 2, 3].map((num, i) => {
        const fallback = base.useCases.cards[i] || {
          number: `0${num}`,
          title: `Use Case ${num}`,
          description: "",
          pills: [],
        };
        return {
          number: f[`useCase${num}Number`] || fallback.number,
          title: f[`useCase${num}Title`] || fallback.title,
          description: f[`useCase${num}Description`] || fallback.description,
          pills: parsePills(f[`useCase${num}Pills`], fallback.pills),
        };
      }),
    },
    industries: {
      sectionTag: f.industriesSectionTag || base.industries.sectionTag,
      sectionTitle: f.industriesSectionTitle || base.industries.sectionTitle,
      headline: f.industriesHeadline || f.industriesTitle || base.industries.headline,
      headlinePrefix: f.industriesHeadlinePrefix || base.industries.headlinePrefix,
      headlineItalic: f.industriesHeadlineItalic || base.industries.headlineItalic,
      description: f.industriesDescription || base.industries.description,
      items: [1, 2, 3, 4, 5].map((num, i) => {
        const fallback = base.industries.items[i] || {
          number: `0${num}`,
          name: `Industry ${num}`,
          tagline: "",
          description: "",
        };
        return {
          number: f[`industry${num}Number`] || fallback.number,
          name: f[`industry${num}Name`] || fallback.name,
          tagline: f[`industry${num}Tagline`] || fallback.tagline,
          description: f[`industry${num}Description`] || fallback.description,
        };
      }),
    },
    technicalSpecs: {
      sectionTag: f.specsSectionTag || base.technicalSpecs.sectionTag,
      sectionTitle: f.specsSectionTitle || base.technicalSpecs.sectionTitle,
      headline: f.specsHeadline || f.technicalSpecsHeadline || base.technicalSpecs.headline,
      headlinePrefix: f.specsHeadlinePrefix || base.technicalSpecs.headlinePrefix,
      headlineItalic: f.specsHeadlineItalic || base.technicalSpecs.headlineItalic,
      specs: [1, 2, 3, 4, 5].map((num, i) => {
        const fallback = base.technicalSpecs.specs[i] || {
          number: `0${num}`,
          category: `Category ${num}`,
          details: "",
          metric: "",
        };
        return {
          number: f[`spec${num}Number`] || fallback.number,
          category: f[`spec${num}Category`] || fallback.category,
          details: f[`spec${num}Details`] || fallback.details,
          metric: f[`spec${num}Metric`] || fallback.metric,
        };
      }),
    },
    integrations: {
      sectionTag: f.integrationsSectionTag || base.integrations.sectionTag,
      sectionTitle: f.integrationsSectionTitle || base.integrations.sectionTitle,
      headline: f.integrationsHeadline || f.integrationsTitle || base.integrations.headline,
      headlinePrefix: f.integrationsHeadlinePrefix || base.integrations.headlinePrefix,
      headlineItalic: f.integrationsHeadlineItalic || base.integrations.headlineItalic,
      description: f.integrationsDescription || base.integrations.description,
      buttonText: f.integrationsButtonText || base.integrations.buttonText,
      buttonUrl: f.integrationsButtonUrl || base.integrations.buttonUrl,
      videoUrl: f.integrationsVideoUrl || base.integrations.videoUrl,
      videoPoster: getMediaUrl(f.integrationsVideoPoster) || base.integrations.videoPoster,
      videoTitle: f.integrationsVideoTitle || base.integrations.videoTitle,
      videoSubtitle: f.integrationsVideoSubtitle || base.integrations.videoSubtitle,
      videoEmbed: f.integrationsVideoEmbed || base.integrations.videoEmbed,
    },
    security: {
      sectionTag: f.securitySectionTag || base.security.sectionTag,
      sectionTitle: f.securitySectionTitle || base.security.sectionTitle,
      headline: f.securityHeadline || f.securityTitle || base.security.headline,
      headlinePrefix: f.securityHeadlinePrefix || base.security.headlinePrefix,
      headlineItalic: f.securityHeadlineItalic || base.security.headlineItalic,
      description: f.securityDescription || base.security.description,
      pillars: [1, 2, 3].map((num, i) => {
        const fallback = base.security.pillars[i] || {
          number: `0${num}`,
          title: `Pillar ${num}`,
          description: "",
        };
        return {
          number: f[`securityPillar${num}Number`] || fallback.number,
          title: f[`securityPillar${num}Title`] || fallback.title,
          description: f[`securityPillar${num}Description`] || fallback.description,
        };
      }),
      badges: parsePills(f.securityBadges, base.security.badges),
    },
    faqs: {
      sectionTag: f.faqsSectionTag || base.faqs.sectionTag,
      sectionTitle: f.faqsSectionTitle || base.faqs.sectionTitle,
      headline: f.faqsHeadline || f.faqsTitle || base.faqs.headline,
      headlinePrefix: f.faqsHeadlinePrefix || base.faqs.headlinePrefix,
      headlineItalic: f.faqsHeadlineItalic || base.faqs.headlineItalic,
      description: f.faqsDescription || base.faqs.description,
      contactText: f.faqsContactText || base.faqs.contactText,
      contactUrl: f.faqsContactUrl || base.faqs.contactUrl,
      items: [1, 2, 3, 4, 5, 6]
        .map((num, i) => {
          const q = f[`faq${num}Question`];
          const a = f[`faq${num}Answer`];
          if (q || a) {
            return {
              number: `0${num}`,
              question: q || "",
              answer: a || "",
            };
          }
          return base.faqs.items[i] || null;
        })
        .filter(Boolean) as any,
    },
    ctaBanner: {
      tag: f.ctaTag || base.ctaBanner.tag,
      headline: f.ctaHeadline || f.ctaTitle || base.ctaBanner.headline,
      headlineLine1: f.ctaHeadlineLine1 || base.ctaBanner.headlineLine1,
      headlineLine2: f.ctaHeadlineLine2 || base.ctaBanner.headlineLine2,
      headlineItalic: f.ctaHeadlineItalic || base.ctaBanner.headlineItalic,
      description: f.ctaDescription || base.ctaBanner.description,
      buttonText: f.ctaBtnText || base.ctaBanner.buttonText,
      buttonUrl: f.ctaBtnUrl || base.ctaBanner.buttonUrl,
      bgImage: getMediaUrl(f.ctaBgImage) || base.ctaBanner.bgImage,
    },
  };
}


export async function getPostTemplateBySlug(slug: string, uri?: string): Promise<{
  template: string;
  postType: string;
  rawItem: any;
}> {
  const normSlug = (slug || (uri || "").split("/").filter(Boolean).pop() || "").toLowerCase().trim();
  if (!normSlug) return { template: "", postType: "", rawItem: null };

  const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
  const restBase = endpoint.replace('/graphql', '');

  const postTypes = [
    "pages",
    "hutech_service",
    "hutech_product",
    "hutech_industry",
    "case_study",
    "posts",
    "hutech_event",
    "hutech_news"
  ];

  for (const pt of postTypes) {
    try {
      const res = await fetch(`${restBase}/wp-json/wp/v2/${pt}?slug=${normSlug}&_embed`, {
        next: { revalidate: 60 }
      });
      if (res.ok) {
        const items = await res.json();
        if (Array.isArray(items) && items.length > 0) {
          const item = items[0];
          let tpl = (
            item.pageRoutingSettings?.nextjsTemplate ||
            item.acf?.template ||
            item.template ||
            ""
          ).toString().toLowerCase().trim();
          if (Array.isArray(tpl)) tpl = tpl[0] || "";
          return { template: tpl, postType: pt, rawItem: item };
        }
      }
    } catch (e) { }
  }

  return { template: "", postType: "", rawItem: null };
}

export async function getProductBySlug(slug: string): Promise<ModernProductData | null> {
  const normSlug = (slug || "").toLowerCase().trim();
  const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
  const restBase = endpoint.replace('/graphql', '');

  const postTypes = ["hutech_product", "pages", "hutech_service", "hutech_industry", "posts"];
  for (const pt of postTypes) {
    try {
      const res = await fetch(`${restBase}/wp-json/wp/v2/${pt}?slug=${normSlug}&_embed`, {
        next: { revalidate: 60 }
      });
      if (res.ok) {
        const items = await res.json();
        if (Array.isArray(items) && items.length > 0) {
          const item = items[0];
          if (item.acf || item.productFields) {
            return transformProductNode(item, PRODUCT_1_DATA);
          }
        }
      }
    } catch (err) { }
  }

  // Fallback to local default data for product-1
  if (normSlug === "product-1" || normSlug === "lumacore") {
    return PRODUCT_1_DATA;
  }

  // Check default product catalog
  const defaultProd = getDefaultProduct(normSlug);
  if (defaultProd) {
    return mapProductToModernData(toProductAdapter(defaultProd), defaultProd.id);
  }

  return null;
}

export interface ProductPageData {
  // Hero
  label?: string;
  heroBgImage?: string;
  title?: string;
  description?: string;
  trustCheckmarks?: string[];
  heroFormBadge?: string;
  heroFormTitle?: string;
  heroFormSubtitle?: string;
  heroFormBtnText?: string;
  heroFormNote?: string;

  // Spotlight (derived dynamically from selected product post)
  showSpotlight?: boolean;
  spotlightEyebrow?: string;
  spotlightBadge?: string;
  flagshipProduct?: any;
  flagshipProductId?: number | string;
  flagshipSlug?: string;
  flagshipTitle?: string;
  spotlightSlug?: string;
  spotlightCtaText?: string;
  spotlightSlides?: Array<{
    id?: string;
    label: string;
    tag: string;
    title: string;
    description: string;
    metric: string;
    path: string;
    image: string;
  }>;

  // Catalog Settings
  catalogEyebrow?: string;
  catalogTitle?: string;
  catalogSearchPlaceholder?: string;
  catalogLoadMoreBtnText?: string;
  catalogNoResultsTitle?: string;
  catalogNoResultsDescription?: string;
  catalogResetBtnText?: string;

  // Category and posts count settings (matching Blog page pattern)
  category?: string;
  categorySlug?: string;
  postsCount?: number;
  productsCount?: number;

  // Architecture Pillars
  pillarsEyebrow?: string;
  pillarsTitle?: string;
  pillarsDescription?: string;
  pillars?: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;

  // CTA Banner
  ctaTag?: string;
  ctaBgImage?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaBtnText?: string;
  ctaBtnLink?: string;
}

export async function getProductPageData(uri?: string): Promise<ProductPageData | null> {
  const fallbackData: ProductPageData = {
    label: "Enterprise Software Platforms",
    heroBgImage: "",
    title: "Platforms Built to |Accelerate Enterprise.",
    description:
      "Engineered for resilience, scalability, and mission-critical performance across modern enterprise workloads.",
    trustCheckmarks: [
      "VPC & Sovereign Deployment",
      "100% Zero Vendor Lock-In",
      "Sub-Second Event Latency",
      "SOC 2 Type II & ISO 27001 Certified",
    ],
    heroFormBadge: "REQUEST DEMO",
    heroFormTitle: "Experience Our Platforms",
    heroFormSubtitle: "Connect with our enterprise solution architects for a live interactive demo.",
    heroFormBtnText: "Request Platform Demo",
    heroFormNote: "🔒 Enterprise confidentiality guaranteed. No spam.",
    showSpotlight: true,
    spotlightEyebrow: "Flagship Platform Spotlight",
    spotlightBadge: "Enterprise Ready • v4.2",
    flagshipSlug: "",
    spotlightSlug: "",
    spotlightCtaText: "Explore Platform",
    catalogEyebrow: "Available Solutions",
    catalogTitle: "Enterprise Product Catalog",
    catalogSearchPlaceholder: "Search platforms by name, capability, or stack...",
    postsCount: 6,
    productsCount: 6,
    category: "",
    categorySlug: "",
    catalogLoadMoreBtnText: "Load More",
    catalogNoResultsTitle: "No matching software platforms found",
    catalogNoResultsDescription: "Try searching with different keywords or clearing your active filters.",
    catalogResetBtnText: "Reset Filters",
    pillarsEyebrow: "Enterprise Standards",
    pillarsTitle: "Architected for Mission-Critical |Enterprise Environments.",
    pillarsDescription:
      "Every Hutech software product is built according to defense-in-depth principles, guaranteeing zero vendor lock-in, open APIs, and continuous regulatory adherence.",
    pillars: [
      {
        title: "VPC & Sovereign Deployment",
        description:
          "Deploy entirely in your private cloud (AWS VPC, GCP VPC, Azure VNet) or on-premise Kubernetes clusters with 100% data residency.",
        icon: "server",
      },
      {
        title: "Sub-Second Event Latency",
        description:
          "Engineered on high-throughput event buses and distributed workers to guarantee real-time orchestration under peak global loads.",
        icon: "zap",
      },
      {
        title: "Zero Vendor Lock-In",
        description:
          "Built with open OpenAPI standards, exportable state definitions, and cloud-agnostic containers so you always maintain complete ownership.",
        icon: "globe",
      },
      {
        title: "Continuous Compliance",
        description:
          "Audited continuously against SOC 2 Type II, ISO 27001, HIPAA, and GDPR frameworks with automated policy-as-code enforcement.",
        icon: "lock",
      },
    ],
    ctaTag: "Ready When You Are",
    ctaBgImage: "",
    ctaTitle: "Turn your best ideas\ninto |real momentum.",
    ctaDescription: "See how our proprietary platforms can transform the way your organization works.",
    ctaBtnText: "Book Your Personalized Demo",
    ctaBtnLink: "/contact",
  };

  const resolveMediaMap = async (rawNode: any, restBase: string): Promise<Map<number, string>> => {
    const mediaMap = new Map<number, string>();
    if (!rawNode) return mediaMap;

    const candidates = [
      rawNode.heroBgImage ?? rawNode.hero_bg_image,
      rawNode.ctaBgImage ?? rawNode.cta_bg_image,
      rawNode.pillar1Icon ?? rawNode.pillar1_icon,
      rawNode.pillar2Icon ?? rawNode.pillar2_icon,
      rawNode.pillar3Icon ?? rawNode.pillar3_icon,
      rawNode.pillar4Icon ?? rawNode.pillar4_icon,
      rawNode.slide1Image ?? rawNode.slide1_image,
      rawNode.slide2Image ?? rawNode.slide2_image,
      rawNode.slide3Image ?? rawNode.slide3_image,
      rawNode.slide4Image ?? rawNode.slide4_image,
    ];

    const idsToFetch: number[] = [];
    for (const c of candidates) {
      if (typeof c === "number" && c > 0) {
        idsToFetch.push(c);
      } else if (typeof c === "string" && /^\d+$/.test(c.trim())) {
        idsToFetch.push(parseInt(c.trim(), 10));
      } else if (typeof c === "object" && c && (c.id || c.ID)) {
        const id = c.id || c.ID;
        if (typeof id === "number" && id > 0) idsToFetch.push(id);
      }
    }

    const uniqueIds = Array.from(new Set(idsToFetch));
    if (uniqueIds.length > 0) {
      await Promise.all(
        uniqueIds.map(async (id) => {
          try {
            const res = await fetch(`${restBase}/wp-json/wp/v2/media/${id}`, {
              ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 3600 } }),
            });
            if (res.ok) {
              const m = await res.json();
              const url = m.source_url || m.guid?.rendered || "";
              if (url) mediaMap.set(id, url);
            }
          } catch {}
        })
      );
    }
    return mediaMap;
  };

  const mapFields = (node: any, mediaMap?: Map<number, string>): ProductPageData => {
    const getImg = (val: any, fallback: string) => {
      if (!val) return fallback;
      if (typeof val === "number" && mediaMap?.has(val)) return mediaMap.get(val)!;
      if (typeof val === "string") {
        if (/^\d+$/.test(val.trim())) {
          const num = parseInt(val.trim(), 10);
          if (mediaMap?.has(num)) return mediaMap.get(num)!;
        }
        return val;
      }
      if (typeof val === "object" && val) {
        const id = val.id || val.ID;
        if (typeof id === "number" && mediaMap?.has(id)) return mediaMap.get(id)!;
        return val.source_url || val.sourceUrl || val.mediaItemUrl || val.url || val.guid?.rendered || fallback;
      }
      return fallback;
    };

    const getIconImg = (val: any) => {
      if (!val) return "";
      if (typeof val === "number" && mediaMap?.has(val)) return mediaMap.get(val)!;
      if (typeof val === "string") {
        if (/^\d+$/.test(val.trim())) {
          const num = parseInt(val.trim(), 10);
          if (mediaMap?.has(num)) return mediaMap.get(num)!;
        }
        return val;
      }
      if (typeof val === "object" && val) {
        const id = val.id || val.ID;
        if (typeof id === "number" && mediaMap?.has(id)) return mediaMap.get(id)!;
        return val.source_url || val.sourceUrl || val.mediaItemUrl || val.url || val.guid?.rendered || "";
      }
      return "";
    };
    const slides = [
      (node.slide1Title || node.slide1_title) && {
        id: "slide1",
        label: node.slide1Label || node.slide1_label || "Command Center",
        tag: node.slide1Tag || node.slide1_tag || "Workflow Orchestration",
        title: node.slide1Title || node.slide1_title || "Autonomous Workflow Orchestration",
        description: node.slide1Description || node.slide1_description || "",
        metric: node.slide1Metric || node.slide1_metric || "3.2x Faster Delivery",
        path: node.slide1Path || node.slide1_path || "lumacore.platform/workflows",
        image: getImg(node.slide1Image || node.slide1_image, "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1400"),
      },
      (node.slide2Title || node.slide2_title) && {
        id: "slide2",
        label: node.slide2Label || node.slide2_label || "Telemetry Graph",
        tag: node.slide2Tag || node.slide2_tag || "Operational Intelligence",
        title: node.slide2Title || node.slide2_title || "Real-Time Context & Knowledge Graph",
        description: node.slide2Description || node.slide2_description || "",
        metric: node.slide2Metric || node.slide2_metric || "< 90s MTTR Response",
        path: node.slide2Path || node.slide2_path || "lumacore.platform/telemetry",
        image: getImg(node.slide2Image || node.slide2_image, "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1400"),
      },
      (node.slide3Title || node.slide3_title) && {
        id: "slide3",
        label: node.slide3Label || node.slide3_label || "Governance Engine",
        tag: node.slide3Tag || node.slide3_tag || "Continuous Compliance",
        title: node.slide3Title || node.slide3_title || "Policy-Driven Governance Guardrails",
        description: node.slide3Description || node.slide3_description || "",
        metric: node.slide3Metric || node.slide3_metric || "100% Policy Adherence",
        path: node.slide3Path || node.slide3_path || "lumacore.platform/governance",
        image: getImg(node.slide3Image || node.slide3_image, "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=1400"),
      },
      (node.slide4Title || node.slide4_title) && {
        id: "slide4",
        label: node.slide4Label || node.slide4_label || "Private VPC Mesh",
        tag: node.slide4Tag || node.slide4_tag || "Edge Topology",
        title: node.slide4Title || node.slide4_title || "Sovereign Private Cloud Deployment",
        description: node.slide4Description || node.slide4_description || "",
        metric: node.slide4Metric || node.slide4_metric || "99.99% Availability SLA",
        path: node.slide4Path || node.slide4_path || "lumacore.platform/vpc-mesh",
        image: getImg(node.slide4Image || node.slide4_image, "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1400"),
      },
    ].filter(Boolean) as any[];

    const pillars = [
      (node.pillar1Title || node.pillar1_title) && {
        title: node.pillar1Title || node.pillar1_title,
        description: node.pillar1Description || node.pillar1_description || "",
        icon: getIconImg(node.pillar1Icon || node.pillar1_icon) || "server",
      },
      (node.pillar2Title || node.pillar2_title) && {
        title: node.pillar2Title || node.pillar2_title,
        description: node.pillar2Description || node.pillar2_description || "",
        icon: getIconImg(node.pillar2Icon || node.pillar2_icon) || "zap",
      },
      (node.pillar3Title || node.pillar3_title) && {
        title: node.pillar3Title || node.pillar3_title,
        description: node.pillar3Description || node.pillar3_description || "",
        icon: getIconImg(node.pillar3Icon || node.pillar3_icon) || "globe",
      },
      (node.pillar4Title || node.pillar4_title) && {
        title: node.pillar4Title || node.pillar4_title,
        description: node.pillar4Description || node.pillar4_description || "",
        icon: getIconImg(node.pillar4Icon || node.pillar4_icon) || "lock",
      },
    ].filter(Boolean) as any[];

    const trustCheckmarks = [
      node.trustCheckmark1 || node.trust_checkmark_1 || node.trustCheckmark_1,
      node.trustCheckmark2 || node.trust_checkmark_2 || node.trustCheckmark_2,
      node.trustCheckmark3 || node.trust_checkmark_3 || node.trustCheckmark_3,
      node.trustCheckmark4 || node.trust_checkmark_4 || node.trustCheckmark_4,
    ].filter(Boolean);

    let parsedCategory = "";
    let parsedCategorySlug = "";
    if (node.category) {
      if (typeof node.category === "string") {
        parsedCategory = node.category;
        parsedCategorySlug = node.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      } else if (node.category.nodes && Array.isArray(node.category.nodes) && node.category.nodes.length > 0) {
        parsedCategory = node.category.nodes[0].name || "";
        parsedCategorySlug = node.category.nodes[0].slug || "";
      } else if (Array.isArray(node.category) && node.category.length > 0) {
        if (typeof node.category[0] === "string") {
          parsedCategory = node.category[0];
          parsedCategorySlug = node.category[0].toLowerCase().replace(/[^a-z0-9]+/g, "-");
        } else if (typeof node.category[0] === "object") {
          parsedCategory = node.category[0].name || "";
          parsedCategorySlug = node.category[0].slug || "";
        }
      } else if (typeof node.category === "object") {
        parsedCategory = node.category.name || "";
        parsedCategorySlug = node.category.slug || "";
      }
    }

    if (!parsedCategorySlug && (node.productCategory || node.product_category)) {
      const pc = node.productCategory || node.product_category;
      if (typeof pc === "string") {
        parsedCategory = pc;
        parsedCategorySlug = pc.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      } else if (pc.nodes && pc.nodes[0]) {
        parsedCategory = pc.nodes[0].name || "";
        parsedCategorySlug = pc.nodes[0].slug || "";
      }
    }

    const countRaw =
      node.postsCount ??
      node.posts_count ??
      node.productsCount ??
      node.products_count ??
      node.catalogInitialCount ??
      node.catalog_initial_count;
    const parsedCount = countRaw ? parseInt(String(countRaw), 10) : (fallbackData.postsCount || 6);

    let flagshipSlug = "";
    let flagshipProductId: string | number | undefined;
    let flagshipTitle = "";

    const rawFp = node.flagshipProduct ?? node.flagship_product;
    const fp = Array.isArray(rawFp) ? rawFp[0] : rawFp;

    if (fp) {
      if (typeof fp === "string") {
        if (/^\d+$/.test(fp.trim())) {
          flagshipProductId = parseInt(fp.trim(), 10);
        } else {
          flagshipSlug = fp.trim();
        }
      } else if (typeof fp === "number") {
        flagshipProductId = fp;
      } else if (typeof fp === "object") {
        flagshipSlug = fp.slug || fp.post_name || "";
        flagshipTitle = fp.title?.rendered || fp.title || fp.post_title || "";
        flagshipProductId = fp.databaseId || fp.ID || fp.id;
      }
    }

    if (!flagshipSlug && (node.spotlightSlug || node.spotlight_slug)) {
      flagshipSlug = node.spotlightSlug || node.spotlight_slug;
    }

    return {
      label: node.heroLabel || node.hero_label || fallbackData.label,
      heroBgImage: getImg(node.heroBgImage || node.hero_bg_image, ""),
      title: node.heroTitle || node.hero_title || fallbackData.title,
      description: node.heroDescription || node.hero_description || fallbackData.description,
      trustCheckmarks: trustCheckmarks.length > 0 ? trustCheckmarks : fallbackData.trustCheckmarks,
      heroFormBadge: node.heroFormBadge || node.hero_form_badge || fallbackData.heroFormBadge,
      heroFormTitle: node.heroFormTitle || node.hero_form_title || fallbackData.heroFormTitle,
      heroFormSubtitle: node.heroFormSubtitle || node.hero_form_subtitle || fallbackData.heroFormSubtitle,
      heroFormBtnText: node.heroFormBtnText || node.hero_form_btn_text || fallbackData.heroFormBtnText,
      heroFormNote: node.heroFormNote || node.hero_form_note || fallbackData.heroFormNote,
      showSpotlight:
        node.showSpotlight !== undefined || node.show_spotlight !== undefined
          ? Boolean(node.showSpotlight ?? node.show_spotlight)
          : fallbackData.showSpotlight,
      spotlightEyebrow: node.spotlightEyebrow || node.spotlight_eyebrow || fallbackData.spotlightEyebrow,
      spotlightBadge: node.spotlightBadge || node.spotlight_badge || fallbackData.spotlightBadge,
      flagshipProduct: fp,
      flagshipProductId,
      flagshipTitle,
      flagshipSlug: flagshipSlug || "",
      spotlightSlug: flagshipSlug || "",
      spotlightCtaText: node.spotlightCtaText || node.spotlight_cta_text || fallbackData.spotlightCtaText,
      spotlightSlides: slides.length > 0 ? slides : fallbackData.spotlightSlides,
      catalogEyebrow: node.catalogEyebrow || node.catalog_eyebrow || fallbackData.catalogEyebrow,
      catalogTitle: node.catalogTitle || node.catalog_title || fallbackData.catalogTitle,
      catalogSearchPlaceholder:
        node.catalogSearchPlaceholder || node.catalog_search_placeholder || fallbackData.catalogSearchPlaceholder,
      postsCount: parsedCount,
      productsCount: parsedCount,
      category: parsedCategory || fallbackData.category,
      categorySlug: parsedCategorySlug || fallbackData.categorySlug,
      catalogLoadMoreBtnText:
        node.catalogLoadMoreBtnText || node.catalog_load_more_btn_text || fallbackData.catalogLoadMoreBtnText,
      catalogNoResultsTitle:
        node.catalogNoResultsTitle || node.catalog_no_results_title || fallbackData.catalogNoResultsTitle,
      catalogNoResultsDescription:
        node.catalogNoResultsDescription ||
        node.catalog_no_results_description ||
        fallbackData.catalogNoResultsDescription,
      catalogResetBtnText:
        node.catalogResetBtnText || node.catalog_reset_btn_text || fallbackData.catalogResetBtnText,
      pillarsEyebrow: node.pillarsEyebrow || node.pillars_eyebrow || fallbackData.pillarsEyebrow,
      pillarsTitle: node.pillarsTitle || node.pillars_title || fallbackData.pillarsTitle,
      pillarsDescription: node.pillarsDescription || node.pillars_description || fallbackData.pillarsDescription,
      pillars: pillars.length > 0 ? pillars : fallbackData.pillars,
      ctaTag: node.ctaTag || node.cta_tag || fallbackData.ctaTag,
      ctaBgImage: getImg(node.ctaBgImage || node.cta_bg_image, ""),
      ctaTitle: node.ctaTitle || node.cta_title || fallbackData.ctaTitle,
      ctaDescription: node.ctaDescription || node.cta_description || fallbackData.ctaDescription,
      ctaBtnText: node.ctaBtnText || node.cta_btn_text || fallbackData.ctaBtnText,
      ctaBtnLink: node.ctaBtnLink || node.cta_btn_link || fallbackData.ctaBtnLink,
    };
  };

  const enrichData = async (mapped: ProductPageData, restBase: string): Promise<ProductPageData> => {
    // If flagshipProductId is present but flagshipSlug or flagshipTitle is missing, resolve it from REST API
    if (mapped.flagshipProductId && (!mapped.flagshipSlug || !mapped.flagshipTitle)) {
      try {
        const pts = ["hutech_product", "product", "pages", "posts"];
        for (const pt of pts) {
          const r = await fetch(`${restBase}/wp-json/wp/v2/${pt}/${mapped.flagshipProductId}`, {
            ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 60 } }),
          });
          if (r.ok) {
            const it = await r.json();
            if (it) {
              if (it.slug && !mapped.flagshipSlug) {
                mapped.flagshipSlug = it.slug;
                mapped.spotlightSlug = it.slug;
              }
              if ((it.title?.rendered || it.title) && !mapped.flagshipTitle) {
                mapped.flagshipTitle = it.title?.rendered || it.title || "";
              }
              break;
            }
          }
        }
      } catch {
        // ignore resolution error
      }
    }

    // Ensure any numeric media IDs in heroBgImage, ctaBgImage, pillars are resolved to media URLs
    const mediaIds = new Set<number>();
    if (mapped.heroBgImage && /^\d+$/.test(mapped.heroBgImage.trim())) {
      mediaIds.add(parseInt(mapped.heroBgImage.trim(), 10));
    }
    if (mapped.ctaBgImage && /^\d+$/.test(mapped.ctaBgImage.trim())) {
      mediaIds.add(parseInt(mapped.ctaBgImage.trim(), 10));
    }
    for (const p of mapped.pillars || []) {
      if (p.icon && /^\d+$/.test(p.icon.trim())) {
        mediaIds.add(parseInt(p.icon.trim(), 10));
      }
    }

    if (mediaIds.size > 0) {
      await Promise.all(
        Array.from(mediaIds).map(async (id) => {
          try {
            const res = await fetch(`${restBase}/wp-json/wp/v2/media/${id}`, {
              ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 3600 } }),
            });
            if (res.ok) {
              const m = await res.json();
              const url = m.source_url || m.guid?.rendered || "";
              if (url) {
                if (mapped.heroBgImage === String(id)) mapped.heroBgImage = url;
                if (mapped.ctaBgImage === String(id)) mapped.ctaBgImage = url;
                for (const p of mapped.pillars || []) {
                  if (p.icon === String(id)) p.icon = url;
                }
              }
            }
          } catch {}
        })
      );
    }

    return mapped;
  };

  // 1. Try GraphQL Query
  try {
    const fieldsSubquery = `
      heroLabel
      heroBgImage
      heroTitle
      heroDescription
      trustCheckmark1
      trustCheckmark2
      trustCheckmark3
      trustCheckmark4
      heroFormBadge
      heroFormTitle
      heroFormSubtitle
      heroFormBtnText
      heroFormNote
      showSpotlight
      spotlightEyebrow
      spotlightBadge
      spotlightCtaText
      postsCount
      catalogEyebrow
      catalogTitle
      catalogSearchPlaceholder
      catalogLoadMoreBtnText
      catalogNoResultsTitle
      catalogNoResultsDescription
      catalogResetBtnText
      pillarsEyebrow
      pillarsTitle
      pillarsDescription
      pillar1Title
      pillar1Description
      pillar1Icon
      pillar2Title
      pillar2Description
      pillar2Icon
      pillar3Title
      pillar3Description
      pillar3Icon
      pillar4Title
      pillar4Description
      pillar4Icon
      ctaTag
      ctaBgImage
      ctaTitle
      ctaDescription
      ctaBtnText
      ctaBtnLink
    `;

    const raw = await fetchGraphQL(`
      query GetProductListPageData {
        productsPage: pageBy(uri: "/products/") {
          title
          excerpt
          productListFields {
            ${fieldsSubquery}
          }
          productPageSettings {
            pageTitle
            pageDescription
            pageLabel
            ctaTitle
            ctaBtnText
            ctaBtnLink
          }
        }
        productsPageSlug: pageBy(uri: "products") {
          title
          excerpt
          productListFields {
            ${fieldsSubquery}
          }
          productPageSettings {
            pageTitle
            pageDescription
            pageLabel
            ctaTitle
            ctaBtnText
            ctaBtnLink
          }
        }
        pages(where: { name: "products" }) {
          nodes {
            title
            excerpt
            productListFields {
              ${fieldsSubquery}
            }
            productPageSettings {
              pageTitle
              pageDescription
              pageLabel
              ctaTitle
              ctaBtnText
              ctaBtnLink
            }
          }
        }
      }
    `);

    const pageNode =
      (raw as any)?.data?.productsPage ||
      (raw as any)?.data?.productsPageSlug ||
      (raw as any)?.data?.pages?.nodes?.[0];
    const node = pageNode?.productListFields;
    const legacy = pageNode?.productPageSettings;

    if (node && Object.keys(node).some((k) => node[k] !== null && node[k] !== undefined && node[k] !== "")) {
      const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
      const restBase = endpoint.replace(/\/graphql\/?$/i, "");
      const mediaMap = await resolveMediaMap(node, restBase);
      const mapped = mapFields(node, mediaMap);
      // If flagshipProduct wasn't in GraphQL response, check REST for acf.flagshipProduct
      if (!mapped.flagshipProductId && !mapped.flagshipSlug) {
        try {
          const res = await fetch(`${restBase}/wp-json/wp/v2/pages?slug=products&_embed`, {
            ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 60 } }),
          });
          if (res.ok) {
            const items = await res.json();
            if (Array.isArray(items) && items.length > 0) {
              const p = items[0];
              const acf = p.productListFields || p.acf || {};
              const fp = acf.flagshipProduct ?? acf.flagship_product;
              if (fp) {
                if (typeof fp === "object") {
                  mapped.flagshipSlug = fp.slug || fp.post_name || mapped.flagshipSlug;
                  mapped.flagshipTitle = fp.title?.rendered || fp.title || fp.post_title || mapped.flagshipTitle;
                  mapped.flagshipProductId = fp.databaseId || fp.ID || fp.id;
                  mapped.flagshipProduct = fp;
                } else if (typeof fp === "number" || /^\d+$/.test(String(fp).trim())) {
                  mapped.flagshipProductId = parseInt(String(fp).trim(), 10);
                } else if (typeof fp === "string") {
                  mapped.flagshipSlug = fp.trim();
                }
              }
            }
          }
        } catch {}
      }
      return await enrichData(mapped, restBase);
    }

    if (legacy && (legacy.pageTitle || legacy.pageDescription)) {
      return {
        ...fallbackData,
        label: legacy.pageLabel || fallbackData.label,
        title: legacy.pageTitle || fallbackData.title,
        description: legacy.pageDescription || fallbackData.description,
        ctaTitle: legacy.ctaTitle || fallbackData.ctaTitle,
        ctaBtnText: legacy.ctaBtnText || fallbackData.ctaBtnText,
        ctaBtnLink: legacy.ctaBtnLink || fallbackData.ctaBtnLink,
      };
    }
  } catch (err) {
    console.warn("[WP] GraphQL getProductPageData error, falling back to REST:", err);
  }

  // 2. Resilient REST API Fallback
  try {
    const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
    const restBase = endpoint.replace(/\/graphql\/?$/i, "");
    const res = await fetch(`${restBase}/wp-json/wp/v2/pages?slug=products&_embed`, {
      ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 60 } }),
    });

    if (res.ok) {
      const items = await res.json();
      if (Array.isArray(items) && items.length > 0) {
        const p = items[0];
        const fields = p.productListFields || p.acf || {};
        if (Object.keys(fields).length > 0) {
          const mediaMap = await resolveMediaMap(fields, restBase);
          const mapped = mapFields(fields, mediaMap);
          return await enrichData(mapped, restBase);
        }
      }
    }
  } catch (restErr) {
    console.warn("[WP] REST getProductPageData error:", restErr);
  }

  return fallbackData;
}

export async function getProductsList(options?: {
  categorySlug?: string;
  categoryName?: string;
  limit?: number;
}): Promise<ProductItem[]> {
  const normCatSlug = (options?.categorySlug || "").toLowerCase().trim();
  const normCatName = (options?.categoryName || "").toLowerCase().trim();
  const limit = options?.limit && options.limit > 0 ? options.limit : 100;

  let wpProducts: ProductItem[] = [];

  // 1. Try WPGraphQL query for hutechProducts CPT
  try {
    const raw = await fetchGraphQL(`
      query GetHutechProductsCatalog($first: Int!) {
        hutechProducts(first: $first) {
          nodes {
            id
            databaseId
            slug
            title
            excerpt
            featuredImage {
              node {
                sourceUrl
              }
            }
            productCategories {
              nodes {
                name
                slug
              }
            }
            productTags {
              nodes {
                name
                slug
              }
            }
            productPageFields {
              heroBadge
              heroTitle
              heroDescription
              heroImage {
                node {
                  sourceUrl
                }
              }
              iconName
              accentColor
              version
              featured
              category
              dashboardVelocity
              dashboardVelocityLabel
              dashboardActiveTasks
              dashboardActiveTasksLabel
              feature1Title
              feature2Title
              feature3Title
              feature4Title
              securityBadges
              ctaText
            }
          }
        }
      }
    `, { first: limit });

    const nodes = (raw as any)?.data?.hutechProducts?.nodes;
    if (Array.isArray(nodes) && nodes.length > 0) {
      wpProducts = nodes.map((node: any) => {
        const f = node.productPageFields || node.acf || {};
        const featuredImg = node.featuredImage?.node?.sourceUrl || imgUrl(f.heroImage) || "";
        const terms = node.productCategories?.nodes || [];
        const categoryName = terms.length > 0 ? terms[0].name : (f.category || "Enterprise Platform");
        const categorySlug = terms.length > 0 ? terms[0].slug : "";

        // Extract metrics dynamically from product inner page
        const stat1Val = f.dashboardVelocity || f.heroDashVelocity || f.overviewStat1Value || "99.9%";
        const stat1Label = f.dashboardVelocityLabel || f.heroDashVelocityLabel || f.overviewStat1Label || "Availability";
        const stat2Val = f.dashboardActiveTasks || f.heroDashActiveTasks || f.overviewStat2Value || "100k+";
        const stat2Label = f.dashboardActiveTasksLabel || f.heroDashActiveTasksLabel || f.overviewStat2Label || "Active Ops";

        const capabilities = [
          f.feature1Title,
          f.feature2Title,
          f.feature3Title,
          f.feature4Title,
        ].filter(Boolean);

        let complianceList: string[] = ["SOC 2 Type II", "ISO 27001"];
        if (f.securityBadges) {
          const rawBadges = f.securityBadges;
          if (typeof rawBadges === "string") {
            complianceList = rawBadges.split(",").map((s: string) => s.trim()).filter(Boolean);
          } else if (Array.isArray(rawBadges)) {
            complianceList = rawBadges;
          }
        }

        return {
          id: node.slug || String(node.databaseId || node.id),
          databaseId: node.databaseId ? String(node.databaseId) : undefined,
          wpId: node.databaseId ? String(node.databaseId) : undefined,
          slug: node.slug || String(node.id),
          title: node.title || "Platform",
          category: categoryName,
          categorySlug,
          tagline: f.heroBadge || f.overviewSectionTag || "Enterprise Platform",
          description: stripHtml(node.excerpt || f.heroDescription || "Proprietary enterprise platform."),
          badge: f.heroBadge || "Enterprise",
          version: f.version || "v1.0",
          featured: Boolean(f.featured || node.slug === "lumacore"),
          image: featuredImg || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200",
          iconName: (f.iconName || "sparkles") as any,
          accentColor: f.accentColor || "#0171c1",
          stats: [
            { value: stat1Val, label: stat1Label },
            { value: stat2Val, label: stat2Label },
          ],
          capabilities: capabilities.length > 0 ? capabilities : [
            "Automated Workflow Engine",
            "Real-Time Telemetry",
            "Zero Trust Governance",
            "Cloud-Native Scalability",
          ],
          compliance: complianceList,
          ctaText: f.ctaText || `Explore ${node.title || "Platform"}`,
        };
      });
    }
  } catch (err) {
    // GraphQL fallback to REST
  }

  // 2. If GraphQL didn't return items, query WP REST API
  if (wpProducts.length === 0) {
    const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
    const restBase = endpoint.replace(/\/graphql\/?$/i, '');
    const postTypes = ["hutech_product", "product"];

    for (const pt of postTypes) {
      try {
        const res = await fetch(`${restBase}/wp-json/wp/v2/${pt}?_embed&per_page=${limit}`, {
          ...(process.env.NODE_ENV === "development" ? { cache: "no-store" } : { next: { revalidate: 60 } }),
        });
        if (res.ok) {
          const items = await res.json();
          if (Array.isArray(items) && items.length > 0) {
            wpProducts = items.map((item: any) => {
              const f = item.productFields || item.productPageFields || item.acf || {};
              const featuredImg = item._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
              const terms = item._embedded?.['wp:term']?.[0] || [];
              const categoryName = terms.length > 0 ? terms[0].name : (f.category || "Enterprise Platform");
              const categorySlug = terms.length > 0 ? terms[0].slug : "";

              // Extract metrics dynamically from product inner page
              const stat1Val = f.dashboardVelocity || f.dashboard_velocity || f.heroDashVelocity || f.hero_dash_velocity || f.overviewStat1Value || f.overview_stat_1_val || "99.9%";
              const stat1Label = f.dashboardVelocityLabel || f.overviewStat1Label || f.overview_stat_1_label || "Availability";
              const stat2Val = f.dashboardActiveTasks || f.dashboard_active_tasks || f.heroDashActiveTasks || f.hero_dash_active_tasks || f.overviewStat2Value || f.overview_stat_2_val || "100k+";
              const stat2Label = f.dashboardActiveTasksLabel || f.overviewStat2Label || f.overview_stat_2_label || "Active Ops";

              // Extract capabilities from inner page features
              const capabilities = [
                f.feature1Title || f.feature_1_title,
                f.feature2Title || f.feature_2_title,
                f.feature3Title || f.feature_3_title,
                f.feature4Title || f.feature_4_title,
              ].filter(Boolean);

              // Extract security / compliance from inner page
              let complianceList: string[] = ["SOC 2 Type II", "ISO 27001"];
              if (f.securityBadges || f.security_badges) {
                const rawBadges = f.securityBadges || f.security_badges;
                if (typeof rawBadges === "string") {
                  complianceList = rawBadges.split(",").map((s: string) => s.trim()).filter(Boolean);
                } else if (Array.isArray(rawBadges)) {
                  complianceList = rawBadges;
                }
              }

              return {
                id: item.slug || String(item.id),
                databaseId: String(item.id),
                wpId: String(item.id),
                slug: item.slug || String(item.id),
                title: item.title?.rendered || item.title || "Platform",
                category: categoryName,
                categorySlug,
                tagline: f.heroBadge || f.hero_badge || f.overviewSectionTag || f.overview_tag || "Enterprise Platform",
                description: item.excerpt?.rendered?.replace(/<[^>]+>/g, '').trim() || f.heroDescription || f.hero_description || "Proprietary enterprise platform.",
                badge: f.heroBadge || f.hero_badge || "Enterprise",
                version: f.version || "v1.0",
                featured: Boolean(f.featured || f.is_featured || item.slug === "lumacore"),
                image: featuredImg || f.heroImage || f.hero_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200",
                iconName: (f.iconName || f.icon_name || "sparkles") as any,
                accentColor: f.accentColor || f.accent_color || "#0171c1",
                stats: [
                  { value: stat1Val, label: stat1Label },
                  { value: stat2Val, label: stat2Label },
                ],
                capabilities: capabilities.length > 0 ? capabilities : [
                  "Automated Workflow Engine",
                  "Real-Time Telemetry",
                  "Zero Trust Governance",
                  "Cloud-Native Scalability",
                ],
                compliance: complianceList,
                ctaText: f.ctaText || f.heroPrimaryCtaText || f.hero_primary_cta_text || `Explore ${item.title?.rendered || item.title || "Platform"}`,
              };
            });
            break;
          }
        }
      } catch (err) { }
    }
  }

  // Merge with default products so local demo platforms exist if WP has none
  let finalProducts: ProductItem[] = [];
  if (wpProducts.length > 0) {
    const slugsInWp = new Set(wpProducts.map((p) => p.slug.toLowerCase()));
    const remainingDefaults = DEFAULT_PRODUCTS.filter((p) => !slugsInWp.has(p.slug.toLowerCase()));
    finalProducts = [...wpProducts, ...remainingDefaults];
  } else {
    finalProducts = DEFAULT_PRODUCTS;
  }

  // 3. Filter by category if category filter is requested from ACF
  if (normCatSlug || normCatName) {
    const filtered = finalProducts.filter((p: any) => {
      const pCat = (p.category || "").toLowerCase();
      const pCatSlug = (p.categorySlug || "").toLowerCase();
      if (normCatSlug && (pCatSlug === normCatSlug || pCat.includes(normCatSlug))) {
        return true;
      }
      if (normCatName && (pCat === normCatName || pCat.includes(normCatName))) {
        return true;
      }
      return false;
    });
    if (filtered.length > 0) {
      finalProducts = filtered;
    }
  }

  if (limit && limit > 0 && finalProducts.length > limit) {
    finalProducts = finalProducts.slice(0, limit);
  }

  return finalProducts;
}

export function transformService2Node(node: any, defaultData = MASTER_PAGE_DATA): any {
  const f = node.service2Fields || node.acf || {};
  const base = defaultData;

  const parseLines = (str?: string, defaultLines: string[] = []): string[] => {
    if (!str || typeof str !== "string" || !str.trim()) return defaultLines;
    return str.split(/\r?\n+/).map((s) => s.trim()).filter(Boolean);
  };

  return {
    meta: {
      title: node.title?.rendered || node.title || base.meta.title,
      description: f.s2HeroDescription || base.meta.description,
      url: node.uri || base.meta.url,
    },
    hero: {
      eyebrow: f.s2HeroEyebrow || base.hero.eyebrow,
      tagline: f.s2HeroTagline || base.hero.tagline,
      headline: f.s2HeroHeadline || `${base.hero.headlineStart} |${base.hero.headlineGrad}`,
      headlineStart: base.hero.headlineStart,
      headlineGrad: base.hero.headlineGrad,
      description: f.s2HeroDescription || base.hero.description,
      cta1Text: f.s2HeroCta1Text || "Start Modernization Journey",
      cta1Url: f.s2HeroCta1Url || "/contact",
      cta2Text: f.s2HeroCta2Text || "Explore Legacy Stacks",
      cta2Url: f.s2HeroCta2Url || "#technology-stacks",
      cta3Text: f.s2HeroCta3Text || "Discover Agentic AI",
      cta3Url: f.s2HeroCta3Url || "#agentic-platform",
      checks: parseLines(f.s2HeroChecks, base.hero.checks),
      stats: [1, 2, 3, 4].map((num, i) => {
        const fallback = base.hero.stats[i] || { strong: "", span: "" };
        return {
          strong: f[`s2HeroStat${num}Strong`] || fallback.strong,
          span: f[`s2HeroStat${num}Span`] || fallback.span,
        };
      }),
      orbitCenterBadge: f.s2HeroOrbitCenterBadge || "AGENTIC AI",
      orbitCenterSubtitle: f.s2HeroOrbitCenterSubtitle || "Platform Orchestrator",
      pills: [1, 2, 3, 4].map((num) => ({
        title: f[`s2HeroPill${num}Title`] || "",
        subtitle: f[`s2HeroPill${num}Subtitle`] || "",
      })),
    },
    intro: {
      tagline: f.s2IntroTagline || base.intro.tagline,
      heading: f.s2IntroHeading || base.intro.heading,
      description1: f.s2IntroDescription1 || base.intro.description1,
      description2: f.s2IntroDescription2 || base.intro.description2,
      ctaText: f.s2IntroCtaText || "Request an Application Assessment",
      ctaUrl: f.s2IntroCtaUrl || "/contact",
      approachBadge: f.s2IntroApproachBadge || "OUR ENGINEERING APPROACH",
      approachTitle: f.s2IntroApproachTitle || base.intro.approachTitle,
      approachDescription: f.s2IntroApproachDescription || base.intro.approachDescription,
      points: parseLines(f.s2IntroPoints, base.intro.points),
      outcome: f.s2IntroOutcome || base.intro.outcome,
    },
    challengesTagline: f.s2ChallengesTagline || "WHY MODERNIZE",
    challengesHeading: f.s2ChallengesHeading || "Is Your Legacy Technology |Holding Back Business Innovation?",
    challengesDescription: f.s2ChallengesDescription || "Legacy applications often remain essential to enterprise operations. However, outdated architectures, aging technology stacks, and increasing maintenance costs can limit an organization’s ability to innovate, scale, and secure digital workflows.",
    challenges: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num, i) => {
      const fallback = base.challenges[i] || { challenge: "", impact: "", icon: "Cpu" };
      return {
        challenge: f[`challenge${num}Title`] || fallback.challenge,
        impact: f[`challenge${num}Impact`] || fallback.impact,
        icon: f[`challenge${num}Icon`] || fallback.icon,
      };
    }),
    techGridTagline: f.s2TechGridTagline || "TECHNOLOGY-SPECIFIC MODERNIZATION",
    techGridHeading: f.s2TechGridHeading || "Specialized Modernization Across |Major Legacy Technologies",
    techGridDescription: f.s2TechGridDescription || "Hutech provides dedicated modernization frameworks, automated code intelligence, and specialized engineering for the industry's most common legacy technology platforms.",
    capabilitiesTagline: f.s2CapabilitiesTagline || "CORE CAPABILITIES",
    capabilitiesHeading: f.s2CapabilitiesHeading || "End-to-End Legacy Application |Modernization Services",
    capabilitiesDescription: f.s2CapabilitiesDescription || "Hutech provides comprehensive application modernization services designed to help enterprises assess, transform, migrate, and optimize legacy software systems combining modern engineering practices with AI-assisted development and intelligent automation.",
    capabilities: [1, 2, 3, 4, 5, 6].map((num, i) => {
      const fallback = base.capabilities[i] || {
        number: `0${num}`,
        title: "",
        subtitle: "",
        description: "",
        icon: "Search",
        features: [],
        businessValue: "",
      };
      return {
        number: f[`cap${num}Number`] || fallback.number,
        title: f[`cap${num}Title`] || fallback.title,
        subtitle: f[`cap${num}Subtitle`] || fallback.subtitle,
        description: f[`cap${num}Description`] || fallback.description,
        icon: f[`cap${num}Icon`] || fallback.icon,
        features: parseLines(f[`cap${num}Features`], fallback.features),
        businessValue: f[`cap${num}BusinessValue`] || fallback.businessValue,
      };
    }),
    platform: {
      tagline: f.s2PlatformTagline || base.platform.tagline,
      title: f.s2PlatformTitle || base.platform.title,
      description: f.s2PlatformDescription || base.platform.description,
      features: [1, 2, 3, 4, 5, 6].map((num, i) => {
        const fallback = base.platform.features[i] || { title: "", description: "" };
        return {
          title: f[`platformFeat${num}Title`] || fallback.title,
          description: f[`platformFeat${num}Desc`] || fallback.description,
        };
      }),
      comparisonTable: [1, 2, 3, 4, 5, 6, 7].map((num, i) => {
        const fallback = base.platform.comparisonTable[i] || { dimension: "", traditional: "", agentic: "" };
        return {
          dimension: f[`comparison${num}Dimension`] || fallback.dimension,
          traditional: f[`comparison${num}Traditional`] || fallback.traditional,
          agentic: f[`comparison${num}Agentic`] || fallback.agentic,
        };
      }),
    },
    methodologyTagline: f.s2MethodologyTagline || "OUR METHODOLOGY",
    methodologyHeading: f.s2MethodologyHeading || "How Hutech Modernizes |Legacy Applications Using AI",
    methodologyDescription: f.s2MethodologyDescription || "Hutech follows a structured modernization methodology combining enterprise architecture expertise, AI-assisted engineering, and modern software development practices.",
    methodology: [1, 2, 3, 4, 5].map((num, i) => ({
      num: f[`step${num}Number`] || `0${num}`,
      title: f[`step${num}Title`] || "",
      subtitle: f[`step${num}Subtitle`] || "",
      desc: f[`step${num}Desc`] || "",
      outcome: f[`step${num}Outcome`] || "",
    })),
    strategiesTagline: f.s2StrategiesTagline || "STRATEGY FRAMEWORK",
    strategiesHeading: f.s2StrategiesHeading || "Gartner's 7 Rs: Choosing the |Right Modernization Strategy",
    strategiesDescription: f.s2StrategiesDescription || "Selecting the right application modernization strategy depends on technical architecture, application complexity, business criticality, modernization goals, and organizational timelines.",
    strategies: [1, 2, 3, 4, 5, 6, 7].map((num, i) => {
      const fallback = base.strategies[i] || { strategy: "", action: "", description: "", idealScenario: "" };
      return {
        strategy: f[`strat${num}Name`] || fallback.strategy,
        action: f[`strat${num}Action`] || fallback.action,
        description: f[`strat${num}Desc`] || fallback.description,
        idealScenario: f[`strat${num}IdealScenario`] || fallback.idealScenario,
      };
    }),
    benefitsTagline: f.s2BenefitsTagline || "BUSINESS OUTCOMES",
    benefitsHeading: f.s2BenefitsHeading || "Business Benefits of AI-Powered |Legacy Modernization",
    benefitsDescription: f.s2BenefitsDescription || "Modernizing legacy applications is more than a technology upgrade. It is an opportunity to improve business agility, optimize IT operational expenses, and create a solid foundation for digital innovation.",
    businessBenefits: [1, 2, 3, 4, 5, 6, 7, 8].map((num, i) => {
      const fallback = base.businessBenefits[i] || { title: "", description: "", icon: "Zap" };
      return {
        title: f[`benefit${num}Title`] || fallback.title,
        description: f[`benefit${num}Desc`] || fallback.description,
        icon: f[`benefit${num}Icon`] || fallback.icon,
      };
    }),
    industriesTagline: f.s2IndustriesTagline || "CROSS-INDUSTRY EXPERTISE",
    industriesHeading: f.s2IndustriesHeading || "Legacy Application Modernization |Across Industries",
    industriesDescription: f.s2IndustriesDescription || "Every industry operates with specific regulatory constraints, legacy architectures, and business priorities. Hutech delivers tailored modernization strategies across key industry domains.",
    industries: [1, 2, 3, 4, 5, 6].map((num, i) => {
      const fallback = base.industries[i] || { name: "", description: "" };
      return {
        name: f[`ind${num}Name`] || fallback.name,
        description: f[`ind${num}Desc`] || fallback.description,
      };
    }),
    whyTagline: f.s2WhyTagline || "WHY HUTECH SOLUTIONS",
    whyHeading: f.s2WhyHeading || "Why Choose Hutech for |Legacy Application Modernization?",
    whyDescription: f.s2WhyDescription || "Hutech combines deep enterprise software engineering experience with AI-assisted software intelligence and our proprietary Agentic Development Platform.",
    whyChooseHutech: [1, 2, 3, 4, 5, 6, 7].map((num, i) => {
      const fallback = base.whyChooseHutech[i] || { num: `0${num}`, title: "", description: "" };
      return {
        num: f[`why${num}Num`] || fallback.num,
        title: f[`why${num}Title`] || fallback.title,
        description: f[`why${num}Desc`] || fallback.description,
      };
    }),
    faqsHeading: f.s2FaqsHeading || "Frequently Asked |Questions",
    faqs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
      .map((num, i) => {
        const q = f[`faq${num}Question`];
        const a = f[`faq${num}Answer`];
        if (q || a) {
          return { question: q || "", answer: a || "" };
        }
        return base.faqs[i] || null;
      })
      .filter(Boolean),
    cta: {
      tagline: f.s2CtaTagline || "LET'S BUILD WHAT'S NEXT",
      heading: f.s2CtaHeading || "Ready to Give Your Legacy Applications |a Future?",
      description: f.s2CtaDescription || "Connect with Hutech’s enterprise software architects to explore an AI-powered modernization roadmap tailored to your business, infrastructure, and technology landscape.",
      primaryButtonText: f.s2CtaButtonText || "Schedule an Architecture Assessment",
      primaryButtonUrl: f.s2CtaButtonUrl || "/contact",
      secondaryButtonText: f.s2CtaSecondaryText || "Email Our Team Directly",
      secondaryButtonUrl: f.s2CtaSecondaryUrl || "mailto:contact@hutechsolutions.ai?subject=Legacy%20Application%20Modernization%20Consultation",
    },
  };
}

export async function getService2PageData(uri: string, slug?: string): Promise<any> {
  const normSlug = (slug || (uri || "").split("/").filter(Boolean).pop() || "legacy-application-modernization").toLowerCase().trim();
  const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "http://localhost/hutech-website/graphql";
  const restBase = endpoint.replace('/graphql', '');

  const postTypes = ["hutech_service", "pages", "hutech_product", "hutech_industry", "posts"];
  for (const pt of postTypes) {
    try {
      const res = await fetch(`${restBase}/wp-json/wp/v2/${pt}?slug=${normSlug}&_embed`, {
        next: { revalidate: 60 }
      });
      if (res.ok) {
        const items = await res.json();
        if (Array.isArray(items) && items.length > 0) {
          const item = items[0];
          if (item.service2Fields || item.acf) {
            return transformService2Node(item, MASTER_PAGE_DATA);
          }
        }
      }
    } catch (err) { }
  }

  // Fallback to MASTER_PAGE_DATA
  return MASTER_PAGE_DATA;
}
