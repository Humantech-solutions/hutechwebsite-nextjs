"use client";

import { motion as Motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { renderTitle } from "@/lib/utils";
import type { NewsletterIssue, NewsletterPageData } from "@/lib/newsletter";
import NewsletterCTA from "./NewsletterCTA";

export default function NewsletterClient({
  page,
  issues,
}: {
  page: NewsletterPageData | null;
  issues: NewsletterIssue[];
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Breadcrumbs variant="light" />

      <section className="relative flex h-[450px] items-center overflow-hidden bg-[#001A3D] text-white">
        {page?.heroBgImage && (
          <div className="absolute inset-0 z-0">
            <img src={page.heroBgImage} alt="" className="h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#001A3D] via-[#001A3D]/80 to-transparent"></div>
          </div>
        )}
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 text-left lg:px-20">
          <Motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            {page?.heroTagline && (
              <div className="mb-6 flex items-center gap-3">
                <span className="h-[1px] w-12 bg-[#F99D1C]"></span>
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#F99D1C] uppercase">
                  {page.heroTagline}
                </span>
              </div>
            )}
            <h1 className="display-font mb-8 text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-[1.05] lg:text-6xl">
              {renderTitle(
                page?.heroTitle || page?.title || "Newsletter",
                "text-white",
                "text-[#F99D1C]"
              )}
            </h1>
            {page?.heroDescription && (
              <p className="max-w-2xl text-lg leading-relaxed font-medium text-gray-300 md:text-xl">
                {page.heroDescription}
              </p>
            )}
          </Motion.div>
        </div>
      </section>

      <section className="bg-[#F7F7F7] py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-20">
          {page?.listHeading && (
            <h2 className="display-font mb-12 text-3xl font-bold text-[#001A3D] md:text-4xl">
              {page.listHeading}
            </h2>
          )}
          {issues.length === 0 && (
            <p className="text-lg font-medium text-gray-500">{page?.emptyMessage}</p>
          )}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {issues.map((issue) => (
              <Link
                key={issue.slug}
                href={`/newsletter/${issue.slug}/`}
                className="group flex flex-col overflow-hidden rounded-[15px] bg-white transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] md:rounded-3xl"
              >
                {issue.image && (
                  <img src={issue.image} alt="" className="aspect-video w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col gap-4 p-8">
                  <span className="text-xs font-bold tracking-[0.15em] text-[#F99D1C] uppercase">
                    {issue.issueNumber ? `Issue ${issue.issueNumber} · ` : ""}
                    {issue.date}
                  </span>
                  <h3 className="display-font text-2xl leading-tight font-light text-[#001A3D] transition-colors group-hover:text-[#F99D1C]">
                    {issue.title}
                  </h3>
                  {issue.summary && (
                    <p className="text-[15px] leading-relaxed font-medium text-gray-500">
                      {issue.summary}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-2 pt-2 text-xs font-bold tracking-widest text-[#001A3D] uppercase">
                    Read Issue <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <NewsletterCTA
        subscribeText={page?.subscribeText}
        subscribePoints={page?.subscribePoints}
        title={page?.ctaTitle}
        description={page?.ctaDescription}
        btnText={page?.ctaBtnText}
        btnUrl={page?.ctaBtnUrl}
      />
    </div>
  );
}
