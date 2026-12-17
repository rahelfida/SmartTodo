import UpcomingView from "@/components/tasks/UpcomingView";
import { tasks } from "@/lib/mock-data";
import { upcomingTasks } from "@/lib/task-filters";

 export const dynamic = "force-dynamic";

export default function UpcomingPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Upcoming</h1>
      <UpcomingView initialTasks={upcomingTasks(tasks)} />
    </div>
  );
}