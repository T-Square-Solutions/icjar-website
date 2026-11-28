import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [settings, services, page] = await Promise.all([
    getSiteSettings(),
    prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.pageContent.findUnique({ where: { slug: "services" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              How We Serve
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">
              {page?.title || "Community Services"}
            </h1>
            <p className="mt-2 text-sm text-emerald-100/80">{page?.subtitle}</p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm"
              >
                <div>
                  <h2 className="font-serif text-xl font-bold text-emerald-950">{svc.title}</h2>
                  <p className="mt-2 text-sm text-emerald-950/80 leading-relaxed">
                    {svc.description}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-emerald-900/10 text-xs text-emerald-800 space-y-1">
                  {svc.scheduleInfo && <p className="font-semibold">{svc.scheduleInfo}</p>}
                  {svc.contactInfo && <p>{svc.contactInfo}</p>}
                  <Link href="/contact" className="inline-block font-semibold underline pt-1">
                    Request Assistance →
                  </Link>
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

