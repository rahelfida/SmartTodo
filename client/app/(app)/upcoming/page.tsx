import { PageHeader, PageShell } from "@/components/layout/Page";
import UpcomingView from "@/components/tasks/UpcomingView";

export default function UpcomingPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Tasks" title="Upcoming" />
      <UpcomingView />
    </PageShell>
  );
}