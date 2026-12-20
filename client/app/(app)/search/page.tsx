import { Suspense } from "react";
import { PageHeader, PageShell } from "@/components/layout/Page";
import SearchView from "@/components/search/SearchView";

export default function SearchPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Find tasks" title="Search" />
      <Suspense fallback={null}>
        <SearchView />
      </Suspense>
    </PageShell>
  );
}