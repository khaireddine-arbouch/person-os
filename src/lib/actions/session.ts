"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createSession(assessmentVersionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const existing = await prisma.assessmentSession.findFirst({
    where: {
      userId: session.user.id,
      assessmentVersionId,
      status: "DRAFT",
    },
  });

  if (existing) return existing.id;

  const newSession = await prisma.assessmentSession.create({
    data: {
      userId: session.user.id,
      assessmentVersionId,
    },
  });

  await prisma.analyticsEvent.create({
    data: {
      userId: session.user.id,
      eventType: "SESSION_STARTED",
      metadata: { sessionId: newSession.id, assessmentVersionId },
    },
  });

  return newSession.id;
}

export async function giveConsent(sessionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  await prisma.assessmentSession.update({
    where: { id: sessionId, userId: session.user.id },
    data: { consentGiven: true },
  });

  revalidatePath(`/assessment/${sessionId}`);
}

export async function updateProgress(
  sessionId: string,
  currentTier: number,
  currentQuestion: number
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  await prisma.assessmentSession.update({
    where: { id: sessionId, userId: session.user.id },
    data: {
      currentTier,
      currentQuestion,
      lastActivityAt: new Date(),
    },
  });
}

export async function abandonSession(sessionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  await prisma.assessmentSession.update({
    where: { id: sessionId, userId: session.user.id },
    data: { status: "ABANDONED" },
  });

  revalidatePath("/assessment");
}
