"use client";

import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Printer,
  RotateCcw,
  Send,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import type { Branch } from "@/types/auth";
import type {
  LoanApplicationPage1Data,
  LoanApplicationPage2Data,
  LoanApplicationPage3Data,
  LoanApplicationPage4Data,
  LoanApplicationPage5Data,
  LoanApplicationSummary,
} from "@/types/loanApplication";

interface LoanApplicationDocumentPreviewProps {
  branch: Branch | null;
  page1: LoanApplicationPage1Data;
  page2: LoanApplicationPage2Data;
  page3: LoanApplicationPage3Data;
  page4: LoanApplicationPage4Data;
  page5: LoanApplicationPage5Data;
  onEditPage?: (pageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onReset?: () => void;
  onSubmit?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  submitError?: string | null;
  submittedRecord?: LoanApplicationSummary | null;
  hideToolbar?: boolean;
}

function InlineValue({
  value,
  minWidth = "min-w-[80px]",
}: {
  value: string;
  minWidth?: string;
}) {
  return (
    <span
      className={`inline-block border-b border-navy-900/50 px-1.5 font-semibold text-navy-900 ${minWidth}`}
    >
      {value || "\u00A0"}
    </span>
  );
}

function SignatureSlot({
  src,
  alt,
  heightClass = "h-16",
  emptyLabel = "Not signed yet",
}: {
  src: string;
  alt: string;
  heightClass?: string;
  emptyLabel?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex ${heightClass} w-full max-w-[260px] items-end border-b border-dotted border-navy-700/70 pb-1 text-xs italic text-text-muted`}
      >
        {emptyLabel}
      </div>
    );
  }

  return (
    <div
      className={`flex ${heightClass} w-full max-w-[260px] items-center border-b border-navy-900/40 pb-1`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

function PageFooterLabel({ pageNum }: { pageNum: number }) {
  return (
    <div className="mt-8 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] text-text-muted">
      <span>Kyozzi Investment Limited — Loan Application Record</span>
      <span className="font-medium">Page {pageNum} of 5</span>
    </div>
  );
}

export function LoanApplicationDocumentPreview({
  branch,
  page1,
  page2,
  page3,
  page4,
  page5,
  onEditPage,
  onReset,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Submit Application",
  submitError = null,
  submittedRecord = null,
  hideToolbar = false,
}: LoanApplicationDocumentPreviewProps) {
  return (
    <div className="space-y-6 bg-surface-page p-4 sm:p-6 print:bg-white print:p-0">
      {/* Top Preview Action Toolbar (hidden when printing) */}
      {!hideToolbar && (
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-600/25 bg-emerald-50 p-4 print:hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-semibold text-navy-900">
                  {submittedRecord
                    ? `Submitted — Reference ${submittedRecord.referenceCode}`
                    : "Complete Document Preview (Pages 1–5)"}
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
                  {submittedRecord
                    ? "This loan application has been saved and sent to the Boss dashboard for review and approval."
                    : "One continuous record exactly as completed, with every signature placed in its original section."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border-strong bg-white px-4 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Download Form (PDF)</span>
              </button>

              {onSubmit && !submittedRecord && (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={isSubmitting}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Submitting…</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitLabel}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 sm:text-sm"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          {(onEditPage || onReset) && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-600/15 pt-3">
              <div className="flex flex-wrap gap-2">
                {onEditPage &&
                  !submittedRecord &&
                  ([1, 2, 3, 4, 5] as const).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onEditPage(num)}
                      disabled={isSubmitting}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit Page {num}</span>
                    </button>
                  ))}
              </div>

              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  disabled={isSubmitting}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start New Application</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* ONE CONTINUOUS DOCUMENT: PAGE 1 -> PAGE 5                         */}
      {/* ================================================================= */}
      <article className="mx-auto overflow-hidden rounded-xl border border-border-strong bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
        {/* ======================== PAGE 1 ======================== */}
        <section className="p-6 sm:p-10 print:p-2">
          <header className="flex flex-col gap-3 border-b-2 border-navy-900 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <BrandMark className="h-12 w-12" />
              <div>
                <h2 className="text-lg font-extrabold tracking-wide text-navy-900 sm:text-xl">
                  KYOZZI INVESTMENT LIMITED
                </h2>
                <p className="text-sm font-bold tracking-[0.06em] text-navy-900 underline underline-offset-4">
                  LOAN APPLICATION FORM
                </p>
              </div>
            </div>
            {branch && (
              <div className="text-left text-xs text-text-secondary sm:text-right">
                <p className="font-semibold text-navy-900">{branch.name}</p>
                <p>Branch Code: {branch.code}</p>
              </div>
            )}
          </header>

          {/* 1. PERSONAL DATA */}
          <div className="mt-6">
            <h3 className="text-sm font-bold uppercase tracking-[0.03em] text-navy-900">
              1. Personal Data
            </h3>

            <table className="mt-2.5 w-full border-collapse border border-navy-900/50 text-xs sm:text-sm">
              <tbody>
                <tr>
                  <td colSpan={2} className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Full Names:{" "}
                    </span>
                    <span>{page1.fullNames}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Client Type:{" "}
                    </span>
                    <span className="uppercase">
                      {page1.clientType === "old" ? "Old Client" : "New Client"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td colSpan={3} className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Contacts:{" "}
                    </span>
                    <span>{page1.contacts}</span>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Names of the Chairperson (Residence):{" "}
                    </span>
                    <span>{page1.chairpersonName}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Contacts:{" "}
                    </span>
                    <span>{page1.chairpersonContacts}</span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Place of Residence:{" "}
                    </span>
                    <span>{page1.placeOfResidence}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Street:{" "}
                    </span>
                    <span>{page1.residenceStreet || "—"}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Nearby:{" "}
                    </span>
                    <span>{page1.residenceNearby || "—"}</span>
                  </td>
                </tr>
                <tr>
                  <td colSpan={3} className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Physical Address:{" "}
                    </span>
                    <span>{page1.physicalAddress}</span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Business type:{" "}
                    </span>
                    <span>{page1.businessType}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Location:{" "}
                    </span>
                    <span>{page1.businessLocation}</span>
                  </td>
                  <td className="border border-navy-900/40 px-3 py-2">
                    <span className="font-semibold text-navy-900">
                      Nearby:{" "}
                    </span>
                    <span>{page1.businessNearby || "—"}</span>
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3 sm:text-sm">
              <p>
                <span className="font-semibold text-navy-900">
                  Next of kin:{" "}
                </span>
                <InlineValue value={page1.nextOfKinName} />
              </p>
              <p>
                <span className="font-semibold text-navy-900">
                  Relationship:{" "}
                </span>
                <InlineValue value={page1.nextOfKinRelationship} />
              </p>
              <p>
                <span className="font-semibold text-navy-900">Tel: </span>
                <InlineValue value={page1.nextOfKinTel} />
              </p>
            </div>
          </div>

          {/* 2. DETAILS OF LOAN APPLIED FOR */}
          <div className="mt-6 space-y-2.5 text-xs leading-relaxed text-navy-900 sm:text-sm">
            <h3 className="text-sm font-bold uppercase tracking-[0.03em]">
              2. Details of Loan Applied For
            </h3>
            <p>
              Amount taken:{" "}
              <InlineValue value={`${page1.amountTaken} UGX`} />
            </p>
            <p>
              In words:{" "}
              <InlineValue
                value={page1.amountInWords}
                minWidth="min-w-[200px]"
              />
            </p>
            <p>
              Interest: <InlineValue value={`${page1.interest} UGX`} />
            </p>
            <p>
              Amount applied for:{" "}
              <InlineValue value={`${page1.amountAppliedFor} UGX`} />
            </p>
            <p>
              Loan duration <strong>30 days</strong> but the repayment is on an
              everyday basis i.e.{" "}
              <InlineValue value={`${page1.dailyRepayment} UGX`} /> be paid
              regularly on both the principal and interest until 30th day when
              the whole total loan amount is fully paid.
            </p>
          </div>

          {/* 3. PENALTY */}
          <div className="mt-6 text-xs leading-relaxed text-navy-900 sm:text-sm">
            <h3 className="text-sm font-bold uppercase tracking-[0.03em]">
              3. Penalty
            </h3>
            <p className="mt-1.5">
              Note that failure to pay in time as stipulated above{" "}
              <strong>30% interest</strong> will be applied on the remaining
              balance on the <strong>3rd day</strong> immediately after the
              expiration date and must be paid in a period not exceeding{" "}
              <strong>next 30 days</strong>.
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">
              {page1.penaltyAcknowledged
                ? "✓ Acknowledged by client"
                : "Pending acknowledgment"}
            </p>
          </div>

          {/* 4. DATES */}
          <div className="mt-6 space-y-2 text-xs text-navy-900 sm:text-sm">
            <p>
              <strong>4.(a) Effective date of Loan:</strong>{" "}
              <InlineValue value={page1.effectiveDate} />
            </p>
            <p>
              <strong>(b) Repayment date of the Loan:</strong>{" "}
              <InlineValue value={page1.repaymentDate} />
            </p>
          </div>

          {/* 5. SIGNATURE */}
          <div className="mt-6 text-xs text-navy-900 sm:text-sm">
            <p className="mb-2 font-bold">5. Signature</p>
            <SignatureSlot
              src={page1.signatureDataUrl}
              alt="Page 1 client signature"
              heightClass="h-20"
            />
          </div>

          <PageFooterLabel pageNum={1} />
        </section>

        {/* ======================== PAGE 2 ======================== */}
        <section className="border-t-4 border-surface-page p-6 sm:p-10 print:break-before-page print:border-t-0 print:p-2">
          <h3 className="text-sm font-bold uppercase tracking-[0.03em] text-navy-900 sm:text-base">
            6. Guarantor Consent
          </h3>

          <p className="mt-3 text-xs leading-loose text-navy-900 sm:text-sm">
            I/We <InlineValue value={page2.declarantName} /> Resident of{" "}
            <InlineValue value={page2.residentOf} /> Zone{" "}
            <InlineValue value={page2.zone} /> Tel no.{" "}
            <InlineValue value={page2.telNo} /> Working at{" "}
            <InlineValue value={page2.workingAt} /> Hereby declare in certain
            terms that I know Mr./Miss/Mrs.{" "}
            <InlineValue value={page2.borrowerNameKnown} /> And I stand surety
            and guarantee that I will pay his/her loan with the accrued interest
            in the event that he/she fails to pay regardless of the
            circumstances and I therefore recommend him/her for the loan amount
            equal to{" "}
            <InlineValue value={`${page2.recommendedLoanAmount} UGX`} />.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse border border-navy-900/40 text-xs sm:text-sm">
              <thead>
                <tr className="bg-surface-page text-left text-navy-900">
                  <th className="w-8 border border-navy-900/40 px-2.5 py-2">
                    #
                  </th>
                  <th className="border border-navy-900/40 px-2.5 py-2">
                    Name of Guarantor
                  </th>
                  <th className="border border-navy-900/40 px-2.5 py-2">
                    Phone No.
                  </th>
                  <th className="w-40 border border-navy-900/40 px-2.5 py-2">
                    Signature / Stamp
                  </th>
                  <th className="w-28 border border-navy-900/40 px-2.5 py-2">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {page2.guarantors.map((g, idx) => (
                  <tr key={idx}>
                    <td className="border border-navy-900/40 px-2.5 py-2 font-semibold">
                      {idx + 1}.
                    </td>
                    <td className="border border-navy-900/40 px-2.5 py-2 font-medium text-navy-900">
                      {g.name || "—"}
                    </td>
                    <td className="border border-navy-900/40 px-2.5 py-2">
                      {g.phone || "—"}
                    </td>
                    <td className="border border-navy-900/40 px-2.5 py-1.5">
                      {g.signatureDataUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={g.signatureDataUrl}
                          alt={`Guarantor ${idx + 1} signature`}
                          className="h-12 w-full object-contain"
                        />
                      ) : (
                        <span className="text-[11px] italic text-text-muted">
                          —
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap border border-navy-900/40 px-2.5 py-2">
                      {g.name || g.signatureDataUrl ? g.date : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-navy-900 sm:text-sm">
            I/We also state that we have read and understood or been translated
            and explained about terms above and we fully understand them and we
            hereby append our signatures as evidence for having understood the
            above terms under which we consented to stand surety to the borrower
            signed below.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-navy-900 sm:text-sm">
                Name
              </p>
              <p className="mt-1 border-b border-navy-900/50 pb-1 text-sm font-semibold text-navy-900">
                {page2.consentWitnessName}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-navy-900 sm:text-sm">
                Signature
              </p>
              <SignatureSlot
                src={page2.consentWitnessSignatureDataUrl}
                alt="Consent evidence signature"
                heightClass="h-16"
              />
            </div>
          </div>

          {/* 7. ACCEPTANCE */}
          <div className="mt-8 border-t border-border-subtle pt-6">
            <h3 className="text-sm font-bold uppercase tracking-[0.03em] text-navy-900 sm:text-base">
              7. Acceptance
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-navy-900 sm:text-sm">
              I/We accept the approved loan upon terms and conditions contained
              in the loan agreement between{" "}
              <strong>Kyozzi Investment Limited</strong> and myself/ourselves
              AND hereby confirm that I/We have fully understood the
              implications of the conditions contained in the loan agreement and
              that the information I/We have given above is true and accurate to
              the best of our/my knowledge.
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">
              {page2.acceptanceConfirmed
                ? "✓ Accepted and confirmed by borrower"
                : "Pending confirmation"}
            </p>

            <div className="mt-5 grid items-start gap-6 sm:grid-cols-12">
              <div className="space-y-4 sm:col-span-8">
                <div>
                  <p className="text-xs font-semibold text-navy-900 sm:text-sm">
                    Name of Borrower
                  </p>
                  <p className="mt-1 border-b border-navy-900/50 pb-1 text-sm font-semibold text-navy-900">
                    {page2.borrowerName}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-navy-900 sm:text-sm">
                    Borrower&apos;s Signature
                  </p>
                  <SignatureSlot
                    src={page2.borrowerSignatureDataUrl}
                    alt="Borrower acceptance signature"
                    heightClass="h-16"
                  />
                </div>

                <p className="text-xs text-navy-900 sm:text-sm">
                  <strong>Date:</strong>{" "}
                  <InlineValue value={page2.acceptanceDate} />
                </p>
              </div>

              <div className="sm:col-span-4">
                <div className="flex h-36 flex-col items-center justify-center rounded-md border border-navy-900/60 p-2 text-center">
                  {page2.thumbPrintDataUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={page2.thumbPrintDataUrl}
                      alt="Borrower thumbprint"
                      className="max-h-24 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs italic text-text-muted">
                      No thumbprint attached
                    </span>
                  )}
                  <span className="mt-1 text-xs font-semibold text-navy-900">
                    Thumb Print
                  </span>
                </div>
              </div>
            </div>
          </div>

          <PageFooterLabel pageNum={2} />
        </section>

        {/* ======================== PAGE 3 ======================== */}
        <section className="border-t-4 border-surface-page p-6 sm:p-10 print:break-before-page print:border-t-0 print:p-2">
          <div className="text-center">
            <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-navy-900 sm:text-base">
              REPUBLIC OF UGANDA
            </h3>
            <p className="mt-0.5 text-base font-bold text-navy-900 underline underline-offset-4">
              Loan Security Agreement
            </p>
          </div>

          <p className="mt-4 text-right text-xs text-navy-900 sm:text-sm">
            <strong>Date:</strong> <InlineValue value={page3.agreementDate} />
          </p>

          <p className="mt-5 text-xs leading-loose text-navy-900 sm:text-sm">
            I/We <InlineValue value={page3.ownerName} /> resident of{" "}
            <InlineValue value={page3.residentOf} /> zone{" "}
            <InlineValue value={page3.zone} /> Tel no.{" "}
            <InlineValue value={page3.telNo} /> working at{" "}
            <InlineValue value={page3.workingAt} /> hereby tender in my{" "}
            <InlineValue value={page3.securityItem} minWidth="min-w-[180px]" />{" "}
            as security for a loan amount of{" "}
            <strong>
              UGX <InlineValue value={page3.loanAmount} />
            </strong>{" "}
            with <strong>KYOZZI INVESTMENTS LIMITED</strong>. I further state
            and consent that, in case of Loan default,{" "}
            <strong>KYOZZI INVESTMENTS LIMITED</strong> shall be at liberty to
            sell and liquidate the security mentioned above to recover the loan
            amount outstanding plus interests and costs incurred during
            recovery.
          </p>

          <p className="mt-2 text-xs font-medium text-emerald-700">
            {page3.securityConsentConfirmed
              ? "✓ Security liquidation consent confirmed"
              : "Pending consent confirmation"}
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-navy-900 sm:text-sm">
                  Names of Borrower
                </p>
                <p className="mt-1 border-b border-navy-900/50 pb-1 text-sm font-semibold text-navy-900">
                  {page3.borrowerName}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-navy-900 sm:text-sm">
                  Sign (Borrower)
                </p>
                <SignatureSlot
                  src={page3.borrowerSignatureDataUrl}
                  alt="Security agreement borrower signature"
                  heightClass="h-16"
                />
              </div>

              <p className="text-xs text-navy-900 sm:text-sm">
                <strong>Tel:</strong> <InlineValue value={page3.borrowerTel} />
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-navy-900 sm:text-sm">
                  Names of the Witness
                </p>
                <p className="mt-1 border-b border-navy-900/50 pb-1 text-sm font-semibold text-navy-900">
                  {page3.witnessName}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-navy-900 sm:text-sm">
                  Sign (Witness)
                </p>
                <SignatureSlot
                  src={page3.witnessSignatureDataUrl}
                  alt="Security agreement witness signature"
                  heightClass="h-16"
                />
              </div>

              <p className="text-xs text-navy-900 sm:text-sm">
                <strong>Tel:</strong> <InlineValue value={page3.witnessTel} />
              </p>
            </div>
          </div>

          <PageFooterLabel pageNum={3} />
        </section>

        {/* ======================== PAGE 4 ======================== */}
        <section className="border-t-4 border-surface-page p-6 sm:p-10 print:break-before-page print:border-t-0 print:p-2">
          <div className="text-center">
            <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-navy-900 sm:text-base">
              THE REPUBLIC OF UGANDA
            </h3>
            <p className="mt-0.5 text-base font-bold text-navy-900 underline underline-offset-4">
              LOAN AGREEMENT
            </p>
          </div>

          <div className="mt-5 space-y-3 text-xs leading-relaxed text-navy-900 sm:text-sm">
            <p>
              Made this <InlineValue value={page4.agreementDate} />.{" "}
              <strong>KYOZZI INVESTMENTS LIMITED</strong> (&ldquo;the
              Lender&rdquo; which expression shall where the context so permits
              include the successors in title, attorneys and assigns) of the one
              hand,
            </p>
            <p>
              And <InlineValue value={page4.borrowerName} /> of{" "}
              <InlineValue value={page4.borrowerAddress} /> (herein called
              &ldquo;the Borrower&rdquo; which expression shall where the
              context so permits include his/her/its successors and assigns).
              Borrower has requested for a loan from the Lender and the Lender
              is willing to grant such request.
            </p>
            <p className="pt-2 font-bold uppercase tracking-[0.03em]">
              It is hereby agreed between the Lender and Borrower as follows:
            </p>

            <ul className="list-disc space-y-2.5 pl-5">
              <li>
                The Borrower accepts from the Lender a sum of money indicated as
                &ldquo;Principal&rdquo; herein below (herein called &ldquo;the
                Loan&rdquo;) upon the following Terms &amp; Conditions.
              </li>
              <li>
                The Loan shall be for the duration of{" "}
                <InlineValue
                  value={page4.durationMonths}
                  minWidth="min-w-[40px]"
                />{" "}
                <strong>MONTHS</strong> with effect from{" "}
                <InlineValue value={page4.effectiveDate} />.
              </li>
              <li>
                The Borrower undertakes to repay the Loan in full plus the sum
                of Interest charged as stated herein below within a period not
                exceeding the said duration, that is to say on or before{" "}
                <InlineValue value={page4.maturityDate} /> (herein called
                &ldquo;the maturity date&rdquo;).
              </li>
              <li>
                The Loan shall attract an interest throughout its duration and
                upon default to pay on time, the defaulter shall then be charged
                all costs, fees and charges incidental to the recovery of the
                outstanding loan and accrued interests.
              </li>
              <li>
                Subject to consent of the Lender, Borrower may pay the Loan
                (whether wholly or partly) together with the interest charged
                herein prior to the maturity date and will not be penalized for
                such premature payment.
              </li>
              <li>
                <p>
                  The total amount of the Loan borrowed and repayable with
                  interest on or before the maturity date is as follows:
                </p>
                <table className="mt-2.5 w-full max-w-md border-collapse border border-navy-900/50 text-xs sm:text-sm">
                  <tbody>
                    <tr>
                      <th
                        scope="row"
                        className="w-1/2 border border-navy-900/40 bg-surface-page px-3 py-2 text-left font-semibold"
                      >
                        Principal
                      </th>
                      <td className="border border-navy-900/40 px-3 py-2 font-semibold tabular-nums">
                        {page4.principal} UGX
                      </td>
                    </tr>
                    <tr>
                      <th
                        scope="row"
                        className="border border-navy-900/40 bg-surface-page px-3 py-2 text-left font-semibold"
                      >
                        Interest
                      </th>
                      <td className="border border-navy-900/40 px-3 py-2 font-semibold tabular-nums">
                        {page4.interest} UGX
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/60">
                      <th
                        scope="row"
                        className="border border-navy-900/40 px-3 py-2 text-left font-bold"
                      >
                        Total repayable
                      </th>
                      <td className="border border-navy-900/40 px-3 py-2 font-bold tabular-nums">
                        {page4.totalRepayable} UGX
                      </td>
                    </tr>
                  </tbody>
                </table>
              </li>
              <li>
                The Borrower hereby pledges, presents and hands over to the
                Lender the articles/properties indicated in the schedule to this
                agreement etc. as security for the Loan
                {page3.securityItem ? `: ${page3.securityItem}.` : "."}
              </li>
              <li>
                The Borrower hereby empowers and authorizes the Lender upon the
                Borrower&apos;s default in paying the loan, to realize or
                otherwise deal with the said security/securities in any lawful
                way it may deem appropriate, and without need for a court order
                including sale, for the purpose of recovering any outstanding
                sum of the loan.
              </li>
              <li>
                If any party to this agreement is other than an individual
                natural person e.g. a company, partnership, Trust etc., the
                individual person signing on such party&apos;s behalf hereby
                represents and warrants that all steps, actions and requirements
                have been taken under the entity&apos;s governing instrument to
                authorize the entry into this loan agreement, and in the event
                of lack of authority shall be personally responsible for the
                loan hereby granted and liable for its full repayment as the
                actual Borrower; And any breach of any representation contained
                herein shall be construed a material breach of the loan
                agreement.
              </li>
            </ul>

            <p className="pt-2 text-xs font-medium text-emerald-700">
              {page4.agreementConfirmed
                ? "✓ Loan Agreement terms read and agreed by borrower"
                : "Pending agreement confirmation"}
            </p>
          </div>

          <PageFooterLabel pageNum={4} />
        </section>

        {/* ======================== PAGE 5 ======================== */}
        <section className="border-t-4 border-surface-page p-6 sm:p-10 print:break-before-page print:border-t-0 print:p-2">
          <div className="text-center">
            <h3 className="text-base font-bold uppercase tracking-[0.06em] text-navy-900 underline underline-offset-4">
              ACKNOWLEDGEMENT BY STAFF
            </h3>
          </div>

          <div className="mt-6 space-y-5 text-xs text-navy-900 sm:text-sm">
            <p className="font-semibold">
              I / We, being Loans Officer(s) of{" "}
              <strong>KYOZZI INVESTMENT LTD</strong>:
            </p>

            {/* Field Officers 1 & 2 */}
            <div className="grid gap-6 sm:grid-cols-2">
              {[
                { label: "(1) Field Officer", block: page5.fieldOfficer1 },
                { label: "(2) Field Officer", block: page5.fieldOfficer2 },
              ].map(({ label, block }) => (
                <div
                  key={label}
                  className="rounded-lg border border-border-subtle p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-text-muted">
                    {label}
                  </p>
                  <p className="mt-1.5 font-semibold text-navy-900">
                    {block.name || "Pending assignment"}
                  </p>
                  <div className="mt-2">
                    <SignatureSlot
                      src={block.signatureDataUrl}
                      alt={`${label} signature`}
                      heightClass="h-16"
                      emptyLabel="Pending officer signature"
                    />
                  </div>
                  <p className="mt-2 text-xs text-text-secondary">
                    Date: {block.name || block.signatureDataUrl ? block.date : "—"}
                  </p>
                </div>
              ))}
            </div>

            {/* Disbursement & Verification Statement */}
            <div className="space-y-2.5 rounded-lg border border-border-subtle bg-surface-page/70 p-4 leading-loose">
              <p>
                I/We acknowledge disbursement of{" "}
                <InlineValue value={`${page5.disbursementAmount} UGX`} /> as a
                loan amount for <InlineValue value={page5.clientName} /> and
                acknowledge to have visited his or her workplace and home.
              </p>
              <p>
                The information given by him or her about the occupation/work is
                true, and he/she qualifies for the loan amount of{" "}
                <InlineValue value={`${page5.principalAmount} UGX`} /> as
                principal and{" "}
                <InlineValue value={`${page5.interestAmount} UGX`} /> as
                interest being agreed to be paid within a period of{" "}
                <strong>30 days</strong>.
              </p>
              <p className="text-xs font-medium text-emerald-700">
                {page5.visitConfirmed
                  ? "✓ Workplace & home visit verified"
                  : "Workplace & home visit checkbox not ticked yet"}
              </p>
            </div>

            {/* Cashier & Supervisor Sign-Off */}
            <div className="grid gap-6 pt-2 sm:grid-cols-2">
              <div className="rounded-lg border border-navy-900/30 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.05em] text-navy-900">
                  Cash Out By — Cashier
                </p>
                <p className="mt-1.5 font-semibold text-navy-900">
                  {page5.cashier.name}
                </p>
                <div className="mt-2">
                  <SignatureSlot
                    src={page5.cashier.signatureDataUrl}
                    alt="Cashier signature"
                    heightClass="h-16"
                  />
                </div>
                <p className="mt-2 text-xs text-text-secondary">
                  Date: {page5.cashier.date}
                </p>
              </div>

              <div className="rounded-lg border border-navy-900/30 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.05em] text-navy-900">
                  Verified By — Supervisor
                </p>
                <p className="mt-1.5 font-semibold text-navy-900">
                  {page5.supervisor.name || "Pending supervisor review"}
                </p>
                <div className="mt-2">
                  <SignatureSlot
                    src={page5.supervisor.signatureDataUrl}
                    alt="Supervisor signature"
                    heightClass="h-16"
                    emptyLabel="Pending supervisor signature"
                  />
                </div>
                <p className="mt-2 text-xs text-text-secondary">
                  Date:{" "}
                  {page5.supervisor.name || page5.supervisor.signatureDataUrl
                    ? page5.supervisor.date
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          <PageFooterLabel pageNum={5} />
        </section>
      </article>
    </div>
  );
}
