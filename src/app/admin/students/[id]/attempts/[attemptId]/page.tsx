import { notFound } from "next/navigation";

import { AttemptDetailView, canRenderAttempt } from "@/components/history/attempt-detail-view";
import { RecordCrumb } from "@/components/student-record/record-header";
import { adminStudentSubject } from "@/lib/admin";
import { loadAttemptFor } from "@/lib/attempts";
import { requireAdmin } from "@/lib/dal";
import { isUuid } from "@/lib/uuid";

/**
 * One practice attempt of one candidate, reviewed in full — the screen the
 * candidate has at /history/[id], with everything the console may see.
 *
 * The attempt is loaded scoped to the student in the URL, so an attempt id that
 * belongs to someone else is a 404 here rather than their answers.
 */
export default async function AdminStudentAttemptPage({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  await requireAdmin();
  const { id, attemptId } = await params;
  if (!isUuid(id) || !isUuid(attemptId)) notFound(); // see src/lib/uuid.ts
  const student = await adminStudentSubject(id);
  if (!student) notFound();

  const attempt = await loadAttemptFor(student.id, attemptId, {
    withPassage: true,
    viewer: "admin",
  });
  if (!attempt || !canRenderAttempt(attempt)) notFound();

  const base = `/admin/students/${student.id}`;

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
