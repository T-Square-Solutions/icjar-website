"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TimetablesRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/prayer-times");
  }, [router]);
  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <p className="text-sm text-emerald-900/70">Redirecting to Prayer Times &amp; Flyer management…</p>
    </div>
  );
}
