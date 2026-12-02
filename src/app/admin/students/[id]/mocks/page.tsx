import { notFound } from "next/navigation";

import { AdminStudentHeader } from "@/components/admin/admin-student-header";
import { cardClass } from "@/components/dashboard/ui";
import { MockSittings } from "@/components/student-record/mock-sittings";
import { adminStudentSubject } from "@/lib/admin";
import { requireAdmin } from "@/lib/dal";
import { parsePageRequest } from "@/lib/pagination";
import { MOCK_SITTINGS_DEFAULTS, mockSittings } from "@/lib/student-history";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

/** Every mock one candidate has started, finished or not, for the console. */
export default async function AdminStudentMocksPage({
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

  const req = parsePageRequest(await searchParams, MOCK_SITTINGS_DEFAULTS);
  const page = await mockSittings(student.id, req);

  return (
    <div className="space-y-5">
      <AdminStudentHeader student={student} tab="mocks" />
      <section className={cn(cardClass, "overflow-hidden")}>
        <MockSittings page={page} req={req} basePath={`/admin/students/${student.id}`} />
      </section>
    </div>
  );
}
