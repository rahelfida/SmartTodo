"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { CalendarDays, CalendarRange, Hash, Inbox, LogOut, Plus, Tag, Search } from "lucide-react";
import NameColorForm from "@/components/ui/NameColorForm";
import { useLabels } from "@/hooks/useLabels";
import { normalizeLabelName } from "@/lib/labels";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/lib/auth-context";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth(); 
  const { projects, createProject } = useProjects();
  const [adding, setAdding] = useState(false);

    const { labels, createLabel } = useLabels();
  const [addingLabel, setAddingLabel] = useState(false);

  const inbox = projects.find((p) => p.isInbox);
  const userProjects = projects.filter((p) => !p.isInbox);

  const navItems = [
     { href: "/search", label: "Search", icon: Search, count: undefined },
    { href: "/inbox", label: "Inbox", icon: Inbox, count: inbox?.openTaskCount },
    { href: "/today", label: "Today", icon: CalendarDays, count: undefined },
    { href: "/upcoming", label: "Upcoming", icon: CalendarRange, count: undefined },
  ];

  const linkClass = (href: string) =>
    clsx(
      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
      pathname === href
        ? "bg-red-50 font-medium text-red-600"
        : "text-neutral-700 hover:bg-neutral-200/60"
    );

  const Count = ({ n }: { n?: number }) =>
    n ? <span className="ml-auto text-xs text-neutral-400">{n}</span> : null;

  async function handleCreate(name: string, color: string) {
    const project = await createProject({ name, color });
    setAdding(false);
    router.push(`/projects/${project.id}`);
  }

   async function handleCreateLabel(name: string, color: string) {
    const label = await createLabel({ name: normalizeLabelName(name), color });
    setAddingLabel(false);
    router.push(`/labels/${label.id}`);
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-neutral-200 bg-neutral-50 p-3">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, count }) => (
          <Link key={href} href={href} className={linkClass(href)}>
            <Icon size={18} />
            {label}
            <Count n={count} />
          </Link>
        ))}
      </nav>

      <div>
        <div className="flex items-center justify-between px-3 pb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Projects
          </h2>
          <button
            onClick={() => setAdding(true)}
            aria-label="Add project"
            className="rounded p-0.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
          >
            <Plus size={16} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {userProjects.map((project) => {
            const href = `/projects/${project.id}`;
            return (
              <Link key={project.id} href={href} className={linkClass(href)}>
                <Hash size={18} className="shrink-0" style={{ color: project.color }} />
                <span className="truncate">{project.name}</span>
                <Count n={project.openTaskCount} />
              </Link>
            );
          })}
        </nav>

        {adding && <NameColorForm
  placeholder="Project name"
  onCreate={handleCreate}
  onCancel={() => setAdding(false)}
/>}
      </div>

            <div>
        <div className="flex items-center justify-between px-3 pb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Labels
          </h2>
          <button
            onClick={() => setAddingLabel(true)}
            aria-label="Add label"
            className="rounded p-0.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
          >
            <Plus size={16} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {labels.map((label) => {
            const href = `/labels/${label.id}`;
            return (
              <Link key={label.id} href={href} className={linkClass(href)}>
                <Tag size={18} className="shrink-0" style={{ color: label.color }} />
                <span className="truncate">{label.name}</span>
                <Count n={label.openTaskCount} />
              </Link>
            );
          })}
        </nav>

        {addingLabel && (
          <NameColorForm
            placeholder="Label name"
            maxLength={30}
            onCreate={handleCreateLabel}
            onCancel={() => setAddingLabel(false)}
          />
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-neutral-200 px-3 pt-3">
        <span className="truncate text-sm text-neutral-700">{user?.name}</span>
        <button
          onClick={logout}
          aria-label="Log out"
          className="text-neutral-500 hover:text-red-600"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}