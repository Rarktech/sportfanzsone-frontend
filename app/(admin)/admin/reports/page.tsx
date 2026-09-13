export const dynamic = "force-dynamic";

import { ReportsTable } from "@/app/(admin)/components/all_reports/ReportsTable";

export default function Page() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <h1 className="font-bold text-xl mb-6">Reported Content</h1>
          </div>
          <div className="px-4 lg:px-6">
            <ReportsTable />
          </div>
        </div>
      </div>
    </div>
  );
}
