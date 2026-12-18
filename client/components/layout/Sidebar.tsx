"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { CalendarDays, CalendarRange, Hash, Inbox, LogOut } from "lucide-react";
import { projects } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";

const navItems = [
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/today", label: "Today", icon: CalendarDays },
  { href: "/upcoming", label: "Upcoming", icon: CalendarRange },
];

export default function Sidebar() {

  const { user, logout } = useAuth();
  const pathname = usePathname();

  const linkClass = (href: string) =>
    clsx(
      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
      (pathname === href)
        ? "bg-red-50 font-medium text-red-600"
        : "text-neutral-700 hover:bg-neutral-200/60"
    );

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-6 border-r border-neutral-200 bg-neutral-50 p-3">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={linkClass(href)}>
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div>
        <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Projects
        </h2>
        <nav className="flex flex-col gap-1">
          {
            projects
              .filter((p) => !p.isInbox)
              .map((project) => (
                // Link: navigates without a full page reload.
                <Link key= {project.id} href={`/projects/${project.id}`} className={linkClass(`/projects/${project.id}`)} >
                  <Hash size={18} style={{ color: project.color }} />
                  {project.name}
                </Link>
              ))
            }
        </nav>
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

