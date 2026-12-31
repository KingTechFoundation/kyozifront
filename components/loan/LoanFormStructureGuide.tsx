"use client";

import type { ReactNode } from "react";
import { Printer } from "lucide-react";

function Blank({
  className = "min-w-[7rem]",
}: {
  className?: string;
}) {
  return (
    <span
      className={`mx-1 inline-block border-b border-dotted border-navy-900 align-baseline ${className}`}
    >
      {"\u00A0"}
    </span>
  );
}

function FullRule() {
  return <span className="mt-1 block w-full border-b border-dotted border-navy-900" />;
}

function Sheet({
  children,
  first,
}: {
  children: ReactNode;
  first?: boolean;
}) {
  return (
    <section
      className={`bg-white px-5 py-7 text-[13px] leading-relaxed text-navy-900 sm:px-10 sm:py-9 sm:text-sm print:break-before-page print:px-2 print:py-2 ${
        first ? "print:break-before-auto" : "border-t-4 border-surface-page print:border-t-0"
      }`}
    >
      {children}
    </section>
  );
}

export function LoanFormStructureGuide() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h2 className="text-base font-semibold text-navy-900">
            Blank loan form
          </h2>
          <p className="mt-0.5 text-sm text-text-secondary">
            The paper structure, empty. One guarantor, and a supervisor
            signature after the cashier.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-navy-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print blank form
        </button>
      </div>

      <article className="mx-auto overflow-hidden rounded-xl border border-navy-900/20 bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
        <Sheet first>
          <header className="border-b-2 border-navy-900 pb-3 text-center">
            <h3 className="text-lg font-extrabold tracking-wide sm:text-xl">
              KYOZZI INVESTMENT LIMITED
            </h3>
            <p className="mt-1 text-sm font-bold underline underline-offset-4">
              LOAN APPLICATION FORM
            </p>
          </header>

          <h4 className="mt-5 text-sm font-bold uppercase">Personal Data</h4>
          <table className="mt-2 w-full border-collapse border border-navy-900/50 text-xs sm:text-sm">
            <tbody>
              <tr>
                <td className="border border-navy-900/40 px-3 py-2">
                  Full Names: <Blank className="min-w-[12rem]" />
                </td>
                <td className="border border-navy-900/40 px-3 py-2">
                  Contacts <Blank className="min-w-[8rem]" />
                </td>
              </tr>
              <tr>
                <td className="border border-navy-900/40 px-3 py-2">
                  Names of the Chairperson (Residence){" "}
                  <Blank className="min-w-[8rem]" />
                </td>
                <td className="border border-navy-900/40 px-3 py-2">
                  Contacts <Blank className="min-w-[8rem]" />
                </td>
              </tr>
              <tr>
                <td className="border border-navy-900/40 px-3 py-2">
                  Place of Residence <Blank className="min-w-[6rem]" />
                </td>
                <td className="border border-navy-900/40 px-3 py-2">
                  Street <Blank className="min-w-[5rem]" /> Nearby{" "}
                  <Blank className="min-w-[5rem]" />
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-navy-900/40 px-3 py-2">
                  Physical Address <Blank className="min-w-[16rem]" />
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-navy-900/40 px-3 py-2">
                  Business type <Blank className="min-w-[6rem]" /> Location{" "}
                  <Blank className="min-w-[6rem]" /> Nearby{" "}
                  <Blank className="min-w-[6rem]" />
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-navy-900/40 px-3 py-2">
                  Next of kin <Blank className="min-w-[7rem]" /> Relationship{" "}
                  <Blank className="min-w-[6rem]" /> Tel{" "}
                  <Blank className="min-w-[6rem]" />
                </td>
              </tr>
            </tbody>
          </table>

          <h4 className="mt-6 text-sm font-bold uppercase">
            Details of Loan Applied For
          </h4>
          <div className="mt-2 space-y-2">
            <p>
              Amount taken <Blank className="min-w-[16rem]" />
            </p>
            <p>
              in words <Blank className="min-w-[18rem]" />
            </p>
            <FullRule />
            <FullRule />
            <p className="pt-1">
              <Blank className="min-w-[10rem]" /> interest{" "}
              <Blank className="min-w-[10rem]" />
            </p>
            <p>
              Amount applied for <Blank className="min-w-[14rem]" />
            </p>
            <p>
              Loan duration 30 days but the repayment is on everyday basis i.e.,{" "}
              <Blank className="min-w-[6rem]" /> UGX
            </p>
            <p>
              Be paid regularly on both the principal and interest until 30th day
              when the whole total loan amount is fully paid.
            </p>
          </div>

          <h4 className="mt-6 text-sm font-bold uppercase">Penalty</h4>
          <p className="mt-2">
            Note that failure to pay in time as stipulated above 30% interest
            will be applied on the remaining balance on the 3rd day immediately
            after the expiration date and must be paid in a period not exceeding
            next 30 days.
          </p>

          <div className="mt-5 space-y-2">
            <p>
              <strong>4.(a) Effective date of Loan</strong>
            </p>
            <FullRule />
            <p className="pt-2">
              <strong>(b). Repayment date of the Loan</strong>
            </p>
            <FullRule />
            <p className="pt-3">
              <strong>5. Signature</strong> <Blank className="min-w-[16rem]" />
            </p>
          </div>
        </Sheet>

        <Sheet>
          <h4 className="text-sm font-bold uppercase">6. Guarantor Consent</h4>
          <p className="mt-3 leading-loose">
            I/We <Blank className="min-w-[8rem]" /> Resident of{" "}
            <Blank className="min-w-[6rem]" /> Zone{" "}
            <Blank className="min-w-[6rem]" /> Tel no.{" "}
            <Blank className="min-w-[6rem]" /> Working at{" "}
            <Blank className="min-w-[7rem]" /> Hereby declare in certain terms
            that I know Mr./Miss/Mrs. <Blank className="min-w-[8rem]" /> And I
            stand surety and guarantee that I will pay his/her loan with the
            accrued interest in the event that he/she fails to pay regardless of
            the circumstances and I therefore recommend him/her for the loan
            amount equal to <Blank className="min-w-[12rem]" />.
          </p>

          <table className="mt-4 w-full border-collapse border border-navy-900/50 text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="border border-navy-900/40 px-2 py-2 text-left font-semibold">
                  Name of Guarantor in own handwriting
                </th>
                <th className="border border-navy-900/40 px-2 py-2 text-left font-semibold">
                  Phone No.
                </th>
                <th className="border border-navy-900/40 px-2 py-2 text-left font-semibold">
                  Signature / Stamp
                </th>
                <th className="border border-navy-900/40 px-2 py-2 text-left font-semibold">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-navy-900/40 px-2 py-4">1.</td>
                <td className="border border-navy-900/40 px-2 py-4" />
                <td className="border border-navy-900/40 px-2 py-4" />
                <td className="border border-navy-900/40 px-2 py-4" />
              </tr>
            </tbody>
          </table>

          <p className="mt-4">
            I/We also state that we have read and understood or been translated
            and explained about terms above and we fully understand them and we
            hereby append our signatures as evidence for having understood the
            above terms under which we consented to stand surety to the borrower
            signed below.
          </p>
          <p className="mt-3">
            Name <Blank className="min-w-[12rem]" /> Signature{" "}
            <Blank className="min-w-[10rem]" />
          </p>

          <h4 className="mt-6 text-sm font-bold uppercase">7. Acceptance</h4>
          <p className="mt-2">
            I/We accept the approved loan upon terms and conditions contained in
            the loan agreement between Kyozzi Investments Limited and
            myself/ourselves AND hereby confirm that I/We have fully understood
            the implications of the conditions contained in the loan agreement
            and that the information I/We have given above is true and accurate
            to the best of our/my knowledge.
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.04em]">
                Thumb Print
              </p>
              <div className="mt-2 h-24 w-28 border border-navy-900/40" />
            </div>
            <div className="space-y-3">
              <p>
                Name of Borrower
                <Blank className="mt-2 block min-w-0 w-full" />
              </p>
              <p>
                Borrower&apos;s signature
                <Blank className="mt-2 block min-w-0 w-full" />
              </p>
              <p>
                Date <Blank className="min-w-[8rem]" />
              </p>
            </div>
          </div>
        </Sheet>

        <Sheet>
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.12em]">
              Republic of Uganda
            </p>
            <p className="mt-1 text-base font-bold">Loan Security Agreement</p>
            <p className="mt-2 text-right">
              Date: <Blank className="min-w-[8rem]" />
            </p>
          </div>
          <p className="mt-4 leading-loose">
            I/We <Blank className="min-w-[8rem]" /> resident of{" "}
            <Blank className="min-w-[6rem]" /> zone{" "}
            <Blank className="min-w-[6rem]" /> Tel no.{" "}
            <Blank className="min-w-[6rem]" /> working at{" "}
            <Blank className="min-w-[7rem]" /> hereby tender in my{" "}
            <Blank className="min-w-[14rem]" /> as security for a loan amount of
            UGX <Blank className="min-w-[8rem]" /> with KYOZZI INVESTMENTS
            LIMITED. I further state and consent that, in case of loan default,
            KYOZZI INVESTMENTS LIMITED shall be at liberty to sell and liquidate
            the security mentioned above to recover the loan amount outstanding
            plus interests and costs incurred during recovery.
          </p>

          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <p className="font-semibold">Names of Borrower</p>
              <Blank className="block min-w-0 w-full" />
              <p className="pt-2 font-semibold">Sign</p>
              <Blank className="block min-w-0 w-full" />
              <p>Borrower</p>
              <p>
                Tel: <Blank className="min-w-[8rem]" />
              </p>
            </div>
            <div className="space-y-3">
              <p className="font-semibold">Names of the witness</p>
              <Blank className="block min-w-0 w-full" />
              <p className="pt-2 font-semibold">Sign</p>
              <Blank className="block min-w-0 w-full" />
              <p>Witness</p>
              <p>
                Tel: <Blank className="min-w-[8rem]" />
              </p>
            </div>
          </div>
        </Sheet>

        <Sheet>
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.12em]">
              The Republic of Uganda
            </p>
            <p className="mt-1 text-base font-bold underline underline-offset-4">
              Loan Agreement
            </p>
          </div>
          <div className="mt-4 space-y-3">
            <p>
              Made this <Blank className="min-w-[6rem]" /> day{" "}
              <Blank className="min-w-[12rem]" />.
            </p>
            <p>
              KYOZZI INVESTMENTS LIMITED “the Lender” which expression shall
              where the context so permits include the successors in title,
              attorneys and assigns) of one hand,
            </p>
            <p>
              And <Blank className="min-w-[12rem]" /> of
            </p>
            <p>
              (Herein called “the borrower” which expression shall where the
              context so permits include its/his/her. Borrower has requested
              for a loan from the Lender and the Lender is willing to grant
              such request.)
            </p>
            <p className="font-bold uppercase">
              It is hereby agreed between the Lender and Borrower as follows
            </p>
            <p>
              The Borrower accepts from the Lender, a sum of money as indicated
              as “Principal” herein below (herein called “the Loan”) upon the
              following Terms &amp; Conditions.
            </p>
            <p>
              The Loan shall be for the duration of{" "}
              <Blank className="min-w-[4rem]" /> MONTHS with effect from the{" "}
              <Blank className="min-w-[4rem]" /> day of{" "}
              <Blank className="min-w-[6rem]" /> 20
            </p>
            <p>
              The Borrower undertakes to repay the Loan in full plus the sum of
              Interest charged as stated herein below within a period not
              exceeding the said duration, that is to say on or before the day
              of <Blank className="min-w-[8rem]" /> 20{" "}
              <Blank className="min-w-[3rem]" /> (herein called “the maturity
              date”).
            </p>
            <p>
              The Loan shall attract an interest throughout its duration and
              upon default to pay on time, the defaulter shall then be charged
              at all costs, fees and charges incidental to the recovery of the
              outstanding loan and accrued interests.
            </p>
            <p>
              Subject to consent of the Lender, Borrower may pay the Loan
              (whether wholly or partly) together with the interest charged
              herein prior to the maturity date and will not be penalized for
              such premature payment.
            </p>
            <p>
              The total amount of the Loan borrowed and repayable with interest
              on or before the maturity date is as follows:
            </p>
            <table className="w-full max-w-md border-collapse border border-navy-900/50">
              <tbody>
                <tr>
                  <th className="w-1/2 border border-navy-900/40 px-3 py-2 text-left font-semibold">
                    Principal
                  </th>
                  <td className="border border-navy-900/40 px-3 py-2" />
                </tr>
                <tr>
                  <th className="border border-navy-900/40 px-3 py-2 text-left font-semibold">
                    Interest
                  </th>
                  <td className="border border-navy-900/40 px-3 py-2" />
                </tr>
                <tr>
                  <th className="border border-navy-900/40 px-3 py-2 text-left font-semibold">
                    Total repayable
                  </th>
                  <td className="border border-navy-900/40 px-3 py-2" />
                </tr>
              </tbody>
            </table>
            <p>
              The borrower hereby pledges, presents and hands over to the lender
              the articles/properties indicated in the schedule to this
              agreement etc. as security for the Loan.
            </p>
            <p>
              The borrower hereby empowers and authorizes the Lender upon the
              borrower’s default in paying the loan, to realize or otherwise
              deal with the said security/securities in any lawful way he may
              deem appropriate, and without need for a court order including
              sale completing for purpose of recovering any outstanding sum of
              the loan.
            </p>
            <p>
              If any party to this agreement is other than an individual natural
              person e.g. a company, partnership, Trust etc., the individual
              person signing on such party’s behalf hereby represents and
              warrants that all steps, actions and requirements have been taken
              under the entity’s governing instrument to authorize the entry
              into this loan agreement, and in the event of lack of authority
              shall be personally responsible for the loan hereby granted and
              liable for its full repayment as the actual Borrower; and any
              breach of any representation contained herein shall be construed a
              material breach of the loan agreement.
            </p>
          </div>
        </Sheet>

        <Sheet>
          <h4 className="text-center text-sm font-bold uppercase underline underline-offset-4">
            Acknowledgement by Staff
          </h4>
          <div className="mt-5 space-y-3">
            <p>
              I / We: (1) <Blank className="min-w-[12rem]" /> Sign{" "}
              <Blank className="min-w-[8rem]" />
            </p>
            <p className="pl-12 sm:pl-16">
              (2) <Blank className="min-w-[12rem]" /> Sign{" "}
              <Blank className="min-w-[8rem]" />
            </p>
            <p>being a Loans Officer(s) of KYOZZI INVESTMENT LTD.</p>
            <p>
              I/We acknowledge disbursement of{" "}
              <Blank className="min-w-[8rem]" /> as a loan amount for{" "}
              <Blank className="min-w-[10rem]" /> and acknowledge to have
              visited his or her work place and home.
            </p>
            <p>
              The information given by him or her about the occupation/work is
              true.
            </p>
            <p>
              And he/she qualifies for the loan amount of{" "}
              <Blank className="min-w-[8rem]" /> as principle and{" "}
              <Blank className="min-w-[7rem]" /> as interest being agreed to be
              paid within a period of 30 days.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <p className="font-semibold">Cash out by:</p>
            <p>
              Cashier: <Blank className="min-w-[12rem]" /> Sign:{" "}
              <Blank className="min-w-[8rem]" />
            </p>
            <p>
              Supervisor: <Blank className="min-w-[12rem]" /> Sign:{" "}
              <Blank className="min-w-[8rem]" />
            </p>
          </div>
        </Sheet>
      </article>
    </div>
  );
}
