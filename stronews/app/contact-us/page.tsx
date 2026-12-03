import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MessageSquareText, MapPin } from "lucide-react";
import ContactDetails from "@/components/legal/contact-details";
import { SITE_URL, SUPPORT_EMAIL, siteOrganization } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Email Stronews for reader support, editorial corrections, news tips, privacy requests, and advertising inquiries.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactUsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-9 sm:px-7 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 transition hover:text-emerald-900"
      >
        <ArrowLeft className="size-3.5" /> Back to Stronews
      </Link>

      <header className="mt-8 max-w-3xl border-b border-[#dedbd2] pb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-800">
          Get in touch with {siteOrganization.name}
        </p>
        <h1 className="font-editorial mt-3 text-4xl leading-[1.08] tracking-tight sm:text-5xl">
          Contact Our Newsroom
        </h1>
        <p className="mt-4 text-base leading-7 text-stone-600">
          We welcome reader questions, editorial tips, correction requests, and commercial
          enquiries.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-stone-500">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5 text-emerald-800" /> New Delhi, India
          </span>
          <span>•</span>
          <a
            href={SITE_URL}
            className="inline-flex items-center gap-1 text-emerald-800 underline decoration-emerald-300 underline-offset-4"
          >
            {SITE_URL.replace(/^https?:\/\//, "")} <ExternalLink className="size-3" />
          </a>
        </div>
      </header>

      <section aria-label="Support email" className="mt-9">
        <ContactDetails email={SUPPORT_EMAIL}>
          <p>For reader support, editorial tips, corrections, privacy requests, and advertising inquiries.</p>
        </ContactDetails>
      </section>

      {/* Guidelines */}
      <div className="mt-12 grid gap-8 border-t border-[#dedbd2] pt-10 lg:grid-cols-2">
        <section className="rounded-xl border border-[#dedbd2] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-800">
            <MessageSquareText className="size-5" />
            <h2 className="font-editorial text-2xl text-[#1f221f]">
              Corrections & Fact-Checking
            </h2>
          </div>
          <p className="mt-3 text-sm leading-7 text-[#555956]">
            We are dedicated to accuracy. When reporting an error, please include the exact article
            URL, the sentence or data point in question, supporting documentation, and your contact
            details so we can verify the claim.
          </p>
        </section>

        <section className="rounded-xl border border-[#dedbd2] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-800">
            <ExternalLink className="size-5" />
            <h2 className="font-editorial text-2xl text-[#1f221f]">
              Advertising & Commercial Policies
            </h2>
          </div>
          <p className="mt-3 text-sm leading-7 text-[#555956]">
            Email us about advertising and sponsorships. We keep commercial arrangements separate
            from editorial decisions.
          </p>
        </section>
      </div>
    </main>
  );
}
