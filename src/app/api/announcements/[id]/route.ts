import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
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
    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title) : undefined,
        content: body.content !== undefined ? String(body.content) : undefined,
        category: body.category !== undefined ? String(body.category) : undefined,
        priority: body.priority !== undefined ? String(body.priority) : undefined,
        isPinned: typeof body.isPinned === "boolean" ? body.isPinned : undefined,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : undefined,
        publishAt: body.publishAt ? new Date(body.publishAt) : undefined,
        expiresAt:
          body.expiresAt !== undefined ? (body.expiresAt ? new Date(body.expiresAt) : null) : undefined,
        status: body.status !== undefined ? String(body.status) : undefined,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_ANNOUNCEMENT",
      entityType: "Announcement",
      entityId: id,
      details: `Updated announcement: ${updated.title} (${updated.status})`,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update announcement error:", err);
    return NextResponse.json({ error: "Failed to update announcement" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await context.params;
  await prisma.announcement.delete({ where: { id } });

  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_ANNOUNCEMENT",
    entityType: "Announcement",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}

