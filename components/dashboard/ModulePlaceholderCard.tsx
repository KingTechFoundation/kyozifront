import type { LucideIcon } from "lucide-react";

interface ModulePlaceholderCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  statusLabel?: string;
}

export function ModulePlaceholderCard({
  icon: Icon,
  title,
  description,
  statusLabel = "Upcoming Phase",
}: ModulePlaceholderCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-border-subtle bg-white p-5 shadow-[0_1px_4px_rgba(16,42,67,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-navy-50 text-navy-900"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5 text-emerald-600" />
        </span>
        <span className="rounded-full border border-border-subtle bg-surface-page px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
          {statusLabel}
        </span>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-navy-900 sm:text-[15px]">
        {title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
        {description}
      </p>
    </div>
  );
}
