import TaskList from "@/components/tasks/TasList";
import { tasks } from "@/lib/mock-data";
import { todayTasks } from "@/lib/task-filters";

// "Today" must be computed on each request, not frozen when the app is built.
// We'll remove this once data comes from the API.
// export const dynamic = "force-dynamic";

export default function TodayPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Today</h1>
      <TaskList
        projectId="p-inbox"
        initialTasks={todayTasks(tasks)}
        defaultDueDate={new Date().toISOString()}
      />
    </div>
  );
}