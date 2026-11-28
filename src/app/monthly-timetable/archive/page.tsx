import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { getMonthName, formatBytes, MONTHS } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { Download, Eye, FileText, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TimetableArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>;
}) {
  const params = await searchParams;
  const filterMonth = params.month ? Number(params.month) : undefined;
  const filterYear = params.year ? Number(params.year) : undefined;

  const where: Record<string, unknown> = {
    status: { in: ["PUBLISHED", "ARCHIVED"] },
  };
  if (filterMonth) where.month = filterMonth;
  if (filterYear) where.year = filterYear;

  const [settings, timetables] = await Promise.all([
    getSiteSettings(),
    prisma.prayerTimetable.findMany({
      where,
      orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/monthly-timetable"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f3d88e] hover:underline mb-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Current Timetable
            </Link>
            <h1 className="font-serif text-4xl font-bold">Monthly Timetable Archive</h1>
            <p className="mt-2 text-sm text-emerald-100/80">
              Search and download previous monthly prayer flyers published by the centre.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <form className="mb-8 flex flex-wrap items-end gap-3 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/60 mb-1">
                Month
              </label>
              <select
                name="month"
                defaultValue={filterMonth || ""}
                className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
              >
                <option value="">All Months</option>
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/60 mb-1">
                Year
              </label>
              <input
                type="number"
                name="year"
                placeholder="e.g. 2026"
                defaultValue={filterYear || ""}
                className="w-28 rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-900 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Filter
            </button>
            {(filterMonth || filterYear) && (
              <Link
                href="/monthly-timetable/archive"
                className="rounded-xl border border-emerald-900/15 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Reset
              </Link>
            )}
          </form>

          {timetables.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center">
              <FileText className="mx-auto h-10 w-10 text-emerald-700/40" />
              <p className="mt-3 text-sm text-emerald-900/70">No timetables matched your filter.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {timetables.map((t) => {
                const dlUrl = `${t.fileUrl}?download=1`;
                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-900/10 px-3 py-0.5 text-xs font-semibold text-emerald-900">
                          {getMonthName(t.month)} {t.year}
                        </span>
                        {t.isCurrent && (
                          <span className="rounded-full bg-[#c59b38]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#8c6712]">
                            Current
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-bold text-emerald-950">
                        {t.title}
                      </h3>
                      <p className="mt-1 text-xs text-emerald-900/60">
                        {t.fileType === "application/pdf" ? "PDF" : "Image"} • {formatBytes(t.fileSize)}
                      </p>
                    </div>
                    <div className="mt-5 flex gap-2 pt-3 border-t border-emerald-900/10">
                      <a
                        href={t.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-900/15 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </a>
                      <a
                        href={dlUrl}
                        download={t.fileName}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-900 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

