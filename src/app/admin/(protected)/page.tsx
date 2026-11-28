import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentTimetable, getSiteSettings } from "@/lib/public-data";
import { getMonthName, formatShortDate } from "@/lib/constants";
import {
  FileSpreadsheet,
  Bell,
  Calendar,
  Moon,
  Plus,
  Clock,
  Settings,
  Mail,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    settings,
    currentTimetable,
    activeAnnouncementsCount,
    upcomingEventsCount,
    ramadanCount,
    unreadMessagesCount,
    recentLogs,
  ] = await Promise.all([
    getSiteSettings(),
    getCurrentTimetable(),
    prisma.announcement.count({ where: { status: "PUBLISHED" } }),
    prisma.event.count({
      where: { status: "PUBLISHED", eventDate: { gte: new Date() } },
    }),
    prisma.ramadanEidConfig.count({ where: { isActive: true, isArchived: false } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">
            Committee Dashboard
          </h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            Manage monthly prayer flyers, Ramadan &amp; Eid dates, announcements, and events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/timetables"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Upload Monthly Flyer
          </Link>
          <Link
            href="/admin/announcements"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c59b38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b58c2e]"
          >
            <Plus className="h-4 w-4" /> New Announcement
          </Link>
        </div>
      </div>

      {!settings.isSetupComplete && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-amber-950">Complete Your Masjid Initial Setup</h2>
            <p className="text-sm text-amber-900/80">
              Update your centre name, logo, address, phone number, timezone, and donation links.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            <Settings className="h-4 w-4" /> Open Setup
          </Link>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/admin/timetables"
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Flyer</span>
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <p className="mt-3 font-serif text-xl font-bold text-emerald-950">
            {currentTimetable
              ? `${getMonthName(currentTimetable.month)} ${currentTimetable.year}`
              : "None Published"}
          </p>
          <p className="mt-1 text-xs text-emerald-900/60">Click to upload or archive</p>
        </Link>

        <Link
          href="/admin/ramadan-eid"
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-semibold uppercase tracking-wider">Ramadan &amp; Eid</span>
            <Moon className="h-5 w-5" />
          </div>
          <p className="mt-3 font-serif text-xl font-bold text-emerald-950">
            {ramadanCount} Active Banners
          </p>
          <p className="mt-1 text-xs text-emerald-900/60">Dates, Taraweeh, Eid sessions</p>
        </Link>

        <Link
          href="/admin/announcements"
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-semibold uppercase tracking-wider">Announcements</span>
            <Bell className="h-5 w-5" />
          </div>
          <p className="mt-3 font-serif text-xl font-bold text-emerald-950">
            {activeAnnouncementsCount} Published
          </p>
          <p className="mt-1 text-xs text-emerald-900/60">Pin urgent notices to homepage</p>
        </Link>

        <Link
          href="/admin/events"
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-semibold uppercase tracking-wider">Upcoming Events</span>
            <Calendar className="h-5 w-5" />
          </div>
          <p className="mt-3 font-serif text-xl font-bold text-emerald-950">
            {upcomingEventsCount} Scheduled
          </p>
          <p className="mt-1 text-xs text-emerald-900/60">Auto-archives past events</p>
        </Link>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-serif text-xl font-bold text-emerald-950">Quick Actions</h2>
          <div className="grid gap-2.5">
            <Link
              href="/admin/timetables"
              className="flex items-center justify-between rounded-xl border border-emerald-900/10 px-4 py-3 text-sm font-medium hover:bg-emerald-50"
            >
              <span className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                Add New Monthly Prayer Flyer
              </span>
              <span>→</span>
            </Link>
            <Link
              href="/admin/prayer-times"
              className="flex items-center justify-between rounded-xl border border-emerald-900/10 px-4 py-3 text-sm font-medium hover:bg-emerald-50"
            >
              <span className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-emerald-700" />
                Update Daily / Jumu&apos;ah Iqamah Times
              </span>
              <span>→</span>
            </Link>
            <Link
              href="/admin/ramadan-eid"
              className="flex items-center justify-between rounded-xl border border-emerald-900/10 px-4 py-3 text-sm font-medium hover:bg-emerald-50"
            >
              <span className="flex items-center gap-2.5">
                <Moon className="h-4 w-4 text-emerald-700" />
                Update Ramadan / Eid &amp; Party Dates
              </span>
              <span>→</span>
            </Link>
            <Link
              href="/admin/contact"
              className="flex items-center justify-between rounded-xl border border-emerald-900/10 px-4 py-3 text-sm font-medium hover:bg-emerald-50"
            >
              <span className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-emerald-700" />
                Contact Inbox ({unreadMessagesCount} unread)
              </span>
              <span>→</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-emerald-950 mb-4">
            Recent Administrative Activity
          </h2>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-emerald-900/60">No activity logged yet.</p>
          ) : (
            <div className="divide-y divide-emerald-900/10 text-sm">
              {recentLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-emerald-950">
                      {log.action.replace(/_/g, " ")} —{" "}
                      <span className="text-emerald-800">{log.details || log.entityType}</span>
                    </p>
                    <p className="text-xs text-emerald-900/60">{log.userEmail}</p>
                  </div>
                  <span className="text-xs text-emerald-900/60 shrink-0">
                    {formatShortDate(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

