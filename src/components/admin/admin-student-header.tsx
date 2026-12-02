import Link from "next/link";

import { RecordHeader, type RecordTab } from "@/components/student-record/record-header";
import type { AdminStudentSubject } from "@/lib/admin";
import { formatDate } from "@/lib/format-date";

/**
 * The top of every console page about one candidate — overview, practice, mock
 * tests. What the console shows and a class does not: a disabled or unverified
 * account, and the class the candidate belongs to.
 */
export function AdminStudentHeader({
  student,
  tab,
}: {
  student: AdminStudentSubject;
  tab: RecordTab;
}) {
  return (
    <RecordHeader
      back={{ href: "/admin/students", label: "Students" }}
      title={student.name}
      badges={
        <>
          {student.deactivatedAt && (
            <span className="rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger">
              Disabled
            </span>
          )}
          {!student.emailVerified && (
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-ink">
              Email unverified
            </span>
          )}
        </>
      }
      subtitle={
        <>
          {student.email}
          {student.phone ? ` · ${student.phone}` : ""}
          {student.country ? ` · ${student.country}` : ""}
          {student.partnerName && (
            <>
              {" · "}
              <Link
                href={`/admin/partners/${student.partnerId}`}
                className="font-medium text-brand hover:underline"
              >
                {student.partnerName}
              </Link>
            </>
          )}
        </>
      }
      note={
        student.deactivatedAt && (
          <p className="mt-1 text-xs text-danger">
            Disabled {formatDate(student.deactivatedAt) ?? "—"}
            {student.deactivationReason ? ` — ${student.deactivationReason}` : ""}
          </p>
        )
      }
      basePath={`/admin/students/${student.id}`}
      tab={tab}
    />
  );
}
