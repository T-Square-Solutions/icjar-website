import { prisma } from "./prisma";

export async function getSiteSettings() {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (settings) return settings;
  } catch {
    // Fallback when database is unavailable (e.g. during static build)
  }

  return {
    id: "default",
    centreName: "Islamic Center (Configure in Setup)",
    shortName: "Masjid",
    tagline: "A welcoming place of worship, learning, and community.",
    logoUrl: null,
    heroImageUrl: "",
    heroVideoUrl: "",
    address: "Address pending configuration",
    city: "",
    state: "",
    zip: "",
    phone: "",
    email: "",
    googleMapsUrl: "",
    googleMapsEmbedUrl: "",
    timezone: "America/Chicago",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    twitterUrl: "",
    aboutSummary: "",
    missionStatement: "",
    visionStatement: "",
    historyText: "",
    donationEnabled: true,
    primaryDonateUrl: "/donations",
    isSetupComplete: false,
    aladhanCity: "Jonesboro",
    aladhanCountry: "US",
    aladhanMethod: 2,
    copyrightText: "Islamic Center",
    updatedAt: new Date(),
  };
}

export async function getCurrentTimetable() {
  const now = new Date();
  const current = await prisma.prayerTimetable.findFirst({
    where: {
      isCurrent: true,
      status: "PUBLISHED",
      publishAt: { lte: now },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { updatedAt: "desc" }],
  });
  if (current) return current;

  return prisma.prayerTimetable.findFirst({
    where: {
      status: "PUBLISHED",
      publishAt: { lte: now },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
  });
}

export async function getActiveAnnouncements(limit?: number) {
  const now = new Date();
  return prisma.announcement.findMany({
    where: {
      status: "PUBLISHED",
      publishAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: [{ isPinned: "desc" }, { priority: "desc" }, { publishAt: "desc" }],
    take: limit,
  });
}

export async function getActiveRamadanEidConfigs() {
  const now = new Date();
  return prisma.ramadanEidConfig.findMany({
    where: {
      isActive: true,
      isArchived: false,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export async function getPrayerTimings() {
  return prisma.prayerTiming.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getUpcomingEvents(limit?: number) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return prisma.event.findMany({
    where: {
      status: "PUBLISHED",
      eventDate: { gte: startOfToday },
    },
    orderBy: { eventDate: "asc" },
    take: limit,
  });
}

export async function getPastEvents(limit?: number) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return prisma.event.findMany({
    where: {
      status: { in: ["PUBLISHED", "ARCHIVED"] },
      eventDate: { lt: startOfToday },
    },
    orderBy: { eventDate: "desc" },
    take: limit,
  });
}

