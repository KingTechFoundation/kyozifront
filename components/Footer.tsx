import { cacheLife } from "next/cache";
import { ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-white/60 bg-white/70 backdrop-blur-xl print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-7 w-7" />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold text-navy-900">
              Kyozzi Investment Ltd
            </span>
            <span className="text-text-muted" aria-hidden="true">
              ·
            </span>
            <span className="text-text-secondary">
              &copy; {currentYear} All rights reserved
            </span>
          </div>
        </div>

        <p className="inline-flex items-center gap-1.5 text-text-muted">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>Internal portal · Authorised branch staff only</span>
        </p>
      </div>
    </footer>
  );
}
