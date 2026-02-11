type BaseWidget = {
  title: string;
  children: React.ReactNode;
};

export default function BaseWidget({ title, children }: BaseWidget) {
  return (
    <div className="h-full rounded-2xl bg-neutral-900 border border-neutral-800 p-4">
      <div className="drag-handle mb-3 cursor-move text-sm text-neutral-400">
        {title}
      </div>
      <div className="h-[calc(100%-28px)]">{children}</div>
    </div>
  );
}
