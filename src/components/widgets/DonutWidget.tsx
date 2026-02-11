import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import BaseWidget from "./BaseWidget";

const data = [
  { name: "Web", value: 62 },
  { name: "Mobile", value: 28 },
  { name: "Other", value: 10 },
];

const colors = ["#6366f1", "#22c55e", "#f59e0b"];

export default function DonutWidget() {
  return (
    <BaseWidget title="Traffic Split">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} innerRadius="55%" outerRadius="80%" dataKey="value">
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </BaseWidget>
  );
}
