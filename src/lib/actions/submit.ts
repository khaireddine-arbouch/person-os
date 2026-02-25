"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { computeFullResults } from "@/lib/scoring/engine";
import { revalidatePath } from "next/cache";

export async function submitAssessment(sessionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "DRAFT" },
    include: {
      responses: true,
      assessmentVersion: {
        include: {
          tiers: {
            include: {
              questions: {
                include: { options: true },
                orderBy: { order: "asc" },
              },
            },
            orderBy: { number: "asc" },
          },
        },
      },
    },
  });

  if (!assessmentSession) throw new Error("Session not found or already completed");

  const allQuestions = assessmentSession.assessmentVersion.tiers.flatMap(
    (t) =>
      t.questions.map((q) => ({
        ...q,
        tier: { number: t.number },
        scoringConfig: q.scoringConfig as any,
      }))
  );

  const responseData = assessmentSession.responses.map((r) => ({
    questionId: r.questionId,
    value: r.value,
    responseTimeMs: r.responseTimeMs,
  }));

  const results = computeFullResults(responseData, allQuestions);

  await prisma.$transaction([
    prisma.assessmentSession.update({
      where: { id: sessionId },
      data: { status: "COMPLETED", completedAt: new Date() },
    }),
    prisma.sessionResult.create({
      data: {
        sessionId,
        executiveSummary: results.executiveSummary,
        archetype: results.archetype as any,
        riskMap: results.riskMap as any,
        careerAlignment: results.careerAlignment as any,
        founderReadiness: results.founderReadiness as any,
        blindSpotHeatmap: results.blindSpotHeatmap as any,
        skillStrategy: results.skillStrategy as any,
        indices: results.founderReadiness.indices as any,
        recommendations: results.recommendations as any,
        warnings: results.recommendations.warnings as any,
        validityReport: results.validityReport as any,
        rawScores: {} as any,
      },
    }),
    prisma.analyticsEvent.create({
      data: {
        userId: session.user.id,
        eventType: "ASSESSMENT_COMPLETED",
        metadata: {
          sessionId,
          archetype: results.archetype.primary,
          topPath: results.careerAlignment.topThree[0],
          validity: results.validityReport.overallIntegrity,
        },
      },
    }),
  ]);

  revalidatePath(`/assessment/${sessionId}/results`);
  revalidatePath("/assessment");
  revalidatePath("/");

  return { success: true, sessionId };
}
