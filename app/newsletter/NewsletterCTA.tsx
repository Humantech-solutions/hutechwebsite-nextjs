"use client";

import Link from "next/link";
import NewsletterSubscribe from "./NewsletterSubscribe";

interface NewsletterCTAProps {
  subscribeText?: string;
  subscribePoints?: string;
  title?: string;
  description?: string;
  btnText?: string;
  btnUrl?: string;
}

export default function NewsletterCTA({
  subscribeText,
  subscribePoints,
  title,
  description,
  btnText,
  btnUrl,
}: NewsletterCTAProps) {
  if (!title && !subscribeText) return null;

  return (
    <section className="py-24">
      <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[15px] bg-[#001A3D] p-6 md:rounded-3xl md:p-12">
          <div className="absolute top-0 right-0 -mt-32 -mr-32 h-64 w-64 rounded-full bg-[#0171c1]/30 blur-[100px]"></div>
          <div
            className={`relative z-10 grid items-center gap-10 ${
              title && subscribeText ? "lg:grid-cols-2" : "mx-auto max-w-xl text-center"
            }`}
          >
            {/* Left: call to action */}
            {title && (
              <div>
                <h2 className="display-font text-2xl leading-tight font-bold text-white md:text-3xl">
                  {title}
                </h2>
                {description && (
                  <p className="mt-3 leading-relaxed font-medium text-white/60">{description}</p>
                )}
                {btnText && btnUrl && (
                  <Link
                    href={btnUrl}
                    className="mt-7 inline-flex rounded-full border border-white/30 px-8 py-3.5 text-[11px] font-black tracking-widest text-white uppercase transition-colors hover:bg-white hover:text-[#001A3D]"
                  >
                    {btnText}
                  </Link>
                )}
              </div>
            )}

            {/* Right: subscribe card */}
            {subscribeText && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 md:p-8">
                <NewsletterSubscribe text={subscribeText} points={subscribePoints} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
