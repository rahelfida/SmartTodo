import { PageHeader, PageShell } from "@/components/layout/Page";
import TaskList from "@/components/tasks/TasList";

export default function TodayPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Tasks" title="Today" />
      <TaskList view="today" />
    </PageShell>
  );
}