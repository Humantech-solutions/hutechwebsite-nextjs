"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { motion as Motion } from "framer-motion";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Meta } from "@/components/Meta";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { ServiceCategoryGroup, ServiceListItem } from "@/lib/wordpress";
import { renderTitle } from "@/lib/utils";

const SERVICE_CATEGORIES: ServiceCategoryGroup[] = [
  {
    category: "Services",
    items: [
      {
        title: "AI/ML Solutions",
        slug: "ai-ml",
        href: "/services/ai-ml",
        iconUrl: "",
        bannerUrl: "",
        tagline: "INTELLIGENCE REDEFINED",
        desc: "Autonomous systems, generative AI, and predictive analytics engineered for enterprise scale.",
        highlights: [
          "AI Strategy & Consulting",
          "Custom AI Application Development",
          "Generative AI & LLMs",
        ],
        stats: [
          { value: "50+", label: "Models Deployed" },
          { value: "95%", label: "Avg Accuracy" },
        ],
      },
      {
        title: "Cloud Transformation",
        slug: "cloud-transformation",
        href: "/services/cloud-transformation",
        iconUrl: "",
        bannerUrl: "",
        tagline: "CLOUD EXCELLENCE",
        desc: "Modernizing legacy applications and migrating mission-critical workloads to resilient cloud-native platforms.",
        highlights: [
          "Cloud Strategy & Consulting",
          "Cloud Migration Services",
          "Cloud-Native Architecture",
        ],
        stats: [
          { value: "50+", label: "Migrations" },
          { value: "40%", label: "Cost Savings" },
        ],
      },
      {
        title: "SRE & DevOps Services",
        slug: "devops",
        href: "/services/devops",
        iconUrl: "",
        bannerUrl: "",
        tagline: "DEVOPS EXCELLENCE",
        desc: "Automated CI/CD delivery pipelines, Infrastructure as Code, and site reliability engineering.",
        highlights: [
          "DevOps Consulting",
          "CI/CD Pipeline Automation",
          "Infrastructure as Code",
        ],
        stats: [
          { value: "600+", label: "Pipelines Built" },
          { value: "80%", label: "Faster Releases" },
        ],
      },
    ],
  },
];

function ServiceCard({
  item,
  itemIdx,
}: {
  item: ServiceListItem;
  itemIdx: number;
}) {
  const bannerImage = item.bannerUrl || item.iconUrl || "";
  const indexLabel = String(itemIdx + 1).padStart(2, "0");
  const stats = (item.stats || []).filter((s) => s.value || s.label).slice(0, 2);
  const highlights = (item.highlights || []).filter(Boolean).slice(0, 2);

  return (
    <Link href={item.href} className="group block h-full">
      <Motion.article
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: (itemIdx % 3) * 0.06 }}
        className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_6px_24px_rgba(0,26,61,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0171c1]/40 hover:shadow-[0_18px_40px_rgba(0,26,61,0.12)]"
      >
        {/* Compact Banner Image Header */}
        <div className="relative h-44 w-full overflow-hidden bg-[#001A3D]">
          {bannerImage ? (
            <ImageWithFallback
              src={bannerImage}
              alt={item.title}
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div
              className="h-full w-full opacity-90"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(1,113,193,0.45), transparent 55%), radial-gradient(circle at 85% 80%, rgba(249,157,28,0.28), transparent 50%), linear-gradient(135deg, #001A3D 0%, #002B5B 100%)",
              }}
            />
          )}

          {/* Subtle grid texture & gradient scrim */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00132B]/90 via-[#001A3D]/35 to-black/20" />

          {/* Top Bar inside Banner: Index + Tagline + Corner Arrow */}
          <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
            <div className="inline-flex max-w-[82%] items-center gap-1.5 rounded-full border border-white/15 bg-[#00132B]/70 px-2.5 py-0.5 backdrop-blur-md">
              <span className="text-[10px] font-bold tracking-widest text-[#F99D1C]">
                {indexLabel}
              </span>
              {item.tagline ? (
                <>
                  <span className="h-2.5 w-[1px] bg-white/25" />
                  <span className="truncate text-[9px] font-semibold tracking-[0.12em] text-white/90 uppercase">
                    {item.tagline}
                  </span>
                </>
              ) : null}
            </div>

            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#F99D1C] group-hover:bg-[#F99D1C] group-hover:text-[#001A3D]">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Bottom Floating Stat Chips inside Banner */}
          {stats.length > 0 && (
            <div className="absolute inset-x-3.5 bottom-3 flex flex-wrap gap-1.5">
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-baseline gap-1 rounded-md border border-white/15 bg-[#00132B]/75 px-2 py-0.5 backdrop-blur-md"
                >
                  <span className="text-[11px] font-bold text-[#F99D1C]">
                    {stat.value}
                  </span>
                  <span className="text-[9px] font-medium tracking-wide text-white/85">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accent Divider Strip */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-[#F99D1C] via-[#0171c1] to-[#001A3D] opacity-80" />

        {/* Compact Card Content Body */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="display-font line-clamp-2 text-lg font-bold leading-snug tracking-tight text-[#001A3D] transition-colors duration-300 group-hover:text-[#0171c1]">
            {item.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-gray-600">
            {item.desc}
          </p>

          {/* Compact Capability Pills */}
          {highlights.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-3.5">
              {highlights.map((cap, idx) => (
                <span
                  key={idx}
                  className="inline-flex max-w-full items-center gap-1 rounded-md border border-gray-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-gray-700"
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-[#0171c1]" />
                  <span className="truncate">{cap}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </Motion.article>
    </Link>
  );
}

export default function Services({
  pageTitle,
  pageDescription,
  serviceCategories,
  pageData,
}: {
  pageTitle?: string;
  pageDescription?: string;
  serviceCategories?: ServiceCategoryGroup[];
  pageData?: any;
}) {
  const categoriesToRender =
    serviceCategories && serviceCategories.length > 0
      ? serviceCategories
      : SERVICE_CATEGORIES;

  const totalServicesCount = categoriesToRender.reduce((acc, cat) => {
    const direct = cat.items?.length || 0;
    const sub = (cat.subcategories || []).reduce(
      (sAcc, sc) => sAcc + (sc.items?.length || 0),
      0
    );
    return acc + direct + sub;
  }, 0);

  const displayTitle =
    pageTitle || "Comprehensive Technology Services for |Complex Businesses.";
  const displayDescription =
    pageDescription ||
    "From strategic consulting to full-cycle development, we provide the technical edge needed to dominate your industry.";

  return (
    <div className="bg-white text-gray-900">
      <Meta
        title="Our Services | Hutech Solutions"
        description="Comprehensive technology services including governance, risk management, cybersecurity, cloud, and AI engineering solutions."
      />
      <Breadcrumbs variant="light" />

      {/* Modern Hero Banner */}
      <section className="relative overflow-hidden bg-[#001A3D] py-16 text-white sm:py-20 lg:py-24">
        {/* Architectural grid background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Ambient radial accents */}
        <div className="pointer-events-none absolute -top-32 left-1/4 h-[380px] w-[480px] rounded-full bg-[#0171c1]/25 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-[340px] w-[420px] rounded-full bg-[#F99D1C]/15 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-20">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="block h-[2px] w-7 bg-[#F99D1C]" />
                <span className="text-xs font-bold tracking-[0.22em] text-[#F99D1C] uppercase">
                  {pageData?.expertiseLabel || "Our Expertise"}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                <Layers className="h-3.5 w-3.5 text-[#F99D1C]" />
                {totalServicesCount}{" "}
                {totalServicesCount === 1 ? "Service Practice" : "Service Practices"}
              </span>
            </div>

            <h1 className="display-font text-3xl leading-[1.12] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {renderTitle(
                displayTitle,
                "text-white",
                "text-[#F99D1C]",
                "text-[#38bdf8]"
              )}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed font-normal text-gray-300 sm:text-lg">
              {displayDescription}
            </p>
          </Motion.div>
        </div>
      </section>

      {/* Services Cards Showcase */}
      <section className="relative bg-gradient-to-b from-[#F8FAFC] to-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-20">
          {categoriesToRender.map((cat) => (
            <div key={cat.category} className="mb-14 last:mb-0">
              {/* Subcategories (if present) */}
              {cat.subcategories && cat.subcategories.length > 0 && (
                <div className="space-y-12">
                  {cat.subcategories.map((subcat) => (
                    <div key={subcat.name}>
                      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200/80 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="h-1.5 w-8 rounded-full bg-[#F99D1C]" />
                          <h2 className="display-font text-lg font-bold tracking-tight text-[#001A3D] sm:text-xl">
                            {subcat.name}
                          </h2>
                        </div>
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0171c1]">
                          {subcat.items.length}{" "}
                          {subcat.items.length === 1 ? "Service" : "Services"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {subcat.items.map((item, itemIdx) => (
                          <ServiceCard
                            key={item.slug || item.title}
                            item={item}
                            itemIdx={itemIdx}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Direct Items under Category */}
              {cat.items && cat.items.length > 0 && (
                <div
                  className={
                    cat.subcategories && cat.subcategories.length > 0
                      ? "mt-12"
                      : ""
                  }
                >
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200/80 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="h-1.5 w-8 rounded-full bg-[#F99D1C]" />
                      <h2 className="display-font text-lg font-bold tracking-tight text-[#001A3D] sm:text-2xl">
                        {cat.category}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0171c1]">
                      <Sparkles className="h-3.5 w-3.5 text-[#F99D1C]" />
                      {cat.items.length}{" "}
                      {cat.items.length === 1 ? "Service" : "Services"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {cat.items.map((item, itemIdx) => (
                      <ServiceCard
                        key={item.slug || item.title}
                        item={item}
                        itemIdx={itemIdx}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Trust CTA Banner */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00132B] via-[#001A3D] to-[#002B5B] p-8 text-white shadow-2xl sm:p-12 lg:p-16">
            <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-[#0171c1]/25 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#F99D1C]/15 blur-[100px]" />

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-[2px] w-7 bg-[#F99D1C]" />
                  <span className="text-[11px] font-bold tracking-[0.22em] text-[#F99D1C] uppercase">
                    Partner With Hutech
                  </span>
                </div>
                <div className="display-font text-2xl leading-tight font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                  {pageData?.ctaTitle ? (
                    renderTitle(
                      pageData.ctaTitle,
                      "text-white",
                      "text-[#F99D1C]",
                      "text-[#38bdf8]"
                    )
                  ) : (
                    <>
                      Ready to engineer your next{" "}
                      <span className="text-[#F99D1C]">breakthrough?</span>
                    </>
                  )}
                </div>
              </div>

              <Link
                href={pageData?.ctaBtnLink || "/contact"}
                className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#F99D1C] px-8 py-4 text-xs font-bold tracking-wider text-[#001A3D] uppercase shadow-lg shadow-[#F99D1C]/25 transition-all duration-300 hover:bg-white hover:text-[#001A3D]"
              >
                <span>{pageData?.ctaBtnText || "Start a Project"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
