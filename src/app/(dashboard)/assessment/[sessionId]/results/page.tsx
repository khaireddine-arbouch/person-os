import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { ResultsDashboard } from "@/components/results/results-dashboard";

interface Props {
  params: Promise<{ sessionId: string }>;
}

export default async function ResultsPage({ params }: Props) {
  const { sessionId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "COMPLETED" },
    include: {
      result: true,
      assessmentVersion: true,
      shareLinks: true,
    },
  });

  if (!assessmentSession || !assessmentSession.result) notFound();

  const result = assessmentSession.result;

  return (
    <>
      <Header
        userName={user?.name}
        title="Assessment Results"
        subtitle={`${assessmentSession.assessmentVersion.title} v${assessmentSession.assessmentVersion.version}`}
      />
      <div className="p-8">
        <ResultsDashboard
          sessionId={sessionId}
          result={{
            executiveSummary: result.executiveSummary || "",
            archetype: result.archetype as any,
            riskMap: result.riskMap as any,
            careerAlignment: result.careerAlignment as any,
            founderReadiness: result.founderReadiness as any,
            blindSpotHeatmap: result.blindSpotHeatmap as any,
            skillStrategy: result.skillStrategy as any,
            validityReport: result.validityReport as any,
            recommendations: result.recommendations as any,
          }}
          shareLinks={assessmentSession.shareLinks.map((l) => ({
            id: l.id,
            token: l.token,
            showRawAnswers: l.showRawAnswers,
            expiresAt: l.expiresAt?.toISOString() || null,
          }))}
        />
      </div>
    </>
  );
}
