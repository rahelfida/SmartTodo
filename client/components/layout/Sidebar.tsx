"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import {
  CalendarDays,
  CalendarRange,
  CheckCheck,
  Hash,
  Inbox,
  LogOut,
  Plus,
  Search,
  Tag,
} from "lucide-react";
import NameColorForm from "@/components/ui/NameColorForm";
import { useLabels } from "@/hooks/useLabels";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/lib/auth-context";
import { APP_NAME } from "@/lib/config";
import { normalizeLabelName } from "@/lib/labels";

function Count({ n, active }: { n?: number; active: boolean }) {
  if (!n) return null;
  return (
    <span
      className={clsx(
        "ml-auto rounded-full px-2 py-0.5 text-xs font-medium",
        active ? "bg-brand-100 text-brand-700" : "bg-neutral-100 text-neutral-500"
      )}
    >
      {n}
    </span>
  );
}

function SectionHeader({ title, addLabel, onAdd }: { title: string; addLabel: string; onAdd: () => void }) {
  return (
    <div className="flex items-center justify-between px-3 pb-2">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{title}</h2>
      <button
        onClick={onAdd}
        aria-label={addLabel}
        className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-600 text-white hover:bg-brand-700"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { projects, createProject } = useProjects();
  const { labels, createLabel } = useLabels();
  const [addingProject, setAddingProject] = useState(false);
  const [addingLabel, setAddingLabel] = useState(false);

  const inbox = projects.find((p) => p.isInbox);
  const userProjects = projects.filter((p) => !p.isInbox);

  const navItems = [
    { href: "/search", label: "Search", icon: Search, count: undefined, shortcut: "/" },
    { href: "/inbox", label: "Inbox", icon: Inbox, count: inbox?.openTaskCount, shortcut: undefined },
    { href: "/today", label: "Today", icon: CalendarDays, count: undefined, shortcut: undefined },
    { href: "/upcoming", label: "Upcoming", icon: CalendarRange, count: undefined, shortcut: undefined },
  ];

  const linkClass = (href: string) =>
    clsx(
      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
      pathname === href
        ? "bg-brand-50 font-medium text-brand-700"
        : "text-neutral-600 hover:bg-neutral-100"
    );

  async function handleCreateProject(name: string, color: string) {
    const project = await createProject({ name, color });
    setAddingProject(false);
    router.push(`/projects/${project.id}`);
  }

  async function handleCreateLabel(name: string, color: string) {
    const label = await createLabel({ name: normalizeLabelName(name), color });
    setAddingLabel(false);
    router.push(`/labels/${label.id}`);
  }

  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <aside className="flex h-full w-full flex-col gap-6 overflow-y-auto border-r border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-3 px-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
          <CheckCheck size={20} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-neutral-900">{APP_NAME}</p>
          <p className="text-xs text-neutral-500">Workspace</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, count, shortcut }) => (
          <Link key={href} href={href} className={linkClass(href)}>
            <Icon size={18} />
            {label}
            <Count n={count} active={pathname === href} />
            {shortcut && (
              <kbd className="ml-auto rounded border border-neutral-300 px-1.5 text-xs text-neutral-500">
                {shortcut}
              </kbd>
            )}
          </Link>
        ))}
      </nav>

      <div>
        <SectionHeader title="Projects" addLabel="Add project" onAdd={() => setAddingProject(true)} />
        <nav className="flex flex-col gap-1">
          {userProjects.map((project) => {
            const href = `/projects/${project.id}`;
            return (
              <Link key={project.id} href={href} className={linkClass(href)}>
                <Hash size={18} className="shrink-0" style={{ color: project.color }} />
                <span className="truncate">{project.name}</span>
                <Count n={project.openTaskCount} active={pathname === href} />
              </Link>
            );
          })}
        </nav>
        {addingProject && (
          <NameColorForm
            placeholder="Project name"
            onCreate={handleCreateProject}
            onCancel={() => setAddingProject(false)}
          />
        )}
      </div>

      <div>
        <SectionHeader title="Labels" addLabel="Add label" onAdd={() => setAddingLabel(true)} />
        <nav className="flex flex-col gap-1">
          {labels.map((label) => {
            const href = `/labels/${label.id}`;
            return (
              <Link key={label.id} href={href} className={linkClass(href)}>
                <Tag size={18} className="shrink-0" style={{ color: label.color }} />
                <span className="truncate">{label.name}</span>
                <Count n={label.openTaskCount} active={pathname === href} />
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

      <div className="mt-auto flex items-center gap-3 border-t border-neutral-100 pt-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-neutral-800">{user?.name}</p>
          <p className="truncate text-xs text-neutral-500">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          aria-label="Log out"
          className="rounded p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}