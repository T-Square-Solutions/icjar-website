import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
import { deleteUploadedFile, saveUploadedFile } from "@/lib/storage";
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
    const existing = await prisma.prayerTimetable.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Timetable not found" }, { status: 404 });
    }

    const contentType = req.headers.get("content-type") || "";
    let updates: Record<string, unknown> = {};
    let makeCurrent = false;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      if (formData.has("title")) updates.title = String(formData.get("title"));
      if (formData.has("month")) updates.month = Number(formData.get("month"));
      if (formData.has("year")) updates.year = Number(formData.get("year"));
      if (formData.has("orientation")) updates.orientation = String(formData.get("orientation"));
      if (formData.has("status")) updates.status = String(formData.get("status"));
      if (formData.has("isCurrent")) makeCurrent = formData.get("isCurrent") === "true";

      if (file instanceof File && file.size > 0) {
        const saved = await saveUploadedFile(file, { allowPdf: true });
        await deleteUploadedFile(existing.fileUrl);
        updates.fileUrl = saved.fileUrl;
        updates.fileName = saved.fileName;
        updates.fileType = saved.fileType;
        updates.fileSize = saved.fileSize;
      }
    } else {
      const body = await req.json();
      if (body.title !== undefined) updates.title = String(body.title);
      if (body.month !== undefined) updates.month = Number(body.month);
      if (body.year !== undefined) updates.year = Number(body.year);
      if (body.orientation !== undefined) updates.orientation = String(body.orientation);
      if (body.status !== undefined) updates.status = String(body.status);
      if (body.publishAt !== undefined) updates.publishAt = new Date(body.publishAt);
      if (body.isCurrent === true) makeCurrent = true;
      if (body.isCurrent === false) updates.isCurrent = false;
    }

    if (updates.status === "ARCHIVED") {
      updates.isCurrent = false;
    }

    if (makeCurrent || updates.status === "PUBLISHED") {
      if (makeCurrent) {
        await prisma.prayerTimetable.updateMany({
          where: { isCurrent: true, NOT: { id } },
          data: { isCurrent: false, status: "ARCHIVED" },
        });
        updates.isCurrent = true;
        updates.status = "PUBLISHED";
      }
    }

    const updated = await prisma.prayerTimetable.update({
      where: { id },
      data: updates,
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_TIMETABLE",
      entityType: "PrayerTimetable",
      entityId: id,
      details: `Updated ${updated.title} (${updated.status}, current=${updated.isCurrent})`,
    });

    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update timetable";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.prayerTimetable.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Timetable not found" }, { status: 404 });
  }

  await prisma.prayerTimetable.delete({ where: { id } });
  await deleteUploadedFile(existing.fileUrl);

  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_TIMETABLE",
    entityType: "PrayerTimetable",
    entityId: id,
    details: `Permanently deleted ${existing.title}`,
  });

  return NextResponse.json({ ok: true });
}

