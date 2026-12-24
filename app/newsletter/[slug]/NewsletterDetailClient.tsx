"use client";

import { motion as Motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Calendar, ChevronRight, Download } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import type { NewsletterIssue } from "@/lib/newsletter";
import NewsletterCTA from "../NewsletterCTA";

export default function NewsletterDetailClient({
  issue,
  latest,
  subscribeText,
  subscribePoints,
}: {
  issue: NewsletterIssue;
  latest: NewsletterIssue[];
  subscribeText?: string;
  subscribePoints?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Breadcrumbs variant="light" />

      <article className="mx-auto w-full max-w-[1100px] px-6 py-12 lg:px-10">
        <Link
          href="/newsletter/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#001A3D] uppercase transition-colors hover:text-[#F99D1C]"
        >
          <ArrowLeft size={16} /> All Newsletters
        </Link>

        {/* Banner image with title box at bottom right */}
        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative bg-[#001A3D] md:min-h-[460px]"
        >
          {issue.image && (
            <img
              src={issue.image}
              alt=""
              className="aspect-video w-full object-cover md:absolute md:inset-0 md:aspect-auto md:h-full"
            />
          )}
          {/* Issue number and date at bottom left of image */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#001A3D]/90 px-8 py-4 text-sm font-bold text-white md:absolute md:bottom-0 md:left-0">
            <Calendar className="h-4 w-4 text-[#F99D1C]" />
            {issue.issueNumber && <span>Issue {issue.issueNumber} ·</span>}
            <span>{issue.date}</span>
            {issue.author && <span className="text-white/60">· {issue.author}</span>}
          </div>
          <div className="bg-[#001A3D]/90 p-8 text-white md:absolute md:right-0 md:bottom-0 md:w-[38%]">
            {issue.bannerLabel && (
              <p className="mb-2 text-xl font-medium text-[#F99D1C]">{issue.bannerLabel}</p>
            )}
            <h1 className="display-font text-3xl leading-tight font-bold">{issue.title}</h1>
          </div>
        </Motion.div>

        <div className="grid grid-cols-1 md:grid-cols-[62%_38%]">
          {/* Left: article */}
          <div className="py-8 md:pr-10">
            <div
              className="wp-content [&_h2]:display-font text-base leading-[1.8] text-gray-600 [&_a]:text-[#0171c1] [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#001A3D] [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#001A3D] [&_img]:h-auto [&_img]:max-w-full [&_li]:mb-2 [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-6 [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: issue.contentHtml }}
            />
          </div>

          {/* Right: summary, highlights, latest issues */}
          <aside className="space-y-8 bg-[#E8F3FB] p-8 text-[#001A3D]">
            {issue.summary && <p className="leading-relaxed font-medium">{issue.summary}</p>}

            {issue.highlights.length > 0 && (
              <ul className="list-disc space-y-2 pl-5 marker:text-[#F99D1C]">
                {issue.highlights.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}

            {issue.pdfUrl && (
              <a
                href={issue.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#0171c1] px-6 py-3 text-[11px] font-black tracking-widest text-white uppercase transition-colors hover:bg-[#001A3D]"
              >
                <Download size={14} /> Download PDF
              </a>
            )}

            {latest.length > 0 && (
              <div className="border-t border-[#001A3D]/15 pt-6">
                <h2 className="display-font mb-4 text-xl font-bold">Latest Issues</h2>
                <ul className="space-y-4">
                  {latest.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/newsletter/${item.slug}/`} className="group flex gap-2">
                        <ChevronRight size={18} className="mt-0.5 shrink-0 text-[#F99D1C]" />
                        <span>
                          <span className="block font-bold transition-colors group-hover:text-[#0171c1]">
                            {item.title}
                          </span>
                          <span className="text-xs font-bold tracking-widest text-gray-500 uppercase">
                            {item.issueNumber ? `Issue ${item.issueNumber} · ` : ""}
                            {item.date}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </article>

      <NewsletterCTA
        subscribeText={subscribeText}
        subscribePoints={subscribePoints}
        title={issue.ctaTitle}
        description={issue.ctaDescription}
        btnText={issue.ctaBtnText}
        btnUrl={issue.ctaBtnUrl}
      />
    </div>
  );
}
