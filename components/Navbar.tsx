"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, Lock, LogOut } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPathForRole } from "@/types/auth";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, isAuthenticated, signOut } = useAuth();

  const dashboardHref = session
    ? getDashboardPathForRole(session.employee.role)
    : "/dashboard";

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  const handleGetStarted = () => {
    if (pathname === "/") {
      const section = document.getElementById("workspace-access");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        const firstRadio =
          section.querySelector<HTMLButtonElement>('[role="radio"]');
        if (firstRadio) {
          window.setTimeout(() => {
            firstRadio.focus({ preventScroll: true });
          }, 350);
        }
        return;
      }
    }
    router.push("/#workspace-access");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[70px] sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 transition-opacity hover:opacity-90 sm:gap-3"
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

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50/80 px-3 py-1.5 text-xs font-medium text-emerald-700 backdrop-blur-sm sm:inline-flex">
            <Lock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Secure Portal</span>
          </div>

          {isAuthenticated ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-navy-900 px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-navy-800 sm:gap-2 sm:px-4 sm:text-sm"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span className="hidden min-[380px]:inline">Workspace</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 shadow-xs transition-colors hover:bg-navy-50 sm:px-4 sm:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleGetStarted}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-navy-900 px-4 text-xs font-semibold text-white shadow-xs transition-all hover:bg-navy-800 active:scale-[0.99] sm:h-10 sm:px-5 sm:text-sm"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
