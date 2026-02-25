import type { ValidityReport } from "@/types/scoring";

interface ResponseData {
  questionId: string;
  value: string;
  responseTimeMs: number | null;
}

interface QuestionData {
  id: string;
  type: string;
  isAttentionCheck: boolean;
  expectedAnswer: string | null;
  contradictsWith: string | null;
  options: { value: string }[];
}

export function runAttentionChecks(
  responses: ResponseData[],
  questions: QuestionData[]
): { passed: number; total: number; failures: string[] } {
  const attentionQuestions = questions.filter((q) => q.isAttentionCheck);
  const total = attentionQuestions.length;
  let passed = 0;
  const failures: string[] = [];

  for (const q of attentionQuestions) {
    const response = responses.find((r) => r.questionId === q.id);
    if (response && q.expectedAnswer && response.value === q.expectedAnswer) {
      passed++;
    } else if (response) {
      failures.push(
        `Attention check failed: Q${q.id} expected "${q.expectedAnswer}" got "${response.value}"`
      );
    }
  }

  return { passed, total, failures };
}

export function checkConsistency(
  responses: ResponseData[],
  questions: QuestionData[]
): { score: number; inconsistencies: string[] } {
  const inconsistencies: string[] = [];

  const questionsWithContradictions = questions.filter(
    (q) => q.contradictsWith
  );

  for (const q of questionsWithContradictions) {
    const response = responses.find((r) => r.questionId === q.id);
    const contradictResponse = responses.find(
      (r) => r.questionId === q.contradictsWith
    );

    if (response && contradictResponse) {
      const val1 = parseFloat(response.value);
      const val2 = parseFloat(contradictResponse.value);

      if (!isNaN(val1) && !isNaN(val2)) {
        const diff = Math.abs(val1 - val2);
        if (diff <= 1) {
          inconsistencies.push(
            `Contradiction detected: Q${q.id} (${response.value}) vs Q${q.contradictsWith} (${contradictResponse.value}) — expected divergence`
          );
        }
      }
    }
  }

  const maxInconsistencies = questionsWithContradictions.length || 1;
  const score = Math.max(
    0,
    100 - (inconsistencies.length / maxInconsistencies) * 100
  );

  return { score, inconsistencies };
}

export function detectTimingAnomalies(
  responses: ResponseData[]
): { anomalies: string[]; avgTimeMs: number } {
  const withTiming = responses.filter((r) => r.responseTimeMs != null);
  if (withTiming.length === 0)
    return { anomalies: [], avgTimeMs: 0 };

  const times = withTiming.map((r) => r.responseTimeMs!);
  const avgTimeMs = times.reduce((a, b) => a + b, 0) / times.length;
  const anomalies: string[] = [];

  const TOO_FAST_MS = 1500;
  const TOO_SLOW_MS = 300000; // 5 minutes

  for (const r of withTiming) {
    if (r.responseTimeMs! < TOO_FAST_MS) {
      anomalies.push(
        `Q${r.questionId}: Response too fast (${r.responseTimeMs}ms) — possible random clicking`
      );
    }
    if (r.responseTimeMs! > TOO_SLOW_MS) {
      anomalies.push(
        `Q${r.questionId}: Response extremely slow (${Math.round(r.responseTimeMs! / 1000)}s) — possible distraction`
      );
    }
  }

  return { anomalies, avgTimeMs };
}

export function detectStraightLining(
  responses: ResponseData[],
  questions: QuestionData[]
): boolean {
  const likertResponses = responses.filter((r) => {
    const q = questions.find((q) => q.id === r.questionId);
    return q && q.type === "LIKERT";
  });

  if (likertResponses.length < 10) return false;

  const values = likertResponses.map((r) => r.value);
  const mostCommon = values
    .sort(
      (a, b) =>
        values.filter((v) => v === b).length -
        values.filter((v) => v === a).length
    )[0];

  const sameCount = values.filter((v) => v === mostCommon).length;
  const ratio = sameCount / values.length;

  return ratio > 0.7;
}

export function generateValidityReport(
  responses: ResponseData[],
  questions: QuestionData[]
): ValidityReport {
  const attentionResult = runAttentionChecks(responses, questions);
  const consistencyResult = checkConsistency(responses, questions);
  const timingResult = detectTimingAnomalies(responses);
  const straightLining = detectStraightLining(responses, questions);

  let integrityIssues = 0;
  if (attentionResult.total > 0 && attentionResult.passed < attentionResult.total)
    integrityIssues++;
  if (consistencyResult.inconsistencies.length > 2) integrityIssues++;
  if (timingResult.anomalies.length > 5) integrityIssues++;
  if (straightLining) integrityIssues++;

  let overallIntegrity: "HIGH" | "MODERATE" | "LOW";
  if (integrityIssues === 0) overallIntegrity = "HIGH";
  else if (integrityIssues <= 2) overallIntegrity = "MODERATE";
  else overallIntegrity = "LOW";

  return {
    isValid: overallIntegrity !== "LOW",
    attentionChecksPassed: attentionResult.passed,
    attentionChecksTotal: attentionResult.total,
    consistencyScore: consistencyResult.score,
    contradictionsFound: consistencyResult.inconsistencies,
    timingAnomalies: timingResult.anomalies,
    straightLiningDetected: straightLining,
    overallIntegrity,
  };
}
