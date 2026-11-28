import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/public-data";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getSiteSettings();

  return (
    <AdminShell user={session} centreName={settings.centreName}>
      {children}
    </AdminShell>
  );
}

