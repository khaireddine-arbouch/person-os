"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createShareLink } from "@/lib/actions/share";
import {
  Download,
  Share2,
  Copy,
  Check,
  AlertTriangle,
  TrendingUp,
  Target,
  Shield,
  Brain,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ArchetypeResult,
  RiskMapResult,
  CareerAlignmentResult,
  FounderReadinessResult,
  BlindSpotResult,
  SkillStrategyResult,
  ValidityReport,
} from "@/types/scoring";

interface ResultsDashboardProps {
  sessionId: string;
  result: {
    executiveSummary: string;
    archetype: ArchetypeResult;
    riskMap: RiskMapResult;
    careerAlignment: CareerAlignmentResult;
    founderReadiness: FounderReadinessResult;
    blindSpotHeatmap: BlindSpotResult;
    skillStrategy: SkillStrategyResult;
    validityReport: ValidityReport;
    recommendations: { next12Months: string[]; warnings: string[] };
  };
  shareLinks: {
    id: string;
    token: string;
    showRawAnswers: boolean;
    expiresAt: string | null;
  }[];
}

function ScoreBar({
  label,
  value,
  max = 100,
  color = "brand",
}: {
  label: string;
  value: number;
  max?: number;
  color?: string;
}) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-neutral-600">{label}</span>
        <span className="font-medium text-neutral-900">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            color === "brand"
              ? "bg-brand-600"
              : color === "success"
                ? "bg-success-600"
                : color === "warning"
                  ? "bg-warning-500"
                  : "bg-error-600"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function ResultsDashboard({
  sessionId,
  result,
  shareLinks,
}: ResultsDashboardProps) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    setSharing(true);
    try {
      const link = await createShareLink(sessionId, false, 30);
      const fullUrl = `${window.location.origin}${link.url}`;
      await navigator.clipboard.writeText(fullUrl);
      toast.success("Share link copied to clipboard!");
    } catch {
      toast.error("Failed to create share link.");
    }
    setSharing(false);
  }

  async function handleExportPDF() {
    window.open(`/api/pdf/${sessionId}`, "_blank");
  }

  const {
    archetype,
    riskMap,
    careerAlignment,
    founderReadiness,
    blindSpotHeatmap,
    skillStrategy,
    validityReport,
    recommendations,
    executiveSummary,
  } = result;

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          disabled={sharing}
          className="border-neutral-200"
        >
          <Share2 className="h-4 w-4 mr-1" />{" "}
          {sharing ? "Creating..." : "Share"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportPDF}
          className="border-neutral-200"
        >
          <Download className="h-4 w-4 mr-1" /> Export PDF
        </Button>
      </div>

      {/* Validity badge */}
      {validityReport && (
        <div
          className={`rounded-lg px-4 py-3 flex items-center gap-2 text-sm ${
            validityReport.overallIntegrity === "HIGH"
              ? "bg-success-50 text-success-600"
              : validityReport.overallIntegrity === "MODERATE"
                ? "bg-warning-500/10 text-warning-500"
                : "bg-error-50 text-error-600"
          }`}
        >
          <Shield className="h-4 w-4" />
          Response Integrity: {validityReport.overallIntegrity}
          {validityReport.straightLiningDetected &&
            " — Straight-lining detected"}
          {validityReport.attentionChecksTotal > 0 &&
            ` — Attention checks: ${validityReport.attentionChecksPassed}/${validityReport.attentionChecksTotal}`}
        </div>
      )}

      {/* Executive Summary */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900 mb-3 flex items-center gap-2">
          <Target className="h-5 w-5 text-brand-600" /> Executive Summary
        </h2>
        <div className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
          {executiveSummary}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Archetype */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Brain className="h-5 w-5 text-brand-600" /> Archetype
            Classification
          </h2>
          <div className="mb-4">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-semibold text-neutral-900">
                {archetype.primary}
              </span>
              <span className="text-sm text-neutral-400">primary</span>
            </div>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-base text-neutral-600">
                {archetype.secondary}
              </span>
              <span className="text-xs text-neutral-400">secondary</span>
            </div>
            <p className="text-sm text-neutral-500">{archetype.description}</p>
          </div>
          <div className="space-y-3">
            {Object.entries(archetype.scores).map(([name, score]) => (
              <ScoreBar
                key={name}
                label={name}
                value={Math.round(score)}
                color={
                  name === archetype.primary
                    ? "brand"
                    : name === archetype.secondary
                      ? "success"
                      : "brand"
                }
              />
            ))}
          </div>
        </div>

        {/* Risk Map */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-brand-600" /> Risk Profile
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-lg bg-neutral-50 p-4 text-center">
              <p className="text-xs text-neutral-500 mb-1">Risk Capacity</p>
              <p className="text-2xl font-semibold text-neutral-900">
                {riskMap.riskCapacity}
              </p>
            </div>
            <div className="rounded-lg bg-neutral-50 p-4 text-center">
              <p className="text-xs text-neutral-500 mb-1">Risk Appetite</p>
              <p className="text-2xl font-semibold text-neutral-900">
                {riskMap.riskAppetite}
              </p>
            </div>
          </div>
          {riskMap.mismatchAlert && (
            <div className="rounded-lg bg-warning-500/10 p-3 mb-4 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-warning-500 shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-600">
                {riskMap.mismatchDescription}
              </p>
            </div>
          )}
          <div className="space-y-3">
            <ScoreBar
              label="Financial Stress Tolerance"
              value={riskMap.dimensions.financialStressTolerance}
            />
            <ScoreBar
              label="Loss Aversion"
              value={riskMap.dimensions.lossAversion}
              color="warning"
            />
            <ScoreBar
              label="Time Horizon"
              value={riskMap.dimensions.timeHorizon}
              color="success"
            />
            <ScoreBar
              label="Uncertainty Comfort"
              value={riskMap.dimensions.uncertaintyComfort}
            />
          </div>
        </div>
      </div>

      {/* Career Alignment */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-brand-600" /> Career Alignment
        </h2>
        <div className="grid gap-3">
          {careerAlignment.paths.map((path, idx) => (
            <div
              key={path.name}
              className={`rounded-lg border p-4 flex items-center justify-between ${
                path.recommendation === "RECOMMENDED"
                  ? "border-success-600/30 bg-success-50/50"
                  : path.recommendation === "POSSIBLE"
                    ? "border-neutral-200 bg-white"
                    : "border-error-600/20 bg-error-50/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    path.recommendation === "RECOMMENDED"
                      ? "bg-success-600 text-white"
                      : path.recommendation === "POSSIBLE"
                        ? "bg-neutral-200 text-neutral-600"
                        : "bg-error-600/10 text-error-600"
                  }`}
                >
                  {idx + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {path.name}
                  </p>
                  <p className="text-xs text-neutral-500">{path.explanation}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-neutral-900">
                  {path.score}
                </p>
                <p className="text-xs text-neutral-400">
                  {path.percentile}th pctl
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Founder Readiness */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">
            Founder & Operator Index
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-lg bg-neutral-50 p-4 text-center">
              <p className="text-xs text-neutral-500 mb-1">Overall Score</p>
              <p className="text-2xl font-semibold text-neutral-900">
                {founderReadiness.overallScore}
              </p>
            </div>
            <div className="rounded-lg bg-neutral-50 p-4 text-center">
              <p className="text-xs text-neutral-500 mb-1">
                Viability Probability
              </p>
              <p className="text-2xl font-semibold text-neutral-900">
                {founderReadiness.viabilityProbability}%
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <ScoreBar
              label="Founder Readiness"
              value={founderReadiness.indices.founderReadiness}
              color="brand"
            />
            <ScoreBar
              label="Operator Discipline"
              value={founderReadiness.indices.operatorDiscipline}
              color="success"
            />
            <ScoreBar
              label="Strategic Patience"
              value={founderReadiness.indices.strategicPatience}
              color="success"
            />
            <ScoreBar
              label="Ego Interference"
              value={founderReadiness.indices.egoInterference}
              color="warning"
            />
            <ScoreBar
              label="Decision Velocity"
              value={founderReadiness.indices.decisionVelocity}
              color="brand"
            />
          </div>
          {founderReadiness.structuralWeaknesses.length > 0 && (
            <div className="mt-4 space-y-1">
              <p className="text-xs font-medium text-neutral-700">
                Structural Weaknesses:
              </p>
              {founderReadiness.structuralWeaknesses.map((w, i) => (
                <p key={i} className="text-xs text-neutral-500 pl-3 border-l-2 border-warning-500">
                  {w}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Blind Spot Heatmap */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">
            Blind Spot Heatmap
          </h2>
          <div className="space-y-3">
            {blindSpotHeatmap.heatmap.map((item) => (
              <div key={item.dimension} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">{item.dimension}</span>
                  <span
                    className={`font-medium ${
                      item.severity > 60
                        ? "text-error-600"
                        : item.severity > 40
                          ? "text-warning-500"
                          : "text-success-600"
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.severity > 60
                        ? "bg-error-600"
                        : item.severity > 40
                          ? "bg-warning-500"
                          : "bg-success-600"
                    }`}
                    style={{ width: `${item.severity}%` }}
                  />
                </div>
                <p className="text-xs text-neutral-400">{item.description}</p>
              </div>
            ))}
          </div>
          {blindSpotHeatmap.frictionZones.length > 0 && (
            <div className="mt-4 rounded-lg bg-error-50 p-3">
              <p className="text-xs font-medium text-error-600">
                Friction Zones: {blindSpotHeatmap.frictionZones.join(", ")}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Skill Strategy */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900 mb-3">
          Skill Compounding Strategy
        </h2>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-xl font-semibold text-neutral-900">
            {skillStrategy.archetype}
          </span>
        </div>
        <p className="text-sm text-neutral-500 mb-3">
          {skillStrategy.description}
        </p>
        <div className="rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600">
          <p className="font-medium text-neutral-700 mb-1">
            Compounding Trajectory:
          </p>
          {skillStrategy.compoundingTrajectory}
        </div>
      </div>

      {/* Recommendations & Warnings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">
            12-Month Action Plan
          </h2>
          <div className="space-y-2">
            {recommendations.next12Months.map((rec, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600">
                  {i + 1}
                </span>
                <span className="text-neutral-600">{rec}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning-500" /> Warnings
          </h2>
          <div className="space-y-2">
            {recommendations.warnings.map((warning, i) => (
              <div
                key={i}
                className="rounded-lg bg-warning-500/5 px-4 py-3 text-sm text-neutral-600 border-l-2 border-warning-500"
              >
                {warning}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
