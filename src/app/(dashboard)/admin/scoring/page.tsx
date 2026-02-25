import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/header";

export default async function AdminScoringPage() {
  const session = await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const questions = await prisma.question.findMany({
    where: { scoringConfig: { not: undefined } },
    select: {
      id: true,
      text: true,
      type: true,
      scoringConfig: true,
      tier: {
        select: {
          number: true,
          title: true,
          assessmentVersion: { select: { title: true } },
        },
      },
    },
    orderBy: { order: "asc" },
  });

  const dimensions = new Map<string, { count: number; questions: string[] }>();

  for (const q of questions) {
    const config = q.scoringConfig as any;
    if (config?.dimension) {
      const existing = dimensions.get(config.dimension) || {
        count: 0,
        questions: [],
      };
      existing.count++;
      existing.questions.push(q.text.slice(0, 60));
      dimensions.set(config.dimension, existing);
    }
  }

  return (
    <>
      <Header
        userName={user?.name}
        title="Scoring Configuration"
        subtitle="Dimensions, weights, and scoring formulas"
      />
      <div className="p-8 max-w-4xl">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm mb-6">
          <h3 className="text-base font-semibold text-neutral-900 mb-4">
            Scoring Dimensions
          </h3>
          <p className="text-sm text-neutral-500 mb-4">
            Each question maps to one or more dimensions. Scores are normalized
            to 0–100. Archetype classification, risk map, career alignment, and
            founder index are computed from these dimensions.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from(dimensions.entries()).map(([dim, data]) => (
              <div
                key={dim}
                className="rounded-lg border border-neutral-100 p-4"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-neutral-700">
                    {dim.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-neutral-400">
                    {data.count} questions
                  </span>
                </div>
                <div className="text-xs text-neutral-400 space-y-0.5">
                  {data.questions.slice(0, 2).map((q, i) => (
                    <p key={i} className="truncate">
                      {q}...
                    </p>
                  ))}
                  {data.count > 2 && (
                    <p>+{data.count - 2} more</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-neutral-900 mb-3">
            Scoring Formulas
          </h3>
          <div className="text-sm text-neutral-600 space-y-3">
            <div className="rounded-lg bg-neutral-50 p-4">
              <p className="font-medium text-neutral-700 mb-1">
                Archetype Score
              </p>
              <code className="text-xs text-neutral-500 font-mono">
                archetype_score = avg(relevant_dimension_scores)
              </code>
            </div>
            <div className="rounded-lg bg-neutral-50 p-4">
              <p className="font-medium text-neutral-700 mb-1">
                Career Alignment
              </p>
              <code className="text-xs text-neutral-500 font-mono">
                path_score = Σ(dimension_score × weight) for each career path
              </code>
            </div>
            <div className="rounded-lg bg-neutral-50 p-4">
              <p className="font-medium text-neutral-700 mb-1">
                Risk Map
              </p>
              <code className="text-xs text-neutral-500 font-mono">
                capacity = norm(avg(financial_stress, 100-loss_aversion, 100-security))
                <br />
                appetite = norm(avg(risk_appetite, autonomy, uncertainty_comfort))
              </code>
            </div>
            <div className="rounded-lg bg-neutral-50 p-4">
              <p className="font-medium text-neutral-700 mb-1">
                Founder Viability
              </p>
              <code className="text-xs text-neutral-500 font-mono">
                overall = avg(readiness, discipline, patience, 100-ego, velocity)
                <br />
                viability% = normalize(overall, 20, 90) × 0.85
              </code>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
