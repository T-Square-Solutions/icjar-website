import type { Metadata } from "next";
import "./globals.css";
import { getSiteSettings } from "@/lib/public-data";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: `${settings.centreName} | Worship, Education & Community`,
      template: `%s | ${settings.shortName || settings.centreName}`,
    },
    description: settings.tagline,
    openGraph: {
      title: settings.centreName,
      description: settings.tagline,
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fafaf8] text-[#0f241d] selection:bg-emerald-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
