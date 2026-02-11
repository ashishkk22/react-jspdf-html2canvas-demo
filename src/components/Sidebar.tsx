import clsx from "clsx";
import { type ExportMode } from "../hooks/useExportMode";
import { useNavigate } from "react-router-dom";

type Props = {
  mode: ExportMode;
  setMode: (m: ExportMode) => void;
};

export default function Sidebar({ mode, setMode }: Props) {
  const navigate = useNavigate();

  const items = [
    {
      key: "naive",
      title: "Naive Export",
      desc: "Simple WYSIWYG Solution",
    },
    {
      key: "layoutAware",
      title: "Layout-Aware Export",
      desc: "WYSIWYG Solution with chunking mechanism",
    },
  ];

  return (
    <aside className="w-72 border-r border-neutral-800 p-5 space-y-4 sticky top-14 self-start h-[calc(100vh-56px)] overflow-y-auto">
      <h1 className="text-lg font-semibold">PDF Export Demo</h1>

      {items.map(item => (
        <button
          key={item.key}
          onClick={() => {
            setMode(item.key as ExportMode);
            navigate(`/${item.key}`);
          }}
          className={clsx(
            "w-full text-left rounded-xl p-4 transition",
            mode === item.key ? "bg-neutral-800" : "hover:bg-neutral-900",
          )}
        >
          <div className="font-medium">{item.title}</div>
          <div className="text-xs text-neutral-400 mt-1">{item.desc}</div>
        </button>
      ))}
    </aside>
  );
}
