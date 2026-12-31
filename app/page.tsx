import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { AuthEntrySection } from "@/components/AuthEntrySection";

function AuthEntryFallback() {
  return (
    <section
      id="workspace-access"
      className="scroll-mt-20"
      aria-label="Loading workspace sign-in"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div className="space-y-4 rounded-3xl border border-white/80 bg-white/70 p-6 backdrop-blur-xl">
          <div className="h-4 w-28 rounded bg-navy-100" />
          <div className="h-7 w-48 rounded bg-navy-100" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="h-20 w-full rounded-2xl border border-border-subtle bg-white/80" />
            <div className="h-20 w-full rounded-2xl border border-border-subtle bg-white/80" />
          </div>
        </div>
        <div className="rounded-3xl border border-white/80 bg-white/80 p-6 backdrop-blur-xl">
          <div className="h-4 w-28 rounded bg-navy-100" />
          <div className="mt-2 h-7 w-40 rounded bg-navy-100" />
          <div className="mt-6 h-[220px] w-full rounded-2xl bg-surface-page/70" />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Subtle ambient fintech backdrop for glassmorphism */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl sm:h-[420px] sm:w-[420px]" />
        <div className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-navy-900/10 blur-3xl sm:h-[440px] sm:w-[440px]" />
        <div className="portal-grid-bg absolute inset-0 opacity-60" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        {/* Compact, focused hero header */}
        <div className="mb-8 max-w-2xl sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-white/75 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-2xs backdrop-blur-md">
            <ShieldCheck
              className="h-3.5 w-3.5 text-emerald-600"
              aria-hidden="true"
            />
            <span>Secure Employee Access</span>
          </div>

          <h1 className="mt-3.5 text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-navy-900 sm:text-4xl">
            Smarter Loan Management. Simpler Processes.
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary sm:text-base">
            Select your designated branch and enter your five-digit employee PIN
            to access your Kyozzi Investment Ltd workspace.
          </p>
        </div>

        {/* Branch Selection + 5-Digit PIN Login */}
        <Suspense fallback={<AuthEntryFallback />}>
          <AuthEntrySection />
        </Suspense>
      </div>
    </div>
  );
}
