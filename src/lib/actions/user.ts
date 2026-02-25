"use server";

import { prisma } from "@/lib/prisma";
import { auth, signOut } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function deleteAllUserData() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  await prisma.$transaction([
    prisma.analyticsEvent.deleteMany({ where: { userId: session.user.id } }),
    prisma.shareLink.deleteMany({
      where: { session: { userId: session.user.id } },
    }),
    prisma.sessionResult.deleteMany({
      where: { session: { userId: session.user.id } },
    }),
    prisma.response.deleteMany({
      where: { session: { userId: session.user.id } },
    }),
    prisma.assessmentSession.deleteMany({
      where: { userId: session.user.id },
    }),
    prisma.user.delete({ where: { id: session.user.id } }),
  ]);

  await signOut({ redirect: true, redirectTo: "/signin" });
}

export async function updateUserProfile(name: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name },
  });

  revalidatePath("/");
}
