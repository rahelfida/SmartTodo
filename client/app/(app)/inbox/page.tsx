import { tasks } from "@/lib/mock-data";

export default function InboxPage() {

  // filtering tasks
  const InboxTasks = tasks.filter((task) => task.projectId === "p-inbox");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Inbox</h1>
      <ul className="flex flex-col gap-2">
        {
            InboxTasks.map((task)=> (
                <li key={task.id} className="rounded-md border border-neutral-200 px-4 py-3 text-sm">
                   {task.title} 
                </li>
            ))
        }

      </ul>
    </div>
  );
}