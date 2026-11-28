import { getPrayerTimings, getSiteSettings, getCurrentTimetable } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { TimetableViewer } from "@/components/TimetableViewer";
import { Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PrayerTimesPage() {
  const [settings, timings, currentTimetable] = await Promise.all([
    getSiteSettings(),
    getPrayerTimings(),
    getCurrentTimetable(),
  ]);

  const daily = timings.filter((t) => t.category === "DAILY");
  const jumuah = timings.filter((t) => t.category === "JUMUAH");
  const special = timings.filter((t) => t.category === "SPECIAL" || t.category === "RAMADAN");

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden no-print">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Masjid Prayer Schedule
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">
              Prayer Times &amp; Monthly Timetable
            </h1>
            <p className="mt-2 text-sm text-emerald-100/80">
              Timezone: {settings.timezone} • Official schedule and monthly flyer published by the Masjid
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
          {/* Monthly Prayer Timetable Flyer */}
          <div>
            <TimetableViewer timetable={currentTimetable} showArchiveLink />
          </div>

          {/* Daily Prayers */}
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm no-print">
            <div className="bg-emerald-900 px-6 py-4 text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#f3d88e]" />
              <h2 className="font-serif text-xl font-bold">Five Daily Congregational Prayers</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-emerald-50/70 text-xs uppercase tracking-wider text-emerald-900/70">
                  <tr>
                    <th className="px-6 py-3.5">Prayer</th>
                    <th className="px-6 py-3.5">Adhan / Start</th>
                    <th className="px-6 py-3.5">Iqamah</th>
                    <th className="px-6 py-3.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10">
                  {daily.map((p) => (
                    <tr key={p.id} className="hover:bg-emerald-50/40">
                      <td className="px-6 py-4 font-semibold text-emerald-950">{p.name}</td>
                      <td className="px-6 py-4 tabular-nums text-emerald-900">{p.adhanTime || "—"}</td>
                      <td className="px-6 py-4 tabular-nums font-bold text-emerald-800">
                        {p.iqamahTime || "—"}
                      </td>
                      <td className="px-6 py-4 text-emerald-900/70">{p.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Jumu'ah & Special Prayers */}
          <div className="grid gap-6 md:grid-cols-2 no-print">
            <div className="overflow-hidden rounded-2xl border border-[#c59b38]/30 bg-white shadow-sm">
              <div className="bg-[#064e3b] px-6 py-4 text-white">
                <h2 className="font-serif text-xl font-bold">Jumu&apos;ah (Friday) Prayers</h2>
              </div>
              <div className="divide-y divide-emerald-900/10">
                {jumuah.map((p) => (
                  <div key={p.id} className="p-6">
                    <h3 className="font-bold text-emerald-950">{p.name}</h3>
                    <p className="mt-1 text-sm font-medium text-emerald-800">
                      Khutbah: {p.adhanTime || "—"} • Iqamah: {p.iqamahTime || "—"}
                    </p>
                    {p.notes && <p className="mt-1 text-xs text-emerald-900/70">{p.notes}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
              <div className="bg-emerald-950 px-6 py-4 text-white">
                <h2 className="font-serif text-xl font-bold">Ramadan &amp; Special Prayers</h2>
              </div>
              <div className="divide-y divide-emerald-900/10">
                {special.length === 0 ? (
                  <p className="p-6 text-sm text-emerald-900/70">No special prayer timings currently listed.</p>
                ) : (
                  special.map((p) => (
                    <div key={p.id} className="p-6">
                      <h3 className="font-bold text-emerald-950">{p.name}</h3>
                      <p className="mt-1 text-sm font-medium text-emerald-800">
                        {p.adhanTime} {p.iqamahTime ? `• ${p.iqamahTime}` : ""}
                      </p>
                      {p.notes && <p className="mt-1 text-xs text-emerald-900/70">{p.notes}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
