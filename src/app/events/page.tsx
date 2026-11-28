import { getPastEvents, getSiteSettings, getUpcomingEvents } from "@/lib/public-data";
import { formatDate } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { Calendar, MapPin, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const [settings, upcoming, past] = await Promise.all([
    getSiteSettings(),
    getUpcomingEvents(),
    getPastEvents(6),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Community Gatherings
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">Events &amp; Activities</h1>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="font-serif text-2xl font-bold text-emerald-950 mb-6">Upcoming Events</h2>
            {upcoming.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-8 text-center text-sm text-emerald-900/70">
                No upcoming events scheduled at the moment.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((ev) => (
                  <article
                    key={ev.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm"
                  >
                    {ev.imageUrl && (
                      <img src={ev.imageUrl} alt={ev.title} className="h-48 w-full object-cover" />
                    )}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                          {ev.category}
                        </span>
                        <h3 className="mt-2.5 font-serif text-xl font-bold text-emerald-950">
                          {ev.title}
                        </h3>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-900/75">
                          <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                          {formatDate(ev.eventDate)} {ev.startTime ? `• ${ev.startTime}` : ""}
                        </p>
                        {ev.venue && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-900/75">
                            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                            {ev.venue}
                          </p>
                        )}
                        <p className="mt-3 text-sm text-emerald-950/80">{ev.description}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-emerald-900/10">
                        {ev.registrationUrl && (
                          <a
                            href={ev.registrationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Register <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {ev.googleMapsUrl && (
                          <a
                            href={ev.googleMapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900"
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

          {past.length > 0 && (
            <div className="pt-8 border-t border-emerald-900/10">
              <h2 className="font-serif text-2xl font-bold text-emerald-950 mb-6">Past Events</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {past.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl border border-emerald-900/10 bg-white p-5 opacity-80"
                  >
                    <p className="text-xs text-emerald-900/60">{formatDate(ev.eventDate)}</p>
                    <h3 className="mt-1 font-serif text-lg font-bold text-emerald-950">
                      {ev.title}
                    </h3>
                    {ev.venue && <p className="mt-1 text-xs text-emerald-900/70">{ev.venue}</p>}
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

