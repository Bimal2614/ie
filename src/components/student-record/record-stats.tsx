import type { ReactNode } from "react";

import { StatTile } from "@/components/dashboard/ui";
import type { StudentTotals } from "@/lib/student-progress";

/**
 * The lifetime figures at the top of a student's overview, in both panels.
 *
 * Three tiles are the same everywhere; the fourth is the panel's own — the
 * console shows what the account has paid, a class shows practice time — and is
 * passed in.
 */
export function RecordStats({ totals, children }: { totals: StudentTotals; children: ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Practice"
        value={totals.attempts}
        sub={`${totals.answers} answers submitted`}
        icon={null}
      />
      <StatTile
        label="Average band"
        value={totals.avgBand === null ? "—" : totals.avgBand.toFixed(1)}
        sub="Across everything graded"
        icon={null}
      />
      <StatTile
        label="Mock tests"
        value={totals.mocks}
        sub={totals.bestMockBand === null ? "None completed" : `best ${totals.bestMockBand.toFixed(1)}`}
        icon={null}
      />
      {children}
    </div>
  );
}
