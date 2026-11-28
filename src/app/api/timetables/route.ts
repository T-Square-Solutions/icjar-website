import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/storage";
import { logAudit } from "@/lib/audit";
import { getMonthName } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const status = searchParams.get("status");
  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const includeAll = searchParams.get("all") === "1";

  const session = await getSession();

  const where: Record<string, unknown> = {};
  if (status) {
    where.status = status;
  } else if (!includeAll || !session) {
    where.status = { in: ["PUBLISHED", "ARCHIVED"] };
  }
  if (month) where.month = Number(month);
  if (year) where.year = Number(year);

  const timetables = await prisma.prayerTimetable.findMany({
    where,
    orderBy: [{ isCurrent: "desc" }, { year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
    include: {
      uploadedBy: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json(timetables);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const month = Number(formData.get("month"));
    const year = Number(formData.get("year"));
    const orientation = String(formData.get("orientation") || "PORTRAIT");
    const status = String(formData.get("status") || "PUBLISHED");
    const publishAtRaw = formData.get("publishAt") ? String(formData.get("publishAt")) : null;
    const customTitle = String(formData.get("title") || "").trim();
    const archivePrevious = formData.get("archivePrevious") !== "false";

    if (!month || month < 1 || month > 12 || !year || year < 2020 || year > 2100) {
      return NextResponse.json({ error: "Valid month (1-12) and year are required." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Timetable flyer file (JPG, PNG, or PDF) is required." }, { status: 400 });
    }

    const saved = await saveUploadedFile(file, { allowPdf: true });
    const title = customTitle || `${getMonthName(month)} ${year} Prayer Timetable`;
    const publishAt = publishAtRaw ? new Date(publishAtRaw) : new Date();
    const isPublishNow = status === "PUBLISHED" && publishAt <= new Date();

    // Enforce only one active/published/scheduled timetable per month/year:
    // Archive any existing PUBLISHED/SCHEDULED timetable for the same month & year
    await prisma.prayerTimetable.updateMany({
      where: {
        month,
        year,
        status: { in: ["PUBLISHED", "SCHEDULED"] },
      },
      data: {
        status: "ARCHIVED",
        isCurrent: false,
      },
    });

    // If publishing now and archivePrevious is enabled, archive previous current timetables
    if (isPublishNow && archivePrevious) {
      await prisma.prayerTimetable.updateMany({
        where: {
          isCurrent: true,
          NOT: { month, year },
        },
        data: {
          status: "ARCHIVED",
          isCurrent: false,
        },
      });
    } else if (isPublishNow) {
      await prisma.prayerTimetable.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });
    }

    const created = await prisma.prayerTimetable.create({
      data: {
        title,
        month,
        year,
        fileUrl: saved.fileUrl,
        fileName: saved.fileName,
        fileType: saved.fileType,
        fileSize: saved.fileSize,
        orientation,
        status: publishAt > new Date() && status === "PUBLISHED" ? "SCHEDULED" : status,
        publishAt,
        isCurrent: isPublishNow,
        uploadedById: session.userId,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_TIMETABLE",
      entityType: "PrayerTimetable",
      entityId: created.id,
      details: `Uploaded ${created.title} (${created.status})`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload timetable";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

