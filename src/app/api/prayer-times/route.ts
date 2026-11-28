import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const timings = await prisma.prayerTiming.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json(timings);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const items = Array.isArray(body.timings) ? body.timings : [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.id) {
        await prisma.prayerTiming.update({
          where: { id: item.id },
          data: {
            name: String(item.name),
            category: String(item.category || "DAILY"),
            adhanTime: String(item.adhanTime || ""),
            iqamahTime: String(item.iqamahTime || ""),
            notes: String(item.notes || ""),
            sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : i + 1,
            isActive: typeof item.isActive === "boolean" ? item.isActive : true,
          },
        });
      } else {
        await prisma.prayerTiming.create({
          data: {
            name: String(item.name),
            category: String(item.category || "DAILY"),
            adhanTime: String(item.adhanTime || ""),
            iqamahTime: String(item.iqamahTime || ""),
            notes: String(item.notes || ""),
            sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : i + 1,
            isActive: typeof item.isActive === "boolean" ? item.isActive : true,
          },
        });
      }
    }

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_PRAYER_TIMES",
      entityType: "PrayerTiming",
      details: `Updated ${items.length} prayer timing entries`,
    });

    const updated = await prisma.prayerTiming.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update prayer timings error:", err);
    return NextResponse.json({ error: "Failed to save prayer timings" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await prisma.prayerTiming.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

