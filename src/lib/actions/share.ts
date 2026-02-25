"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { nanoid } from "nanoid";

export async function createShareLink(
  sessionId: string,
  showRawAnswers: boolean = false,
  expiresInDays?: number
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "COMPLETED" },
  });

  if (!assessmentSession) throw new Error("Completed session not found");

  const token = nanoid(24);
  const expiresAt = expiresInDays
    ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
    : null;

  const link = await prisma.shareLink.create({
    data: { sessionId, token, showRawAnswers, expiresAt },
  });

  return { token: link.token, url: `/share/${link.token}` };
}

export async function deleteShareLink(linkId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const link = await prisma.shareLink.findUnique({
    where: { id: linkId },
    include: { session: true },
  });

  if (!link || link.session.userId !== session.user.id) {
    throw new Error("Not authorized");
  }

  await prisma.shareLink.delete({ where: { id: linkId } });
}
