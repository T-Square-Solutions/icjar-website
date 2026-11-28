import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !hasRole(session.role, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        centreName: body.centreName ?? undefined,
        shortName: body.shortName ?? undefined,
        tagline: body.tagline ?? undefined,
        logoUrl: body.logoUrl !== undefined ? body.logoUrl : undefined,
        heroImageUrl: body.heroImageUrl !== undefined ? body.heroImageUrl : undefined,
        heroVideoUrl: body.heroVideoUrl !== undefined ? body.heroVideoUrl : undefined,
        address: body.address ?? undefined,
        city: body.city ?? undefined,
        state: body.state ?? undefined,
        zip: body.zip ?? undefined,
        phone: body.phone ?? undefined,
        email: body.email ?? undefined,
        googleMapsUrl: body.googleMapsUrl ?? undefined,
        googleMapsEmbedUrl: body.googleMapsEmbedUrl ?? undefined,
        timezone: body.timezone ?? undefined,
        facebookUrl: body.facebookUrl ?? undefined,
        instagramUrl: body.instagramUrl ?? undefined,
        youtubeUrl: body.youtubeUrl ?? undefined,
        twitterUrl: body.twitterUrl ?? undefined,
        aboutSummary: body.aboutSummary ?? undefined,
        missionStatement: body.missionStatement ?? undefined,
        visionStatement: body.visionStatement ?? undefined,
        historyText: body.historyText ?? undefined,
        donationEnabled:
          typeof body.donationEnabled === "boolean" ? body.donationEnabled : undefined,
        primaryDonateUrl: body.primaryDonateUrl ?? undefined,
        isSetupComplete:
          typeof body.isSetupComplete === "boolean" ? body.isSetupComplete : undefined,
        aladhanCity: body.aladhanCity ?? undefined,
        aladhanCountry: body.aladhanCountry ?? undefined,
        aladhanMethod:
          typeof body.aladhanMethod === "number" ? body.aladhanMethod : undefined,
        copyrightText: body.copyrightText ?? undefined,
      },
      create: {
        id: "default",
        centreName: body.centreName || "Islamic Center",
        shortName: body.shortName || "Masjid",
        isSetupComplete: true,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_SETTINGS",
      entityType: "SiteSettings",
      entityId: "default",
      details: `Updated site settings (${updated.centreName})`,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}

