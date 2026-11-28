import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "1";
  const session = await getSession();

  const where = includeAll && session ? {} : { status: "PUBLISHED" };
  const events = await prisma.event.findMany({
    where,
    orderBy: [{ eventDate: "asc" }],
  });
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const created = await prisma.event.create({
      data: {
        title: String(body.title),
        description: String(body.description || ""),
        category: String(body.category || "Community"),
        eventDate: new Date(body.eventDate),
        startTime: String(body.startTime || ""),
        endTime: String(body.endTime || ""),
        venue: String(body.venue || ""),
        googleMapsUrl: String(body.googleMapsUrl || ""),
        imageUrl: body.imageUrl || null,
        registrationUrl: String(body.registrationUrl || ""),
        contactInfo: String(body.contactInfo || ""),
        status: String(body.status || "PUBLISHED"),
        isFeatured: Boolean(body.isFeatured),
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_EVENT",
      entityType: "Event",
      entityId: created.id,
      details: `Created event: ${created.title}`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Failed to create event" }, { status: 400 });
  }
}

