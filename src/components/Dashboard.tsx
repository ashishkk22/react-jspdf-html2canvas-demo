import { useEffect, useRef, useState, type JSX } from "react";
import GridLayout, { type LayoutItem } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import TimeSeriesWidget from "./widgets/TimeSeriesWidget";
import DonutWidget from "./widgets/DonutWidget";
import TableWidget from "./widgets/TableWidget";
import KpiWidget from "./widgets/KpiWidget";

const BASE_WIDGETS = [
  {
    id: "kpi",
    component: <KpiWidget />,
    w: 3,
    h: 4,
  },
  {
    id: "line",
    component: <TimeSeriesWidget />,
    w: 6,
    h: 4,
  },
  {
    id: "donut",
    component: <DonutWidget />,
    w: 3,
    h: 4,
  },
  {
    id: "table",
    component: <TableWidget />,
    w: 12,
    h: 4,
  },
];

type DashboardProps = {
  widgetCount: number;
};

function generateGrid(count: number) {
  const layout: LayoutItem[] = [];
  const elements: JSX.Element[] = [];

  let x = 0;
  let y = 0;
  const cols = 12;

  for (let i = 0; i < count; i++) {
    const base = BASE_WIDGETS[i % BASE_WIDGETS.length];
    const id = `${base.id}-${i}`;

    if (x + base.w > cols) {
      x = 0;
      y += base.h;
    }

    layout.push({
      i: id,
      x,
      y,
      w: base.w,
      h: base.h,
    });

    elements.push(
      <div key={id} className="h-full w-full">
        {base.component}
      </div>,
    );

    x += base.w;
  }

  return { layout, elements };
}

export default function Dashboard({ widgetCount }: DashboardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(1200);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setWidth(el.clientWidth - 48);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { layout, elements } = generateGrid(widgetCount);

  return (
    <div id="dashboard-root" className="w-full">
      <div ref={containerRef} className="flex-1 p-6">
        <GridLayout layout={layout} width={width}>
          {elements}
        </GridLayout>
      </div>
    </div>
  );
}
