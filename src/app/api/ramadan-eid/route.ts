import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const configs = await prisma.ramadanEidConfig.findMany({
    orderBy: [{ isArchived: "asc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json(configs);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const created = await prisma.ramadanEidConfig.create({
      data: {
        type: String(body.type || "RAMADAN"),
        title: String(body.title || "Ramadan / Eid Update"),
        hijriYear: String(body.hijriYear || ""),
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        confirmationStatus: String(body.confirmationStatus || "TENTATIVE"),
        firstTaraweehDate: body.firstTaraweehDate ? new Date(body.firstTaraweehDate) : null,
        firstTaraweehTime: String(body.firstTaraweehTime || ""),
        dailyTaraweehInfo: String(body.dailyTaraweehInfo || ""),
        iftarInfo: String(body.iftarInfo || ""),
        specialProgrammes: String(body.specialProgrammes || ""),
        donationCampaignTitle: String(body.donationCampaignTitle || ""),
        donationCampaignUrl: String(body.donationCampaignUrl || ""),
        prayerSessionsJson:
          typeof body.prayerSessionsJson === "string"
            ? body.prayerSessionsJson
            : JSON.stringify(body.prayerSessions || []),
        parkingInfo: String(body.parkingInfo || ""),
        specialInstructions: String(body.specialInstructions || ""),
        partyDate: body.partyDate ? new Date(body.partyDate) : null,
        partyStartTime: String(body.partyStartTime || ""),
        partyEndTime: String(body.partyEndTime || ""),
        partyVenue: String(body.partyVenue || ""),
        partyDescription: String(body.partyDescription || ""),
        partyRegistrationUrl: String(body.partyRegistrationUrl || ""),
        familyInfo: String(body.familyInfo || ""),
        flyerUrl: body.flyerUrl || null,
        isActive: body.isActive !== false,
        isArchived: Boolean(body.isArchived),
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        showCountdown: body.showCountdown !== false,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_RAMADAN_EID",
      entityType: "RamadanEidConfig",
      entityId: created.id,
      details: `Created ${created.type}: ${created.title}`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Ramadan/Eid create error:", err);
    return NextResponse.json({ error: "Failed to save Ramadan/Eid entry" }, { status: 400 });
  }
}

