import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.event.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title) : undefined,
        description: body.description !== undefined ? String(body.description) : undefined,
        category: body.category !== undefined ? String(body.category) : undefined,
        eventDate: body.eventDate ? new Date(body.eventDate) : undefined,
        startTime: body.startTime !== undefined ? String(body.startTime) : undefined,
        endTime: body.endTime !== undefined ? String(body.endTime) : undefined,
        venue: body.venue !== undefined ? String(body.venue) : undefined,
        googleMapsUrl: body.googleMapsUrl !== undefined ? String(body.googleMapsUrl) : undefined,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : undefined,
        registrationUrl:
          body.registrationUrl !== undefined ? String(body.registrationUrl) : undefined,
        contactInfo: body.contactInfo !== undefined ? String(body.contactInfo) : undefined,
        status: body.status !== undefined ? String(body.status) : undefined,
        isFeatured: typeof body.isFeatured === "boolean" ? body.isFeatured : undefined,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_EVENT",
      entityType: "Event",
      entityId: id,
      details: `Updated event: ${updated.title}`,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json({ error: "Failed to update event" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await prisma.event.delete({ where: { id } });

  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_EVENT",
    entityType: "Event",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}

