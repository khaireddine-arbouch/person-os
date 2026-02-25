"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function saveResponse(
  sessionId: string,
  questionId: string,
  value: string,
  responseTimeMs?: number
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "DRAFT" },
  });

  if (!assessmentSession) throw new Error("Session not found or not in draft");

  await prisma.response.upsert({
    where: {
      sessionId_questionId: { sessionId, questionId },
    },
    update: { value, responseTimeMs, updatedAt: new Date() },
    create: { sessionId, questionId, value, responseTimeMs },
  });

  await prisma.assessmentSession.update({
    where: { id: sessionId },
    data: { lastActivityAt: new Date() },
  });
}

export async function saveBatchResponses(
  sessionId: string,
  responses: { questionId: string; value: string; responseTimeMs?: number }[]
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "DRAFT" },
  });

  if (!assessmentSession) throw new Error("Session not found or not in draft");

  for (const response of responses) {
    await prisma.response.upsert({
      where: {
        sessionId_questionId: {
          sessionId,
          questionId: response.questionId,
        },
      },
      update: {
        value: response.value,
        responseTimeMs: response.responseTimeMs,
        updatedAt: new Date(),
      },
      create: {
        sessionId,
        questionId: response.questionId,
        value: response.value,
        responseTimeMs: response.responseTimeMs,
      },
    });
  }

  await prisma.assessmentSession.update({
    where: { id: sessionId },
    data: { lastActivityAt: new Date() },
  });
}

export async function getSessionResponses(sessionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  return prisma.response.findMany({
    where: {
      sessionId,
      session: { userId: session.user.id },
    },
  });
}
