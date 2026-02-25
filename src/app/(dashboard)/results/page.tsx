import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import Link from "next/link";
import { ArrowRight, FileBarChart } from "lucide-react";

export default async function ResultsListPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const sessions = await prisma.assessmentSession.findMany({
    where: { userId: session.user.id, status: "COMPLETED" },
    include: {
      assessmentVersion: true,
      result: {
        select: { archetype: true, founderReadiness: true },
      },
    },
    orderBy: { completedAt: "desc" },
  });

  return (
    <>
      <Header
        userName={user?.name}
        title="Results"
        subtitle="All your completed assessment results"
      />
      <div className="p-8">
        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
            <FileBarChart className="h-8 w-8 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm text-neutral-500">
              No completed assessments yet.
            </p>
            <Link
              href="/assessment"
              className="mt-3 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
            >
              Start an assessment <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s) => {
              const archetype = s.result?.archetype as any;
              const founder = s.result?.founderReadiness as any;
              return (
                <Link
                  key={s.id}
                  href={`/assessment/${s.id}/results`}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <p className="text-base font-semibold text-neutral-900">
                      {s.assessmentVersion.title}
                    </p>
                    <p className="text-sm text-neutral-500 mt-1">
                      Completed{" "}
                      {s.completedAt
                        ? new Date(s.completedAt).toLocaleDateString()
                        : ""}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-neutral-400">
                      {archetype?.primary && (
                        <span>Archetype: {archetype.primary}</span>
                      )}
                      {founder?.viabilityProbability != null && (
                        <span>
                          Founder Viability: {founder.viabilityProbability}%
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-neutral-400" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
