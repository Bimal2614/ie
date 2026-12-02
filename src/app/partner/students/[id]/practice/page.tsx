import { notFound } from "next/navigation";

import { PartnerStudentHeader } from "@/components/partner/partner-student-header";
import { cardClass } from "@/components/dashboard/ui";
import { PracticeHistory } from "@/components/student-record/practice-history";
import { parsePageRequest } from "@/lib/pagination";
import { partnerContext, partnerStudentSubject } from "@/lib/partners";
import { PRACTICE_HISTORY_DEFAULTS, practiceHistory } from "@/lib/student-history";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

/**
 * Every practice attempt one student has submitted, as their class sees it.
 *
 * THE 404 IS THE ACCESS CHECK: `partnerStudentSubject` is null for anyone who
 * is not this partner's student, and nothing is read before it answers.
 */
export default async function PartnerStudentPracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound(); // see src/lib/uuid.ts
  const { partner } = await partnerContext();
  const student = await partnerStudentSubject(partner.id, id);
  if (!student) notFound();

  const req = parsePageRequest(await searchParams, PRACTICE_HISTORY_DEFAULTS);
  const page = await practiceHistory(student.id, req);

  return (
    <div className="space-y-5">
      <PartnerStudentHeader student={student} tab="practice" />
      <section className={cn(cardClass, "overflow-hidden")}>
        <PracticeHistory page={page} req={req} basePath={`/partner/students/${student.id}`} />
      </section>
    </div>
  );
}
