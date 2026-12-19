"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { CalendarDays, CalendarRange, Inbox, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const navItems = [
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/today", label: "Today", icon: CalendarDays },
  { href: "/upcoming", label: "Upcoming", icon: CalendarRange },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-6 border-r border-neutral-200 bg-neutral-50 p-3">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === href
                ? "bg-red-50 font-medium text-red-600"
                : "text-neutral-700 hover:bg-neutral-200/60"
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      {/* Projects section returns in the next step, backed by the real API */}

      <div className="mt-auto flex items-center justify-between border-t border-neutral-200 px-3 pt-3">
        <span className="truncate text-sm text-neutral-700">{user?.name}</span>
        <button onClick={logout} aria-label="Log out" className="text-neutral-500 hover:text-red-600">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}