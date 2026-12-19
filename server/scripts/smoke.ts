import { prisma } from "../lib/prisma";

async function main() {
  
  // 1. Create a user and their Inbox in ONE call (nested write)
  const user = await prisma.user.create({
    data: {
      email: "test@example.com",
      name: "Test User",
      passwordHash: "not-a-real-hash",
      projects: { create: { name: "Inbox", isInbox: true } },
    },
    include: { projects: true },
  });
  console.log("Created user:", user.email, "with project:", user.projects[0].name);

  // 2. Create a task with a brand-new label attached
  const task = await prisma.task.create({
    data: {
      userId: user.id,
      projectId: user.projects[0].id,
      title: "First task",
      priority: 1,
      labels: {
        create: { label: { create: { userId: user.id, name: "work" } } },
      },
    },
    include: { labels: { include: { label: true } } },
  });
  console.log("Created task:", JSON.stringify(task, null, 2));

  // 3. Delete the user: everything else should cascade away
  await prisma.user.delete({ where: { id: user.id } });
  console.log("Users left:", await prisma.user.count());
  console.log("Tasks left:", await prisma.task.count());
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());