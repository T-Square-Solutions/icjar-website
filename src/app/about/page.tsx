import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    prisma.pageContent.findUnique({ where: { slug: "about" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              About Us
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">
              {page?.title || `About ${settings.centreName}`}
            </h1>
            <p className="mt-3 text-emerald-100/85 max-w-2xl">
              {page?.subtitle || settings.tagline}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-emerald-950">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-emerald-950/80">
                {settings.missionStatement || "Configure your mission statement in Admin Settings."}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-emerald-950">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-emerald-950/80">
                {settings.visionStatement || "Configure your vision statement in Admin Settings."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-emerald-950">Centre Overview</h2>
            <p className="mt-4 whitespace-pre-line text-sm sm:text-base leading-relaxed text-emerald-950/85">
              {page?.content || settings.aboutSummary}
            </p>
            {settings.historyText && (
              <div className="mt-6 pt-6 border-t border-emerald-900/10">
                <h3 className="font-serif text-xl font-bold text-emerald-950">Our History</h3>
                <p className="mt-2 whitespace-pre-line text-sm sm:text-base leading-relaxed text-emerald-950/85">
                  {settings.historyText}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

