import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { AssessmentList } from "./assessment-list";

export default async function AssessmentListPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const assessments = await prisma.assessmentVersion.findMany({
    where: { isActive: true },
    include: {
      tiers: {
        include: { questions: { select: { id: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const userSessions = await prisma.assessmentSession.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      assessmentVersionId: true,
      status: true,
      completedAt: true,
      currentTier: true,
      currentQuestion: true,
    },
  });

  return (
    <>
      <Header
        userName={user?.name}
        title="Assessments"
        subtitle="Available professional diagnostic assessments"
      />
      <div className="p-8">
        <AssessmentList
          assessments={assessments.map((a) => ({
            id: a.id,
            version: a.version,
            title: a.title,
            description: a.description,
            estimatedMinutes: a.estimatedMinutes,
            questionCount: a.tiers.reduce(
              (sum, t) => sum + t.questions.length,
              0
            ),
            tierCount: a.tiers.length,
          }))}
          userSessions={userSessions}
        />
      </div>
    </>
  );
}
