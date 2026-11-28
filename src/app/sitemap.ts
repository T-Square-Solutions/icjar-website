import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://icjar.org";
  const routes = [
    "",
    "/about",
    "/prayer-times",
    "/monthly-timetable",
    "/monthly-timetable/archive",
    "/ramadan-eid",
    "/announcements",
    "/events",
    "/education",
    "/services",
    "/donations",
    "/contact",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}

