import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, FileText, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Overview of the Kyozzi Investment Ltd internal Loan Management Portal.",
};

export default function AboutPage() {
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
          About the Portal
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy-900 sm:text-3xl">
          Kyozzi Investment Ltd
        </h1>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">
          Kyozzi Investment Ltd is committed to delivering organised, efficient
          and reliable financial service operations through improved digital
          processes.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-[15px]">
          This internal Loan Management Portal is designed for authorised branch
          staff, loan officers, and system administrators to support structured
          loan documentation and consistent branch operations.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-navy-900">
              Authorised Access
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Access is restricted to employees verified with a unique
              five-digit PIN and designated branch.
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
            <FileText className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-navy-900">
              Digital Records
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Built to centralise client loan documentation and support clear
              review workflows in future phases.
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
            <Building2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-navy-900">
              Two Active Branches
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Prepared for branch operations across Natete Branch and Yesu Amala
              Branch.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-border-subtle pt-6">
          <Link
            href="/#workspace-access"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Go to Employee Sign-In
          </Link>
        </div>
      </div>
    </section>
  );
}
