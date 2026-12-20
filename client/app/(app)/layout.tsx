import RequireAuth from "@/components/auth/RequireAuth";
import AppShell from "@/components/layout/AppShell";
import GlobalShortcuts from "@/components/layout/GlobalShortcuts";
import TaskDetailProvider from "@/components/tasks/TaskDetailProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <TaskDetailProvider>
        <GlobalShortcuts />
        <AppShell>{children}</AppShell>
      </TaskDetailProvider>
    </RequireAuth>
  );
}