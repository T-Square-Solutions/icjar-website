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

    const updated = await prisma.ramadanEidConfig.update({
      where: { id },
      data: {
        type: body.type !== undefined ? String(body.type) : undefined,
        title: body.title !== undefined ? String(body.title) : undefined,
        hijriYear: body.hijriYear !== undefined ? String(body.hijriYear) : undefined,
        startDate:
          body.startDate !== undefined ? (body.startDate ? new Date(body.startDate) : null) : undefined,
        endDate:
          body.endDate !== undefined ? (body.endDate ? new Date(body.endDate) : null) : undefined,
        confirmationStatus:
          body.confirmationStatus !== undefined ? String(body.confirmationStatus) : undefined,
        firstTaraweehDate:
          body.firstTaraweehDate !== undefined
            ? body.firstTaraweehDate
              ? new Date(body.firstTaraweehDate)
              : null
            : undefined,
        firstTaraweehTime:
          body.firstTaraweehTime !== undefined ? String(body.firstTaraweehTime) : undefined,
        dailyTaraweehInfo:
          body.dailyTaraweehInfo !== undefined ? String(body.dailyTaraweehInfo) : undefined,
        iftarInfo: body.iftarInfo !== undefined ? String(body.iftarInfo) : undefined,
        specialProgrammes:
          body.specialProgrammes !== undefined ? String(body.specialProgrammes) : undefined,
        donationCampaignTitle:
          body.donationCampaignTitle !== undefined ? String(body.donationCampaignTitle) : undefined,
        donationCampaignUrl:
          body.donationCampaignUrl !== undefined ? String(body.donationCampaignUrl) : undefined,
        prayerSessionsJson:
          body.prayerSessions !== undefined
            ? JSON.stringify(body.prayerSessions)
            : body.prayerSessionsJson !== undefined
            ? String(body.prayerSessionsJson)
            : undefined,
        parkingInfo: body.parkingInfo !== undefined ? String(body.parkingInfo) : undefined,
        specialInstructions:
          body.specialInstructions !== undefined ? String(body.specialInstructions) : undefined,
        partyDate:
          body.partyDate !== undefined ? (body.partyDate ? new Date(body.partyDate) : null) : undefined,
        partyStartTime:
          body.partyStartTime !== undefined ? String(body.partyStartTime) : undefined,
        partyEndTime: body.partyEndTime !== undefined ? String(body.partyEndTime) : undefined,
        partyVenue: body.partyVenue !== undefined ? String(body.partyVenue) : undefined,
        partyDescription:
          body.partyDescription !== undefined ? String(body.partyDescription) : undefined,
        partyRegistrationUrl:
          body.partyRegistrationUrl !== undefined ? String(body.partyRegistrationUrl) : undefined,
        familyInfo: body.familyInfo !== undefined ? String(body.familyInfo) : undefined,
        flyerUrl: body.flyerUrl !== undefined ? body.flyerUrl : undefined,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
        isArchived: typeof body.isArchived === "boolean" ? body.isArchived : undefined,
        expiresAt:
          body.expiresAt !== undefined ? (body.expiresAt ? new Date(body.expiresAt) : null) : undefined,
        showCountdown: typeof body.showCountdown === "boolean" ? body.showCountdown : undefined,
      },
    });

    await logAudit({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_RAMADAN_EID",
      entityType: "RamadanEidConfig",
      entityId: id,
      details: `Updated ${updated.type}: ${updated.title}`,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update Ramadan/Eid error:", err);
    return NextResponse.json({ error: "Failed to update Ramadan/Eid entry" }, { status: 400 });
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
  await prisma.ramadanEidConfig.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

