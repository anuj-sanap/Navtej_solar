import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser, isOwnerUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthUser();
  if (!user || !isOwnerUser(user)) {
    redirect("/login?next=/owner/projects");
  }

  return <>{children}</>;
}
