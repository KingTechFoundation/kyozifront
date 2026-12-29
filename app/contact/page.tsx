import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, Mail } from "lucide-react";
import { PORTAL_BRANCHES } from "@/types/auth";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Branch directory placeholder for Kyozzi Investment Ltd.",
};

export default function ContactPage() {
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
          Contact Directory
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy-900 sm:text-3xl">
          Branch Locations
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-[15px]">
          Kyozzi Investment Ltd currently operates the branches listed below.
          Verified phone numbers, physical addresses, and administrative email
          contacts can be populated here when finalised.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PORTAL_BRANCHES.map((branch) => (
            <div
              key={branch.id}
              className="rounded-xl border border-border-subtle bg-surface-page p-5"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-white text-navy-900"
                  aria-hidden="true"
                >
                  <Building2 className="h-5 w-5 text-emerald-600" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    {branch.name}
                  </h2>
                  <p className="text-xs font-medium text-text-muted">
                    Branch Code: {branch.code}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {branch.description}
              </p>
              <p className="mt-4 rounded-lg border border-dashed border-border-strong bg-white px-3 py-2 text-xs text-text-muted">
                Official branch contact details placeholder.
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-border-subtle bg-navy-50/70 p-4">
          <Mail
            className="mt-0.5 h-5 w-5 shrink-0 text-navy-800"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-navy-900">
              System Administrator Desk
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Internal administrator contact channels will be configured in
              alignment with branch onboarding.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
