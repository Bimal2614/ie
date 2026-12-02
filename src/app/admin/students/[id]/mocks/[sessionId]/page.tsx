import { notFound } from "next/navigation";

import { adminMockSectionReview } from "@/app/actions/admin";
import { MockResultView } from "@/components/mock/mock-result-view";
import { RecordCrumb } from "@/components/student-record/record-header";
import { adminStudentSubject } from "@/lib/admin";
import { requireAdmin } from "@/lib/dal";
import { mockResultFor } from "@/lib/mock-review";
import { isUuid } from "@/lib/uuid";

/**
 * One candidate's completed mock, reviewed — the report the candidate has at
 * /results/[id], read-only: nothing here can trigger scoring on their behalf.
 */
export default async function AdminStudentMockPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  await requireAdmin();
  const { id, sessionId } = await params;
  if (!isUuid(id) || !isUuid(sessionId)) notFound(); // see src/lib/uuid.ts
  const student = await adminStudentSubject(id);
  if (!student) notFound();

  const result = await mockResultFor(student.id, sessionId);
  if (!result) notFound();

  const base = `/admin/students/${student.id}`;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <RecordCrumb
        back={{ href: `${base}/mocks`, label: "Mock tests" }}
        studentName={student.name}
        studentHref={base}
      />
      <MockResultView
        result={result}
        // Bound here, checked there: the action re-runs `requireAdmin()` and
        // scopes the sitting to this student, whatever it is posted.
        loadReview={adminMockSectionReview.bind(null, student.id, result.sessionId)}
        responder="student"
      />
    </div>
  );
}
