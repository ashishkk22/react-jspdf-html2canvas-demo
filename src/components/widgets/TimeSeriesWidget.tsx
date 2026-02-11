import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import BaseWidget from "./BaseWidget";

const data = [
  { t: "Jan", v: 420 },
  { t: "Feb", v: 380 },
  { t: "Mar", v: 520 },
  { t: "Apr", v: 480 },
  { t: "May", v: 610 },
];

export default function TimeSeriesWidget() {
  return (
    <BaseWidget title="Revenue Trend">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="t" />
          <YAxis />
          <Tooltip />
          <Line dataKey="v" stroke="#6366f1" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </BaseWidget>
  );
}
