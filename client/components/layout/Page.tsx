import clsx from "clsx";

export function PageShell({ wide = false, children }: { wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={clsx("mx-auto w-full px-5 py-8 sm:px-8 sm:py-10", !wide && "max-w-3xl")}>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="mb-8">
      <p className="text-sm text-neutral-500">{eyebrow}</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-neutral-900">{title}</h1>
    </header>
  );
}