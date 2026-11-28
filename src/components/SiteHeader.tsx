"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Heart, ChevronDown } from "lucide-react";

export interface HeaderSettings {
  centreName: string;
  shortName: string;
  logoUrl: string | null;
  donationEnabled: boolean;
  primaryDonateUrl: string;
}

const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/prayer-times", label: "Prayer Times" },
  { href: "/ramadan-eid", label: "Ramadan & Eid" },
  { href: "/announcements", label: "Announcements" },
  { href: "/events", label: "Events" },
];

const MORE_NAV = [
  { href: "/education", label: "Islamic Education" },
  { href: "/services", label: "Community Services" },
  { href: "/donations", label: "Donations" },
  { href: "/contact", label: "Contact Us" },
];

const ALL_NAV = [...PRIMARY_NAV, ...MORE_NAV];

export function SiteHeader({ settings }: { settings: HeaderSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 min-w-0">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={`${settings.centreName} logo`}
              className="h-11 w-11 rounded-xl object-contain border border-emerald-900/10 bg-emerald-50/50 p-1 shrink-0"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-[#e8c670] shadow-sm">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M12 3c2 2.5 5 4 5 8v9H7v-9c0-4 3-5.5 5-8Z" />
                <path d="M4 20h16" />
                <path d="M12 1v2" />
                <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
              </svg>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-serif text-base sm:text-lg font-bold tracking-tight text-emerald-950 truncate">
              {settings.centreName}
            </p>
            <p className="text-[11px] uppercase tracking-widest text-emerald-700/80 font-medium hidden sm:block">
              Worship • Knowledge • Community
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active
                    ? "bg-emerald-900 text-white"
                    : "text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-900"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-900 transition-colors"
            >
              Community <ChevronDown className="h-4 w-4" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full pt-1 w-56">
                <div className="rounded-xl border border-emerald-900/10 bg-white p-1.5 shadow-xl">
                  {MORE_NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${pathname === item.href
                          ? "bg-emerald-900 text-white"
                          : "text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-900"
                        }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {settings.donationEnabled && (
            <Link
              href={settings.primaryDonateUrl || "/donations"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b88928] to-[#cfa342] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105 transition"
            >
              <Heart className="h-4 w-4 fill-white/25" />
              <span>Donate</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="xl:hidden inline-flex items-center justify-center rounded-xl border border-emerald-900/15 p-2 text-emerald-950 hover:bg-emerald-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-emerald-900/10 bg-white px-4 py-4 shadow-lg">
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5" aria-label="Mobile navigation">
            {ALL_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${active
                      ? "bg-emerald-900 text-white"
                      : "text-emerald-950 hover:bg-emerald-50"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

