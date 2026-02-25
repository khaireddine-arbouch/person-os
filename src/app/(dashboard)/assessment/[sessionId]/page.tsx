import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { AssessmentEngine } from "@/components/assessment/assessment-engine";

interface Props {
  params: Promise<{ sessionId: string }>;
}

export default async function TakeAssessmentPage({ params }: Props) {
  const { sessionId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id },
    include: {
      assessmentVersion: {
        include: {
          tiers: {
            include: {
              questions: {
                include: { options: { orderBy: { order: "asc" } } },
                orderBy: { order: "asc" },
              },
            },
            orderBy: { number: "asc" },
          },
        },
      },
      responses: true,
    },
  });

  if (!assessmentSession) notFound();

  if (assessmentSession.status === "COMPLETED") {
    redirect(`/assessment/${sessionId}/results`);
  }

  const initialResponses: Record<string, string> = {};
  for (const r of assessmentSession.responses) {
    initialResponses[r.questionId] = r.value;
  }

  const assessmentData = {
    id: assessmentSession.assessmentVersion.id,
    version: assessmentSession.assessmentVersion.version,
    title: assessmentSession.assessmentVersion.title,
    description: assessmentSession.assessmentVersion.description,
    estimatedMinutes: assessmentSession.assessmentVersion.estimatedMinutes,
    tiers: assessmentSession.assessmentVersion.tiers.map((t) => ({
      id: t.id,
      number: t.number,
      title: t.title,
      description: t.description,
      questions: t.questions.map((q) => ({
        id: q.id,
        type: q.type as any,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired,
        isAttentionCheck: q.isAttentionCheck,
        options: q.options.map((o) => ({
          id: o.id,
          text: o.text,
          value: o.value,
          order: o.order,
          weight: o.weight,
        })),
        scoringConfig: q.scoringConfig as any,
      })),
    })),
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <AssessmentEngine
        sessionId={sessionId}
        assessment={assessmentData}
        initialResponses={initialResponses}
        initialTier={assessmentSession.currentTier}
        initialQuestion={assessmentSession.currentQuestion}
        consentGiven={assessmentSession.consentGiven}
      />
    </div>
  );
}
