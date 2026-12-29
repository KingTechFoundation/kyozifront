import { Suspense } from "react";
import Link from "next/link";
import {
  Building2,
  FileText,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { HeroPortalPreview } from "@/components/HeroPortalPreview";
import { AuthEntrySection } from "@/components/AuthEntrySection";
import { ScrollToWorkspaceButton } from "@/components/ScrollToWorkspaceButton";

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Secure Employee Access",
    description:
      "Protected five-digit PIN authentication with server-side verification for authorised staff.",
  },
  {
    icon: FileText,
    title: "Centralised Loan Documentation",
    description:
      "Structured digital records designed to keep branch loan files organised and accessible.",
  },
  {
    icon: Building2,
    title: "Efficient Branch Operations",
    description:
      "Dedicated entry points tailored for Natete and Yesu Amala branch workflows.",
  },
] as const;

function AuthEntryFallback() {
  return (
    <section
      id="workspace-access"
      className="py-14 sm:py-16 lg:py-20"
      aria-label="Loading workspace sign-in"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-24 rounded bg-navy-100" />
            <div className="h-8 w-56 rounded bg-navy-100" />
            <div className="h-24 w-full rounded-xl border border-border-subtle bg-white" />
            <div className="h-24 w-full rounded-xl border border-border-subtle bg-white" />
          </div>
          <div className="lg:col-span-6 lg:max-w-[460px] lg:justify-self-end lg:w-full">
            <div className="h-4 w-24 rounded bg-navy-100 mb-3" />
            <div className="h-[420px] w-full rounded-2xl border border-border-subtle bg-white" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero left column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Secure Employee Access</span>
              </div>

              <h1 className="mt-5 max-w-xl text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-navy-900 sm:text-4xl lg:text-[44px]">
                Smarter Loan Management. Simpler Processes.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-text-secondary sm:text-[17px]">
                Welcome to Kyozzi Investment Ltd&apos;s digital loan management
                portal. A secure and efficient platform designed to simplify
                loan application processing, documentation and branch
                operations.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ScrollToWorkspaceButton />
                <Link
                  href="/about"
                  className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50 sm:w-auto"
                >
                  Learn About This Portal
                </Link>
              </div>

              <p className="mt-5 inline-flex items-start gap-2 text-xs leading-relaxed text-text-muted">
                <Lock
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-700"
                  aria-hidden="true"
                />
                <span>
                  Authorised personnel only. Select your branch and verify your
                  five-digit employee PIN below to begin.
                </span>
              </p>
            </div>

            {/* Hero right column */}
            <div className="lg:col-span-5">
              <HeroPortalPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Security & Trust Strip */}
      <section
        aria-label="Portal highlights"
        className="border-b border-border-subtle bg-navy-50/70"
      >
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {TRUST_ITEMS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-3.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-white text-navy-900 shadow-2xs"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5 text-emerald-600" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">
                    {title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Branch Selection & Employee PIN Login */}
      <Suspense fallback={<AuthEntryFallback />}>
        <AuthEntrySection />
      </Suspense>

      {/* Compact Company Information Section */}
      <section
        aria-labelledby="company-statement-heading"
        className="border-t border-border-subtle bg-white"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-col gap-6 rounded-2xl border border-border-subtle bg-navy-900 px-6 py-8 text-white sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
            <div className="max-w-2xl">
              <p
                id="company-statement-heading"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-400"
              >
                Kyozzi Investment Ltd
              </p>
              <p className="mt-2.5 text-lg font-medium leading-relaxed text-white sm:text-xl">
                Kyozzi Investment Ltd is committed to delivering organised,
                efficient and reliable financial service operations through
                improved digital processes.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
              <Link
                href="/about"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
              >
                About Us
              </Link>
              <Link
                href="/support"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Get Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
