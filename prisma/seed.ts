import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

function buildSamplePdfBuffer(monthLabel: string, year: number): Buffer {
  const textLines = [
    `SAMPLE MONTHLY PRAYER TIMETABLE - ${monthLabel.toUpperCase()} ${year}`,
    "Upload your Masjid's official JPG, PNG, or PDF flyer in /admin/timetables",
    "------------------------------------------------------------------------",
    "Prayer        Adhan (Sample)    Iqamah (Sample)",
    "Fajr          05:30 AM          05:50 AM",
    "Dhuhr         12:15 PM          12:45 PM",
    "Asr           03:15 PM          03:45 PM",
    "Maghrib       05:10 PM          05:15 PM",
    "Isha          06:45 PM          07:15 PM",
    "Jumu'ah       12:30 PM Khutbah  01:00 PM Iqamah",
    "------------------------------------------------------------------------",
    "Note: Sample placeholder timetable for development preview only.",
  ];

  const streamContent = [
    "BT",
    "/F1 14 Tf",
    "50 740 Td",
    `(${textLines[0]}) Tj`,
    "/F1 10 Tf",
    "0 -22 Td",
    `(${textLines[1]}) Tj`,
    "0 -20 Td",
    `(${textLines[2]}) Tj`,
    "/F1 11 Tf",
    ...textLines.slice(3).flatMap((line) => ["0 -20 Td", `(${line}) Tj`]),
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj + "\n";
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

async function main() {
  const adminEmail = "admin@icjar.org";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  const adminUser =
    existingAdmin ??
    (await prisma.user.create({
      data: {
        name: "Masjid Super Admin",
        email: adminEmail,
        passwordHash: await bcrypt.hash("Admin@12345!", 12),
        role: "SUPER_ADMIN",
        isActive: true,
      },
    }));

  // Sample SiteSettings (isSetupComplete = false so initial setup wizard is highlighted)
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      centreName: "Islamic Center (Sample — Configure in Setup)",
      shortName: "ICJAR",
      tagline: "A welcoming sanctuary of worship, learning, and community service.",
      address: "123 Community Way (Sample Address)",
      city: "Jonesboro",
      state: "AR",
      zip: "72401",
      phone: "(000) 000-0000",
      email: "info@example-masjid.org",
      googleMapsUrl: "https://maps.google.com/?q=Jonesboro,AR",
      googleMapsEmbedUrl: "",
      timezone: "America/Chicago",
      aboutSummary:
        "Sample overview: Replace this text in the Admin Dashboard under Initial Setup or Pages & Content with your centre's authentic history and mission.",
      missionStatement:
        "To foster a vibrant, compassionate Muslim community grounded in the Quran and Sunnah, serving neighbors through worship, education, and charity.",
      visionStatement:
        "Building generations of spiritually grounded, civic-minded believers who contribute positively to society.",
      donationEnabled: true,
      primaryDonateUrl: "/donations",
      isSetupComplete: false,
      aladhanCity: "Jonesboro",
      aladhanCountry: "US",
      aladhanMethod: 2,
      copyrightText: "Islamic Center. Sample configuration — update in Admin Settings.",
    },
  });

  // Sample Prayer Timings (only if empty)
  const timingCount = await prisma.prayerTiming.count();
  if (timingCount === 0) {
    await prisma.prayerTiming.createMany({
      data: [
        { name: "Fajr", category: "DAILY", adhanTime: "05:30 AM", iqamahTime: "05:50 AM", notes: "Sample timing", sortOrder: 1 },
        { name: "Sunrise", category: "DAILY", adhanTime: "06:52 AM", iqamahTime: "—", notes: "Ishraq 15 min after", sortOrder: 2 },
        { name: "Dhuhr", category: "DAILY", adhanTime: "12:15 PM", iqamahTime: "12:45 PM", notes: "Sample timing", sortOrder: 3 },
        { name: "Asr", category: "DAILY", adhanTime: "03:15 PM", iqamahTime: "03:45 PM", notes: "Sample timing", sortOrder: 4 },
        { name: "Maghrib", category: "DAILY", adhanTime: "05:10 PM", iqamahTime: "05:15 PM", notes: "5 min after sunset", sortOrder: 5 },
        { name: "Isha", category: "DAILY", adhanTime: "06:45 PM", iqamahTime: "07:15 PM", notes: "Sample timing", sortOrder: 6 },
        { name: "Jumu'ah Session 1", category: "JUMUAH", adhanTime: "12:30 PM", iqamahTime: "01:00 PM", notes: "Main Prayer Hall (Sample)", sortOrder: 7 },
        { name: "Jumu'ah Session 2", category: "JUMUAH", adhanTime: "01:45 PM", iqamahTime: "02:05 PM", notes: "Overflow / Youth Khutbah (Sample)", sortOrder: 8 },
        { name: "Ramadan Taraweeh", category: "RAMADAN", adhanTime: "After Isha", iqamahTime: "08:30 PM", notes: "Updated by committee during Ramadan", sortOrder: 9 },
      ],
    });
  }

  // Sample Monthly Prayer Timetable PDF
  const timetableCount = await prisma.prayerTimetable.count();
  if (timetableCount === 0) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const monthLabel = now.toLocaleString("en-US", { month: "long" });
    const uploadDir = path.join(process.cwd(), "storage", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const storedName = `sample-timetable-${year}-${month}.pdf`;
    await fs.writeFile(path.join(uploadDir, storedName), buildSamplePdfBuffer(monthLabel, year));

    await prisma.prayerTimetable.create({
      data: {
        title: `${monthLabel} ${year} Prayer Timetable (Sample)`,
        month,
        year,
        fileUrl: `/api/files/${storedName}`,
        fileName: `${monthLabel}-${year}-Sample-Timetable.pdf`,
        fileType: "application/pdf",
        fileSize: 1024,
        orientation: "PORTRAIT",
        status: "PUBLISHED",
        publishAt: now,
        isCurrent: true,
        uploadedById: adminUser.id,
      },
    });
  }

  // Sample Ramadan & Eid configs
  const ramadanCount = await prisma.ramadanEidConfig.count();
  if (ramadanCount === 0) {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const eidDate = new Date(now.getFullYear(), now.getMonth() + 2, 1);
    const partyDate = new Date(now.getFullYear(), now.getMonth() + 2, 2);

    await prisma.ramadanEidConfig.createMany({
      data: [
        {
          type: "RAMADAN",
          title: "Ramadan Mubarak — Sample Schedule",
          hijriYear: "1448 AH",
          startDate: nextMonth,
          confirmationStatus: "TENTATIVE",
          firstTaraweehDate: new Date(nextMonth.getTime() - 86400000),
          firstTaraweehTime: "08:15 PM",
          dailyTaraweehInfo: "Nightly 20 Rak'ahs with Khatam-ul-Quran led by our Huffaz. (Sample — update in Admin)",
          iftarInfo: "Community Iftar served every Friday, Saturday, and Sunday at Maghrib.",
          specialProgrammes: "Daily Fajr Tafsir reminders, Youth Qiyam nights, and Last 10 Nights I'tikaf registration.",
          donationCampaignTitle: "Support Ramadan Iftar & Zakat-ul-Fitr",
          donationCampaignUrl: "/donations",
          isActive: true,
          showCountdown: true,
        },
        {
          type: "EID_UL_FITR",
          title: "Eid-ul-Fitr Prayer & Gathering (Sample)",
          hijriYear: "1448 AH",
          startDate: eidDate,
          confirmationStatus: "TENTATIVE",
          prayerSessionsJson: JSON.stringify([
            {
              sessionName: "1st Eid Prayer",
              khutbahTime: "07:45 AM",
              time: "08:00 AM",
              venue: "Main Masjid Prayer Hall (Sample)",
              address: "Update venue in Admin > Ramadan & Eid",
              mapUrl: "",
            },
            {
              sessionName: "2nd Eid Prayer",
              khutbahTime: "09:15 AM",
              time: "09:30 AM",
              venue: "Community Convention Hall (Sample)",
              address: "Update venue in Admin > Ramadan & Eid",
              mapUrl: "",
            },
          ]),
          parkingInfo: "Additional parking available in the North Lot. Please arrive 20 minutes early.",
          specialInstructions: "Please pay Zakat-ul-Fitr before Eid prayer. Bring your own prayer mat if praying outdoors.",
          isActive: true,
          showCountdown: true,
        },
        {
          type: "EID_PARTY",
          title: "Eid Community Celebration & Family Party (Sample)",
          hijriYear: "1448 AH",
          partyDate,
          partyStartTime: "01:00 PM",
          partyEndTime: "05:00 PM",
          partyVenue: "Community Pavilion / Masjid Grounds (Sample)",
          partyDescription:
            "Join families and neighbors for food, children's games, henna, bounce houses, and community fellowship.",
          partyRegistrationUrl: "",
          familyInfo: "Open to all families and guests. Potluck & volunteer sign-ups welcome.",
          isActive: true,
          showCountdown: false,
        },
      ],
    });
  }

  // Sample Announcements
  const announcementCount = await prisma.announcement.count();
  if (announcementCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: "Welcome to Your New Masjid Website (Sample Notice)",
          content:
            "Administrators can log in at /admin to configure the centre's name, upload monthly prayer timetable flyers, and publish Ramadan & Eid announcements.",
          category: "URGENT",
          priority: "HIGH",
          isPinned: true,
          status: "PUBLISHED",
          authorId: adminUser.id,
        },
        {
          title: "Friday Jumu'ah Reminders & Parking Etiquette (Sample)",
          content:
            "Please carpool when possible and follow volunteer parking attendants' directions so everyone can attend Jumu'ah comfortably.",
          category: "PRAYER_CHANGE",
          priority: "NORMAL",
          isPinned: false,
          status: "PUBLISHED",
          authorId: adminUser.id,
        },
      ],
    });
  }

  // Sample Events
  const eventCount = await prisma.event.count();
  if (eventCount === 0) {
    const in5Days = new Date(Date.now() + 5 * 86400000);
    const in12Days = new Date(Date.now() + 12 * 86400000);
    await prisma.event.createMany({
      data: [
        {
          title: "Weekly Family Seerah & Dinner Night (Sample)",
          description:
            "An uplifting evening reflecting on the life of Prophet Muhammad (peace be upon him), followed by a community dinner.",
          category: "Education",
          eventDate: in5Days,
          startTime: "06:30 PM",
          endTime: "08:30 PM",
          venue: "Main Multipurpose Hall (Sample)",
          status: "PUBLISHED",
          isFeatured: true,
        },
        {
          title: "Weekend Youth Halaqa & Sports (Sample)",
          description:
            "Interactive Islamic mentorship circle for middle and high school youth followed by basketball and refreshments.",
          category: "Youth",
          eventDate: in12Days,
          startTime: "04:00 PM",
          endTime: "06:30 PM",
          venue: "Youth Center & Courtyard (Sample)",
          status: "PUBLISHED",
          isFeatured: true,
        },
      ],
    });
  }

  // Sample Services
  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          title: "Five Daily & Jumu'ah Prayers",
          description: "Open daily for all five obligatory prayers and Friday congregational sermons.",
          iconName: "Moon",
          scheduleInfo: "Daily from Fajr through Isha",
          sortOrder: 1,
        },
        {
          title: "Quran & Islamic Education",
          description: "Structured Quran memorization, Tajweed, and weekend Islamic studies for children and adults.",
          iconName: "BookOpen",
          scheduleInfo: "Weekends & Evening Halaqas",
          sortOrder: 2,
        },
        {
          title: "Nikah & Marriage Services",
          description: "Islamic marriage solemnization (Nikah), pre-marital counseling, and official certification.",
          iconName: "HeartHandshake",
          scheduleInfo: "By appointment with the Imam",
          sortOrder: 3,
        },
        {
          title: "Funeral & Janazah Services",
          description: "Compassionate support for families including Janazah prayer arrangements and burial guidance.",
          iconName: "ShieldCheck",
          scheduleInfo: "24/7 Community Support",
          sortOrder: 4,
        },
        {
          title: "Community & New Muslim Support",
          description: "Welcoming mentorship, Shahada support, food pantry outreach, and family assistance.",
          iconName: "Users",
          scheduleInfo: "Open to all community members",
          sortOrder: 5,
        },
        {
          title: "Youth & Family Programs",
          description: "Mentorship circles, workshops, and family-friendly gatherings throughout the year.",
          iconName: "Sparkles",
          scheduleInfo: "Weekly & Monthly",
          sortOrder: 6,
        },
      ],
    });
  }

  // Sample Donation Categories
  const donationCount = await prisma.donationCategory.count();
  if (donationCount === 0) {
    await prisma.donationCategory.createMany({
      data: [
        {
          title: "Masjid Operations & Maintenance",
          description: "Support daily utilities, cleaning, facility upkeep, and community services.",
          iconName: "Building2",
          donationUrl: "/contact",
          sortOrder: 1,
        },
        {
          title: "Zakat & Community Relief",
          description: "100% distributed to eligible local families and individuals in need.",
          iconName: "HandHeart",
          donationUrl: "/contact",
          sortOrder: 2,
        },
        {
          title: "Islamic Education & Youth",
          description: "Sponsor Quran classes, weekend school supplies, and youth mentorship programs.",
          iconName: "GraduationCap",
          donationUrl: "/contact",
          sortOrder: 3,
        },
      ],
    });
  }

  // Sample PageContent
  const pages = [
    {
      slug: "about",
      title: "About Our Islamic Centre",
      subtitle: "Serving the community through faith, knowledge, and compassion.",
      content:
        "This is a sample About Us page. Log in to the Admin Dashboard > Pages and Content to share your centre's history, leadership, and vision.",
    },
    {
      slug: "education",
      title: "Islamic Education & Quran Programs",
      subtitle: "Nurturing lifelong learners of the Quran and prophetic wisdom.",
      content:
        "Configure your Quran Nazirah, Hifz, Weekend Islamic School, and adult Tafsir schedules in the Admin Dashboard.",
    },
    {
      slug: "services",
      title: "Community Services",
      subtitle: "Supporting every stage of life with care and dignity.",
      content:
        "Explore our religious, educational, and social services below. Contact the Masjid office for appointments.",
    },
  ];

  for (const page of pages) {
    await prisma.pageContent.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  console.log("Database seeded successfully. Default Super Admin:", adminEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

