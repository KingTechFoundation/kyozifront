import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-16 sm:px-6">
      <div className="w-full rounded-2xl border border-border-subtle bg-white p-8 text-center shadow-[0_4px_20px_rgba(16,42,67,0.05)] sm:p-10">
        <span
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-900"
          aria-hidden="true"
        >
          <Compass className="h-6 w-6" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy-900 sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
          The page you are looking for does not exist or may have been moved.
          Use the links below to return to the Kyozzi Investment Ltd portal.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/support"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </section>
  );
}
