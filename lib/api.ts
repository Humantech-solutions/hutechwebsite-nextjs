/**
 * API integration helpers for submitting contact and career forms.
 * Production API base URL: https://apis.admin.hutechsolutions.in/
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_HUTECH_API_BASE_URL?.replace(/\/+$/, "") ||
  "https://apis.admin.hutechsolutions.in"; // Production: "http://localhost:8001";

const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://hutechsolutions.ai";

export interface ContactFormPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category?: string;
  gtmEventName?: string;
}

export interface CareerFormPayload {
  name: string;
  email: string;
  linkedin: string;
  resume: File;
}

export interface DocumentRequestPayload {
  name: string;
  email: string;
  phone: string;
  documentTitle: string;
  downloadUrl: string;
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  if (!phone || phone === "N/A" || phone.toLowerCase() === "n/a") return true;
  const phoneRegex = /^\+?[\d\s\-\(\)]{7,20}$/;
  return phoneRegex.test(phone);
}

function clean(value: string | undefined | null, fallback = "") {
  const cleaned = value?.trim();
  return cleaned || fallback;
}

function getPageMeta(defaultTitle: string) {
  if (typeof window === "undefined") {
    return {
      pageTitle: defaultTitle,
      pageUrl: SITE_BASE_URL,
    };
  }

  let pageTitle = clean(window.document.title, defaultTitle);
  const currentUrl = new URL(window.location.href);
  const siteUrl = new URL(SITE_BASE_URL);

  if (currentUrl.hostname === "localhost" || currentUrl.hostname === "127.0.0.1") {
    currentUrl.protocol = siteUrl.protocol;
    currentUrl.host = siteUrl.host;
  }

  let pageUrlStr = currentUrl.toString();

  // If we are currently on the contact page, grab the previous page info
  if (currentUrl.pathname.includes("/contact")) {
    const prevUrl = sessionStorage.getItem("hutech_prev_url");
    const prevTitle = sessionStorage.getItem("hutech_prev_title");
    if (prevUrl) pageUrlStr = prevUrl;
    if (prevTitle) pageTitle = prevTitle;
  }

  return {
    pageTitle,
    pageUrl: pageUrlStr,
  };
}

async function getErrorMessage(response: Response) {
  const text = await response.text();

  if (!text) {
    return response.statusText || `HTTP error ${response.status}`;
  }

  try {
    const data = JSON.parse(text) as { message?: string; error?: string };
    return data.message || data.error || text;
  } catch {
    return text;
  }
}

async function parseSubmitResponse(response: Response) {
  const text = await response.text();

  if (!text) {
    return true;
  }

  try {
    const data = JSON.parse(text) as { success?: boolean; message?: string; error?: string };

    if (data.success === false) {
      throw new Error(data.message || data.error || "Submission failed. Please try again.");
    }

    return true;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return true;
    }

    if (error instanceof Error) {
      throw error;
    }

    return true;
  }
}

function inferCategory(pageUrl: string, payloadCategory?: string): string {
  const urlLower = pageUrl.toLowerCase();
  const catLower = (payloadCategory || "").toLowerCase();

  if (urlLower.includes("/industries") || catLower.includes("industries")) return "Industries";
  if (urlLower.includes("/solutions") || catLower.includes("solutions")) return "Solutions";
  if (urlLower.includes("/case-studies") || catLower.includes("case study")) return "Case Study";
  if (urlLower.includes("/blogs") || catLower.includes("blog")) return "Blog";
  if (urlLower.includes("/services") || catLower.includes("service")) return "Service";
  if (urlLower.includes("/careers") || catLower.includes("career")) return "Career";
  if (urlLower.includes("/clients") || catLower.includes("client")) return "Client";
  if (catLower.includes("footer")) return "Footer";
  if (urlLower.includes("/contact") || catLower.includes("contact")) return "Contact";

  return "Other";
}

/**
 * Submits a contact inquiry to the Hutech contact API.
 */
export async function submitContactForm(payload: ContactFormPayload): Promise<boolean> {
  const { pageTitle, pageUrl } = getPageMeta("Contact Us | Hutech Solutions");
  const sourceCategory = clean(payload.category, "Contact");
  const message = clean(payload.message);

  const body = {
    name: clean(payload.name),
    email: clean(payload.email),
    phone: clean(payload.phone, "N/A"),
    subject: clean(payload.subject, "Website Inquiry"),
    message:
      sourceCategory && sourceCategory !== "Contact"
        ? `Form Source: ${sourceCategory}\n${message}`
        : message,
    project: "hutech",
    companyName: "Hutech Solutions",
    category: inferCategory(pageUrl, payload.category),
    pageTitle,
    pageUrl,
  };

  if (!isValidEmail(body.email)) {
    throw new Error("Please enter a valid email address (e.g. name@domain.com).");
  }
  if (!isValidPhone(body.phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/contact/submit`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await getErrorMessage(response);
      console.error("[API] Contact submit error response:", response.status, errText);
      throw new Error(errText || `HTTP error! status: ${response.status}`);
    }

    const isSuccess = await parseSubmitResponse(response);

    if (isSuccess && typeof window !== "undefined") {
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push({
        event: payload.gtmEventName || "contact_form_submit",
      });
    }

    return isSuccess;
  } catch (error) {
    console.error("[API] Contact submit failed:", error);
    throw error;
  }
}

/**
 * Submits a document download request.
 */
export async function submitDocumentRequest(payload: DocumentRequestPayload): Promise<boolean> {
  const { pageTitle, pageUrl } = getPageMeta("Document Download");

  if (!isValidEmail(payload.email)) {
    throw new Error("Please enter a valid email address (e.g. name@domain.com).");
  }
  if (!isValidPhone(payload.phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  try {
    const formData = new FormData();
    formData.append("name", clean(payload.name));
    formData.append("email", clean(payload.email));
    formData.append("phone", clean(payload.phone, "N/A"));
    formData.append("documentName", clean(payload.documentTitle));
    formData.append("project", "hutech");
    formData.append("companyName", "Hutech Solutions");

    // Fetch the document and append as Blob
    let blob: Blob | null = null;
    let filename = "document.pdf";

    if (payload.downloadUrl && payload.downloadUrl !== "#") {
      try {
        let fetchUrl = payload.downloadUrl;
        if (fetchUrl.includes("docs.google.com/document/d/") && fetchUrl.includes("/edit")) {
          fetchUrl = fetchUrl.replace(/\/edit.*$/, "/export?format=pdf");
        }

        const fileRes = await fetch("/api/proxy-pdf?url=" + encodeURIComponent(fetchUrl));
        if (fileRes.ok) {
          blob = await fileRes.blob();

          filename = payload.downloadUrl.split("/").pop() || "document.pdf";
          if (filename.includes("?")) filename = filename.split("?")[0];
          if (!filename.includes(".")) filename += ".pdf";
        } else {
          console.warn("[API] Failed to fetch document for attachment:", fileRes.status);
        }
      } catch (err) {
        console.warn("[API] Could not attach document:", err);
      }
    }

    if (!blob) {
      // Fallback: append a dummy blob so the API doesn't 400 Bad Request
      blob = new Blob(["%PDF-1.4\n%EOF"], { type: "application/pdf" });
      filename = "missing_document.pdf";
    }

    formData.append("document", blob, filename);

    const response = await fetch(`${API_BASE_URL}/api/documents/request`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errText = await getErrorMessage(response);
      console.error("[API] Document request submit error response:", response.status, errText);
      throw new Error(errText || `HTTP error! status: ${response.status}`);
    }

    const isSuccess = await parseSubmitResponse(response);

    if (isSuccess && typeof window !== "undefined") {
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push({
        event: "document_request_submit",
      });
    }

    return isSuccess;
  } catch (error) {
    console.error("[API] Document request submit failed:", error);
    throw error;
  }
}

/**
 * Submits a job application (with resume upload) to RecruitPro.
 * RecruitPro matches the job from the /careers/<slug> part of pageUrl.
 */
export async function submitCareerForm(payload: CareerFormPayload): Promise<boolean> {
  const { pageTitle, pageUrl } = getPageMeta("Careers - Hutech Solutions");

  if (!isValidEmail(payload.email)) {
    throw new Error("Please enter a valid email address (e.g. name@domain.com).");
  }

  const formData = new FormData();
  formData.append("name", clean(payload.name));
  formData.append("email", clean(payload.email));
  formData.append("linkedin", clean(payload.linkedin));
  formData.append("pageTitle", pageTitle);
  formData.append("pageUrl", pageUrl);
  formData.append("project", "hutech");
  formData.append("companyName", "Hutech Solutions");
  formData.append("resume", payload.resume);

  try {
    // This runs in the browser, so the override needs the NEXT_PUBLIC_ prefix.
    const recruitProUrl =
      process.env.NEXT_PUBLIC_RECRUIT_PRO_API_URL?.replace(/\/+$/, "") ||
      "https://apis.recruitpro.hutechsolutions.in";

    const response = await fetch(`${recruitProUrl}/api/career/apply`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errText = await getErrorMessage(response);
      console.error("[API] Career submit error response:", response.status, errText);
      throw new Error(errText || `HTTP error! status: ${response.status}`);
    }

    const isSuccess = await parseSubmitResponse(response);

    if (isSuccess && typeof window !== "undefined") {
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push({
        event: "career_form_submit",
      });
    }

    return isSuccess;
  } catch (error) {
    console.error("[API] Career submit failed:", error);
    throw error;
  }
}

// ─────────────────────────────────────────────────────────
// RecruitPro HR App — Job Listings
// ─────────────────────────────────────────────────────────

const RECRUIT_PRO_API_URL =
  process.env.RECRUIT_PRO_API_URL?.replace(/\/+$/, "") ||
  "https://apis.recruitpro.hutechsolutions.in";

// Company (job board) ID whose jobs are shown on the website.
// Change RECRUIT_PRO_COMPANY_ID in .env to switch companies; the default is the ABC test company.
const RECRUIT_PRO_BOARD_ID =
<<<<<<< HEAD
  process.env.RECRUIT_PRO_COMPANY_ID?.trim() || "fd6fc5dd-acfa-49d4-8920-cbea543bafb3";
=======
  process.env.RECRUIT_PRO_COMPANY_ID?.trim() || "134f8b80-ad0c-40cb-939e-4f84f0e90b76";
>>>>>>> main

// const RECRUIT_PRO_TOKEN =
//   process.env.RECRUIT_PRO_TOKEN ||
//   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIyOTE4YzU5MS01YTZlLTRmMmUtYTkyYy1lMzJlN2I3MmNhMjIiLCJlbWFpbCI6Imt1bWFydmt5NDcyQGdtYWlsLmNvbSIsInJvbGUiOiJhZG1pbiIsImNvbXBhbnlJZCI6Ijg5YzU0OTM5LTdiMjQtNGVkZC1hOTI4LWU1ZTBjZWQ2NzIxOSIsIm5hbWUiOiJWaWNreSBLdW1hciIsImlhdCI6MTc4NTc1NTYyOSwiZXhwIjoxNzg2MzYwNDI5fQ.EevbYy7p2Goe6S3AO-MnuuUCv-TiCGQAmN5CXwjjVrU";

/** Raw shape returned by the RecruitPro API */
export interface RecruitProJob {
  id: string;
  title: string;
  slug: string;
  description?: string;
  requirements?: string;
  roleOverview?: string;
  superpowers?: string;
  benefits?: string;
  department?: string;
  location?: string;
  experience?: string;
  employmentType?: string;
  enabled?: boolean;
  createdAt?: string;
  createdBy?: string;
  createdByName?: string;
  companyId?: string;
  minCtc?: string;
  maxCtc?: string;
}

/**
 * Cleans leading bullet characters and trailing section titles from text.
 */
export function cleanBulletText(item: string): string {
  if (!item) return "";
  return item
    .replace(/^[\s●•◦▪*–—\-\u2022\u25CF\u25CB\u25AA\u25AB\u2023\u2043\u00B7]+\s*/, "")
    .replace(/(Preferred Qualifications|Required Skills|Key Responsibilities):\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses bullet points from unstructured or semi-structured job text,
 * stripping leading bullet characters and preserving wrapped lines.
 */
export function parseBulletPoints(text?: string): string[] {
  if (!text) return [];
  const trimmed = text.trim();
  if (!trimmed) return [];

  // If text has bullet symbols (●, •, etc.)
  if (/[●•◦▪\u2022\u25CF]/.test(trimmed)) {
    return trimmed
      .split(/(?=[●•◦▪\u2022\u25CF])/)
      .map(cleanBulletText)
      .filter((s) => {
        if (!s) return false;
        const lower = s.toLowerCase();
        if (
          lower === "required skills:" ||
          lower === "preferred qualifications:" ||
          lower === "key responsibilities:"
        ) {
          return false;
        }
        return true;
      });
  }

  // If lines start with -, *, or numbers
  const lines = trimmed.split(/\r?\n+/);
  const result: string[] = [];
  let current = "";

  for (const line of lines) {
    const isNewBullet = /^\s*([●•◦▪*\-–—]|\d+[.)])\s+/.test(line);
    if (isNewBullet) {
      if (current) result.push(cleanBulletText(current));
      current = line;
    } else if (current) {
      current += " " + line;
    } else if (line.trim()) {
      current = line;
    }
  }
  if (current) result.push(cleanBulletText(current));

  if (result.length > 1) {
    return result.filter(Boolean);
  }

  // Fallback: split on sentences or lines, cleaning each
  return lines
    .flatMap((l) => l.split(/(?<=[.!?])\s+(?=[A-Z])/))
    .map(cleanBulletText)
    .filter(Boolean);
}

/**
 * Maps a raw RecruitPro job into the site's Job type so no UI changes are needed.
 */
function mapRecruitProJob(raw: RecruitProJob) {
  // Parse description bullets
  const descBullets = parseBulletPoints(raw.description);

  // Parse requirements bullets
  const reqBullets = parseBulletPoints(raw.requirements);

  // Parse superpowers & benefits bullets
  const superpowersBullets = parseBulletPoints(raw.superpowers);
  const benefitsBullets = parseBulletPoints(raw.benefits);

  // Prefer department from RecruitPro API if provided, otherwise derive from title keywords
  const titleLower = raw.title.toLowerCase();
  let department = raw.department?.trim() || "Engineering";
  if (!raw.department?.trim()) {
    if (titleLower.includes("design") || titleLower.includes("ui") || titleLower.includes("ux"))
      department = "Design";
    else if (titleLower.includes("sales") || titleLower.includes("business"))
      department = "Sales & Business";
    else if (titleLower.includes("data") || titleLower.includes("ai") || titleLower.includes("ml"))
      department = "Data & AI";
    else if (
      titleLower.includes("devops") ||
      titleLower.includes("cloud") ||
      titleLower.includes("sre")
    )
      department = "DevOps & Cloud";
    else if (
      titleLower.includes("manager") ||
      titleLower.includes("lead") ||
      titleLower.includes("senior") ||
      titleLower.includes("project")
    )
      department = "Management";
  }

  const ctcRange = raw.minCtc && raw.maxCtc ? `₹${raw.minCtc}L – ₹${raw.maxCtc}L` : "";

  return {
    // Core identity — use slug as ID so the URL is human-readable
    id: raw.slug || raw.id,
    title: raw.title.trim(),
    department,
    location: raw.location || "Bangalore, India",
    type: raw.employmentType || "Full-time",
    tags: raw.experience ? [raw.experience, department] : [department],

    // Detail page fields
    desc: raw.roleOverview || raw.description || "",
    roleOverviewTitle: "Role Overview",
    whatYoullDoTitle: "What You'll Do",
    whatYoullDo: descBullets,
    requirementsTitle: "Requirements",
    requirements: reqBullets,
    superpowersTitle: "Your Superpowers",
    superpowers:
      superpowersBullets.length > 0
        ? superpowersBullets
        : raw.experience
          ? [`${raw.experience} of relevant experience`]
          : [],
    benefitsTitle: "Benefits",
    benefits:
      benefitsBullets.length > 0
        ? benefitsBullets
        : [
            "Health Insurance",
            "Provident Fund + Performance Bonus",
            "Maternity + Paternity Leave",
            "Flexible work environment",
            ctcRange ? `CTC Range: ${ctcRange}` : "Competitive compensation",
          ].filter(Boolean),
    hiringTimelineTitle: "Hiring Timeline",
    hiringTimelineText:
      "Our typical hiring process takes 7–14 business days from the first interview to offer letter.",
    aboutTitle: "About Hutech Solutions",
    aboutText:
      "Hutech Solutions is a global software powerhouse at the forefront of the AI revolution. Across data, cloud, and engineering, we help enterprises innovate faster.",
  };
}

/**
 * Fetches all enabled jobs from the RecruitPro HR platform.
 * Falls back to matching Hutech jobs via /api/careers + /api/jobs/public
 * if the configured board ID returns empty.
 */
export async function getRecruitProJobs() {
  try {
    // Jobs shown on the site depend on RECRUIT_PRO_COMPANY_ID (see .env).
    const url = `${RECRUIT_PRO_API_URL}/api/jobs/board/${encodeURIComponent(RECRUIT_PRO_BOARD_ID)}`;

    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 0 },
    });

    if (res.ok) {
      const data = await res.json();
      const jobs: RecruitProJob[] = data?.jobs || [];
      const enabledJobs = jobs.filter((j) => j.enabled !== false);
      if (enabledJobs.length > 0) {
        return enabledJobs.map(mapRecruitProJob);
      }
    } else {
      console.warn("[RecruitPro] Board fetch failed:", res.status, "from URL:", url);
    }

    // Fallback: resolve Hutech's active jobs via /api/careers + /api/jobs/public
    // so stale board IDs in env config still render Hutech openings without client jobs.
    const [careersRes, publicRes] = await Promise.all([
      fetch(`${RECRUIT_PRO_API_URL}/api/careers`, {
        headers: { "Content-Type": "application/json" },
        next: { revalidate: 0 },
      }),
      fetch(`${RECRUIT_PRO_API_URL}/api/jobs/public`, {
        headers: { "Content-Type": "application/json" },
        next: { revalidate: 0 },
      }),
    ]);

    if (careersRes.ok && publicRes.ok) {
      const careersData = await careersRes.json();
      const publicData = await publicRes.json();
      const hutechJobIds = new Set<string>(
        ((careersData?.jobs || []) as Array<{ id?: string; companyName?: string }>)
          .filter((j) => j.id && (j.companyName || "").toLowerCase().includes("hutech"))
          .map((j) => j.id as string)
      );

      if (hutechJobIds.size > 0) {
        const publicJobs: RecruitProJob[] = publicData?.jobs || [];
        return publicJobs
          .filter((j) => j.enabled !== false && hutechJobIds.has(j.id))
          .map(mapRecruitProJob);
      }
    }

    return [];
  } catch (err) {
    console.warn("[RecruitPro] getRecruitProJobs error:", err, "- Returning empty array.");
    return [];
  }
}

/**
 * Finds a single job by slug or ID from the RecruitPro HR platform.
 * Returns null if not found or on error.
 */
export async function getRecruitProJobBySlug(slug: string) {
  try {
    const jobs = await getRecruitProJobs();
    return jobs.find((j: any) => j.id === slug) || null;
  } catch (err) {
    console.warn("[RecruitPro] getRecruitProJobBySlug error:", err);
    return null;
  }
}
