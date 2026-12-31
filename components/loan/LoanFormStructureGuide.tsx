"use client";

import { useEffect, useState } from "react";
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Printer,
} from "lucide-react";

type FieldKind = "Text" | "Phone" | "Amount" | "Date" | "Choice" | "Signature" | "Confirm";

interface StructureField {
  label: string;
  kind: FieldKind;
  required?: boolean;
  wide?: boolean;
}

interface StructureBlock {
  index: string;
  title: string;
  note?: string;
  fields: StructureField[];
}

interface StructurePage {
  id: number;
  kicker: string;
  title: string;
  summary: string;
  blocks: StructureBlock[];
}

const PAGES: readonly StructurePage[] = [
  {
    id: 1,
    kicker: "Client particulars",
    title: "Personal data & loan request",
    summary:
      "Who the client is, where they live and trade, the amount requested, the penalty clause, and the first signature.",
    blocks: [
      {
        index: "01",
        title: "Personal data",
        fields: [
          { label: "Client type", kind: "Choice", required: true },
          { label: "Full names", kind: "Text", required: true },
          { label: "Contacts", kind: "Phone", required: true },
          { label: "Chairperson name", kind: "Text", required: true },
          { label: "Chairperson contacts", kind: "Phone", required: true },
          { label: "Place of residence", kind: "Text", required: true },
          { label: "Residence street", kind: "Text" },
          { label: "Residence nearby", kind: "Text" },
          { label: "Physical address", kind: "Text", wide: true },
          { label: "Business type", kind: "Text", required: true },
          { label: "Business location", kind: "Text", required: true },
          { label: "Business nearby", kind: "Text" },
          { label: "Next of kin", kind: "Text", required: true },
          { label: "Relationship", kind: "Text", required: true },
          { label: "Next of kin telephone", kind: "Phone", required: true },
        ],
      },
      {
        index: "02",
        title: "Details of loan applied for",
        fields: [
          { label: "Amount taken", kind: "Amount", required: true },
          { label: "Amount in words", kind: "Text", required: true, wide: true },
          { label: "Interest", kind: "Amount", required: true },
          { label: "Amount applied for", kind: "Amount", required: true },
          { label: "Daily repayment", kind: "Amount", required: true },
        ],
      },
      {
        index: "03",
        title: "Penalty",
        note: "The client acknowledges the penalty terms before the dates are set.",
        fields: [{ label: "Penalty acknowledged", kind: "Confirm", required: true, wide: true }],
      },
      {
        index: "04",
        title: "Dates & signature",
        fields: [
          { label: "Effective date", kind: "Date", required: true },
          { label: "Repayment date", kind: "Date", required: true },
          { label: "Client signature", kind: "Signature", required: true, wide: true },
        ],
      },
    ],
  },
  {
    id: 2,
    kicker: "Surety",
    title: "One guarantor & acceptance",
    summary:
      "A single guarantor declares surety, signs once, and the borrower accepts the loan. Extra guarantor slots are not part of this form.",
    blocks: [
      {
        index: "06",
        title: "Guarantor declaration",
        fields: [
          { label: "Guarantor name", kind: "Text", required: true },
          { label: "Resident of", kind: "Text", required: true },
          { label: "Zone", kind: "Text", required: true },
          { label: "Telephone", kind: "Phone", required: true },
          { label: "Working at", kind: "Text", required: true },
          { label: "Borrower known", kind: "Text", required: true },
          { label: "Recommended amount", kind: "Amount", required: true },
        ],
      },
      {
        index: "06b",
        title: "Guarantor signature card",
        note: "Only this one person stands surety. Name, phone, date, and signature are all required.",
        fields: [
          { label: "Name of guarantor", kind: "Text", required: true },
          { label: "Phone number", kind: "Phone", required: true },
          { label: "Date", kind: "Date", required: true },
          { label: "Signature or stamp", kind: "Signature", required: true, wide: true },
          { label: "Understanding confirmed by", kind: "Text", required: true },
          { label: "Consent evidence signature", kind: "Signature", required: true, wide: true },
        ],
      },
      {
        index: "07",
        title: "Acceptance",
        fields: [
          { label: "Borrower accepts the terms", kind: "Confirm", required: true, wide: true },
          { label: "Name of borrower", kind: "Text", required: true },
          { label: "Acceptance date", kind: "Date", required: true },
          { label: "Borrower signature", kind: "Signature", required: true, wide: true },
          { label: "Thumb print", kind: "Signature", wide: true },
        ],
      },
    ],
  },
  {
    id: 3,
    kicker: "Republic of Uganda",
    title: "Loan security agreement",
    summary:
      "The security the client pledges, plus borrower and witness signature blocks.",
    blocks: [
      {
        index: "A",
        title: "Security particulars",
        fields: [
          { label: "Agreement date", kind: "Date", required: true },
          { label: "Owner name", kind: "Text", required: true },
          { label: "Resident of", kind: "Text", required: true },
          { label: "Zone", kind: "Text", required: true },
          { label: "Telephone", kind: "Phone", required: true },
          { label: "Working at", kind: "Text" },
          { label: "Security item", kind: "Text", required: true, wide: true },
          { label: "Loan amount", kind: "Amount", required: true },
          { label: "Security consent", kind: "Confirm", required: true, wide: true },
        ],
      },
      {
        index: "B",
        title: "Borrower",
        fields: [
          { label: "Borrower name", kind: "Text", required: true },
          { label: "Borrower telephone", kind: "Phone", required: true },
          { label: "Borrower signature", kind: "Signature", required: true, wide: true },
        ],
      },
      {
        index: "C",
        title: "Witness",
        fields: [
          { label: "Witness name", kind: "Text", required: true },
          { label: "Witness telephone", kind: "Phone", required: true },
          { label: "Witness signature", kind: "Signature", required: true, wide: true },
        ],
      },
    ],
  },
  {
    id: 4,
    kicker: "The Republic of Uganda",
    title: "Loan agreement",
    summary:
      "Duration, principal, interest, and the total the client agrees to repay.",
    blocks: [
      {
        index: "D",
        title: "Agreement terms",
        fields: [
          { label: "Agreement date", kind: "Date", required: true },
          { label: "Borrower name", kind: "Text", required: true },
          { label: "Borrower address", kind: "Text", required: true, wide: true },
          { label: "Duration (months)", kind: "Text", required: true },
          { label: "Effective date", kind: "Date", required: true },
          { label: "Maturity date", kind: "Date", required: true },
          { label: "Principal", kind: "Amount", required: true },
          { label: "Interest", kind: "Amount", required: true },
          { label: "Total repayable", kind: "Amount", required: true },
          { label: "Agreement confirmed", kind: "Confirm", required: true, wide: true },
        ],
      },
    ],
  },
  {
    id: 5,
    kicker: "Internal sign-off",
    title: "Acknowledgement by staff",
    summary:
      "Field officers, cashier, and supervisor record the visit and disbursement. Nothing here is a client answer.",
    blocks: [
      {
        index: "E",
        title: "Field officers",
        fields: [
          { label: "Field officer 1 name", kind: "Text" },
          { label: "Field officer 1 signature", kind: "Signature", wide: true },
          { label: "Field officer 1 date", kind: "Date" },
          { label: "Field officer 2 name", kind: "Text" },
          { label: "Field officer 2 signature", kind: "Signature", wide: true },
          { label: "Field officer 2 date", kind: "Date" },
        ],
      },
      {
        index: "F",
        title: "Disbursement note",
        fields: [
          { label: "Disbursement amount", kind: "Amount" },
          { label: "Client name", kind: "Text" },
          { label: "Principal amount", kind: "Amount" },
          { label: "Interest amount", kind: "Amount" },
          { label: "Visit confirmed", kind: "Confirm", wide: true },
        ],
      },
      {
        index: "G",
        title: "Cashier & supervisor",
        fields: [
          { label: "Cashier name", kind: "Text" },
          { label: "Cashier signature", kind: "Signature", wide: true },
          { label: "Cashier date", kind: "Date" },
          { label: "Supervisor name", kind: "Text" },
          { label: "Supervisor signature", kind: "Signature", wide: true },
          { label: "Supervisor date", kind: "Date" },
        ],
      },
    ],
  },
];

const KIND_TONE: Record<FieldKind, string> = {
  Text: "bg-navy-50 text-navy-800",
  Phone: "bg-sky-50 text-sky-800",
  Amount: "bg-emerald-50 text-emerald-800",
  Date: "bg-amber-50 text-amber-800",
  Choice: "bg-violet-50 text-violet-800",
  Signature: "bg-rose-50 text-rose-800",
  Confirm: "bg-orange-50 text-orange-800",
};

function RuledField({ field }: { field: StructureField }) {
  return (
    <div className={field.wide ? "sm:col-span-2" : ""}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] font-medium text-navy-900">
          {field.label}
          {field.required ? (
            <span className="ml-1 text-rose-600" aria-label="required">
              *
            </span>
          ) : null}
        </p>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${KIND_TONE[field.kind]}`}
        >
          {field.kind}
        </span>
      </div>
      {field.kind === "Signature" ? (
        <div className="mt-2 h-14 rounded-lg border border-dashed border-navy-900/25 bg-[repeating-linear-gradient(180deg,transparent,transparent_13px,rgba(16,42,67,0.08)_14px)]" />
      ) : field.kind === "Confirm" ? (
        <div className="mt-2 flex items-center gap-2 text-xs text-text-muted">
          <span className="inline-block h-4 w-4 rounded border border-navy-900/30" />
          Tick when the clause has been read
        </div>
      ) : (
        <div className="mt-2 border-b border-dotted border-navy-900/35 pb-3" />
      )}
    </div>
  );
}

function FolioSheet({ page }: { page: StructurePage }) {
  return (
    <article className="relative overflow-hidden rounded-[22px] border border-[#d8c7a6] bg-[#fbf6ec] text-navy-900 shadow-[0_18px_40px_rgba(48,32,12,0.08)] print:break-before-page print:rounded-none print:border-0 print:bg-white print:shadow-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-[repeating-linear-gradient(180deg,#9a3412_0_10px,transparent_10px_18px)]"
      />
      <div className="pointer-events-none absolute right-6 top-8 rotate-[-8deg] select-none text-4xl font-black uppercase tracking-[0.2em] text-navy-900/5 print:hidden">
        Structure
      </div>

      <header className="border-b border-[#e4d5b8] px-6 py-5 pl-8 sm:px-8 sm:pl-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9a3412]">
              Kyozzi Investment Ltd · Page {page.id} of 5
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">
              {page.kicker}
            </p>
            <h3 className="mt-1 font-serif text-2xl tracking-[-0.02em] text-navy-950">
              {page.title}
            </h3>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-text-secondary">
            {page.summary}
          </p>
        </div>
      </header>

      <div className="space-y-6 px-6 py-6 pl-8 sm:px-8 sm:pl-10">
        {page.blocks.map((block) => (
          <section key={block.index}>
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c4a574] bg-white text-[11px] font-bold text-[#9a3412]">
                {block.index}
              </span>
              <h4 className="text-sm font-bold uppercase tracking-[0.06em]">
                {block.title}
              </h4>
            </div>
            {block.note ? (
              <p className="mb-3 text-xs leading-relaxed text-text-secondary">
                {block.note}
              </p>
            ) : null}
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {block.fields.map((field) => (
                <RuledField key={field.label} field={field} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="flex items-center justify-between border-t border-[#e4d5b8] px-6 py-3 pl-8 text-[11px] text-text-muted sm:px-8 sm:pl-10">
        <span>Blank structure · nothing is saved from this view</span>
        <span>Page {page.id} / 5</span>
      </footer>
    </article>
  );
}

export function LoanFormStructureGuide() {
  const [pageIndex, setPageIndex] = useState(0);
  const page = PAGES[pageIndex];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (event.key === "ArrowRight") {
        setPageIndex((current) => Math.min(PAGES.length - 1, current + 1));
      }
      if (event.key === "ArrowLeft") {
        setPageIndex((current) => Math.max(0, current - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-emerald-300">
            <BookOpenText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-navy-900">
              Form structure
            </h2>
            <p className="mt-0.5 max-w-xl text-sm text-text-secondary">
              Read the five-page loan form the way it is laid out, without
              opening a client file or typing an answer. One guarantor only.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-4 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print blank structure
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)] print:block">
        <nav
          aria-label="Form pages"
          className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible print:hidden"
        >
          {PAGES.map((item, index) => {
            const active = index === pageIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPageIndex(index)}
                aria-current={active ? "page" : undefined}
                className={`min-w-[180px] rounded-2xl border px-3.5 py-3 text-left transition-colors lg:min-w-0 ${
                  active
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-border-subtle bg-white text-navy-900 hover:bg-navy-50"
                }`}
              >
                <p
                  className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                    active ? "text-emerald-300" : "text-text-muted"
                  }`}
                >
                  Sheet {item.id}
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">
                  {item.title}
                </p>
              </button>
            );
          })}
        </nav>

        <div>
          <div className="mb-3 flex items-center justify-between print:hidden">
            <p className="text-xs text-text-muted">
              Arrow keys move between sheets
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPageIndex((current) => Math.max(0, current - 1))}
                disabled={pageIndex === 0}
                aria-label="Previous page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-strong bg-white text-navy-900 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPageIndex((current) => Math.min(PAGES.length - 1, current + 1))
                }
                disabled={pageIndex === PAGES.length - 1}
                aria-label="Next page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-strong bg-white text-navy-900 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="print:hidden">
            <FolioSheet page={page} />
          </div>
          <div className="hidden space-y-6 print:block">
            {PAGES.map((item) => (
              <FolioSheet key={item.id} page={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
