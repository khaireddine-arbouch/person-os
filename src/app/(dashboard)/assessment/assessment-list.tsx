"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createSession } from "@/lib/actions/session";
import { Clock, Layers, FileText, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface AssessmentInfo {
  id: string;
  version: string;
  title: string;
  description: string | null;
  estimatedMinutes: number;
  questionCount: number;
  tierCount: number;
}

interface SessionInfo {
  id: string;
  assessmentVersionId: string;
  status: string;
  completedAt: Date | null;
}

interface AssessmentListProps {
  assessments: AssessmentInfo[];
  userSessions: SessionInfo[];
}

export function AssessmentList({
  assessments,
  userSessions,
}: AssessmentListProps) {
  const router = useRouter();

  async function handleStart(assessmentId: string) {
    try {
      const sessionId = await createSession(assessmentId);
      router.push(`/assessment/${sessionId}`);
    } catch {
      toast.error("Failed to start assessment.");
    }
  }

  return (
    <div className="grid gap-6">
      {assessments.map((assessment) => {
        const existingDraft = userSessions.find(
          (s) =>
            s.assessmentVersionId === assessment.id && s.status === "DRAFT"
        );
        const completed = userSessions.find(
          (s) =>
            s.assessmentVersionId === assessment.id && s.status === "COMPLETED"
        );

        return (
          <div
            key={assessment.id}
            className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {assessment.title}
                  </h3>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500">
                    v{assessment.version}
                  </span>
                </div>
                {assessment.description && (
                  <p className="text-sm text-neutral-500 mb-4 max-w-xl">
                    {assessment.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-xs text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    ~{assessment.estimatedMinutes} min
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {assessment.questionCount} questions
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5" />
                    {assessment.tierCount} tiers
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                {completed && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      router.push(`/assessment/${completed.id}/results`)
                    }
                    className="border-neutral-200 text-neutral-600"
                  >
                    View Results
                  </Button>
                )}
                {existingDraft ? (
                  <Button
                    size="sm"
                    onClick={() =>
                      router.push(`/assessment/${existingDraft.id}`)
                    }
                    className="bg-brand-600 hover:bg-brand-500 text-white"
                  >
                    Resume <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleStart(assessment.id)}
                    className="bg-brand-600 hover:bg-brand-500 text-white"
                  >
                    {completed ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5 mr-1" /> Retake
                      </>
                    ) : (
                      <>
                        Start <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {assessments.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-300 p-12 text-center">
          <p className="text-sm text-neutral-500">
            No assessments are currently available.
          </p>
        </div>
      )}
    </div>
  );
}
