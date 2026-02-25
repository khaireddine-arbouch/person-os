import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/header";

export default async function AdminQuestionsPage() {
  const session = await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const tiers = await prisma.tier.findMany({
    include: {
      assessmentVersion: { select: { title: true, version: true } },
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        orderBy: { order: "asc" },
      },
    },
    orderBy: [{ assessmentVersionId: "asc" }, { number: "asc" }],
  });

  return (
    <>
      <Header
        userName={user?.name}
        title="Question Bank"
        subtitle="All questions across all assessments"
      />
      <div className="p-8">
        <div className="space-y-4">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {tier.assessmentVersion.title} — Tier {tier.number}: {tier.title}
                </h3>
                <span className="text-xs text-neutral-400">
                  ({tier.questions.length} questions)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 text-left">
                      <th className="pb-2 pr-4 text-xs font-medium text-neutral-500">
                        #
                      </th>
                      <th className="pb-2 pr-4 text-xs font-medium text-neutral-500">
                        Type
                      </th>
                      <th className="pb-2 pr-4 text-xs font-medium text-neutral-500">
                        Question
                      </th>
                      <th className="pb-2 pr-4 text-xs font-medium text-neutral-500">
                        Options
                      </th>
                      <th className="pb-2 text-xs font-medium text-neutral-500">
                        Dimension
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tier.questions.map((q) => (
                      <tr
                        key={q.id}
                        className="border-b border-neutral-50 last:border-0"
                      >
                        <td className="py-2 pr-4 text-neutral-400">
                          {q.order}
                        </td>
                        <td className="py-2 pr-4">
                          <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-medium text-neutral-600">
                            {q.type}
                          </span>
                        </td>
                        <td className="py-2 pr-4 text-neutral-700 max-w-md truncate">
                          {q.text}
                          {q.isAttentionCheck && (
                            <span className="ml-1 text-xs text-warning-500">
                              [Attn Check]
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-4 text-neutral-400 text-xs">
                          {q.options.length > 0
                            ? `${q.options.length} options`
                            : "—"}
                        </td>
                        <td className="py-2 text-neutral-400 text-xs">
                          {(q.scoringConfig as any)?.dimension || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
