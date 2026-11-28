"use client";

import { useEffect, useState } from "react";

const DEFAULT_SLIDES = [
  {
    src: "/images/masjid-hero.jpg",
    alt: "ICJAR Masjid exterior — clear sunny day",
  },
  {
    src: "/images/masjid-front.jpg",
    alt: "ICJAR Masjid front entrance",
  },
];

export function HeroBackground({
  heroImageUrl,
  heroVideoUrl,
  centreName,
}: {
  heroImageUrl?: string;
  heroVideoUrl?: string;
  centreName: string;
}) {
  const [current, setCurrent] = useState(0);

  const slides = heroImageUrl
    ? [{ src: heroImageUrl, alt: centreName }]
    : DEFAULT_SLIDES;

  useEffect(() => {
    if (heroVideoUrl || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroVideoUrl, slides.length]);

  if (heroVideoUrl) {
    return (
      <video
        src={heroVideoUrl}
        poster={heroImageUrl || "/images/masjid-hero.jpg"}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
    );
  }

  return (
    <>
      {slides.map((slide, idx) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
            idx === current ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </>
  );
}
