import { describe, it, expect } from "vitest";
import {
  runAttentionChecks,
  checkConsistency,
  detectTimingAnomalies,
  detectStraightLining,
  generateValidityReport,
} from "../checks";

describe("Attention Checks", () => {
  it("passes when correct answer given", () => {
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 3000 },
    ];
    const questions = [
      {
        id: "q1",
        type: "LIKERT",
        isAttentionCheck: true,
        expectedAnswer: "5",
        contradictsWith: null,
        options: [],
      },
    ];
    const result = runAttentionChecks(responses, questions);
    expect(result.passed).toBe(1);
    expect(result.total).toBe(1);
    expect(result.failures).toHaveLength(0);
  });

  it("fails when incorrect answer given", () => {
    const responses = [
      { questionId: "q1", value: "3", responseTimeMs: 3000 },
    ];
    const questions = [
      {
        id: "q1",
        type: "LIKERT",
        isAttentionCheck: true,
        expectedAnswer: "5",
        contradictsWith: null,
        options: [],
      },
    ];
    const result = runAttentionChecks(responses, questions);
    expect(result.passed).toBe(0);
    expect(result.failures).toHaveLength(1);
  });

  it("returns zero total when no attention checks exist", () => {
    const result = runAttentionChecks([], []);
    expect(result.total).toBe(0);
    expect(result.passed).toBe(0);
  });
});

describe("Consistency Checks", () => {
  it("detects contradiction when values are too similar", () => {
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 3000 },
      { questionId: "q2", value: "5", responseTimeMs: 3000 },
    ];
    const questions = [
      {
        id: "q1",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: "q2",
        options: [],
      },
      {
        id: "q2",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: null,
        options: [],
      },
    ];
    const result = checkConsistency(responses, questions);
    expect(result.inconsistencies.length).toBeGreaterThan(0);
  });

  it("no contradiction when values diverge", () => {
    const responses = [
      { questionId: "q1", value: "5", responseTimeMs: 3000 },
      { questionId: "q2", value: "1", responseTimeMs: 3000 },
    ];
    const questions = [
      {
        id: "q1",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: "q2",
        options: [],
      },
      {
        id: "q2",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: null,
        options: [],
      },
    ];
    const result = checkConsistency(responses, questions);
    expect(result.inconsistencies).toHaveLength(0);
    expect(result.score).toBe(100);
  });
});

describe("Timing Anomalies", () => {
  it("detects too-fast responses", () => {
    const responses = [
      { questionId: "q1", value: "3", responseTimeMs: 500 },
      { questionId: "q2", value: "3", responseTimeMs: 5000 },
    ];
    const result = detectTimingAnomalies(responses);
    expect(result.anomalies.length).toBe(1);
    expect(result.anomalies[0]).toContain("too fast");
  });

  it("detects too-slow responses", () => {
    const responses = [
      { questionId: "q1", value: "3", responseTimeMs: 400000 },
    ];
    const result = detectTimingAnomalies(responses);
    expect(result.anomalies.length).toBe(1);
    expect(result.anomalies[0]).toContain("extremely slow");
  });

  it("returns empty when all responses are normal", () => {
    const responses = [
      { questionId: "q1", value: "3", responseTimeMs: 5000 },
      { questionId: "q2", value: "4", responseTimeMs: 8000 },
    ];
    const result = detectTimingAnomalies(responses);
    expect(result.anomalies).toHaveLength(0);
  });
});

describe("Straight-lining Detection", () => {
  it("detects when >70% of likert responses are the same", () => {
    const responses = Array.from({ length: 15 }, (_, i) => ({
      questionId: `q${i}`,
      value: "3",
      responseTimeMs: 3000,
    }));
    const questions = responses.map((r) => ({
      id: r.questionId,
      type: "LIKERT",
      isAttentionCheck: false,
      expectedAnswer: null,
      contradictsWith: null,
      options: [],
    }));
    const result = detectStraightLining(responses, questions);
    expect(result).toBe(true);
  });

  it("does not flag varied responses", () => {
    const values = ["1", "2", "3", "4", "5", "1", "2", "3", "4", "5", "3", "2"];
    const responses = values.map((v, i) => ({
      questionId: `q${i}`,
      value: v,
      responseTimeMs: 3000,
    }));
    const questions = responses.map((r) => ({
      id: r.questionId,
      type: "LIKERT",
      isAttentionCheck: false,
      expectedAnswer: null,
      contradictsWith: null,
      options: [],
    }));
    const result = detectStraightLining(responses, questions);
    expect(result).toBe(false);
  });
});

describe("Full Validity Report", () => {
  it("generates HIGH integrity for clean data", () => {
    const responses = [
      { questionId: "attn", value: "5", responseTimeMs: 5000 },
      { questionId: "q1", value: "4", responseTimeMs: 6000 },
      { questionId: "q2", value: "2", responseTimeMs: 7000 },
    ];
    const questions = [
      {
        id: "attn",
        type: "LIKERT",
        isAttentionCheck: true,
        expectedAnswer: "5",
        contradictsWith: null,
        options: [],
      },
      {
        id: "q1",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: null,
        options: [],
      },
      {
        id: "q2",
        type: "LIKERT",
        isAttentionCheck: false,
        expectedAnswer: null,
        contradictsWith: null,
        options: [],
      },
    ];
    const report = generateValidityReport(responses, questions);
    expect(report.overallIntegrity).toBe("HIGH");
    expect(report.isValid).toBe(true);
    expect(report.attentionChecksPassed).toBe(1);
  });
});
