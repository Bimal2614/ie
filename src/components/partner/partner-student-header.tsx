import { RecordHeader, type RecordTab } from "@/components/student-record/record-header";
import type { PartnerStudentSubject } from "@/lib/partners";

/** The top of every partner-panel page about one student — overview, practice, mock tests. */
export function PartnerStudentHeader({
  student,
  tab,
}: {
  student: PartnerStudentSubject;
  tab: RecordTab;
}) {
  return (
    <RecordHeader
      back={{ href: "/partner", label: "Students" }}
      title={student.name}
      subtitle={`${student.email}${student.phone ? ` · ${student.phone}` : ""}`}
      basePath={`/partner/students/${student.id}`}
      tab={tab}
    />
  );
}
