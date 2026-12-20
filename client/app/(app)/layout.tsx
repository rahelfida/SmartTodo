import RequireAuth from "@/components/auth/RequireAuth";
import Sidebar from "@/components/layout/Sidebar";
import TaskDetailProvider from "@/components/tasks/TaskDetailProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <TaskDetailProvider>
        <div className="flex h-screen bg-white text-neutral-900">
          <Sidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-3xl px-8 py-10">{children}</div>
          </main>
        </div>
      </TaskDetailProvider>
    </RequireAuth>
  );
}