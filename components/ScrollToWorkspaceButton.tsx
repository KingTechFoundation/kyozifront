"use client";

import { ArrowRight } from "lucide-react";

export function ScrollToWorkspaceButton() {
  const handleClick = () => {
    const section = document.getElementById("workspace-access");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      const firstRadio = section.querySelector<HTMLButtonElement>(
        '[role="radio"]'
      );
      if (firstRadio) {
        window.setTimeout(() => {
          firstRadio.focus({ preventScroll: true });
        }, 450);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800 sm:w-auto"
    >
      <span>Access Your Workspace</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
