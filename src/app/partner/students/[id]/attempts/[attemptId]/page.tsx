import { notFound } from "next/navigation";

import { AttemptDetailView, canRenderAttempt } from "@/components/history/attempt-detail-view";
import { RecordCrumb } from "@/components/student-record/record-header";
import { loadAttemptFor } from "@/lib/attempts";
import { partnerContext, partnerStudentSubject } from "@/lib/partners";
import { isUuid } from "@/lib/uuid";

/**
 * One practice attempt of one student, reviewed in full, as their class sees it
 * — the answer, the recording and the feedback (Privacy Policy §9), without our
 * scoring internals (src/lib/record-viewer.ts).
 *
 * Two checks, both 404s: the student must be this partner's, and the attempt
 * must be that student's — it is loaded scoped to them.
 */
export default async function PartnerStudentAttemptPage({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  const { id, attemptId } = await params;
  if (!isUuid(id) || !isUuid(attemptId)) notFound(); // see src/lib/uuid.ts
  const { partner } = await partnerContext();
  const student = await partnerStudentSubject(partner.id, id);
  if (!student) notFound();

  const attempt = await loadAttemptFor(student.id, attemptId, {
    withPassage: true,
    viewer: "partner",
  });
  if (!attempt || !canRenderAttempt(attempt)) notFound();

  const base = `/partner/students/${student.id}`;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <RecordCrumb
        back={{ href: `${base}/practice`, label: "Practice" }}
        studentName={student.name}
        studentHref={base}
      />
      <AttemptDetailView attempt={attempt} responder="student" />
    </div>
  );
}
