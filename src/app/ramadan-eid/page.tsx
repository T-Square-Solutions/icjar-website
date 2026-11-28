import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { formatDate, formatShortDate } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { CountdownBadge } from "@/components/CountdownBadge";
import { Calendar, MapPin, Sparkles, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RamadanEidPage() {
  const [settings, configs] = await Promise.all([
    getSiteSettings(),
    prisma.ramadanEidConfig.findMany({
      where: { isActive: true },
      orderBy: [{ isArchived: "asc" }, { updatedAt: "desc" }],
    }),
  ]);

  const active = configs.filter((c) => !c.isArchived);
  const archived = configs.filter((c) => c.isArchived);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Blessed Seasons
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">Ramadan &amp; Eid Announcements</h1>
            <p className="mt-2 text-sm text-emerald-100/80 max-w-2xl">
              Official dates, Taraweeh timings, Eid prayer sessions &amp; venues, and community celebration details confirmed by our Masjid committee.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
          {active.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-emerald-900/70">
              No active Ramadan or Eid announcements right now. Check back as the blessed months approach!
            </div>
          ) : (
            <div className="grid gap-8">
              {active.map((item) => {
                const sessions = (() => {
                  try {
                    return JSON.parse(item.prayerSessionsJson || "[]") as Array<{
                      sessionName: string;
                      khutbahTime?: string;
                      time: string;
                      venue: string;
                      address?: string;
                      mapUrl?: string;
                    }>;
                  } catch {
                    return [];
                  }
                })();
                const targetDate = item.startDate || item.partyDate;

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-3xl border border-[#c59b38]/30 bg-white shadow-md"
                  >
                    <div className="bg-gradient-to-r from-emerald-950 to-emerald-900 px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#c59b38]/25 border border-[#e4be63]/40 px-3 py-0.5 text-xs font-semibold text-[#f3d88e]">
                            <Sparkles className="h-3 w-3" />
                            {item.type.replace(/_/g, " ")}
                          </span>
                          <span
                            className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                              item.confirmationStatus === "CONFIRMED"
                                ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                                : "bg-amber-500/25 text-amber-200 border border-amber-400/40"
                            }`}
                          >
                            {item.confirmationStatus}
                          </span>
                          {item.hijriYear && (
                            <span className="text-xs text-emerald-200/80">{item.hijriYear}</span>
                          )}
                        </div>
                        <h2 className="mt-2 font-serif text-2xl font-bold">{item.title}</h2>
                      </div>
                      {item.showCountdown && targetDate && (
                        <CountdownBadge
                          targetDate={new Date(targetDate).toISOString()}
                          label={item.type.replace(/_/g, " ")}
                        />
                      )}
                    </div>

                    <div className="p-6 sm:p-8 grid gap-6 md:grid-cols-2">
                      <div className="space-y-3 text-sm text-emerald-950/85">
                        {item.startDate && (
                          <p className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-emerald-700" />
                            <span>
                              <strong>Date:</strong> {formatDate(item.startDate)}
                            </span>
                          </p>
                        )}
                        {item.firstTaraweehTime && (
                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-emerald-700" />
                            <span>
                              <strong>First Taraweeh:</strong>{" "}
                              {item.firstTaraweehDate ? `${formatShortDate(item.firstTaraweehDate)} at ` : ""}
                              {item.firstTaraweehTime}
                            </span>
                          </p>
                        )}
                        {item.dailyTaraweehInfo && (
                          <div>
                            <p className="font-semibold text-emerald-950">Daily Taraweeh</p>
                            <p className="mt-0.5 text-emerald-900/80">{item.dailyTaraweehInfo}</p>
                          </div>
                        )}
                        {item.iftarInfo && (
                          <div>
                            <p className="font-semibold text-emerald-950">Community Iftar</p>
                            <p className="mt-0.5 text-emerald-900/80">{item.iftarInfo}</p>
                          </div>
                        )}
                        {item.specialProgrammes && (
                          <div>
                            <p className="font-semibold text-emerald-950">Special Programmes</p>
                            <p className="mt-0.5 text-emerald-900/80">{item.specialProgrammes}</p>
                          </div>
                        )}
                        {item.partyDate && (
                          <div className="rounded-2xl bg-emerald-50/70 p-4 space-y-1.5">
                            <p className="font-semibold text-emerald-950">
                              Celebration Date: {formatDate(item.partyDate)}
                            </p>
                            {(item.partyStartTime || item.partyEndTime) && (
                              <p>
                                Time: {item.partyStartTime}
                                {item.partyEndTime ? ` – ${item.partyEndTime}` : ""}
                              </p>
                            )}
                            {item.partyVenue && (
                              <p className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-emerald-700" />
                                {item.partyVenue}
                              </p>
                            )}
                            {item.partyDescription && <p className="pt-1">{item.partyDescription}</p>}
                            {item.familyInfo && <p className="text-xs text-emerald-800">{item.familyInfo}</p>}
                            {item.partyRegistrationUrl && (
                              <a
                                href={item.partyRegistrationUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block rounded-xl bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                              >
                                Register for Celebration
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-4 text-sm">
                        {sessions.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="font-serif text-lg font-bold text-emerald-950">
                              Eid Prayer Sessions &amp; Venues
                            </h3>
                            {sessions.map((s, idx) => (
                              <div
                                key={idx}
                                className="rounded-2xl border border-emerald-900/10 bg-[#fafaf8] p-4"
                              >
                                <p className="font-bold text-emerald-950">{s.sessionName}</p>
                                <p className="text-emerald-800 font-medium mt-0.5">
                                  {s.khutbahTime ? `Khutbah: ${s.khutbahTime} • ` : ""}
                                  Prayer: {s.time}
                                </p>
                                <p className="text-xs text-emerald-900/75 mt-1">{s.venue}</p>
                                {s.address && <p className="text-xs text-emerald-900/60">{s.address}</p>}
                              </div>
                            ))}
                          </div>
                        )}

                        {item.parkingInfo && (
                          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                            <p className="font-semibold text-amber-950">Parking Information</p>
                            <p className="mt-1 text-xs text-amber-900">{item.parkingInfo}</p>
                          </div>
                        )}
                        {item.specialInstructions && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                            <p className="font-semibold text-emerald-950">Special Instructions</p>
                            <p className="mt-1 text-xs text-emerald-900">{item.specialInstructions}</p>
                          </div>
                        )}
                        {item.flyerUrl && (
                          <a
                            href={item.flyerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block rounded-xl bg-[#c59b38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b58c2e]"
                          >
                            View Event Flyer
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {archived.length > 0 && (
            <div className="pt-8 border-t border-emerald-900/10">
              <h2 className="font-serif text-2xl font-bold text-emerald-950 mb-4">
                Past Ramadan &amp; Eid Archive
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {archived.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-emerald-900/10 bg-white p-5 opacity-80"
                  >
                    <p className="text-xs font-semibold uppercase text-emerald-800">
                      {item.type.replace(/_/g, " ")} {item.hijriYear ? `• ${item.hijriYear}` : ""}
                    </p>
                    <h3 className="mt-1 font-serif text-lg font-bold text-emerald-950">{item.title}</h3>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

