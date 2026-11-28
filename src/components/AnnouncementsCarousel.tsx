"use client";

import { useEffect, useState } from "react";
import { Bell, ChevronLeft, ChevronRight } from "lucide-react";

export interface CarouselAnnouncement {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  publishAt: string;
}

export function AnnouncementsCarousel({
  announcements,
}: {
  announcements: CarouselAnnouncement[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % announcements.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  if (announcements.length === 0) return null;

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % announcements.length);

  // Show 2 cards at a time on desktop when there are >= 2 items
  const visible =
    announcements.length === 1
      ? [announcements[0]]
      : [
          announcements[index],
          announcements[(index + 1) % announcements.length],
        ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((a) => (
          <div
            key={a.id}
            className={`rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:shadow-md ${
              a.priority === "URGENT" || a.category === "URGENT"
                ? "border-amber-300 bg-amber-50/70"
                : "border-emerald-900/10 bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                <Bell className="h-3 w-3" />
                {a.category.replace(/_/g, " ")}
              </span>
              <span className="text-xs text-emerald-900/60">{a.publishAt}</span>
            </div>
            <h3 className="mt-2.5 font-serif text-lg font-bold text-emerald-950">
              {a.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-emerald-950/80 line-clamp-3">
              {a.content}
            </p>
          </div>
        ))}
      </div>

      {announcements.length > 1 && (
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            {announcements.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Show announcement ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === index ? "w-6 bg-emerald-800" : "w-2 bg-emerald-900/20"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous announcement"
              className="rounded-lg border border-emerald-900/15 bg-white p-1.5 text-emerald-900 hover:bg-emerald-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next announcement"
              className="rounded-lg border border-emerald-900/15 bg-white p-1.5 text-emerald-900 hover:bg-emerald-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
