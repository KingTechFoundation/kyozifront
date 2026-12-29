import Link from "next/link";
import { cacheLife } from "next/cache";
import { ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/support", label: "Support" },
  { href: "/contact", label: "Contact" },
] as const;

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-border-subtle bg-white print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-9 w-9" />
              <div>
                <p className="text-sm font-semibold leading-tight text-navy-900">
                  Kyozzi Investment Ltd
                </p>
                <p className="text-xs font-medium text-text-muted">
                  Loan Management Portal
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">
              An internal digital portal designed to support organised loan
              application processing and branch operations for authorised staff.
            </p>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-navy-900">
              Quick Links
            </h2>
            <ul className="mt-3 space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-secondary transition-colors hover:text-navy-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support placeholder */}
          <div className="sm:col-span-2 lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-navy-900">
              Employee Support
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              For PIN resets, branch access changes, or technical assistance,
              please contact your branch supervisor or the Kyozzi Investment Ltd
              system administrator.
            </p>
            <Link
              href="/support"
              className="mt-3 inline-flex text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-600"
            >
              Visit support page
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-text-muted">
            &copy; {currentYear} Kyozzi Investment Ltd. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-text-muted">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>
              Internal use only. Access is restricted to authorised employees.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
