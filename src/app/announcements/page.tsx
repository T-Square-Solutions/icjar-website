import { getActiveAnnouncements, getSiteSettings } from "@/lib/public-data";
import { formatShortDate } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { Bell, Pin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const [settings, announcements] = await Promise.all([
    getSiteSettings(),
    getActiveAnnouncements(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Community Notices
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">Announcements</h1>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-5">
          {announcements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-emerald-900/70">
              No active announcements at this time.
            </div>
          ) : (
            announcements.map((a) => (
              <article
                key={a.id}
                className={`rounded-2xl border p-6 shadow-sm ${
                  a.priority === "URGENT" || a.category === "URGENT"
                    ? "border-amber-300 bg-amber-50/70"
                    : "border-emerald-900/10 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/10 px-3 py-0.5 text-xs font-semibold text-emerald-900">
                      <Bell className="h-3 w-3" />
                      {a.category.replace(/_/g, " ")}
                    </span>
                    {a.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#c59b38]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8c6712]">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-emerald-900/60">
                    Published {formatShortDate(a.publishAt)}
                  </span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-bold text-emerald-950">{a.title}</h2>
                <p className="mt-2 whitespace-pre-line text-sm sm:text-base leading-relaxed text-emerald-950/85">
                  {a.content}
                </p>
                {a.imageUrl && (
                  <img
                    src={a.imageUrl}
                    alt={a.title}
                    className="mt-4 max-h-96 rounded-xl border border-emerald-900/10 object-contain"
                  />
                )}
              </article>
            ))
          )}
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

