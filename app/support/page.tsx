import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, LifeBuoy } from "lucide-react";

export const metadata: Metadata = {
  title: "Support",
  description:
    "Support information for Kyozzi Investment Ltd branch employees accessing the Loan Management Portal.",
};

const SUPPORT_TOPICS = [
  {
    icon: KeyRound,
    title: "Forgotten or Unissued PIN",
    description:
      "Five-digit employee PINs are issued and reset exclusively by your system administrator. Never share your PIN with colleagues.",
  },
  {
    icon: Lock,
    title: "Account Lockout or Branch Access",
    description:
      "If your account is temporarily locked or your assigned branch is unavailable, reach out to your branch supervisor for verification.",
  },
  {
    icon: LifeBuoy,
    title: "Technical Assistance",
    description:
      "If the portal displays a server availability message, check your network connection and retry shortly. Contact IT support if the issue persists.",
  },
] as const;

export default function SupportPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </Link>

      <div className="mt-6 rounded-2xl border border-border-subtle bg-white p-6 shadow-[0_2px_12px_rgba(16,42,67,0.04)] sm:p-8 lg:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
          Employee Support
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy-900 sm:text-3xl">
          Portal Access &amp; Assistance
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-[15px]">
          This support section provides guidance for authorised Kyozzi
          Investment Ltd staff. Official helpdesk contact details will be added
          here once confirmed by administration.
        </p>

        <div className="mt-8 space-y-4">
          {SUPPORT_TOPICS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-xl border border-border-subtle bg-surface-page p-4 sm:p-5"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-white text-navy-900"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5 text-emerald-600" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-navy-900 sm:text-[15px]">
                  {title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row">
          <Link
            href="/#workspace-access"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Return to Sign-In
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
          >
            Branch Contact Information
          </Link>
        </div>
      </div>
    </section>
  );
}
