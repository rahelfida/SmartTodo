import TaskList from "@/components/tasks/TasList";

export default function InboxPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Inbox</h1>
      <TaskList view="inbox" />
    </div>
  );
}