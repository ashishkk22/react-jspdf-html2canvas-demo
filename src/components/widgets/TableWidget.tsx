import BaseWidget from "./BaseWidget";

const rows = [
  { name: "Product A", sales: 1200 },
  { name: "Product B", sales: 980 },
  { name: "Product C", sales: 760 },
];

export default function TableWidget() {
  return (
    <BaseWidget title="Top Products">
      <div className="overflow-auto h-full">
        <table className="w-full text-sm">
          <tbody>
            {rows.map(r => (
              <tr key={r.name} className="border-b border-neutral-800">
                <td className="py-2">{r.name}</td>
                <td className="text-right">{r.sales}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BaseWidget>
  );
}
