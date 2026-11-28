"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

export function CountdownBadge({ targetDate, label }: { targetDate: string; label: string }) {
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const compute = () => {
      const target = new Date(targetDate).getTime();
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setDaysLeft(0);
      } else {
        setDaysLeft(Math.ceil(diff / (1000 * 60 * 60 * 24)));
      }
    };
    compute();
    const id = setInterval(compute, 60000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (daysLeft === null || daysLeft <= 0) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/90 px-3 py-1 text-xs font-semibold text-[#f3d88e] border border-[#e4be63]/30">
      <Clock className="h-3.5 w-3.5" />
      {daysLeft} {daysLeft === 1 ? "day" : "days"} until {label}
    </span>
  );
}

