import { notFound } from "next/navigation";

import { PartnerStudentHeader } from "@/components/partner/partner-student-header";
import { cardClass } from "@/components/dashboard/ui";
import { MockSittings } from "@/components/student-record/mock-sittings";
import { parsePageRequest } from "@/lib/pagination";
import { partnerContext, partnerStudentSubject } from "@/lib/partners";
import { MOCK_SITTINGS_DEFAULTS, mockSittings } from "@/lib/student-history";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

/**
 * Every mock one student has started, finished or not, as their class sees it.
 * The 404 is the access check — see `partnerStudentSubject`.
 */
export default async function PartnerStudentMocksPage({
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

  const req = parsePageRequest(await searchParams, MOCK_SITTINGS_DEFAULTS);
  const page = await mockSittings(student.id, req);

  return (
    <div className="space-y-5">
      <PartnerStudentHeader student={student} tab="mocks" />
      <section className={cn(cardClass, "overflow-hidden")}>
        <MockSittings page={page} req={req} basePath={`/partner/students/${student.id}`} />
      </section>
    </div>
  );
}
