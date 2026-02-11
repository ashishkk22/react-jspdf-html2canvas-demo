import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { type ExportMode } from "../hooks/useExportMode";

type Props = {
  exportMode: {
    mode: ExportMode;
    setMode: (m: ExportMode) => void;
  };
};

export default function AppShell({ exportMode }: Props) {
  return (
    <div className="flex min-h-screen bg-neutral-950 text-neutral-100">
      <Sidebar {...exportMode} />

      <div className="flex flex-col flex-1">
        <TopBar exportMode={exportMode.mode} />
        <Outlet />
      </div>
    </div>
  );
}
