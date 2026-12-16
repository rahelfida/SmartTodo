import { tasks } from "@/lib/mock-data";
import TaskList from "@/components/tasks/TasList";

export default function InboxPage() {

  // filtering tasks
  const InboxTasks = tasks.filter((task) => task.projectId === "p-inbox");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Inbox</h1>
      <TaskList projectId="p-inbox" initialTasks={InboxTasks} />
    </div>
  );

}
