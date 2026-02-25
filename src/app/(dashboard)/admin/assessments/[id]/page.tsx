import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { AssessmentEditor } from "./assessment-editor";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminEditAssessmentPage({ params }: Props) {
  const { id } = await params;
  const session = await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const assessment = await prisma.assessmentVersion.findUnique({
    where: { id },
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
  });

  if (!assessment) notFound();

  return (
    <>
      <Header
        userName={user?.name}
        title={`Edit: ${assessment.title}`}
        subtitle={`v${assessment.version} — ${assessment.tiers.reduce((s, t) => s + t.questions.length, 0)} questions`}
      />
      <div className="p-8">
        <AssessmentEditor
          assessment={{
            id: assessment.id,
            title: assessment.title,
            description: assessment.description || "",
            version: assessment.version,
            estimatedMinutes: assessment.estimatedMinutes,
            tiers: assessment.tiers.map((t) => ({
              id: t.id,
              number: t.number,
              title: t.title,
              description: t.description || "",
              questions: t.questions.map((q) => ({
                id: q.id,
                type: q.type,
                text: q.text,
                description: q.description || "",
                order: q.order,
                isRequired: q.isRequired,
                isAttentionCheck: q.isAttentionCheck,
                expectedAnswer: q.expectedAnswer || "",
                scoringConfig: q.scoringConfig as any,
                options: q.options.map((o) => ({
                  id: o.id,
                  text: o.text,
                  value: o.value,
                  weight: o.weight,
                  order: o.order,
                })),
              })),
            })),
          }}
        />
      </div>
    </>
  );
}
