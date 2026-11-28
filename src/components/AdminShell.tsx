"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileSpreadsheet,
  Moon,
  Bell,
  Calendar,
  FileText,
  Image as ImageIcon,
  Heart,
  Mail,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";

const MENU_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/prayer-times", label: "Prayer Times & Flyer", icon: FileSpreadsheet },
  { href: "/admin/ramadan-eid", label: "Ramadan & Eid", icon: Moon },
  { href: "/admin/announcements", label: "Announcements", icon: Bell },
  { href: "/admin/events", label: "Events", icon: Calendar },
  { href: "/admin/pages", label: "Pages & Services", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/donations", label: "Donations", icon: Heart },
  { href: "/admin/contact", label: "Contact & Inbox", icon: Mail },
  { href: "/admin/users", label: "Users & Audit Logs", icon: Users },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
];

export function AdminShell({
  user,
  centreName,
  children,
}: {
  user: SessionPayload;
  centreName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col bg-[#032218] text-emerald-50">
      <div className="border-b border-emerald-800/60 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e4be63]">
          Admin Portal
        </p>
        <p className="mt-0.5 font-serif text-base font-bold text-white truncate">
          {centreName}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#c59b38] text-white shadow-sm"
                  : "text-emerald-100/80 hover:bg-emerald-900/70 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-emerald-800/60 p-4 space-y-2">
        <div className="rounded-xl bg-emerald-900/50 px-3 py-2 text-xs">
          <p className="font-semibold text-white truncate">{user.name}</p>
          <p className="text-emerald-200/70 truncate">
            {user.role.replace("_", " ")}
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-700/60 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-800/50"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View Live Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-950/60 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/70"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6f4]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-emerald-900/10">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{navContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-emerald-900/10 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 px-3 py-2 text-sm font-semibold text-emerald-950"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            Menu
          </button>
          <span className="font-serif text-sm font-bold text-emerald-950 truncate">
            {centreName}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

