import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    settings,
    timetables,
    prayerTimings,
    ramadanEid,
    announcements,
    events,
    services,
    donations,
    gallery,
    pages,
  ] = await Promise.all([
    prisma.siteSettings.findMany(),
    prisma.prayerTimetable.findMany(),
    prisma.prayerTiming.findMany(),
    prisma.ramadanEidConfig.findMany(),
    prisma.announcement.findMany(),
    prisma.event.findMany(),
    prisma.service.findMany(),
    prisma.donationCategory.findMany(),
    prisma.galleryItem.findMany(),
    prisma.pageContent.findMany(),
  ]);

  const backup = {
    exportedAt: new Date().toISOString(),
    exportedBy: session.email,
    data: {
      settings,
      timetables,
      prayerTimings,
      ramadanEid,
      announcements,
      events,
      services,
      donations,
      gallery,
      pages,
    },
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="masjid-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

