"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, Menu, X, LayoutDashboard } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPathForRole } from "@/types/auth";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/support", label: "Support" },
  { href: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { session, isAuthenticated } = useAuth();
  const dashboardHref = session
    ? getDashboardPathForRole(session.employee.role)
    : "/dashboard";
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === pathname;

  // Close mobile menu on Escape key.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-white/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 rounded-lg py-1 pr-2 transition-opacity hover:opacity-90"
          aria-label="Kyozzi Investment Ltd — Loan Management Portal home"
        >
          <BrandMark className="h-9 w-9 sm:h-10 sm:w-10" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold leading-tight tracking-[-0.01em] text-navy-900 sm:text-[15px]">
              Kyozzi Investment Ltd
            </span>
            <span className="truncate text-[11px] font-medium leading-tight tracking-[0.02em] text-text-muted sm:text-xs">
              Loan Management Portal
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActiveLink(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy-50 text-navy-900"
                    : "text-text-secondary hover:bg-navy-50/70 hover:text-navy-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div
            className="mx-2.5 h-5 w-px bg-border-subtle"
            aria-hidden="true"
          />

          {isAuthenticated ? (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>Workspace</span>
            </Link>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              <Lock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Secure Access</span>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() =>
            setOpenMenuPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-white text-navy-900 transition-colors hover:bg-navy-50 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-border-subtle bg-white md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6"
          >
            {NAV_LINKS.map((link) => {
              const active = isActiveLink(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenMenuPath(null)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-navy-50 text-navy-900"
                      : "text-text-secondary hover:bg-navy-50/70 hover:text-navy-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-2 border-t border-border-subtle" />

            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                onClick={() => setOpenMenuPath(null)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>Open Workspace</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-600/20 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700">
                <Lock className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>Secure Employee Access Portal</span>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
