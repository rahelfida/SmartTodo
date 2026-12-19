import TaskList from "@/components/tasks/TasList";

export default function TodayPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Today</h1>
      <TaskList view="today" />
    </div>
  );
}