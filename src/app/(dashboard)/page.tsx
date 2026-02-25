import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import Link from "next/link";
import {
  ClipboardCheck,
  FileBarChart,
  TrendingUp,
  Clock,
  ArrowRight,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const [sessions, completedCount, activeAssessment] = await Promise.all([
    prisma.assessmentSession.findMany({
      where: { userId: session.user.id },
      include: {
        assessmentVersion: true,
        result: true,
      },
      orderBy: { lastActivityAt: "desc" },
      take: 5,
    }),
    prisma.assessmentSession.count({
      where: { userId: session.user.id, status: "COMPLETED" },
    }),
    prisma.assessmentVersion.findFirst({
      where: { isActive: true },
    }),
  ]);

  const draftSession = sessions.find((s) => s.status === "DRAFT");
  const latestResult = sessions.find((s) => s.status === "COMPLETED")?.result;

  const kpis = [
    {
      label: "Completed Assessments",
      value: completedCount.toString(),
      icon: ClipboardCheck,
      trend: null,
    },
    {
      label: "Latest Archetype",
      value: latestResult
        ? (latestResult.archetype as any)?.primary || "—"
        : "—",
      icon: TrendingUp,
      trend: null,
    },
    {
      label: "Assessment Available",
      value: activeAssessment ? "1" : "0",
      icon: FileBarChart,
      trend: null,
    },
  ];

  return (
    <>
      <Header
        userName={user?.name}
        subtitle="Your professional assessment dashboard"
      />
      <div className="p-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-8">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-neutral-200 bg-white p-6 shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-neutral-500">
                  {kpi.label}
                </span>
                <kpi.icon className="h-5 w-5 text-neutral-400" />
              </div>
              <p className="text-3xl font-semibold text-neutral-900 tracking-tight">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Active / Resume CTA */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              {draftSession ? "Resume Assessment" : "Start Assessment"}
            </h3>
            <p className="text-sm text-neutral-500 mb-4">
              {draftSession
                ? "You have an assessment in progress. Pick up where you left off."
                : activeAssessment
                  ? `${activeAssessment.title} — ~${activeAssessment.estimatedMinutes} minutes`
                  : "No assessments currently available."}
            </p>
            {(draftSession || activeAssessment) && (
              <Link
                href={
                  draftSession
                    ? `/assessment/${draftSession.id}`
                    : "/assessment"
                }
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-500 transition-colors"
              >
                {draftSession ? "Continue" : "Begin"}{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {/* Recent Results */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Recent Results
            </h3>
            {sessions.filter((s) => s.status === "COMPLETED").length === 0 ? (
              <p className="text-sm text-neutral-500">
                No completed assessments yet.
              </p>
            ) : (
              <div className="space-y-3">
                {sessions
                  .filter((s) => s.status === "COMPLETED")
                  .slice(0, 3)
                  .map((s) => (
                    <Link
                      key={s.id}
                      href={`/assessment/${s.id}/results`}
                      className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-3 hover:bg-neutral-50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-neutral-700">
                          {s.assessmentVersion.title}
                        </p>
                        <p className="text-xs text-neutral-400">
                          Completed{" "}
                          {s.completedAt
                            ? new Date(s.completedAt).toLocaleDateString()
                            : ""}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-neutral-400" />
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
