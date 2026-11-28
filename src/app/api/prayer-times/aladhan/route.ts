import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

function to12Hour(time24: string): string {
  const clean = time24.split(" ")[0];
  const [hStr, mStr] = clean.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const city = req.nextUrl.searchParams.get("city") || "Jonesboro";
  const country = req.nextUrl.searchParams.get("country") || "US";
  const method = req.nextUrl.searchParams.get("method") || "2";

  try {
    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
      city
    )}&country=${encodeURIComponent(country)}&method=${encodeURIComponent(method)}`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      return NextResponse.json({ error: "AlAdhan API returned an error" }, { status: 502 });
    }
    const json = await res.json();
    const timings = json?.data?.timings;
    if (!timings) {
      return NextResponse.json({ error: "Invalid AlAdhan response" }, { status: 502 });
    }

    return NextResponse.json({
      source: "AlAdhan API",
      city,
      country,
      method: Number(method),
      date: json?.data?.date?.readable,
      hijri: json?.data?.date?.hijri?.date,
      timings: {
        Fajr: to12Hour(timings.Fajr),
        Sunrise: to12Hour(timings.Sunrise),
        Dhuhr: to12Hour(timings.Dhuhr),
        Asr: to12Hour(timings.Asr),
        Maghrib: to12Hour(timings.Maghrib),
        Isha: to12Hour(timings.Isha),
      },
    });
  } catch (err) {
    console.error("AlAdhan fetch error:", err);
    return NextResponse.json(
      { error: "Could not reach AlAdhan API. Please enter timings manually." },
      { status: 502 }
    );
  }
}

