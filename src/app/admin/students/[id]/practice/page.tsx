import { notFound } from "next/navigation";

import { AdminStudentHeader } from "@/components/admin/admin-student-header";
import { cardClass } from "@/components/dashboard/ui";
import { PracticeHistory } from "@/components/student-record/practice-history";
import { adminStudentSubject } from "@/lib/admin";
import { requireAdmin } from "@/lib/dal";
import { parsePageRequest } from "@/lib/pagination";
import { PRACTICE_HISTORY_DEFAULTS, practiceHistory } from "@/lib/student-history";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

/**
 * Every practice attempt one candidate has submitted, for the console.
 *
 * `requireAdmin()` repeats the layout's check for the reason the overview gives:
 * a page that leans on its parent layout for access is one refactor away from
 * being public.
 */
export default async function AdminStudentPracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound(); // see src/lib/uuid.ts
  const student = await adminStudentSubject(id);
  if (!student) notFound();

  const req = parsePageRequest(await searchParams, PRACTICE_HISTORY_DEFAULTS);
  const page = await practiceHistory(student.id, req);

  return (
    <div className="space-y-5">
      <AdminStudentHeader student={student} tab="practice" />
      <section className={cn(cardClass, "overflow-hidden")}>
        <PracticeHistory page={page} req={req} basePath={`/admin/students/${student.id}`} />
      </section>
    </div>
  );
}
