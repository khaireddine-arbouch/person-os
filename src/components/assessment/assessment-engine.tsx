"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QuestionRenderer } from "./question-renderer";
import { saveResponse } from "@/lib/actions/response";
import { updateProgress, giveConsent } from "@/lib/actions/session";
import { submitAssessment } from "@/lib/actions/submit";
import {
  ChevronLeft,
  ChevronRight,
  Send,
  Shield,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import type { AssessmentData, Tier, Question } from "@/types/assessment";

interface AssessmentEngineProps {
  sessionId: string;
  assessment: AssessmentData;
  initialResponses: Record<string, string>;
  initialTier: number;
  initialQuestion: number;
  consentGiven: boolean;
}

export function AssessmentEngine({
  sessionId,
  assessment,
  initialResponses,
  initialTier,
  initialQuestion,
  consentGiven: initialConsent,
}: AssessmentEngineProps) {
  const router = useRouter();
  const [responses, setResponses] = useState<Record<string, string>>(initialResponses);
  const [currentTierIdx, setCurrentTierIdx] = useState(
    Math.max(0, initialTier - 1)
  );
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(initialQuestion);
  const [consentGiven, setConsentGiven] = useState(initialConsent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const questionStartTime = useRef(Date.now());
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const allQuestions = assessment.tiers.flatMap((t) => t.questions);
  const totalQuestions = allQuestions.length;
  const answeredCount = Object.keys(responses).length;
  const percentComplete = Math.round((answeredCount / totalQuestions) * 100);

  const currentTier = assessment.tiers[currentTierIdx];
  const currentQuestion = currentTier?.questions[currentQuestionIdx];

  const flatIndex = assessment.tiers
    .slice(0, currentTierIdx)
    .reduce((sum, t) => sum + t.questions.length, 0) + currentQuestionIdx;

  const debouncedSave = useCallback(
    (questionId: string, value: string, timeMs: number) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        saveResponse(sessionId, questionId, value, timeMs).catch(() =>
          toast.error("Failed to save response")
        );
      }, 500);
    },
    [sessionId]
  );

  function handleAnswer(value: string) {
    if (!currentQuestion) return;
    const timeMs = Date.now() - questionStartTime.current;
    setResponses((prev) => ({ ...prev, [currentQuestion.id]: value }));
    debouncedSave(currentQuestion.id, value, timeMs);
  }

  function goNext() {
    if (!currentTier) return;

    if (currentQuestionIdx < currentTier.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else if (currentTierIdx < assessment.tiers.length - 1) {
      setCurrentTierIdx((prev) => prev + 1);
      setCurrentQuestionIdx(0);
    } else {
      setShowReview(true);
    }
    questionStartTime.current = Date.now();
    updateProgress(sessionId, currentTierIdx + 1, currentQuestionIdx + 1).catch(
      () => {}
    );
  }

  function goPrev() {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
    } else if (currentTierIdx > 0) {
      const prevTier = assessment.tiers[currentTierIdx - 1];
      setCurrentTierIdx((prev) => prev - 1);
      setCurrentQuestionIdx(prevTier.questions.length - 1);
    }
    questionStartTime.current = Date.now();
  }

  function jumpToQuestion(tierIdx: number, qIdx: number) {
    setCurrentTierIdx(tierIdx);
    setCurrentQuestionIdx(qIdx);
    setShowReview(false);
    questionStartTime.current = Date.now();
  }

  async function handleConsent() {
    await giveConsent(sessionId);
    setConsentGiven(true);
  }

  async function handleSubmit() {
    const unanswered = allQuestions.filter(
      (q) => q.isRequired && !responses[q.id]
    );
    if (unanswered.length > 0) {
      toast.error(
        `${unanswered.length} required question(s) remain unanswered.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await submitAssessment(sessionId);
      toast.success("Assessment submitted successfully!");
      router.push(`/assessment/${sessionId}/results`);
    } catch (err) {
      toast.error("Submission failed. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (!consentGiven) {
    return (
      <div className="mx-auto max-w-2xl px-8 py-12">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Shield className="h-8 w-8 text-brand-600" />
            <h2 className="text-xl font-semibold text-neutral-900">
              Assessment Consent
            </h2>
          </div>

          <div className="space-y-4 text-sm text-neutral-600">
            <p>
              <strong className="text-neutral-900">{assessment.title}</strong>{" "}
              (v{assessment.version})
            </p>
            <p>
              This assessment takes approximately{" "}
              <strong>{assessment.estimatedMinutes} minutes</strong>. Your
              responses are saved automatically and you can resume at any time.
            </p>

            <div className="rounded-lg bg-neutral-50 p-4 space-y-2">
              <p className="font-medium text-neutral-700">Before you begin:</p>
              <ul className="list-disc pl-5 space-y-1 text-neutral-600">
                <li>Answer honestly — this is a diagnostic tool, not a test.</li>
                <li>
                  There are no &ldquo;right&rdquo; answers. Socially desirable responses will
                  be detected and flagged.
                </li>
                <li>The assessment includes attention and consistency checks.</li>
                <li>Your data is private and can be deleted at any time.</li>
                <li>Results are computed server-side and stored securely.</li>
              </ul>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-warning-500/10 p-4">
              <AlertTriangle className="h-5 w-5 text-warning-500 shrink-0 mt-0.5" />
              <p className="text-sm text-neutral-700">
                <strong>Integrity Warning:</strong> Answer with full honesty.
                Gaming the assessment will produce misleading results that could
                harm your decision-making.
              </p>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <Button
              onClick={handleConsent}
              className="bg-brand-600 hover:bg-brand-500 text-white"
            >
              I Understand — Begin Assessment
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/assessment")}
              className="border-neutral-200 text-neutral-600"
            >
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (showReview) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-900 mb-2">
            Review Your Assessment
          </h2>
          <p className="text-sm text-neutral-500 mb-6">
            {answeredCount} of {totalQuestions} questions answered ({percentComplete}%)
          </p>

          {assessment.tiers.map((tier, tIdx) => (
            <div key={tier.id} className="mb-6">
              <h3 className="text-sm font-semibold text-neutral-700 mb-2">
                Tier {tier.number}: {tier.title}
              </h3>
              <div className="grid grid-cols-10 gap-1">
                {tier.questions.map((q, qIdx) => {
                  const answered = !!responses[q.id];
                  return (
                    <button
                      key={q.id}
                      onClick={() => jumpToQuestion(tIdx, qIdx)}
                      className={`h-8 rounded text-xs font-medium transition-colors ${
                        answered
                          ? "bg-success-600/10 text-success-600"
                          : q.isRequired
                            ? "bg-error-50 text-error-600"
                            : "bg-neutral-100 text-neutral-400"
                      }`}
                      title={`Q${qIdx + 1}: ${answered ? "Answered" : "Unanswered"}`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-6 flex gap-3">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-brand-600 hover:bg-brand-500 text-white"
            >
              {isSubmitting ? (
                "Submitting..."
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" /> Submit Assessment
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowReview(false)}
              className="border-neutral-200"
            >
              Back to Questions
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentTier || !currentQuestion) {
    return <p className="p-8 text-neutral-500">No questions found.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      {/* Progress header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded-full">
              Tier {currentTier.number}
            </span>
            <span className="text-xs text-neutral-500">
              {currentTier.title}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {flatIndex + 1} of {totalQuestions}
            </span>
          </div>
        </div>
        <Progress value={percentComplete} className="h-2" />
        <p className="text-xs text-neutral-400 mt-1">{percentComplete}% complete</p>
      </div>

      {/* Question card */}
      <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm mb-6">
        <div className="mb-6">
          <div className="flex items-start justify-between">
            <h3 className="text-base font-semibold text-neutral-900 leading-relaxed">
              {currentQuestion.text}
            </h3>
            {currentQuestion.isRequired && (
              <span className="ml-2 text-xs text-brand-600">Required</span>
            )}
          </div>
          {currentQuestion.description && (
            <p className="mt-2 text-sm text-neutral-500">
              {currentQuestion.description}
            </p>
          )}
        </div>

        <QuestionRenderer
          question={currentQuestion}
          value={responses[currentQuestion.id] || ""}
          onChange={handleAnswer}
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={goPrev}
          disabled={currentTierIdx === 0 && currentQuestionIdx === 0}
          className="border-neutral-200 text-neutral-600"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>

        <div className="flex gap-1">
          {assessment.tiers.map((tier, idx) => (
            <button
              key={tier.id}
              onClick={() => {
                setCurrentTierIdx(idx);
                setCurrentQuestionIdx(0);
                questionStartTime.current = Date.now();
              }}
              className={`h-2 w-8 rounded-full transition-colors ${
                idx === currentTierIdx
                  ? "bg-brand-600"
                  : idx < currentTierIdx
                    ? "bg-brand-600/30"
                    : "bg-neutral-200"
              }`}
              aria-label={`Go to Tier ${tier.number}`}
            />
          ))}
        </div>

        <Button
          onClick={goNext}
          className="bg-brand-600 hover:bg-brand-500 text-white"
        >
          {currentTierIdx === assessment.tiers.length - 1 &&
          currentQuestionIdx === currentTier.questions.length - 1
            ? "Review"
            : "Next"}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
