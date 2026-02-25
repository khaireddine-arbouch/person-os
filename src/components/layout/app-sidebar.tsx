"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  Settings,
  Shield,
  FileBarChart,
  Users,
  BookOpen,
  LogOut,
  ChevronDown,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mainNav = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Assessments", href: "/assessment", icon: ClipboardCheck },
  { label: "Results", href: "/results", icon: FileBarChart },
];

const adminNav = [
  { label: "Manage Assessments", href: "/admin/assessments", icon: BookOpen },
  { label: "Question Bank", href: "/admin/questions", icon: ClipboardCheck },
  { label: "Scoring Config", href: "/admin/scoring", icon: Activity },
  { label: "Users", href: "/admin/users", icon: Users },
];

interface SidebarProps {
  userName?: string | null;
  userRole?: string;
}

export function AppSidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex h-screen w-[256px] flex-col border-r border-neutral-200 bg-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-semibold text-sm">
          P
        </div>
        <span className="text-lg font-semibold text-neutral-900">
          PersonOS
        </span>
      </div>

      <div className="px-3 pb-3">
        <div className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-400 flex items-center justify-between">
          <span>Search...</span>
          <kbd className="text-xs border border-neutral-200 rounded px-1.5 py-0.5 text-neutral-500 font-mono">
            ⌘K
          </kbd>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3">
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-neutral-400">
          Main Menu
        </p>
        {mainNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors mb-0.5",
              isActive(item.href)
                ? "bg-brand-50 text-brand-600 font-medium"
                : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}

        {userRole === "ADMIN" && (
          <>
            <p className="mb-2 mt-6 px-3 text-xs font-medium uppercase tracking-wider text-neutral-400">
              Administration
            </p>
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors mb-0.5",
                  isActive(item.href)
                    ? "bg-brand-50 text-brand-600 font-medium"
                    : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="border-t border-neutral-200 p-3">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors mb-1",
            isActive("/settings")
              ? "bg-brand-50 text-brand-600 font-medium"
              : "text-neutral-500 hover:bg-neutral-50"
          )}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
