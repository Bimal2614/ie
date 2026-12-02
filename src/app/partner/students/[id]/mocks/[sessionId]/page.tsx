import { notFound } from "next/navigation";

import { partnerMockSectionReview } from "@/app/actions/partner";
import { MockResultView } from "@/components/mock/mock-result-view";
import { RecordCrumb } from "@/components/student-record/record-header";
import { mockResultFor } from "@/lib/mock-review";
import { partnerContext, partnerStudentSubject } from "@/lib/partners";
import { isUuid } from "@/lib/uuid";

/**
 * One student's completed mock, reviewed, as their class sees it. Read-only:
 * nothing here can trigger scoring on the student's behalf.
 */
export default async function PartnerStudentMockPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { id, sessionId } = await params;
  if (!isUuid(id) || !isUuid(sessionId)) notFound(); // see src/lib/uuid.ts
  const { partner } = await partnerContext();
  const student = await partnerStudentSubject(partner.id, id);
  if (!student) notFound();

  const result = await mockResultFor(student.id, sessionId);
  if (!result) notFound();

  const base = `/partner/students/${student.id}`;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <RecordCrumb
        back={{ href: `${base}/mocks`, label: "Mock tests" }}
        studentName={student.name}
        studentHref={base}
      />
      <MockResultView
        result={result}
        // Bound here, checked there: the action re-derives the partner from the
        // session and re-checks the student is theirs, whatever it is posted.
        loadReview={partnerMockSectionReview.bind(null, student.id, result.sessionId)}
        responder="student"
      />
    </div>
  );
}
