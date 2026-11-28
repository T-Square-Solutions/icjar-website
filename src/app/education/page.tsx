import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EducationPage() {
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    prisma.pageContent.findUnique({ where: { slug: "education" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-gradient-to-br from-[#022419] to-[#064e3b] py-14 text-white overflow-hidden">
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.07]" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Learning &amp; Tarbiyah
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">
              {page?.title || "Islamic Education"}
            </h1>
            <p className="mt-2 text-sm text-emerald-100/80">
              {page?.subtitle || "Quranic and Islamic studies for children, youth, and adults."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-900/10 text-emerald-800 mb-4">
              <BookOpen className="h-6 w-6" />
            </div>
            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-emerald-950/85">
              {page?.content}
            </p>
            <div className="mt-6">
              <Link
                href="/contact"
                className="inline-flex items-center rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Inquire About Enrollment
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

