import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/header";
import { AdminAssessmentList } from "./admin-assessment-list";

export default async function AdminAssessmentsPage() {
  const session = await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const assessments = await prisma.assessmentVersion.findMany({
    include: {
      tiers: {
        include: {
          questions: { select: { id: true } },
        },
      },
      _count: { select: { sessions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <Header
        userName={user?.name}
        title="Manage Assessments"
        subtitle="Create and manage assessment versions"
      />
      <div className="p-8">
        <AdminAssessmentList
          assessments={assessments.map((a) => ({
            id: a.id,
            version: a.version,
            title: a.title,
            description: a.description,
            isActive: a.isActive,
            estimatedMinutes: a.estimatedMinutes,
            tierCount: a.tiers.length,
            questionCount: a.tiers.reduce(
              (s, t) => s + t.questions.length,
              0
            ),
            sessionCount: a._count.sessions,
            createdAt: a.createdAt.toISOString(),
          }))}
        />
      </div>
    </>
  );
}
