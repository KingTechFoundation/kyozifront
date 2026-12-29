import {
  Building2,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldCheck,
} from "lucide-react";

/**
 * Minimal, CSS-based architectural preview representing secure digital loan
 * documentation and branch verification workflows. Intentionally contains no
 * fabricated financial statistics, currency figures, or placeholder client names.
 */
export function HeroPortalPreview() {
  return (
    <div
      className="relative mx-auto w-full max-w-[440px] lg:ml-auto lg:mr-0"
      aria-hidden="true"
    >
      {/* Subtle architectural frame */}
      <div className="portal-grid-bg rounded-2xl border border-border-subtle bg-white/70 p-4 shadow-[0_8px_30px_rgba(16,42,67,0.06)] sm:p-5">
        {/* Main portal card */}
        <div className="overflow-hidden rounded-xl border border-border-subtle bg-white shadow-[0_2px_12px_rgba(16,42,67,0.05)]">
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-border-subtle bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold tracking-wide">
                Employee Portal Preview
              </span>
            </div>
            <div className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/90">
              <Lock className="h-2.5 w-2.5" />
              <span>Encrypted</span>
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            {/* Active workflow stages */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Loan Documentation Flow
              </p>
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-emerald-600/20 bg-emerald-50/70 px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <div>
                      <p className="text-xs font-semibold text-navy-900">
                        Branch &amp; Staff Verification
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Role-scoped access check
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-page px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <FileCheck2 className="h-4 w-4 text-navy-700" />
                    <div>
                      <p className="text-xs font-semibold text-navy-900">
                        Structured Digital Records
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Centralised file management
                      </p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-navy-600/40" />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-page px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="h-4 w-4 text-navy-700" />
                    <div>
                      <p className="text-xs font-semibold text-navy-900">
                        Branch Operations Ready
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Natete &amp; Yesu Amala
                      </p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-navy-600/40" />
                </div>
              </div>
            </div>

            {/* Subtle structural record skeleton bars */}
            <div className="rounded-lg border border-border-subtle bg-surface-page/70 p-3">
              <div className="flex items-center justify-between">
                <span className="h-2 w-24 rounded-full bg-navy-900/15" />
                <span className="rounded-full bg-navy-100 px-2 py-0.5 text-[10px] font-medium text-navy-800">
                  Server Verified
                </span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="h-2 w-full rounded-full bg-navy-900/10" />
                <div className="h-2 w-5/6 rounded-full bg-navy-900/10" />
                <div className="h-2 w-2/3 rounded-full bg-emerald-600/20" />
              </div>
            </div>
          </div>
        </div>

        {/* Lower subtle status strip */}
        <div className="mt-3 flex items-center justify-between rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy-50 text-navy-900">
              <Lock className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-medium text-navy-900">
              Five-Digit PIN Authentication
            </span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700">
            Protected
          </span>
        </div>
      </div>
    </div>
  );
}
