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
        className={`group relative flex w-full items-start gap-4 rounded-xl border p-5 text-left transition-all duration-150 ${
          selected
            ? "border-emerald-600 bg-emerald-50/75 shadow-[0_2px_12px_rgba(22,134,91,0.10)] ring-1 ring-emerald-600/20"
            : "border-border-subtle bg-white shadow-[0_1px_4px_rgba(16,42,67,0.03)] hover:border-border-strong hover:bg-navy-50/40"
        }`}
      >
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            selected
              ? "border-emerald-600/25 bg-emerald-600 text-white"
              : "border-border-subtle bg-navy-50 text-navy-800 group-hover:border-navy-600/20 group-hover:text-navy-900"
          }`}
          aria-hidden="true"
        >
          <Building2 className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1 pr-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold tracking-[-0.01em] text-navy-900">
              {branch.name}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                selected
                  ? "bg-emerald-600/15 text-emerald-700"
                  : "bg-navy-50 text-text-muted"
              }`}
            >
              {branch.code}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            {branch.description}
          </p>
        </div>

        {/* Selection indicator */}
        <span
          className={`absolute right-4 top-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-border-strong bg-white group-hover:border-navy-700"
          }`}
          aria-hidden="true"
        >
          {selected && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
        </span>
      </button>
    );
  }
);
