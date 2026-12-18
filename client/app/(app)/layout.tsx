import Sidebar from "@/components/layout/Sidebar";
import RequireAuth from "@/components/auth/RequireAuth";

export default function AppLayout({ children }: { children: React.ReactNode }) {

  // 'children' is whichever page is active. The sidebar stays put while the page content changes.

  return (
    <RequireAuth>
    <div className="flex h-screen bg-white text-neutral-900">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-8 py-10">{children}</div>
      </main>
    </div>
    </RequireAuth>
  );
}