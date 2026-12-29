"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { API_BASE_URL, isValidEmail } from "@/lib/api";

// Same subscription service as the Blogs page
export default function NewsletterSubscribe({ text, points }: { text: string; points?: string }) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus({ ok: false, message: "Please enter a valid email address." });
      return;
    }
    setIsSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/subscriptions/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), project: "hutech" }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to subscribe.");
      }
      (window as any).dataLayer?.push({ event: "newsletter_subscribe_submit" });
      setStatus({ ok: true, message: "Subscribed successfully!" });
      setEmail("");
    } catch (error) {
      setStatus({
        ok: false,
        message: error instanceof Error ? error.message : "Failed to subscribe. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 text-left">
      <p className="display-font text-lg leading-snug font-bold text-white md:text-xl">{text}</p>

      {status?.ok ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-3.5 text-sm font-medium text-emerald-300"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {status.message}
        </p>
      ) : (
        <form
          onSubmit={handleSubscribe}
          className="flex items-center rounded-full border border-white/20 bg-white/10 p-1 transition-all focus-within:border-[#F99D1C] focus-within:ring-2 focus-within:ring-[#F99D1C]/25"
        >
          <Mail className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="email"
            required
            aria-label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your work email..."
            className="w-full min-w-0 bg-transparent px-3 py-2 text-sm font-medium text-white placeholder-slate-400 focus:outline-none [&:-webkit-autofill]:[-webkit-text-fill-color:#fff] [&:-webkit-autofill]:[transition:background-color_9999s_ease-in-out_0s]"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F99D1C] px-6 text-xs font-bold tracking-wider text-[#001A3D] uppercase shadow-md transition-all hover:bg-white active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Subscribe"}
          </button>
        </form>
      )}

      {status && !status.ok && (
        <p role="status" className="text-sm text-red-300">
          {status.message}
        </p>
      )}

      {points && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/50">
          {/* One point per line in WordPress */}
          {points.split(/\r?\n/).map((point) => point.trim() && <li key={point}>✓ {point.trim()}</li>)}
        </ul>
      )}
    </div>
  );
}
