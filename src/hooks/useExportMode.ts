import { useState } from "react";

export type ExportMode = "naive" | "layoutAware";

export function useExportMode() {
  const [mode, setMode] = useState<ExportMode>("naive");
  return { mode, setMode };
}
