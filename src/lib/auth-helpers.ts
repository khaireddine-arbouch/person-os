import { auth } from "./auth";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if ((session.user as any).role !== "ADMIN") redirect("/");
  return session;
}

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      orgId: true,
    },
  });
}
