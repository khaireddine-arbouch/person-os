import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  if (!user) redirect("/signin");

  return (
    <>
      <Header userName={user.name} title="Settings" subtitle="Manage your account and data" />
      <div className="p-8 max-w-2xl">
        <SettingsForm
          name={user.name || ""}
          email={user.email}
          createdAt={user.createdAt.toISOString()}
        />
      </div>
    </>
  );
}
