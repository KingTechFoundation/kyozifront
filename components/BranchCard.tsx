"use client";

import { forwardRef, type KeyboardEvent } from "react";
import { Building2, Check } from "lucide-react";
import type { Branch } from "@/types/auth";

interface BranchCardProps {
  branch: Branch;
  selected: boolean;
  onSelect: (branch: Branch) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  tabIndex: number;
}

export const BranchCard = forwardRef<HTMLButtonElement, BranchCardProps>(
  function BranchCard({ branch, selected, onSelect, onKeyDown, tabIndex }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={selected}
        tabIndex={tabIndex}
        onClick={() => onSelect(branch)}
        onKeyDown={onKeyDown}
        className={`group relative flex min-h-[76px] w-full items-start gap-3.5 rounded-2xl border p-4 text-left backdrop-blur-md transition-all duration-150 sm:gap-4 sm:p-5 ${
          selected
            ? "border-emerald-600/80 bg-emerald-50/85 shadow-[0_8px_24px_rgba(22,134,91,0.12)] ring-1 ring-emerald-600/25"
            : "border-white/80 bg-white/75 shadow-[0_4px_18px_rgba(16,42,67,0.05)] hover:border-navy-700/25 hover:bg-white/95 active:scale-[0.995]"
        }`}
      >
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            selected
              ? "border-emerald-600/25 bg-emerald-600 text-white shadow-xs"
              : "border-border-subtle bg-navy-50/90 text-navy-800 group-hover:border-navy-600/20 group-hover:text-navy-900"
          }`}
          aria-hidden="true"
        >
          <Building2 className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1 pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold tracking-[-0.01em] text-navy-900">
              {branch.name}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                selected
                  ? "bg-emerald-600/15 text-emerald-700"
                  : "bg-navy-100/80 text-text-muted"
              }`}
            >
              {branch.code}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary sm:text-sm">
            {branch.description}
          </p>
        </div>

        {/* Selection indicator */}
        <span
          className={`absolute right-4 top-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-border-strong bg-white/90 group-hover:border-navy-700"
          }`}
          aria-hidden="true"
        >
          {selected && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
        </span>
      </button>
    );
  }
);
