import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import { useExportMode } from "./hooks/useExportMode";
import Dashboard from "./components/Dashboard";

export default function App() {
  const exportMode = useExportMode();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/naive" replace />} />
        <Route path="/" element={<AppShell exportMode={exportMode} />}>
          <Route path="naive" element={<Dashboard widgetCount={30} />} />
          <Route path="layoutAware" element={<Dashboard widgetCount={40} />} />
          <Route path="*" element={<Dashboard widgetCount={2} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
