import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Sparkles,
  Moon,
  Heart,
  ExternalLink,
  BookOpen,
  HeartHandshake,
  Users,
  ShieldCheck,
  Building2,
  HandHeart,
  GraduationCap,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getSiteSettings,
  getCurrentTimetable,
  getActiveAnnouncements,
  getActiveRamadanEidConfigs,
  getPrayerTimings,
  getUpcomingEvents,
} from "@/lib/public-data";
import { formatDate, formatShortDate } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { TimetableViewer } from "@/components/TimetableViewer";
import { CountdownBadge } from "@/components/CountdownBadge";
import { ContactForm } from "@/components/ContactForm";
import { HeroBackground } from "@/components/HeroBackground";
import { AnnouncementsCarousel } from "@/components/AnnouncementsCarousel";

export const dynamic = "force-dynamic";

function renderIcon(name: string, className = "h-6 w-6") {
  switch (name) {
    case "Moon":
      return <Moon className={className} />;
    case "BookOpen":
      return <BookOpen className={className} />;
    case "HeartHandshake":
      return <HeartHandshake className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Users":
      return <Users className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Building2":
      return <Building2 className={className} />;
    case "HandHeart":
      return <HandHeart className={className} />;
    case "GraduationCap":
      return <GraduationCap className={className} />;
    default:
      return <Heart className={className} />;
  }
}

export default async function HomePage() {
  const [
    settings,
    currentTimetable,
    announcements,
    ramadanEidConfigs,
    prayerTimings,
    upcomingEvents,
    services,
    donationCategories,
    galleryItems,
  ] = await Promise.all([
    getSiteSettings(),
    getCurrentTimetable(),
    getActiveAnnouncements(6),
    getActiveRamadanEidConfigs(),
    getPrayerTimings(),
    getUpcomingEvents(6),
    prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.donationCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.galleryItem.findMany({ where: { isFeatured: true }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const dailyPrayers = prayerTimings.filter((p) => p.category === "DAILY");
  const jumuahPrayers = prayerTimings.filter((p) => p.category === "JUMUAH");
  const specialPrayers = prayerTimings.filter(
    (p) => p.category === "SPECIAL" || p.category === "RAMADAN"
  );

  const fullAddress = [settings.address, settings.city, settings.state, settings.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen flex flex-col">
      {!settings.isSetupComplete && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm text-amber-950 no-print">
          <strong>Initial Setup Pending:</strong> Sample content is currently displayed.{" "}
          <Link href="/admin/settings" className="underline font-semibold hover:text-amber-800">
            Configure your Islamic Centre details in Admin Setup →
          </Link>
        </div>
      )}

      <SiteHeader settings={settings} />

      <main className="flex-1">
        {/* FULL-BLEED HERO SECTION */}
        <section className="relative overflow-hidden bg-[#022419] text-white min-h-[540px] sm:min-h-[620px] flex items-center">
          <HeroBackground
            heroImageUrl={settings.heroImageUrl}
            heroVideoUrl={settings.heroVideoUrl}
            centreName={settings.centreName}
          />
          {/* Light, balanced gradient overlay so the Masjid image/video shines through clearly */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#022419]/65 via-[#022419]/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#022419]/45 via-transparent to-transparent" />
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.03]" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e4be63]/50 bg-[#022419]/70 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#f3d88e] uppercase backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Assalamu Alaikum wa Rahmatullahi wa Barakatuh
              </span>
              <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1] drop-shadow-sm">
                {settings.centreName}
              </h1>
              <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-emerald-50/95 drop-shadow-sm">
                {settings.tagline}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/prayer-times"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#c59b38] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/25 hover:bg-[#b58c2e] transition"
                >
                  <Clock className="h-4 w-4" />
                  Prayer Times &amp; Monthly Flyer
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#022419]/55 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition"
                >
                  About Us
                </Link>
                {settings.donationEnabled && (
                  <Link
                    href="/donations"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#e4be63]/60 bg-[#022419]/70 px-6 py-3.5 text-sm font-semibold text-[#f3d88e] backdrop-blur-sm hover:bg-emerald-900/80 transition"
                  >
                    <Heart className="h-4 w-4" />
                    Donate
                  </Link>
                )}
              </div>

              {/* Compact Today's Jama'ah Strip */}
              <div className="mt-8 rounded-2xl border border-white/20 bg-[#022419]/75 p-4 backdrop-blur-md shadow-xl">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
                    Today&apos;s Jama&apos;ah Timings
                  </p>
                  <Link href="/prayer-times" className="text-xs text-emerald-200 hover:text-white underline">
                    Full Schedule →
                  </Link>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                  {dailyPrayers.slice(0, 6).map((prayer) => (
                    <div key={prayer.id} className="rounded-xl bg-white/10 px-2 py-2">
                      <p className="text-[11px] font-semibold text-emerald-200">{prayer.name}</p>
                      <p className="mt-0.5 text-xs font-bold text-white tabular-nums">
                        {prayer.iqamahTime && prayer.iqamahTime !== "—" ? prayer.iqamahTime : prayer.adhanTime}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RAMADAN & EID CAMPAIGN BANNER */}
        {ramadanEidConfigs.length > 0 && (
          <section className="bg-[#032218] border-y border-[#e4be63]/30 text-white">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c59b38]/20 text-[#f3d88e]">
                  <Moon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#f3d88e]">
                    {ramadanEidConfigs[0].type.replace(/_/g, " ")} •{" "}
                    {ramadanEidConfigs[0].confirmationStatus}
                  </p>
                  <p className="font-serif text-base sm:text-lg font-bold truncate">
                    {ramadanEidConfigs[0].title}
                    {ramadanEidConfigs[0].startDate
                      ? ` — ${formatDate(ramadanEidConfigs[0].startDate)}`
                      : ""}
                  </p>
                </div>
              </div>
              <Link
                href="/ramadan-eid"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#c59b38] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#b58c2e] transition shrink-0"
              >
                View Schedule &amp; Details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}

        {/* RAMADAN & EID SPOTLIGHT + IMPORTANT ANNOUNCEMENTS */}
        {(ramadanEidConfigs.length > 0 || announcements.length > 0) && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Community Updates
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                  Ramadan, Eid &amp; Important Announcements
                </h2>
              </div>
              <div className="flex gap-3">
                <Link
                  href="/ramadan-eid"
                  className="text-sm font-semibold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"
                >
                  Ramadan &amp; Eid Hub <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/announcements"
                  className="text-sm font-semibold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"
                >
                  All Announcements <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Ramadan & Eid Cards */}
            {ramadanEidConfigs.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                {ramadanEidConfigs.map((item) => {
                  const sessions = (() => {
                    try {
                      return JSON.parse(item.prayerSessionsJson || "[]") as Array<{
                        sessionName: string;
                        time: string;
                        khutbahTime?: string;
                        venue: string;
                      }>;
                    } catch {
                      return [];
                    }
                  })();

                  const targetDate = item.startDate || item.partyDate;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#c59b38]/30 bg-gradient-to-b from-emerald-950 to-emerald-900 p-6 text-white shadow-lg"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#c59b38]/25 border border-[#e4be63]/40 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#f3d88e]">
                            {item.type.replace(/_/g, " ")}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              item.confirmationStatus === "CONFIRMED"
                                ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                                : "bg-amber-500/25 text-amber-200 border border-amber-400/40"
                            }`}
                          >
                            {item.confirmationStatus}
                          </span>
                        </div>

                        <h3 className="mt-4 font-serif text-xl font-bold">{item.title}</h3>
                        {item.hijriYear && (
                          <p className="text-xs text-emerald-200/80 mt-0.5">{item.hijriYear}</p>
                        )}

                        {item.showCountdown && targetDate && (
                          <div className="mt-3">
                            <CountdownBadge
                              targetDate={new Date(targetDate).toISOString()}
                              label={item.type.replace(/_/g, " ")}
                            />
                          </div>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-emerald-100/90">
                          {item.startDate && (
                            <p>
                              <strong className="text-white">Date:</strong>{" "}
                              {formatDate(item.startDate)}
                            </p>
                          )}
                          {item.firstTaraweehTime && (
                            <p>
                              <strong className="text-white">First Taraweeh:</strong>{" "}
                              {item.firstTaraweehDate ? `${formatShortDate(item.firstTaraweehDate)} at ` : ""}
                              {item.firstTaraweehTime}
                            </p>
                          )}
                          {sessions.length > 0 && (
                            <div className="mt-2 space-y-1.5 rounded-xl bg-white/10 p-3 text-xs">
                              {sessions.map((s, idx) => (
                                <div key={idx}>
                                  <p className="font-semibold text-[#f3d88e]">
                                    {s.sessionName}: {s.time}
                                  </p>
                                  <p className="text-emerald-100/80">{s.venue}</p>
                                </div>
                              ))}
                            </div>
                          )}
                          {item.partyDate && (
                            <p>
                              <strong className="text-white">Party Date:</strong>{" "}
                              {formatDate(item.partyDate)} ({item.partyStartTime}
                              {item.partyEndTime ? ` – ${item.partyEndTime}` : ""})
                            </p>
                          )}
                          {item.partyVenue && (
                            <p>
                              <strong className="text-white">Venue:</strong> {item.partyVenue}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between">
                        <Link
                          href="/ramadan-eid"
                          className="text-xs font-semibold text-[#f3d88e] hover:underline inline-flex items-center gap-1"
                        >
                          View Full Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {item.partyRegistrationUrl && (
                          <a
                            href={item.partyRegistrationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-[#c59b38] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b58c2e]"
                          >
                            Register
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Dynamic Announcements Carousel */}
            {announcements.length > 0 && (
              <AnnouncementsCarousel
                announcements={announcements.map((a) => ({
                  id: a.id,
                  title: a.title,
                  content: a.content,
                  category: a.category,
                  priority: a.priority,
                  publishAt: formatShortDate(a.publishAt),
                }))}
              />
            )}
          </section>
        )}

        {/* CURRENT MONTHLY PRAYER TIMETABLE (HIGH PRIORITY) */}
        <section id="monthly-timetable" className="bg-emerald-950/[0.03] border-y border-emerald-900/10 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Official Masjid Schedule
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                  Current Monthly Prayer Timetable
                </h2>
              </div>
              <Link
                href="/monthly-timetable"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
              >
                Open Dedicated Timetable Page <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <TimetableViewer timetable={currentTimetable} showArchiveLink />
          </div>
        </section>

        {/* PRAYER INFORMATION (DAILY, JUMUAH, SPECIAL) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Congregational Worship
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                Daily, Jumu&apos;ah &amp; Special Prayer Timings
              </h2>
            </div>
            <Link
              href="/prayer-times"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              View Prayer Times Page <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
              <div className="border-b border-emerald-900/10 bg-emerald-900 px-5 py-3.5 text-white">
                <h3 className="font-serif text-lg font-bold">Five Daily Prayers</h3>
              </div>
              <div className="divide-y divide-emerald-900/10">
                {dailyPrayers.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                    <div>
                      <p className="font-semibold text-emerald-950">{p.name}</p>
                      {p.notes && <p className="text-xs text-emerald-900/60">{p.notes}</p>}
                    </div>
                    <div className="flex items-center gap-6 tabular-nums">
                      <div className="text-right">
                        <p className="text-[11px] uppercase text-emerald-900/50">Adhan</p>
                        <p className="font-medium text-emerald-950">{p.adhanTime || "—"}</p>
                      </div>
                      <div className="text-right min-w-[80px]">
                        <p className="text-[11px] uppercase text-emerald-900/50">Iqamah</p>
                        <p className="font-bold text-emerald-800">{p.iqamahTime || "—"}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#c59b38]/30 bg-white shadow-sm">
                <div className="bg-[#064e3b] px-5 py-3.5 text-white">
                  <h3 className="font-serif text-lg font-bold">Jumu&apos;ah (Friday) Prayer</h3>
                </div>
                <div className="divide-y divide-emerald-900/10">
                  {jumuahPrayers.map((p) => (
                    <div key={p.id} className="px-5 py-4 text-sm">
                      <p className="font-bold text-emerald-950">{p.name}</p>
                      <p className="mt-1 text-emerald-800 font-medium">
                        Khutbah: {p.adhanTime || "—"} • Iqamah: {p.iqamahTime || "—"}
                      </p>
                      {p.notes && <p className="mt-1 text-xs text-emerald-900/65">{p.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {specialPrayers.length > 0 && (
                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm">
                  <h3 className="font-serif text-lg font-bold text-emerald-950">
                    Special &amp; Ramadan Prayers
                  </h3>
                  <div className="mt-3 space-y-3">
                    {specialPrayers.map((p) => (
                      <div key={p.id} className="rounded-xl bg-emerald-50/70 p-3 text-sm">
                        <p className="font-semibold text-emerald-950">{p.name}</p>
                        <p className="text-xs text-emerald-800 mt-0.5">
                          {p.adhanTime} {p.iqamahTime ? `• ${p.iqamahTime}` : ""}
                        </p>
                        {p.notes && <p className="text-xs text-emerald-900/65 mt-1">{p.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* UPCOMING EVENTS */}
        <section className="bg-white border-y border-emerald-900/10 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Get Involved
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                  Upcoming Events &amp; Activities
                </h2>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
              >
                View All Events <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-emerald-900/70">
                No upcoming events scheduled at the moment. Check back soon!
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((ev) => (
                  <article
                    key={ev.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#fafaf8] shadow-sm hover:shadow-md transition"
                  >
                    {ev.imageUrl && (
                      <img
                        src={ev.imageUrl}
                        alt={ev.title}
                        className="h-44 w-full object-cover"
                      />
                    )}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="inline-block rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                          {ev.category}
                        </span>
                        <h3 className="mt-2.5 font-serif text-xl font-bold text-emerald-950">
                          {ev.title}
                        </h3>
                        <div className="mt-3 space-y-1.5 text-xs text-emerald-900/75">
                          <p className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                            {formatDate(ev.eventDate)} {ev.startTime ? `• ${ev.startTime}` : ""}
                          </p>
                          {ev.venue && (
                            <p className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                              {ev.venue}
                            </p>
                          )}
                        </div>
                        <p className="mt-3 text-sm text-emerald-950/80 line-clamp-3">
                          {ev.description}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2 pt-3 border-t border-emerald-900/10">
                        {ev.registrationUrl && (
                          <a
                            href={ev.registrationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            Register <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {ev.googleMapsUrl && (
                          <a
                            href={ev.googleMapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                          >
                            Directions <MapPin className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SERVICES */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Serving the Community
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                Masjid &amp; Community Services
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              Explore All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-900/10 text-emerald-800">
                  {renderIcon(svc.iconName)}
                </div>
                <h3 className="mt-4 font-serif text-xl font-bold text-emerald-950">
                  {svc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-950/75">
                  {svc.description}
                </p>
                {svc.scheduleInfo && (
                  <p className="mt-3 text-xs font-semibold text-emerald-700">
                    {svc.scheduleInfo}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* COMMUNITY HIGHLIGHTS / GALLERY */}
        {galleryItems.length > 0 && (
          <section className="bg-emerald-950/[0.03] border-t border-emerald-900/10 py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Community Highlights
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                  Life at the Islamic Centre
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryItems.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-52 w-full object-cover"
                    />
                    <div className="p-4">
                      <p className="font-semibold text-emerald-950">{item.title}</p>
                      {item.caption && (
                        <p className="mt-1 text-xs text-emerald-900/70">{item.caption}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* DONATIONS */}
        {settings.donationEnabled && donationCategories.length > 0 && (
          <section className="bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
                    Sadaqah &amp; Zakat
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-bold">
                    Support Your Masjid &amp; Community
                  </h2>
                </div>
                <Link
                  href="/donations"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c59b38] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b58c2e]"
                >
                  All Donation Options <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {donationCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm"
                  >
                    <div>
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#c59b38]/25 text-[#f3d88e]">
                        {renderIcon(cat.iconName)}
                      </div>
                      <h3 className="mt-4 font-serif text-xl font-bold">{cat.title}</h3>
                      <p className="mt-2 text-sm text-emerald-100/80">{cat.description}</p>
                    </div>
                    <div className="mt-5">
                      <Link
                        href={cat.donationUrl || "/donations"}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f3d88e] hover:underline"
                      >
                        Contribute Now <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* LOCATION & CONTACT */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Connect With Us
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-emerald-950">
                  Visit or Contact the Masjid
                </h2>
              </div>

              {/* Masjid photo in contact section */}
              <div className="overflow-hidden rounded-2xl border border-[#e4be63]/40 bg-emerald-950 shadow-sm">
                <img
                  src="/images/masjid-front.jpg"
                  alt={`${settings.centreName} exterior`}
                  className="h-56 w-full object-cover"
                />
              </div>

              <div className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
                {fullAddress && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-emerald-900/50">Address</p>
                      <p className="text-sm font-medium text-emerald-950">{fullAddress}</p>
                      {settings.googleMapsUrl && (
                        <a
                          href={settings.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          Open in Google Maps <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {settings.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-emerald-900/50">Phone</p>
                      <a
                        href={`tel:${settings.phone}`}
                        className="text-sm font-medium text-emerald-950 hover:text-emerald-700"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-emerald-900/50">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-sm font-medium text-emerald-950 hover:text-emerald-700"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Google Maps Embed */}
              <div className="overflow-hidden rounded-2xl border border-emerald-900/10 shadow-sm">
                <iframe
                  src={
                    settings.googleMapsEmbedUrl ||
                    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3298.1!2d-90.7!3d35.84!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87d55e4b2a7c3f9d%3A0x1a5e6d7c8b9f0e1d!2sIslamic%20Center%20of%20Jonesboro%20and%20Vicinities!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                  }
                  width="100%"
                  height="220"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="ICJAR Location Map"
                  className="w-full"
                />
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm">
              <h3 className="font-serif text-2xl font-bold text-emerald-950 mb-4">
                Send a Message
              </h3>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
