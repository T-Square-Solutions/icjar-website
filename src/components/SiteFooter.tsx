import Link from "next/link";
import { MapPin, Phone, Mail, ShieldCheck } from "lucide-react";

interface FooterSettings {
  centreName: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
  copyrightText: string;
}

export function SiteFooter({ settings }: { settings: FooterSettings }) {
  const fullAddress = [settings.address, settings.city, settings.state, settings.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <footer className="mt-auto bg-[#04241a] text-emerald-50/90 no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <h3 className="font-serif text-xl font-bold text-white">{settings.centreName}</h3>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/75">
              {settings.tagline}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-emerald-700/60 px-3 py-1.5 text-xs font-medium hover:bg-emerald-800/60 transition"
                >
                  Facebook
                </a>
              )}
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-emerald-700/60 px-3 py-1.5 text-xs font-medium hover:bg-emerald-800/60 transition"
                >
                  Instagram
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-emerald-700/60 px-3 py-1.5 text-xs font-medium hover:bg-emerald-800/60 transition"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#e4be63]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/prayer-times" className="hover:text-white transition">Daily Prayer Times</Link></li>
              <li><Link href="/monthly-timetable" className="hover:text-white transition">Monthly Prayer Timetable</Link></li>
              <li><Link href="/monthly-timetable/archive" className="hover:text-white transition">Timetable Archive</Link></li>
              <li><Link href="/ramadan-eid" className="hover:text-white transition">Ramadan &amp; Eid</Link></li>
              <li><Link href="/announcements" className="hover:text-white transition">Announcements</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#e4be63]">
              Community
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/events" className="hover:text-white transition">Events &amp; Activities</Link></li>
              <li><Link href="/education" className="hover:text-white transition">Islamic Education</Link></li>
              <li><Link href="/services" className="hover:text-white transition">Community Services</Link></li>
              <li><Link href="/donations" className="hover:text-white transition">Support &amp; Donations</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#e4be63]">
              Visit &amp; Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/80">
              {fullAddress && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#e4be63] mt-0.5" />
                  <span>{fullAddress}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#e4be63]" />
                  <a href={`tel:${settings.phone}`} className="hover:text-white transition">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#e4be63]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-emerald-800/60 pt-6 text-xs text-emerald-200/70">
          <p>
            © {new Date().getFullYear()} {settings.copyrightText || settings.centreName}. All rights reserved.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/50 px-3 py-1.5 text-emerald-100/80 hover:bg-emerald-800/50 hover:text-white transition"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#e4be63]" />
            Committee Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}

