import BaseWidget from "./BaseWidget";

export default function KpiWidget() {
  return (
    <BaseWidget title="Active Users">
      <div className="flex flex-col justify-center h-full">
        <div className="text-4xl font-semibold">12,430</div>
        <div className="text-green-500 text-sm mt-2">▲ 5.2%</div>
      </div>
    </BaseWidget>
  );
}
