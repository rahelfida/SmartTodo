import { PageHeader, PageShell } from "@/components/layout/Page";
import TaskList from "@/components/tasks/TasList";

export default function InboxPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Tasks" title="Inbox" />
      <TaskList view="inbox" />
    </PageShell>
  );
}