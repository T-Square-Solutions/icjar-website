import { getSiteSettings } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GeometricPattern } from "@/components/GeometricPattern";
import { ContactForm } from "@/components/ContactForm";
import { MapPin, Phone, Mail, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const fullAddress = [settings.address, settings.city, settings.state, settings.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="relative bg-[#022419] py-14 text-white overflow-hidden">
          <img
            src="/images/masjid-hero.jpg"
            alt={settings.centreName}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#022419]/90 to-[#064e3b]/85" />
          <GeometricPattern className="absolute inset-0 text-[#e4be63] opacity-[0.06]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#f3d88e]">
              Get In Touch
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold">Visit &amp; Contact Us</h1>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
              <img
                src="/images/masjid-front.jpg"
                alt={`${settings.centreName} front entrance`}
                className="h-56 w-full object-cover"
              />
              <div className="px-5 py-3 border-t border-emerald-900/10 text-xs font-medium text-emerald-900/75">
                {settings.centreName} — Main Entrance
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-5">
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
                        Directions in Google Maps <ExternalLink className="h-3 w-3" />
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
                    <a href={`tel:${settings.phone}`} className="text-sm font-medium text-emerald-950">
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
                    <a href={`mailto:${settings.email}`} className="text-sm font-medium text-emerald-950">
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}
            </div>

            {settings.googleMapsEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
                <iframe
                  src={settings.googleMapsEmbedUrl}
                  title="Masjid Location Map"
                  className="h-64 w-full border-0"
                  loading="lazy"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-emerald-950 mb-4">
              Send Us a Message
            </h2>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

