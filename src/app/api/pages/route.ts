import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (slug) {
    const page = await prisma.pageContent.findUnique({ where: { slug } });
    return NextResponse.json(page);
  }
  const pages = await prisma.pageContent.findMany({ orderBy: { slug: "asc" } });
  return NextResponse.json(pages);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const slug = String(body.slug);
  const updated = await prisma.pageContent.upsert({
    where: { slug },
    update: {
      title: String(body.title),
      subtitle: String(body.subtitle || ""),
      content: String(body.content || ""),
    },
    create: {
      slug,
      title: String(body.title),
      subtitle: String(body.subtitle || ""),
      content: String(body.content || ""),
    },
  });
  await logAudit({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_PAGE_CONTENT",
    entityType: "PageContent",
    entityId: updated.id,
    details: `Updated page: ${slug}`,
  });
  return NextResponse.json(updated);
}

