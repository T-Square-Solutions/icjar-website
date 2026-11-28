import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "1";
  const session = await getSession();

  if (includeAll && session) {
    const items = await prisma.announcement.findMany({
      orderBy: [{ isPinned: "desc" }, { publishAt: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(items);
  }

  const now = new Date();
  const items = await prisma.announcement.findMany({
    where: {
      status: "PUBLISHED",
      publishAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: [{ isPinned: "desc" }, { priority: "desc" }, { publishAt: "desc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const publishAt = body.publishAt ? new Date(body.publishAt) : new Date();
    const status =
      body.status === "PUBLISHED" && publishAt > new Date()
        ? "SCHEDULED"
        : String(body.status || "PUBLISHED");

    const created = await prisma.announcement.create({
      data: {
        title: String(body.title),
        content: String(body.content),
        category: String(body.category || "GENERAL"),
        priority: String(body.priority || "NORMAL"),
        isPinned: Boolean(body.isPinned),
        imageUrl: body.imageUrl || null,
        publishAt,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        status,
        authorId: session.userId,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_ANNOUNCEMENT",
      entityType: "Announcement",
      entityId: created.id,
      details: `Created announcement: ${created.title}`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create announcement error:", err);
    return NextResponse.json({ error: "Failed to create announcement" }, { status: 400 });
  }
}

