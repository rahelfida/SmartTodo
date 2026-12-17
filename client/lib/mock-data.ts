import { Label, Project, Task } from "../types";

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

export const labels: Label[] = [
    { id: "l1", name: "work", color: "#3b82f6" },
  { id: "l2", name: "personal", color: "#10b981" },
]

export const projects: Project[] = [
    { id: "p-inbox", name: "Inbox", color: "#6b7280", isInbox: true },
    { id: "p1", name: "Website redesign", color: "#ef4444", isInbox: false },
    { id: "p2", name: "Fitness", color: "#f59e0b", isInbox: false },
]

export const tasks: Task[] = [
    {
    id: "t1", projectId: "p-inbox", sectionId: null, parentId: null,
    title: "Reply to client emails", description: "",
    priority: 1, dueDate: new Date().toISOString(), completedAt: null,
    labels: [labels[0]],
  },
    {
    id: "t2", projectId: "p-inbox", sectionId: null, parentId: null,
    title: "Buy groceries", description: "Milk, eggs, bread",
    priority: 3, dueDate: null, completedAt: null,
    labels: [labels[1]],
  },
   {
    id: "t4", projectId: "p-inbox", sectionId: null, parentId: null,
    title: "Complete School homework", description: "Computer, Maths, Chemistry",
    priority: 2, dueDate: null, completedAt: null,
    labels: [labels[0]],
  },
  {
    id: "t3", projectId: "p1", sectionId: null, parentId: null,
    title: "Design homepage wireframe", description: "",
    priority: 2, dueDate: null, completedAt: null, labels: [],
  },
    {
    id: "t4", projectId: "p1", sectionId: null, parentId: null,
    title: "Send invoice to client", description: "",
    priority: 1, dueDate: daysFromNow(-2), completedAt: null, labels: [labels[0]],
  },
  {
    id: "t5", projectId: "p-inbox", sectionId: null, parentId: null,
    title: "Book dentist appointment", description: "",
    priority: 3, dueDate: daysFromNow(1), completedAt: null, labels: [labels[1]],
  },
  {
    id: "t6", projectId: "p2", sectionId: null, parentId: null,
    title: "Gym: leg day", description: "",
    priority: 2, dueDate: daysFromNow(3), completedAt: null, labels: [],
  },
  {
    id: "t7", projectId: "p1", sectionId: null, parentId: null,
    title: "Review homepage mockups", description: "",
    priority: 2, dueDate: daysFromNow(3), completedAt: null, labels: [labels[0]],
  },
]