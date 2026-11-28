import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/storage";

export async function GET() {
  const items = await prisma.galleryItem.findMany({
    orderBy: [{ createdAt: "desc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const created = await prisma.galleryItem.create({
    data: {
      title: String(body.title),
      category: String(body.category || "Community"),
      imageUrl: String(body.imageUrl),
      caption: String(body.caption || ""),
      eventDate: body.eventDate ? new Date(body.eventDate) : null,
      isFeatured: body.isFeatured !== false,
    },
  });
  return NextResponse.json(created, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (existing) {
    await prisma.galleryItem.delete({ where: { id } });
    await deleteUploadedFile(existing.imageUrl);
  }
  return NextResponse.json({ ok: true });
}

