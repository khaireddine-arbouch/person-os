import { describe, it, expect } from "vitest";
import { computeFullResults } from "../engine";

function makeQuestion(
  id: string,
  type: string,
  dimension: string,
  options: { value: string; weight: number; text: string }[] = [],
  tier = 1,
  extra: Record<string, any> = {}
) {
  return {
    id,
    type,
    text: `Question ${id}`,
    isAttentionCheck: false,
    expectedAnswer: null,
    contradictsWith: null,
    scoringConfig: { dimension, ...extra },
    options,
    tier: { number: tier },
  };
}

describe("Scoring Engine", () => {
  it("computes archetype results", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "mastery"),
      makeQuestion("q2", "LIKERT", "depth"),
      makeQuestion("q3", "LIKERT", "systems_thinking"),
      makeQuestion("q4", "LIKERT", "builder"),
      makeQuestion("q5", "LIKERT", "autonomy"),
      makeQuestion("q6", "LIKERT", "power"),
      makeQuestion("q7", "LIKERT", "risk_appetite"),
    ];
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 5000 },
      { questionId: "q2", value: "5", responseTimeMs: 5000 },
      { questionId: "q3", value: "5", responseTimeMs: 5000 },
      { questionId: "q4", value: "4", responseTimeMs: 5000 },
      { questionId: "q5", value: "3", responseTimeMs: 5000 },
      { questionId: "q6", value: "2", responseTimeMs: 5000 },
      { questionId: "q7", value: "3", responseTimeMs: 5000 },
    ];
    const result = computeFullResults(responses, questions);

    expect(result.archetype).toBeDefined();
    expect(result.archetype.primary).toBeTruthy();
    expect(result.archetype.secondary).toBeTruthy();
    expect(result.archetype.scores).toBeDefined();
    expect(Object.keys(result.archetype.scores).length).toBeGreaterThan(0);
  });

  it("computes risk map with capacity and appetite", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "financial_stress_tolerance"),
      makeQuestion("q2", "LIKERT", "loss_aversion"),
      makeQuestion("q3", "LIKERT", "risk_appetite"),
      makeQuestion("q4", "LIKERT", "autonomy"),
      makeQuestion("q5", "LIKERT", "uncertainty_comfort"),
      makeQuestion("q6", "LIKERT", "security"),
    ];
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 5000 },
      { questionId: "q2", value: "1", responseTimeMs: 5000 },
      { questionId: "q3", value: "5", responseTimeMs: 5000 },
      { questionId: "q4", value: "5", responseTimeMs: 5000 },
      { questionId: "q5", value: "5", responseTimeMs: 5000 },
      { questionId: "q6", value: "1", responseTimeMs: 5000 },
    ];
    const result = computeFullResults(responses, questions);

    expect(result.riskMap.riskCapacity).toBeGreaterThan(50);
    expect(result.riskMap.riskAppetite).toBeGreaterThan(50);
    expect(typeof result.riskMap.mismatchAlert).toBe("boolean");
  });

  it("detects risk mismatch when appetite far exceeds capacity", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "financial_stress_tolerance"),
      makeQuestion("q2", "LIKERT", "loss_aversion"),
      makeQuestion("q3", "LIKERT", "risk_appetite"),
      makeQuestion("q4", "LIKERT", "autonomy"),
      makeQuestion("q5", "LIKERT", "uncertainty_comfort"),
      makeQuestion("q6", "LIKERT", "security"),
    ];
    const responses = [
      { questionId: "q1", value: "1", responseTimeMs: 5000 },
      { questionId: "q2", value: "5", responseTimeMs: 5000 },
      { questionId: "q3", value: "5", responseTimeMs: 5000 },
      { questionId: "q4", value: "5", responseTimeMs: 5000 },
      { questionId: "q5", value: "5", responseTimeMs: 5000 },
      { questionId: "q6", value: "5", responseTimeMs: 5000 },
    ];
    const result = computeFullResults(responses, questions);

    expect(result.riskMap.mismatchAlert).toBe(true);
    expect(result.riskMap.mismatchDescription).toBeTruthy();
  });

  it("computes career alignment with 5 paths", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "mastery"),
      makeQuestion("q2", "LIKERT", "builder"),
      makeQuestion("q3", "LIKERT", "wealth"),
      makeQuestion("q4", "LIKERT", "analyst"),
      makeQuestion("q5", "LIKERT", "founder_readiness"),
      makeQuestion("q6", "LIKERT", "risk_appetite"),
      makeQuestion("q7", "LIKERT", "strategist"),
      makeQuestion("q8", "LIKERT", "operator_discipline"),
    ];
    const responses = questions.map((q) => ({
      questionId: q.id,
      value: "4",
      responseTimeMs: 5000,
    }));
    const result = computeFullResults(responses, questions);

    expect(result.careerAlignment.paths).toHaveLength(5);
    expect(result.careerAlignment.topThree).toHaveLength(3);
    expect(result.careerAlignment.rejectedTwo).toHaveLength(2);

    for (const path of result.careerAlignment.paths) {
      expect(path.name).toBeTruthy();
      expect(path.score).toBeGreaterThanOrEqual(0);
      expect(["RECOMMENDED", "POSSIBLE", "MISALIGNED"]).toContain(
        path.recommendation
      );
    }
  });

  it("computes founder readiness indices", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "founder_readiness"),
      makeQuestion("q2", "LIKERT", "operator_discipline"),
      makeQuestion("q3", "LIKERT", "strategic_patience"),
      makeQuestion("q4", "LIKERT", "ego_interference"),
      makeQuestion("q5", "LIKERT", "decision_velocity"),
      makeQuestion("q6", "LIKERT", "autonomy"),
      makeQuestion("q7", "LIKERT", "builder"),
    ];
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 5000 },
      { questionId: "q2", value: "5", responseTimeMs: 5000 },
      { questionId: "q3", value: "5", responseTimeMs: 5000 },
      { questionId: "q4", value: "1", responseTimeMs: 5000 },
      { questionId: "q5", value: "5", responseTimeMs: 5000 },
      { questionId: "q6", value: "5", responseTimeMs: 5000 },
      { questionId: "q7", value: "5", responseTimeMs: 5000 },
    ];
    const result = computeFullResults(responses, questions);

    expect(result.founderReadiness.overallScore).toBeGreaterThan(50);
    expect(result.founderReadiness.viabilityProbability).toBeGreaterThan(0);
    expect(result.founderReadiness.indices.founderReadiness).toBeGreaterThan(0);
    expect(result.founderReadiness.indices.egoInterference).toBeLessThan(50);
  });

  it("computes blind spot heatmap", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "ego_interference"),
      makeQuestion("q2", "LIKERT", "inflated_self_perception"),
      makeQuestion("q3", "LIKERT", "prestige"),
      makeQuestion("q4", "LIKERT", "status"),
      makeQuestion("q5", "LIKERT", "security"),
      makeQuestion("q6", "LIKERT", "risk_appetite"),
      makeQuestion("q7", "LIKERT", "uncertainty_comfort"),
      makeQuestion("q8", "LIKERT", "decision_velocity"),
    ];
    const responses = questions.map((q) => ({
      questionId: q.id,
      value: "4",
      responseTimeMs: 5000,
    }));
    const result = computeFullResults(responses, questions);

    expect(result.blindSpotHeatmap.heatmap).toHaveLength(6);
    for (const item of result.blindSpotHeatmap.heatmap) {
      expect(item.dimension).toBeTruthy();
      expect(item.severity).toBeGreaterThanOrEqual(0);
      expect(item.severity).toBeLessThanOrEqual(100);
    }
    expect(result.blindSpotHeatmap.biases).toBeDefined();
  });

  it("generates executive summary", () => {
    const questions = [
      makeQuestion("q1", "LIKERT", "mastery"),
      makeQuestion("q2", "LIKERT", "builder"),
      makeQuestion("q3", "LIKERT", "risk_appetite"),
      makeQuestion("q4", "LIKERT", "financial_stress_tolerance"),
      makeQuestion("q5", "LIKERT", "founder_readiness"),
    ];
    const responses = questions.map((q) => ({
      questionId: q.id,
      value: "4",
      responseTimeMs: 5000,
    }));
    const result = computeFullResults(responses, questions);

    expect(result.executiveSummary).toBeTruthy();
    expect(result.executiveSummary.length).toBeGreaterThan(50);
    expect(result.recommendations.next12Months.length).toBeGreaterThan(0);
  });

  it("handles MC_SINGLE question scoring via option weights", () => {
    const questions = [
      makeQuestion("q1", "MC_SINGLE", "founder_readiness", [
        { value: "a", weight: 5, text: "A" },
        { value: "b", weight: 1, text: "B" },
      ]),
    ];
    const responses = [
      { questionId: "q1", value: "a", responseTimeMs: 5000 },
    ];
    const result = computeFullResults(responses, questions);

    expect(result.founderReadiness).toBeDefined();
  });
});
