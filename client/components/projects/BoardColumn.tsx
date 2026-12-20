import clsx from "clsx";

interface BoardColumnProps {
  title: string;
  count: number;
  accent: string;             // a Tailwind bg class for the colored line under the header
  actions?: React.ReactNode;  // e.g. rename and delete buttons
  editing?: React.ReactNode;  // when set, replaces the whole header row (inline rename)
  children: React.ReactNode;
}

export default function BoardColumn({
  title,
  count,
  accent,
  actions,
  editing,
  children,
}: BoardColumnProps) {
  return (
    <section className="flex w-72 shrink-0 flex-col sm:w-80">
      <header className="group mb-3">
        <div className="flex min-h-9 items-center justify-between gap-2 pb-3">
          {editing ?? (
            <>
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="truncate text-sm font-bold uppercase tracking-wide text-neutral-800">
                  {title}
                </h2>
                <span className="rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-xs text-neutral-500">
                  {count}
                </span>
              </div>
              {actions}
            </>
          )}
        </div>
        <div className={clsx("h-0.5 rounded-full", accent)} />
      </header>
      <div className="rounded-2xl bg-column p-2.5">{children}</div>
    </section>
  );
}