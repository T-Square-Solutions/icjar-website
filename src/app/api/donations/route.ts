import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  const session = await getSession();
  const items = await prisma.donationCategory.findMany({
    where: all && session ? {} : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const created = await prisma.donationCategory.create({
    data: {
      title: String(body.title),
      description: String(body.description || ""),
      goalAmount: String(body.goalAmount || ""),
      donationUrl: String(body.donationUrl || ""),
      iconName: String(body.iconName || "Heart"),
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== false,
    },
  });
  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "CREATE_DONATION_CATEGORY",
    entityType: "DonationCategory",
    entityId: created.id,
    details: created.title,
  });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const updated = await prisma.donationCategory.update({
    where: { id: String(body.id) },
    data: {
      title: body.title !== undefined ? String(body.title) : undefined,
      description: body.description !== undefined ? String(body.description) : undefined,
      goalAmount: body.goalAmount !== undefined ? String(body.goalAmount) : undefined,
      donationUrl: body.donationUrl !== undefined ? String(body.donationUrl) : undefined,
      iconName: body.iconName !== undefined ? String(body.iconName) : undefined,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.donationCategory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

