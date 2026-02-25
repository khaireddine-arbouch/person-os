import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: "Shared Assessment Results — PersonOS" };
}

export default async function SharePage({ params }: Props) {
  const { token } = await params;

  const shareLink = await prisma.shareLink.findUnique({
    where: { token },
    include: {
      session: {
        include: {
          result: true,
          assessmentVersion: true,
          user: { select: { name: true } },
        },
      },
    },
  });

  if (!shareLink) notFound();

  if (shareLink.expiresAt && new Date() > shareLink.expiresAt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-neutral-900">Link Expired</h1>
          <p className="mt-2 text-sm text-neutral-500">
            This share link has expired. Ask the owner to generate a new one.
          </p>
        </div>
      </div>
    );
  }

  const result = shareLink.session.result;
  if (!result) notFound();

  const archetype = result.archetype as any;
  const riskMap = result.riskMap as any;
  const careerAlignment = result.careerAlignment as any;
  const founderReadiness = result.founderReadiness as any;
  const blindSpotHeatmap = result.blindSpotHeatmap as any;
  const skillStrategy = result.skillStrategy as any;
  const recommendations = result.recommendations as any;

  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white font-semibold">
            P
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            Assessment Results
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            {shareLink.session.user.name}&apos;s{" "}
            {shareLink.session.assessmentVersion.title} results
          </p>
        </div>

        <div className="space-y-6">
          {/* Executive Summary */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-900 mb-3">
              Executive Summary
            </h2>
            <p className="text-sm text-neutral-600 whitespace-pre-line">
              {result.executiveSummary}
            </p>
          </div>

          {/* Archetype */}
          {archetype && (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                Archetype
              </h2>
              <p className="text-2xl font-semibold text-brand-600">
                {archetype.primary}
              </p>
              <p className="text-sm text-neutral-500 mt-1">
                Secondary: {archetype.secondary}
              </p>
              <p className="text-sm text-neutral-600 mt-3">
                {archetype.description}
              </p>
            </div>
          )}

          {/* Career Alignment */}
          {careerAlignment?.paths && (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-neutral-900 mb-4">
                Career Alignment
              </h2>
              <div className="space-y-2">
                {careerAlignment.paths.map((path: any, idx: number) => (
                  <div
                    key={path.name}
                    className={`flex items-center justify-between rounded-lg border p-3 ${
                      path.recommendation === "RECOMMENDED"
                        ? "border-success-600/30 bg-success-50/50"
                        : path.recommendation === "MISALIGNED"
                          ? "border-error-600/20 bg-error-50/30"
                          : "border-neutral-200"
                    }`}
                  >
                    <span className="text-sm font-medium text-neutral-700">
                      {idx + 1}. {path.name}
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {path.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Founder Readiness */}
          {founderReadiness && (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                Founder Viability
              </h2>
              <p className="text-3xl font-semibold text-neutral-900">
                {founderReadiness.viabilityProbability}%
              </p>
              <p className="text-sm text-neutral-500 mt-1">
                Overall score: {founderReadiness.overallScore}/100
              </p>
            </div>
          )}

          <p className="text-center text-xs text-neutral-400">
            Generated by PersonOS — Decision-grade professional assessment
          </p>
        </div>
      </div>
    </div>
  );
}
