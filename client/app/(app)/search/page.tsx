import { Suspense } from "react";
import SearchView from "@/components/search/SearchView";

export default function SearchPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Search</h1>
      <Suspense fallback={null}>
        <SearchView />
      </Suspense>
    </div>
  );
}