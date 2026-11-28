import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole, hashPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN"])) {
    return NextResponse.json({ error: "Only Super Administrators can create users" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const password = String(body.password || "");
    const role = String(body.role || "EDITOR");

    if (!email || !name || password.length < 8) {
      return NextResponse.json(
        { error: "Name, email, and password (min 8 chars) are required." },
        { status: 400 }
      );
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await hashPassword(password),
        role,
        isActive: true,
      },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_USER",
      entityType: "User",
      entityId: created.id,
      details: `Created ${created.role}: ${created.email}`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Email already exists or invalid data" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN"])) {
    return NextResponse.json({ error: "Only Super Administrators can edit users" }, { status: 403 });
  }
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = String(body.name);
  if (body.role !== undefined) data.role = String(body.role);
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  if (body.password && String(body.password).length >= 8) {
    data.passwordHash = await hashPassword(String(body.password));
  }

  const updated = await prisma.user.update({
    where: { id: String(body.id) },
    data,
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  });

  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_USER",
    entityType: "User",
    entityId: updated.id,
    details: `Updated user ${updated.email}`,
  });

  return NextResponse.json(updated);
}

