"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ListChecks,
  CalendarDays,
  Building2,
  Users,
  Upload,
} from "lucide-react";

const NAV = [
  { href: "/tasks", label: "All tasks", icon: ListChecks },
  { href: "/week", label: "Week", icon: CalendarDays },
  { href: "/clients", label: "Clients", icon: Building2 },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/import", label: "Import CSV", icon: Upload },
] as const;

export function SideNav() {
  const pathname = usePathname();
  return (
    <aside className="flex w-56 flex-col border-r border-slate-200 bg-white">
      <div className="px-5 py-5">
        <div className="text-base font-semibold tracking-tight text-brand-700">
          Phloing
        </div>
        <div className="text-xs text-slate-500">ClickUp Dashboard</div>
      </div>
      <nav className="flex-1 px-2 pb-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname?.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                active
                  ? "bg-brand-50 font-medium text-brand-800"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
