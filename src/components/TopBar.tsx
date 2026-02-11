import { useDownloadDashboardPdf } from "../hooks/useDownloadDashboardPdf";
import { useDownloadDashboardPdfOptimized } from "../hooks/useDownloadDashoardPdfOptimized";

import type { ExportMode } from "../hooks/useExportMode";

type TopBarProps = {
  exportMode: ExportMode;
};

export default function TopBar({ exportMode }: TopBarProps) {
  const { handleDownloadPdf } = useDownloadDashboardPdf();

  const { handleDownloadPdf: handleDownloadPdfOptimized } =
    useDownloadDashboardPdfOptimized();

  const handleExport = () => {
    if (exportMode === "naive") {
      return handleDownloadPdf("naive solution");
    }

    handleDownloadPdfOptimized("optimized solution");
  };

  return (
    <header className="sticky top-0 z-30 bg-neutral-950 h-14 border-b border-neutral-800 px-6 flex items-center justify-end">
      <button
        onClick={handleExport}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
      >
        Download PDF
      </button>
    </header>
  );
}
