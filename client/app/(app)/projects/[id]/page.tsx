import { notFound } from "next/navigation";
import TaskList from "@/components/tasks/TasList";
import { projects, tasks } from "@/lib/mock-data";

interface ProjectPageProps {
  params: Promise<{ id: string; slug: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id, slug } = await params;

  const project = projects.find((prj)=> prj.id === id)

  if(!project) notFound()

  const projectsTasks = tasks.filter((task) => task.projectId === id )

  // 2. Render header + client-side TaskList
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold">{project.name}</h1>
        <TaskList key={id} projectId={id} initialTasks={projectsTasks}/>
    </div>
  );
}
