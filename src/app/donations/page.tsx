import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { Heart, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DonationsPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    prisma.donationCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Sadaqah Jariyah &amp; Zakat
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">Support {settings.centreName}</h1>
            <p className="mt-2 text-sm text-emerald-100/80 max-w-2xl">
              Your generous contributions sustain daily prayers, Islamic education, and community relief.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#c59b38]/15 text-[#9b741c]">
                    <Heart className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-serif text-xl font-bold text-emerald-950">
                    {cat.title}
                  </h2>
                  <p className="mt-2 text-sm text-emerald-950/80">{cat.description}</p>
                  {cat.goalAmount && (
                    <p className="mt-3 text-xs font-semibold text-emerald-700">
                      Goal: {cat.goalAmount}
                    </p>
                  )}
                </div>
                <div className="mt-6">
                  {cat.donationUrl?.startsWith("http") ? (
                    <a
                      href={cat.donationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Donate to {cat.title} <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href={cat.donationUrl || "/contact"}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Contribute / Contact Treasurer
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

