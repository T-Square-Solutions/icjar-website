"use client";

import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/images/masjid-hero.jpg",
    alt: "ICJAR Masjid exterior — clear sunny day",
  },
  {
    src: "/images/masjid-front.jpg",
    alt: "ICJAR Masjid front view",
  },
];

export function HeroSlideshow({ centreName }: { centreName: string }) {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % SLIDES.length);
        setFading(false);
      }, 600);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-[#e4be63]/40 bg-emerald-950 shadow-2xl">
      {/* Slideshow images */}
      {SLIDES.map((slide, idx) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          className={`w-full h-[320px] sm:h-[440px] object-cover object-center transition-opacity duration-700 ${
            idx === current
              ? fading
                ? "opacity-0 absolute inset-0"
                : "opacity-100"
              : "opacity-0 absolute inset-0"
          }`}
          style={{ display: idx === current || idx === (current + 1) % SLIDES.length ? "block" : "none" }}
        />
      ))}

      {/* Caption bar */}
      <div className="flex items-center justify-between bg-emerald-950/95 px-5 py-3 text-xs text-emerald-100/90">
        <span className="font-semibold text-[#f3d88e]">{centreName}</span>
        <span className="flex gap-1.5">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              aria-label={`Show slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === current ? "w-6 bg-[#e4be63]" : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
